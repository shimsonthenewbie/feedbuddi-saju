/**
 * 토정비결 풀이 글. 괘(상·중·하) 숫자 구조에 맞춰 용용사주가 직접 새로 쓴 문장이다.
 * (원전의 시구를 옮긴 것이 아님 — 원전 방식의 "괘 계산"만 따르고, 풀이는 오늘 말로 풀어 쓴다.)
 * 같은 괘면 언제나 같은 글이 나온다.
 */
import type { TojeongResult } from '../myeongri/tojeong'
import { Lunar, LunarMonth } from 'lunar-javascript'
import { CELL, LOWX } from './tojeong-cells'
import { CELL_EN, LABEL_EN, LOWX_EN, LOW_EN, MID_EN, MONTH_LINES_EN, SEASON_EN, UP_EN } from './tojeong-en'

const UP: Array<[string, string]> = [
  ['씨앗을 심는 해', '새롭게 벌이기보다 한 가지를 정해 꾸준히 이어 갈 때 연말에 결실이 보이기 쉬운 해입니다. 방향을 좁혀 나가는 것이 좋습니다.'],
  ['사람이 길이 되는 해', '혼자 끌고 가기보다 주변의 도움으로 길이 열리기 쉬운 해입니다. 먼저 안부를 전하고 손을 내미는 것이 좋습니다.'],
  ['움직일수록 열리는 해', '움직일수록 기회가 따라오기 쉬운 해입니다. 이동이나 만남, 시도에 적극적으로 나서 보는 것이 좋습니다.'],
  ['다듬는 해', '새것을 늘리기보다 가진 것을 다듬을 때 하반기에 평가가 달라지기 쉬운 해입니다. 기본기를 정리하는 것이 좋습니다.'],
  ['중심을 잡는 해', '역할과 책임이 커지며 중심에 서기 쉬운 해입니다. 지금의 무게가 다음 자리로 이어질 수 있으니 성실히 감당하는 것이 좋습니다.'],
  ['기회가 넓어지는 해', '선택지가 늘어나며 제안이 들어오기 쉬운 해입니다. 여럿을 욕심내기보다 나만의 기준으로 추려 고르는 것이 좋습니다.'],
  ['속도를 늦추는 해', '앞만 보고 달리면 컨디션이 떨어지기 쉬운 해입니다. 몸과 마음을 살피고 과한 약속을 줄여 나가는 것이 좋습니다.'],
  ['거두는 해', '그동안 쌓아 온 결과와 빈틈이 함께 드러나기 쉬운 해입니다. 흐름을 냉정하게 돌아보고 보완하는 것이 좋습니다.'],
]
const MID: Array<[string, string]> = [
  ['앞이 힘이 센 흐름', '초반에 힘이 실리고 뒤로 갈수록 차분해지는 흐름입니다. 중요한 일은 상반기에 먼저 추진하는 것이 좋습니다.'],
  ['뒤늦게 올라가는 흐름', '초반에는 조심스럽다가 하반기에 풀리기 쉬운 흐름입니다. 서두르지 않고 차근차근 밟아 가는 것이 좋습니다.'],
  ['여름·가을이 중심인 흐름', '한 해 중반에 움직임이 커지기 쉬운 흐름입니다. 봄에 준비를 마치고 여름 이후 힘을 실어 보는 것이 좋습니다.'],
  ['물결치는 흐름', '순조로운 시기와 조심할 시기가 번갈아 찾아오기 쉬운 해입니다. 마음이 가라앉았을 때 큰 결정을 내리는 것이 좋습니다.'],
  ['꾸준히 오르는 흐름', '큰 굴곡 없이 완만하게 나아지는 흐름입니다. 당장 티가 나지 않아도 쌓이는 것이 있으니 꾸준히 이어 가는 것이 좋습니다.'],
  ['늦게 피는 흐름', '성과가 늦게 나타나 중간에 마음이 급해질 수 있습니다. 눈앞의 모습만으로 성급히 판단하지 않는 것이 좋습니다.'],
]
const LOW: Array<[string, string]> = [
  ['말과 약속 아끼기', '말과 약속의 무게가 크게 돌아오기 쉬운 해입니다. 지킬 수 있는 만큼만 말하고 한 번 한 약속은 지켜 나가는 것이 좋습니다.'],
  ['건강과 휴식 챙기기', '체력이 모든 일의 바탕이 되는 시기입니다. 잠과 식사를 고르게 하고 쉬는 시간을 미리 잡아 두는 것이 좋습니다.'],
  ['금전과 계약 재확인하기', '계약이나 송금 전 한 번 더 살피면 실수를 줄일 수 있습니다. 반대로 배움에 쓰는 비용은 의미가 있으니 아끼지 않는 것이 좋습니다.'],
]
/** 한 해의 주제(상괘)마다 사람들이 가장 많이 묻는 세 가지: 재물, 건강, 집안과 사람 */
const LIFE: [string, string, string][] = [
  ['큰돈이 한 번에 들어오기보다 적은 돈이 꾸준히 쌓여요. 새로 벌이는 일에 목돈을 넣지 말고, 매달 같은 날 같은 금액을 떼어 두세요. 연말에 통장을 보면 웃게 돼요.', '무리만 안 하면 큰 걱정이 없는 해예요. 다만 시작하는 일이 많아 잠이 줄기 쉬워요. 하루 삼십 분 걷기를 먼저 정하고 나머지 일을 넣으세요.', '식구들이 내 계획을 몰라 서운해할 수 있어요. 무엇을 하려는지 한 번만 차근차근 말하면 든든한 응원군이 돼요.'],
  ['사람을 통해 돈이 들어오고, 사람을 통해 돈이 나가요. 소개받은 일은 잡되, 빌려 달라는 부탁은 못 받아도 괜찮은 만큼만 들어주세요.', '모임이 많아 먹고 마시는 일이 늘어요. 속이 더부룩하거나 몸무게가 늘기 쉬우니, 일주일에 이틀은 집에서 일찍 쉬세요.', '오래 못 본 친척이나 친구에게서 반가운 연락이 와요. 혼자 끙끙 앓던 일도 그 사람에게 말하면 길이 보여요.'],
  ['밖으로 다닐수록 돈 될 일이 보여요. 대신 차비, 기름값, 여행비도 같이 늘어요. 다녀와서 남는 게 있는지 한 번씩 따져 보세요.', '많이 움직이는 만큼 다리와 허리가 먼저 지쳐요. 운전할 때는 두 시간마다 쉬고, 편한 신발을 신으세요.', '집을 비우는 날이 많아 식구가 허전해할 수 있어요. 이사나 여행을 생각한다면 가족과 함께 정할 때 더 잘 풀려요.'],
  ['벌이를 늘리기보다 새는 돈을 막는 게 이득인 해예요. 안 쓰는 보험, 회비, 구독을 하나씩 정리하면 한 달 반찬값은 나와요.', '오래 미뤄 둔 불편한 곳을 손보기 좋은 해예요. 치과, 눈 검사, 건강검진을 상반기에 끝내세요.', '말을 다듬어야 집안이 편해요. 맞는 말도 잔소리처럼 들리기 쉬우니, 한 번 말했으면 기다려 주세요.'],
  ['책임이 커지는 만큼 들어오는 돈도 늘지만, 체면 때문에 쓰는 돈도 커요. 경조사비와 밥값을 한 달 얼마로 정해 두세요.', '긴장이 몸에 남아 어깨와 목이 뻐근하고 혈압이 오르기 쉬워요. 집에 오면 십 분은 아무것도 하지 말고 누워 계세요.', '집안에서 결정할 일이 나에게 몰려요. 혼자 다 정하지 말고 식구들에게 하나씩 맡기세요. 그래야 나중에 원망이 없어요.'],
  ['돈 벌 기회가 여럿 보이는 해예요. 다 잡으려 하면 하나도 못 잡아요. 내가 잘 아는 일 하나만 고르고, 급하게 답을 달라는 제안은 거절하세요.', '이것저것 챙기느라 끼니를 거르기 쉬워요. 밥때만 지켜도 한 해를 편하게 보내요.', '새로운 사람을 많이 만나요. 그만큼 오래된 사람이 서운해할 수 있으니, 가까운 사람의 생일은 꼭 챙기세요.'],
  ['쓰는 일을 줄이는 해예요. 큰 지출과 투자는 내년으로 미뤄도 늦지 않아요. 지금 가진 것을 지키면 그게 버는 거예요.', '몸이 쉬어 달라고 말하는 해예요. 예전에 아팠던 곳이 다시 신호를 보내면 바로 병원에 가세요. 잠을 한 시간 더 자는 것이 보약이에요.', '집에 있는 시간이 늘면서 식구와 가까워져요. 말없이 같이 텔레비전을 보는 시간도 좋은 시간이에요.'],
  ['그동안 해 온 일의 값을 받는 해예요. 밀린 돈, 미룬 정산, 잊고 있던 보험금을 찾아보세요. 들어온 돈의 절반은 바로 떼어 놓으세요.', '그동안 쌓인 피로가 한꺼번에 나오기 쉬워요. 일이 끝났다고 바로 다음 일을 잡지 말고, 꼭 한 주는 쉬세요.', '자식이나 아랫사람에게서 반가운 소식을 듣기 쉬워요. 잘된 일은 함께 고생한 사람과 나누세요. 그래야 복이 오래가요.'],
]
const MONTH_LINES: Record<'good' | 'mid' | 'care', Array<[string, string]>> = {
  good: [
    ['기다리던 연락이 오기 쉬운 달이에요. 한동안 소식이 없던 사람이나 일에서 답이 와요.', '미뤄 둔 부탁이나 제안이 있으면 이달에 꺼내세요.'],
    ['막혔던 일이 스르르 풀리는 달이에요. 어렵게 생각했던 일이 의외로 쉽게 끝나요.', '중요한 일을 이달에 몰아서 하세요. 평소보다 힘이 덜 들어요.'],
    ['사람 덕을 보는 달이에요. 아는 사람의 소개나 한마디가 좋은 일로 이어져요.', '초대받은 자리에는 귀찮아도 잠깐 들르세요.'],
    ['애쓴 것을 알아주는 달이에요. 칭찬을 듣거나 받을 돈을 받기 쉬워요.', '내가 한 일을 겸손하게 숨기지 말고 한 번은 말하세요.'],
    ['집에 웃을 일이 생기는 달이에요. 가족이 모이거나 반가운 소식을 나누게 돼요.', '식구와 밥 먹는 날을 하루 더 만드세요.'],
    ['마음이 가벼워 무엇을 해도 즐거운 달이에요. 새로 시작한 일이 오래가요.', '배우고 싶던 것이 있으면 이달에 등록하세요.'],
  ],
  mid: [
    ['큰일 없이 편안한 달이에요. 심심할 만큼 조용한 것도 복이에요.', '늘 하던 대로만 해도 충분해요.'],
    ['할 일을 차근차근 끝내기 좋은 달이에요. 서두르지 않아도 제때 마쳐요.', '미뤄 둔 서류나 집 안 정리를 하나 끝내세요.'],
    ['들어오는 돈과 나가는 돈이 비슷한 달이에요. 살림이 고르게 굴러가요.', '다음 달에 나갈 큰돈이 있는지 미리 적어 보세요.'],
    ['작은 약속이 많은 달이에요. 몸은 바빠도 마음은 편해요.', '약속 사이에 하루는 꼭 비워 두세요.'],
    ['겉으로는 그대로인데 속은 단단해지는 달이에요. 지금 준비한 것이 몇 달 뒤에 쓰여요.', '하루 삼십 분씩 한 가지를 꾸준히 해 보세요.'],
    ['오래된 사람이 편한 달이에요. 새 사람보다 늘 보던 사람과 있을 때 힘이 나요.', '안부가 궁금한 사람에게 먼저 전화하세요.'],
  ],
  care: [
    ['말이 잘못 전해지기 쉬운 달이에요. 농담으로 한 말에 상대가 마음 상할 수 있어요.', '중요한 이야기는 전화나 문자보다 얼굴을 보고 하세요.'],
    ['몸이 먼저 지치는 달이에요. 감기나 몸살처럼 쉬라는 신호가 와요.', '약속을 반으로 줄이고 일찍 주무세요. 큰 결정은 다음 달에 하세요.'],
    ['생각지 못한 돈이 나가기 쉬운 달이에요. 고장 난 물건이나 경조사가 겹쳐요.', '큰 물건을 사거나 돈을 빌려주는 일은 한 달만 미루세요.'],
    ['일이 마음처럼 안 풀려 답답한 달이에요. 억지로 밀면 더 꼬여요.', '막힌 일은 잠깐 덮어 두고, 쉬운 일부터 끝내세요.'],
    ['가까운 사람에게 서운해지기 쉬운 달이에요. 큰일이 아니라 쌓인 피로 때문이에요.', '따지고 싶은 말은 하루만 묵혀 두세요. 절반은 안 해도 되는 말이에요.'],
    ['이동할 때 조심해야 하는 달이에요. 서두르다 물건을 잃어버리거나 길에서 시간을 버려요.', '십오 분 일찍 나서고, 운전할 때는 휴대폰을 멀리 두세요.'],
  ],
}
/** 음력 n월이 양력으로 며칠부터 며칠까지인지 */
function solarRange(year: number, n: number): string {
  const a = Lunar.fromYmd(year, n, 1).getSolar(), b = Lunar.fromYmd(year, n, LunarMonth.fromYm(year, n).getDayCount()).getSolar()
  return `양력 ${a.getMonth()}월 ${a.getDay()}일 ~ ${b.getMonth()}월 ${b.getDay()}일`
}
const GZ: Record<string, string> = Object.fromEntries([...'甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥'].map((c, i) => [c, '갑을병정무기경신임계자축인묘진사오미신유술해'[i]]))

