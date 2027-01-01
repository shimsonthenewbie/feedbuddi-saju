/**
 * 분야별 좋은 달·조심할 달. 모든 풀이가 이 판정을 함께 쓴다(글끼리 어긋나지 않게).
 * 분야 점수 = 월운 점수(timing.ts) + 그 분야의 별이 들어오는지 + 그 분야 자리(일지·월지 등)가 부딪히거나 합하는지.
 * 전통 해석을 점수로 옮긴 내부 규칙이며, 실제 결과를 예측하거나 보장하지 않는다.
 */
import type { SajuResult } from '../engine/types'
import type { Analysis, Group } from './index'
import { yearLuck, type Luck, type Palace, type YearLuck } from './timing'

export type Field = 'love' | 'money' | 'work' | 'people' | 'body' | 'move' | 'study' | 'all'
export interface MonthPick { m: number; score: number; why: string }
export interface FieldLuck { good: MonthPick[]; bad: MonthPick[]; year: 'up' | 'down' | 'flat' }

const SIPSIN_GROUP: Record<string, Group> = {
  비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성',
}
const PALACE_OF: Record<Field, Palace[]> = { love: ['일주'], money: ['월주'], work: ['월주'], people: ['년주', '일주'], body: ['일주', '월주'], move: ['월주', '년주'], study: ['월주', '시주'], all: [] }
const starsOf = (f: Field, male: boolean): Group[] =>
  f === 'love' ? [male ? '재성' : '관성'] : f === 'money' ? ['재성', '식상'] : f === 'work' ? ['관성', '인성'] : f === 'people' ? ['비겁', '식상'] : f === 'study' ? ['인성', '식상'] : []

const GOOD_WHY: Record<Field, Partial<Record<Group, string>> & { base: string }> = {
  love: { 재성: '이성 인연의 기운이 들어와 만남이 늘기 쉬움', 관성: '이성 인연의 기운이 들어와 관계가 진지해지기 쉬움', 식상: '표현이 자연스러워 호감을 얻기 쉬움', 인성: '마음이 편안해 깊은 대화가 통하기 쉬움', 비겁: '모임과 지인을 통해 인연이 이어지기 쉬움', base: '마음이 안정돼 관계가 편안해지기 쉬움' },
  money: { 재성: '수입이나 거래 이야기가 들어오기 쉬움', 식상: '재주와 아이디어가 수입으로 이어지기 쉬움', 관성: '맡은 일의 성과를 인정받기 쉬움', 인성: '계약과 서류를 차분히 처리하기 좋음', 비겁: '함께하는 사람 덕을 보기 쉬움. 대신 돈의 선은 미리 긋기', base: '지출이 안정돼 모으기 좋음' },
  work: { 관성: '책임 있는 역할이나 제안이 들어오기 쉬움', 인성: '문서·자격·결재가 순조롭기 쉬움', 식상: '실력을 보여 줄 자리가 생기기 쉬움', 재성: '성과가 숫자로 드러나기 쉬움', 비겁: '동료의 도움을 받기 쉬움', base: '일의 흐름이 안정되기 쉬움' },
  people: { 비겁: '친구와 동료가 힘이 되기 쉬움', 식상: '말이 잘 통해 새로운 사람과 친해지기 쉬움', 인성: '윗사람의 도움을 받기 쉬움', 관성: '믿을 만한 사람을 소개받기 쉬움', 재성: '서로 도움이 되는 만남이 생기기 쉬움', base: '관계가 편안해지기 쉬움' },
  body: { base: '몸과 마음의 부담이 비교적 가벼움' },
  move: { base: '환경을 바꿔도 적응하기 비교적 수월함' },
  study: { 인성: '이해와 암기가 잘 붙기 쉬움', 식상: '배운 것을 풀어내는 힘이 살아나기 쉬움', base: '집중을 유지하기 비교적 수월함' },
  all: { base: '전체 흐름이 비교적 받쳐 줌' },
}
const BAD_WHY: Record<Field, { hit: string; heavy: string }> = {
  love: { hit: '가까운 사이에서 말다툼이나 엇갈림이 생기기 쉬움', heavy: '마음의 여유가 줄어 서운함이 커지기 쉬움' },
  money: { hit: '일 쪽 변화로 예상 밖의 지출이 생기기 쉬움', heavy: '들어올 돈이 늦어지거나 지출이 커지기 쉬움' },
  work: { hit: '맡은 일이나 자리에 변화가 생기기 쉬움', heavy: '일이 몰리고 결과가 늦어지기 쉬움' },
  people: { hit: '가까운 사람과 오해가 생기기 쉬움', heavy: '부탁과 약속이 부담으로 돌아오기 쉬움' },
  body: { hit: '생활 리듬이 흔들려 피로가 쌓이기 쉬움', heavy: '무리한 일정의 여파가 몸으로 오기 쉬움' },
  move: { hit: '갑작스러운 일정 변경이 생기기 쉬움', heavy: '준비가 덜 된 이동은 비용이 커지기 쉬움' },
  study: { hit: '계획이 틀어져 공부 흐름이 끊기기 쉬움', heavy: '의욕이 떨어져 진도가 밀리기 쉬움' },
  all: { hit: '계획이 바뀌거나 부딪힘이 생기기 쉬움', heavy: '일이 겹쳐 부담이 커지기 쉬움' },
}

