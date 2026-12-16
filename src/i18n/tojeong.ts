/**
 * 토정비결 풀이 글. 괘(상·중·하) 숫자 구조에 맞춰 용용사주가 직접 새로 쓴 문장이다.
 * (원전의 시구를 옮긴 것이 아님 — 원전 방식의 "괘 계산"만 따르고, 풀이는 오늘 말로 풀어 쓴다.)
 * 같은 괘면 언제나 같은 글이 나온다.
 */
import type { TojeongResult } from '../myeongri/tojeong'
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
const SEASON = ['', '새해 첫 달,', '입춘 무렵,', '봄이 오는 달,', '꽃 피는 달,', '초여름,', '한여름 문턱,', '무더운 달,', '더위가 꺾이는 달,', '가을 문턱,', '단풍 드는 달,', '찬 바람 부는 달,', '한 해 끝자락,']
const MONTH_LINES: Record<'good' | 'mid' | 'care', Array<[string, string]>> = {
  good: [
    ['반가운 소식이 찾아오기 쉬운 달입니다.', '미뤄 둔 연락이나 제안을 이 달에 꺼내 보는 것이 좋습니다.'],
    ['하던 일이 순조롭게 풀릴 수 있습니다.', '속도를 내도 좋은 달입니다. 중요한 일을 이 달에 두는 것이 좋습니다.'],
    ['사람 인연에서 힘이 실리는 달입니다.', '모임이나 소개에 나가 보는 것이 좋습니다. 인연이 일로 이어지기 쉽습니다.'],
    ['노력한 만큼 인정받을 가능성이 높습니다.', '결과물을 눈에 보이게 정리해 내보이는 것이 좋습니다.'],
    ['마음이 가벼워지기 쉬운 달입니다.', '새로운 일을 시작하기에 부담이 적은 편입니다.'],
  ],
  mid: [
    ['큰 변화 없이 평온하게 지나갈 수 있습니다.', '일상 리듬을 지키는 것이 가장 좋은 선택이 될 수 있습니다.'],
    ['해야 할 일을 차근차근 해 나가기 좋은 달입니다.', '미뤄 둔 정리와 점검을 하기에 알맞은 시기입니다.'],
    ['큰 기복 없이 지나가는 경향이 있습니다.', '다음 달을 위한 준비에 힘을 써 보는 것이 좋습니다.'],
    ['작은 일들이 차곡차곡 쌓이기 쉽습니다.', '사소한 약속부터 성실히 지켜 나가는 것이 좋습니다.'],
    ['조용하지만 속은 단단해지는 흐름입니다.', '공부나 기술 같은 눈에 안 띄는 투자에 어울리는 시기입니다.'],
  ],
  care: [
    ['말이 엇갈리기 쉬운 달입니다.', '중요한 이야기는 글로 남기고, 감정이 올라올 때는 하루 뒤에 답하는 것이 좋습니다.'],
    ['몸이 먼저 지쳐요.', '일정을 줄이고 잠을 우선하는 것이 좋습니다. 큰 결정은 다음 달로 미루는 편이 안전합니다.'],
    ['돈이 새기 쉬운 달입니다.', '충동구매와 보증·빌려주기는 피하는 것이 좋습니다.'],
    ['뜻대로 안 되더라도 조급해하지 않는 것이 좋습니다.', '막힌 일은 잠시 두고 다른 길을 찾아보는 것이 좋습니다.'],
    ['사람 사이에서 오해가 생길 수 있습니다.', '확인되지 않은 말은 믿지도 옮기지도 않는 것이 좋습니다.'],
  ],
}

export interface TojeongMonth { n: number; tone: 'good' | 'mid' | 'care'; label: string; line: string; tip: string }
export interface TojeongView {
  title: string
  code: string
  summary: string
  flow: [string, string]
  advice: [string, string]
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
    const [line, tip] = (en ? MONTH_LINES_EN : MONTH_LINES)[tone][((h >>> 8) + used[tone]++) % 5] // 같은 종류 달이 연달아 같은 문장이 되지 않게 돌려 씀
    months.push({ n, tone, label: (en ? LABEL_EN : LABEL)[tone], line: `${(en ? SEASON_EN : SEASON)[n]} ${line}`, tip })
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
    title: `${r.year}년 ${r.yearGanji}년 토정비결`,
    code: r.code,
    summary: `${cell[0]} — ${cell[1]}`,
    flow: m,
    advice: [l[0], `${l[1]} ${(en ? LOWX_EN : LOWX)[r.low - 1][r.up - 1]}`],
    months,
    facts: [
      `한 해의 큰 주제: ${u[0]} — ${u[1]}`,
      `음력 생일: ${r.lunarBirth.y}년 ${r.lunarBirth.leap ? '윤' : ''}${r.lunarBirth.m}월 ${r.lunarBirth.d}일 (한국 나이 ${r.age}세)`,
      `괘 번호 ${r.code} (상괘 ${r.up} · 중괘 ${r.mid} · 하괘 ${r.low}) — 144가지 중 하나`,
      ...(r.lunarBirth.leap ? ['윤달생은 평달로 보고 계산했습니다.'] : []),
      ...(r.dayClamped ? ['그 해 해당 달이 29일까지라 생일을 29일로 보고 계산했습니다.'] : []),
    ],
    note: '토정비결 원전의 괘 만드는 방식(상·중·하괘)을 따라 계산했고, 풀이 글은 용용사주가 오늘 말로 새로 쓴 것입니다. 원전의 시구를 그대로 옮긴 것이 아니며, 재미와 참고용입니다. 시각(태어난 시간)은 계산에 쓰지 않습니다.',
  }
}
