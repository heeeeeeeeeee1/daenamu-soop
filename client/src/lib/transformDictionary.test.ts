import { describe, it, expect } from 'vitest'
import { curseLevel, transform } from './transformDictionary'

describe('curseLevel', () => {
  it('욕설이 없는 문장은 0을 반환한다', () => {
    expect(curseLevel('오늘 회의 자료 준비했습니다.')).toBe(0)
  })

  it('욕설 패턴 1개는 1을 반환한다', () => {
    expect(curseLevel('아 진짜 존나 힘드네')).toBe(1)
  })

  it('욕설 패턴이 여러 개면 개수만큼 누적된다', () => {
    // 씨발(1) + 존나(1) + 개같(1) = 3
    expect(curseLevel('씨발 존나 개같은 상황이네')).toBe(3)
  })

  it('영문 욕설도 감지한다', () => {
    expect(curseLevel('what the fuck is this')).toBeGreaterThan(0)
  })

  it('빈 문자열은 0을 반환한다', () => {
    expect(curseLevel('')).toBe(0)
  })

  it('열받다/킹받다/빡치다는 욕설이 아닌 감정 표현이라 감지하지 않는다', () => {
    expect(curseLevel('열받는다')).toBe(0)
    expect(curseLevel('킹받는다')).toBe(0)
    expect(curseLevel('빡친다')).toBe(0)
    expect(curseLevel('빡치네')).toBe(0)
  })

  it('"시바"/"싯바" 같은 씨발 계열 변형도 감지한다', () => {
    expect(curseLevel('아 시바나 진짜')).toBeGreaterThan(0)
    expect(curseLevel('싯바 뭐야')).toBeGreaterThan(0)
  })
})

describe('transform', () => {
  it('욕설이 없으면 원문을 그대로(trim만) 반환한다', () => {
    expect(transform('  오늘 회의 자료 준비했습니다.  ')).toBe('오늘 회의 자료 준비했습니다.')
  })

  it('빈 문자열/공백만 있는 입력은 빈 문자열을 반환한다', () => {
    expect(transform('')).toBe('')
    expect(transform('   ')).toBe('')
  })

  it('욕설이 감지되면 원문이 아닌 순화된 문장으로 치환된다', () => {
    const raw = '아 진짜 존나 힘드네' // curseLevel === 1
    expect(curseLevel(raw)).toBe(1)
    const result = transform(raw)
    expect(result).not.toBe(raw)
    expect(result.length).toBeGreaterThan(0)
  })

  it('욕설 6개 이상은 항상 3단계(공식 문장) 풀에서만 나온다', () => {
    const raw = '씨발 씨발 씨발 씨발 씨발 씨발 씨발' // 동일 패턴 반복으로 레벨 7
    expect(curseLevel(raw)).toBeGreaterThanOrEqual(6)

    // 여러 번 호출해도 항상 문장이 비어있지 않고, 원문이 그대로 노출되지 않아야 한다(순화 실패 방지)
    for (let i = 0; i < 20; i++) {
      const result = transform(raw)
      expect(result.length).toBeGreaterThan(0)
      expect(result).not.toContain('씨발')
    }
  })

  it('변환 결과는 원문 텍스트를 포함하지 않는다 (욕설이 그대로 노출되면 안 됨)', () => {
    const raw = '아 개같은 존나 짜증나 진짜'
    const result = transform(raw)
    expect(result).not.toContain('개같')
    expect(result).not.toContain('존나')
  })
})

describe('curseLevel 변형·우회 표기', () => {
  it.each([
    'ㅈ같네', 'ㅈ 같네', '좃잩네', '좇같네', '좆같네', '좆 같 네', '좇 같네', 'ㅈ.같네', '존같네', '좋같네', 'ㅈ망', 'ㄱ 같네',
    '씨 발', '씨.발', '씨1발', '씨ㅋㅋ발', '씨이이발', '씨​발', '시 발 진짜', '아씨 발', '씨 팔', '쓰발', 'ㅅ ㅂ', 'ㅆ.ㅂ',
    '씹 새끼', '씹 같네', '개 새 끼', '개색히', '이런 개 같은', '개 소리 하네', '개 놈아',
    '새 끼야', '병 신아', '븅신', 'ㅄ', 'ㅂ ㅅ', '지 랄', 'ㅈ ㄹ',
    '존 나 힘들어', '조온나', '존~나', '졸라 힘드네', 'ㅈ ㄴ', '겁.나',
    '미친 놈', '미 쳤나', '미치 겠다', 'ㅁ ㅊ', '더 럽네', '더러워', '뒤 져', '뒈져', '죽 어', '죽여버려',
    '때려 쳐', '그만 둘래', '퇴 사', '멍 청 이', '바 보야', '등 신', '찐 따',
    'f u c k', 'f.u.c.k', 'f*ck', 'fck', 'sh1t', 's h i t', 'b!tch', 'ass hole', 'w t f', 'f**k', '열받네 개 같아', 'ｆｕｃｋ',
  ])('"%s"는 감지한다', raw => {
    expect(curseLevel(raw)).toBeGreaterThan(0)
  })

  it.each([
    '날씨 발표 들었어요', '아저씨 발 조심하세요', '다시 발송하겠습니다', '다시 바로 확인할게요', '회의 시 발생한 이슈',
    '방문 시 바이어에게 전달', '씨 발아율 확인', '10시 발표입니다', '다시 팔로업하겠습니다',
    '질병 신고 접수', '병 신청 건', '기존 내용 확인', '기존 나온 자료', '기존 같은 방식으로', '의존 내역',
    '두 개 같이 보내주세요', '한 개 같아요', '3개 년 계획', '무지개 같은 색', '소개 같은 건 생략', '날개 소리',
    '꿈을 좇는 사람', '허리띠를 졸라매고', '졸라서 받아낸 승인', '여러 개 같이 주문', '겁 나서 못 하겠어요', '조퇴 사유 제출', '알바 보고 드립니다',
    '인천 치과 예약', '1등 신기록', '회의 뒤 지금 공유', '회의 뒤 진행하겠습니다', '새 끼워넣기 방식',
    "the plan's hit target", 'This hits the goal', 'scrap the draft',
  ])('"%s"는 감지하지 않는다', raw => {
    expect(curseLevel(raw)).toBe(0)
  })

  it('벌려 쓴 욕설도 붙여 쓴 것과 같은 개수로 센다', () => {
    expect(curseLevel('씨 발 존 나 개 같은 상황이네')).toBe(curseLevel('씨발 존나 개같은 상황이네'))
    expect(curseLevel('좆같네')).toBe(1)
  })

  it('긴 입력도 지연 없이 처리한다', () => {
    const started = Date.now()
    curseLevel('씨' + ' '.repeat(10_000))
    curseLevel('씨 '.repeat(5_000))
    expect(Date.now() - started).toBeLessThan(2000)
  })
})