const cache = new WeakMap<SajuResult, Map<number, YearLuck>>()
function luckOf(r: SajuResult, a: Analysis, y: number): YearLuck {
  let c = cache.get(r); if (!c) { c = new Map(); cache.set(r, c) }
  let v = c.get(y); if (!v) { v = yearLuck(r, a, y, true); c.set(y, v) }
  return v
}
/** 양력 1~12월 순서의 월운. 1월은 전년도 마지막 절기 달이다. */
export function calendarMonths(r: SajuResult, a: Analysis, y: number): { m: number; luck: Luck }[] {
  const prev = luckOf(r, a, y - 1).months, cur = luckOf(r, a, y).months
  return [{ m: 1, luck: prev[11] }, ...cur.slice(0, 11).map((luck, i) => ({ m: i + 2, luck }))]
}
const palaceSum = (l: Luck, f: Field) => l.hits.filter((h) => PALACE_OF[f].includes(h.palace)).reduce((s, h) => s + h.effect, 0)

const avgCache = new WeakMap<SajuResult, Map<number, number>>()
/** 그 사람의 열두 해(앞 6·뒤 5)를 평균 낸 값과의 차이. 원점수는 부딪힘을 더 크게 세어 거의 모두에게 나쁜 해로 나오므로, 본인의 다른 해와 견준다 */
function yearDiff(r: SajuResult, a: Analysis, y: number): number {
  let c = avgCache.get(r); if (!c) { c = new Map(); avgCache.set(r, c) }
  let v = c.get(y); if (v === undefined) { const at = (k: number) => yearLuck(r, a, k, false).score; let t = 0; for (let k = y - 6; k < y + 6; k++) t += at(k); v = at(y) - t / 12; c.set(y, v) }
  return v
}
export function yearTone(r: SajuResult, a: Analysis, y: number): 'up' | 'down' | 'flat' {
  const s = yearDiff(r, a, y)
  return s >= 1.2 ? 'up' : s <= -1.4 ? 'down' : 'flat'
}