export interface TojeongMonth { n: number; tone: 'good' | 'mid' | 'care'; label: string; line: string; tip: string; range?: string }
export interface TojeongView {
  title: string
  code: string
  summary: string
  flow: [string, string]
  advice: [string, string]
  life?: [string, string, string]
  months: TojeongMonth[]
  facts: string[]
  note: string
}

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
/** 달(1~12)마다 그 해 흐름에서 얼마나 힘이 센가(0~1) */
const GOOD_AT: Array<(n: number) => number> = [
  (n) => 1 - (n - 1) / 11, // 앞이 힘이 센 흐름
  (n) => (n - 1) / 11, // 뒤늦게 올라가는 흐름
  (n) => Math.max(0, 1 - Math.abs(n - 7.5) / 5), // 여름·가을 중심
  (n) => (n % 2 === 0 ? 0.8 : 0.2), // 물결
  (n) => 0.3 + (n - 1) / 22, // 꾸준히 오르는 흐름
  (n) => (n >= 9 ? 0.95 : n >= 6 ? 0.4 : 0.15), // 늦게 피는 흐름
]
const LABEL = { good: '좋은 달', mid: '무난한 달', care: '조심할 달' }

export function composeTojeong(r: TojeongResult, lang: 'ko' | 'en' = 'ko'): TojeongView {
  const en = lang === 'en'
  const u = (en ? UP_EN : UP)[r.up - 1]
  const cell = (en ? CELL_EN : CELL)[r.up - 1][r.mid - 1]
  const m = (en ? MID_EN : MID)[r.mid - 1]
  const l = (en ? LOW_EN : LOW)[r.low - 1]
  const months: TojeongMonth[] = []
  const used: Record<string, number> = { good: 0, mid: 0, care: 0 }
  for (let n = 1; n <= 12; n++) {
    const h = hash(`${r.code}-${n}`)
    const p = h % 100
    // 중괘의 흐름(앞이 센가, 뒤가 센가…)에 따라 좋은 달이 몰리는 위치를 달리한다
    const g = GOOD_AT[r.mid - 1](n)
    const goodCut = Math.round(10 + g * 34)
    const careCut = goodCut + Math.round(44 - g * 24)
    const tone: TojeongMonth['tone'] = p < goodCut ? 'good' : p < careCut ? 'mid' : 'care'
    const set = (en ? MONTH_LINES_EN : MONTH_LINES)[tone], [line, tip] = set[((hash(r.code) >>> 4) + used[tone]++) % set.length] // 같은 종류 달이 연달아 같은 문장이 되지 않게 돌려 씀
    months.push({ n, tone, label: (en ? LABEL_EN : LABEL)[tone], line: en ? `${SEASON_EN[n]} ${line}` : line, tip, range: en ? undefined : solarRange(r.year, n) })
  }
  if (en) {
    return {
      title: `Tojeong Bigyeol ${r.year} (${r.yearGanji} year)`,
      code: r.code,
      summary: `${cell[0]} — ${cell[1]}`,
      flow: m,
      advice: [l[0], `${l[1]} ${LOWX_EN[r.low - 1][r.up - 1]}`],
      months,
      facts: [
        `Theme of the year: ${u[0]} — ${u[1]}`,
        `Lunar birthday: ${r.lunarBirth.y}-${r.lunarBirth.leap ? 'leap ' : ''}${r.lunarBirth.m}-${r.lunarBirth.d} (Korean age ${r.age})`,
        `Hexagram code ${r.code} (upper ${r.up} · middle ${r.mid} · lower ${r.low}) — one of 144`,
        ...(r.lunarBirth.leap ? ['Leap-month births are calculated as a regular month.'] : []),
        ...(r.dayClamped ? ['That lunar month has only 29 days this year, so your birthday was treated as the 29th.'] : []),
      ],
      note: 'The three-part code follows the classic Tojeong Bigyeol method; the wording is newly written by Yongyong Saju and does not reproduce the classic’s verses. For fun and reference only.',
    }
  }
  return {
    title: `${r.year}년 ${[...r.yearGanji].map((c) => GZ[c]).join('')}년 토정비결`,
    code: r.code,
    life: LIFE[r.up - 1],
    summary: `${u[0]}. ${u[1]} ${cell[1]}`,
    flow: m,
    advice: [l[0], `${l[1]} ${(en ? LOWX_EN : LOWX)[r.low - 1][r.up - 1]}`],
    months,
    facts: [
      `음력 생일: ${r.lunarBirth.y}년 ${r.lunarBirth.leap ? '윤' : ''}${r.lunarBirth.m}월 ${r.lunarBirth.d}일 (한국 나이 ${r.age}세)`,
      `괘 번호 ${r.code} (상괘 ${r.up} · 중괘 ${r.mid} · 하괘 ${r.low}) — 144가지 중 하나`,
      ...(r.lunarBirth.leap ? ['윤달생은 평달로 보고 계산했습니다.'] : []),
      ...(r.dayClamped ? ['그 해 해당 달이 29일까지라 생일을 29일로 보고 계산했습니다.'] : []),
    ],
    note: '토정비결 원전의 괘 만드는 방식(상·중·하괘)을 따라 계산했고, 풀이 글은 용용사주가 오늘 말로 새로 쓴 것입니다. 원전의 시구를 그대로 옮긴 것이 아니며, 재미와 참고용입니다. 시각(태어난 시간)은 계산에 쓰지 않습니다.',
  }
}