export function fieldLuck(r: SajuResult, a: Analysis, y: number, f: Field): FieldLuck {
  const stars = starsOf(f, r.input.gender === 'M')
  const rows = calendarMonths(r, a, y).map(({ m, luck }) => {
    const gs = [SIPSIN_GROUP[luck.stemSipsin], SIPSIN_GROUP[luck.branchSipsin]].filter(Boolean)
    const star = gs.find((g) => stars.includes(g))
    const pal = palaceSum(luck, f)
    const score = Math.round((luck.score + (star ? 0.8 : 0) + pal * 0.8) * 10) / 10
    const g = star ?? gs.find((x) => GOOD_WHY[f][x])
    return { m, score, base: luck.score, good: (g && GOOD_WHY[f][g]) || GOOD_WHY[f].base, bad: pal <= -0.3 ? BAD_WHY[f].hit : BAD_WHY[f].heavy }
  })
  const by = (xs: MonthPick[]) => xs.sort((p, q) => p.m - q.m)
  const good = rows.filter((x) => x.score >= 0.5 && x.base > -1).sort((p, q) => q.score - p.score).slice(0, 3).map((x) => ({ m: x.m, score: x.score, why: x.good }))
  const bad = rows.filter((x) => x.score <= -1).sort((p, q) => p.score - q.score).slice(0, 3).map((x) => ({ m: x.m, score: x.score, why: x.bad }))
  return { good: by(good), bad: by(bad), year: fieldTone(r, a, y, f, rows.reduce((s, x) => s + x.score, 0) / 12) }
}
/** 그 분야의 한 해 판정. 해 전체 흐름 + 그 분야의 별이 반가운 기운으로 오는지 + 그 분야 자리의 합·충 + 열두 달 평균 */
function fieldTone(r: SajuResult, a: Analysis, y: number, f: Field, mean: number): 'up' | 'down' | 'flat' {
  if (f === 'all') return yearTone(r, a, y)
  const l = luckOf(r, a, y), main = starsOf(f, r.input.gender === 'M')[0]
  const fav = (x: string) => (x === '용신' || x === '희신' ? 1 : x === '기신' || x === '구신' ? -1 : 0.3)
  const star = (SIPSIN_GROUP[l.stemSipsin] === main ? fav(l.stemRole) : 0) + (SIPSIN_GROUP[l.branchSipsin] === main ? fav(l.branchRole) : 0)
  const s = yearDiff(r, a, y) * 0.3 + star * 0.9 + (palaceSum(l, f) + 0.25) * 0.9 + (mean + 1.1) * 0.6 + (main ? 0 : 0.3)
  return s >= 0.55 ? 'up' : s <= -0.55 ? 'down' : 'flat'
}

export const monthList = (p: MonthPick[]) => p.map((x) => x.m + '월').join(', ')
/** 가장 점수가 높은(낮은) 달 */
export const topMonth = (p: MonthPick[], dir: 1 | -1 = 1): MonthPick | undefined => [...p].sort((x, y) => dir * (y.score - x.score))[0]
/** 이유가 같은 달은 한 줄로 묶는다 */
export const monthLines = (p: MonthPick[]) => [...new Set(p.map((x) => x.why))].map((w) => `${p.filter((x) => x.why === w).map((x) => x.m + '월').join('·')}: ${w}`)

/** 받침에 맞는 조사. 예: josa('쇠','이에요/예요') → '쇠예요' */
export function josa(w: string, pair: '이에요/예요' | '을/를' | '과/와' | '이라/라' | '은/는' | '이/가'): string {
  const [a, b] = pair.split('/')
  const c = w.replace(/[)"'”’\s]+$/, '').slice(-1).charCodeAt(0)
  const has = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 !== 0 : false
  return w + (has ? a : b)
}

/** 달의 이유를 완성된 문장(마침표 없음)으로 바꾼다 */
export const whySentence = (w: string) => w.replace('. 대신 돈의 선은 미리 긋기', '').replace(/기 쉬움$/, '기 쉬워요').replace(/하기 좋음$/, '하기 좋아요').replace(/기 좋음$/, '기 좋아요').replace(/가벼움$/, '가벼워요').replace(/수월함$/, '수월해요').replace(/받쳐 줌$/, '받쳐 줘요')
