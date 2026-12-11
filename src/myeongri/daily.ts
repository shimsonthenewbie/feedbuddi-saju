/**
 * 오늘의 운세 엔진 (언어 무관)
 *
 * 계산 결과는 숫자·키(key)로만 돌려준다. 실제 문장은 src/i18n/daily/<언어>.ts 의 문구 풀에서 고른다.
 * 그래서 15개 언어로 늘려도 계산은 한 번만 쓰고, 문구만 추가하면 된다.
 * 별점은 "이 사람의 최근 ±30일 분포" 안에서의 상대 위치로 매겨, 사람마다 비슷하게 분포한다(항상 같은 점수가 나오지 않도록).
 */
import type { Element, SajuResult } from '../engine/types'
import { STEM_INFO } from '../engine/constants'
import { getTwelveMeteor } from '../engine/saju'
import { GROUP_OF, roleOf, type Analysis, type Group, type Role } from './index'
import { dayLuck, type Luck } from './timing'

export type CatKey = 'love' | 'money' | 'work' | 'health'
export const CATS: CatKey[] = ['love', 'money', 'work', 'health']
export type ThemeKey =
  | 'bijeon' | 'geopjae' | 'siksin' | 'sanggwan' | 'pyeonjae' | 'jeongjae' | 'pyeongwan' | 'jeonggwan' | 'pyeonin' | 'jeongin'
export type EventKey = 'clash_day' | 'harmony_day' | 'repeat' | 'clash_month' | 'compose' | null

export interface DailyFortune {
  date: string
  dayGanzi: string
  /** 총운 1~5 (이 사람 기준 상대) */
  stars: 1 | 2 | 3 | 4 | 5
  /** 분야별 1~5 */
  cats: Record<CatKey, 1 | 2 | 3 | 4 | 5>
  /** 오늘 간지가 나에게 어떤 십성인지 → 기본 주제 문구 */
  theme: ThemeKey
  /** 일지 충·합 등 특별한 일 → 있으면 주제 문구 앞에 덧붙임 */
  event: EventKey
  /** 문구 풀에서 변형을 고르는 숫자 (날짜·사람 고정) */
  seed: number
  /** 가장 좋은 분야 / 신중할 분야 (없으면 null) */
  best: CatKey | null
  care: CatKey | null
  lucky: { element: Element; number: number; direction: 'E' | 'S' | 'C' | 'W' | 'N'; color: 'green' | 'red' | 'yellow' | 'white' | 'blue' }
  /** 디버그용 근거 */
  score: number
}

const SIGN: Record<Role, number> = { 용신: 2, 희신: 1, 한신: 0, 구신: -1, 기신: -2 }
const NUM: Record<Element, number[]> = { tree: [3, 8], fire: [2, 7], earth: [5, 10], metal: [4, 9], water: [1, 6] }
const DIR: Record<Element, DailyFortune['lucky']['direction']> = { tree: 'E', fire: 'S', earth: 'C', metal: 'W', water: 'N' }
const COLOR: Record<Element, DailyFortune['lucky']['color']> = { tree: 'green', fire: 'red', earth: 'yellow', metal: 'white', water: 'blue' }
const THEME: Record<string, ThemeKey> = {
  비견: 'bijeon', 겁재: 'geopjae', 식신: 'siksin', 상관: 'sanggwan', 편재: 'pyeonjae', 정재: 'jeongjae',
  편관: 'pyeongwan', 정관: 'jeonggwan', 편인: 'pyeonin', 정인: 'jeongin',
}

export function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`


/**
 * 점수를 내는 기준(2026-12 변경): 예전에는 "용신·희신이 들어오면 좋다"는 한 가지 잣대(용신 판정이 틀리면 점수 전체가 틀어짐)에 기댔다.
 * 이제는 전통 일진 풀이처럼 세 가지를 따로 본 뒤 더한다.
 *  ① 오늘 일진의 천간·지지가 내 일간에게 어떤 십성인가 — 내 사주가 강한지 약한지에 따라 좋고 나쁨이 갈린다
 *  ② 오늘 지지가 내 일간에게 어떤 12운성인가 (장생·건록·제왕은 힘이 붙고, 병·사·절은 힘이 빠진다)
 *  ③ 오늘 일진과 내 원국·대운·세운의 충·합·형 (궁위 가중치 포함, 기존 계산 그대로)
 */
export type Fav = 'strong' | 'weak' | 'mid'
export const favSide = (a: Analysis): Fav => (a.strength.label === '신강' || a.strength.label === '극신강' ? 'strong' : a.strength.label === '신약' || a.strength.label === '극신약' ? 'weak' : 'mid')
export const SIP_FAV: Record<Fav, Record<string, number>> = {
  strong: { 비견: -0.8, 겁재: -1.0, 식신: 0.6, 상관: 0.2, 편재: 1.0, 정재: 1.2, 편관: 0.4, 정관: 0.8, 편인: -0.4, 정인: -0.6 },
  weak: { 비견: 0.8, 겁재: 0.6, 식신: -0.2, 상관: -0.6, 편재: -0.6, 정재: -0.4, 편관: -1.0, 정관: -0.4, 편인: 1.0, 정인: 1.2 },
  mid: { 비견: 0, 겁재: -0.4, 식신: 0.5, 상관: -0.2, 편재: 0.3, 정재: 0.6, 편관: -0.3, 정관: 0.6, 편인: 0, 정인: 0.5 },
}
export const UNS_FAV: Record<string, number> = { 長生: 0.8, 沐浴: -0.2, 冠帶: 0.6, 乾祿: 1.0, 帝旺: 0.8, 衰: -0.2, 病: -0.6, 死: -0.8, 墓: -0.4, 絶: -0.8, 胎: 0.2, 養: 0.4 }
export function methodParts(a: Analysis, L: Luck) {
  const side = favSide(a)
  const stemStr = SIP_FAV[side][L.stemSipsin] ?? 0
  const branchStr = SIP_FAV[side][L.branchSipsin] ?? 0
  const uns = UNS_FAV[getTwelveMeteor(a.dayStem, L.ganzi[1])] ?? 0
  // 하루 운에서는 "오늘 지지가 내 일지(나 자신·배우자·건강 자리)와 어떻게 만나는가"가 가장 크게 체감된다.
  // 일주에 닿는 충·합·해·원진·형은 다른 궁위보다 2.5배로 본다(계획이 틀어지고, 약속이 밀리고, 사소한 일이 자꾸 생기는 날은 대개 여기서 나온다).
  const mine = L.hits.filter((h) => h.palace === '일주').reduce((s, h) => s + h.effect, 0)
  const others = L.hits.filter((h) => h.palace !== '일주').reduce((s, h) => s + h.effect, 0)
  const hits = others + mine * 2.5
  return { stemStr, branchStr, uns, hits, total: stemStr * 0.8 + branchStr * 1.2 + uns * 1.0 + hits }
}
const favOfGroup = (side: Fav, g: Group): number => (side === 'strong' ? (g === '비겁' || g === '인성' ? -1 : 1) : side === 'weak' ? (g === '비겁' || g === '인성' ? 1 : -1) : g === '비겁' ? 0 : 0.5)

export interface Raw { total: number; cats: Record<CatKey, number>; luck: Luck }

function rawForNew(r: SajuResult, a: Analysis, date: Date): Raw {
  const L = dayLuck(r, a, date)
  const grp = (sip: string): Group => GROUP_OF[sip as keyof typeof GROUP_OF]
  const g1 = grp(L.stemSipsin)
  const g2 = grp(L.branchSipsin)
  const side = favSide(a)
  const m = methodParts(a, L)
  // 그 주제(십성 묶음)가 오늘 들어왔을 때, 내 사주에 이로운지(+) 부담인지(-)
  const w = (g: Group): number => (g1 === g ? favOfGroup(side, g) * 1.3 * 0.8 : 0) + (g2 === g ? favOfGroup(side, g) * 1.3 * 1.2 : 0)
  const hitSum = (palaces: string[]) => L.hits.filter((h) => palaces.includes(h.palace)).reduce((s, h) => s + h.effect, 0)
  const loveGroup: Group = r.input.gender === 'M' ? '재성' : '관성'
  const base = m.total * 0.5
  return {
    luck: L,
    total: m.total,
    cats: {
      love: base + w(loveGroup) + hitSum(['일주']) * 1.2 + (g1 === '식상' || g2 === '식상' ? 0.2 : 0),
      money: base + w('재성') + w('식상') * 0.4 + hitSum(['월주']) * 0.5,
      work: base + w('관성') + w('인성') * 0.4 + w('식상') * 0.3 + hitSum(['월주']) * 0.8,
      health: base + hitSum(['일주', '시주']) * 0.8 + (favOfGroup(side, g1) + favOfGroup(side, g2)) * 0.25 + m.uns * 0.6,
    },
  }
}

function rawForOld(r: SajuResult, a: Analysis, date: Date): Raw {
  const L = dayLuck(r, a, date)
  const grp = (sip: string): Group => GROUP_OF[sip as keyof typeof GROUP_OF]
  const g1 = grp(L.stemSipsin)
  const g2 = grp(L.branchSipsin)
  const w = (g: Group): number => (g1 === g ? SIGN[L.stemRole] * 0.8 : 0) + (g2 === g ? SIGN[L.branchRole] * 1.2 : 0)
  const hitSum = (palaces: string[]) => L.hits.filter((h) => palaces.includes(h.palace)).reduce((s, h) => s + h.effect, 0)
  const loveGroup: Group = r.input.gender === 'M' ? '재성' : '관성'
  const base = L.score * 0.5
  return {
    luck: L,
    total: L.score,
    cats: {
      love: base + w(loveGroup) + hitSum(['일주']) * 1.2 + (g1 === '식상' || g2 === '식상' ? 0.2 : 0),
      money: base + w('재성') + w('식상') * 0.4 + hitSum(['월주']) * 0.5,
      work: base + w('관성') + w('인성') * 0.4 + w('식상') * 0.3 + hitSum(['월주']) * 0.8,
      health: base + hitSum(['일주', '시주']) * 0.8 + (SIGN[L.stemRole] + SIGN[L.branchRole]) * 0.25,
    },
  }
}


/** 계산 방식: 'new'(일진 십성+12운성+충합) / 'old'(용신 기준, 2026-12-10 이전 방식). 주소 뒤에 ?calc=old 를 붙이면 예전 방식으로 본다. */
export type CalcMode = 'new' | 'old'
export function calcMode(): CalcMode {
  try {
    const q = new URLSearchParams(location.search).get('calc')
    if (q === 'old' || q === 'new') { localStorage.setItem('fb-saju-calc', q); return q }
    return localStorage.getItem('fb-saju-calc') === 'old' ? 'old' : 'new'
  } catch { return 'new' }
}
export function rawFor(r: SajuResult, a: Analysis, date: Date): Raw {
  return calcMode() === 'old' ? rawForOld(r, a, date) : rawForNew(r, a, date)
}

export function pct(sorted: number[], v: number): number {
  let n = 0
  for (const x of sorted) if (x < v) n++
  return n / Math.max(1, sorted.length - 1)
}
const toStar = (p: number): 1 | 2 | 3 | 4 | 5 => (p < 0.05 ? 1 : p < 0.25 ? 2 : p < 0.7 ? 3 : p < 0.92 ? 4 : 5)

const WINDOW = 30

export function dailyFortune(r: SajuResult, a: Analysis, date: Date): DailyFortune {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const raws: Raw[] = []
  let me!: Raw
  for (let i = -WINDOW; i <= WINDOW; i++) {
    const d = new Date(day)
    d.setDate(d.getDate() + i)
    const x = rawFor(r, a, d)
    raws.push(x)
    if (i === 0) me = x
  }
  const totals = raws.map((x) => x.total).sort((p, q) => p - q)
  const stars = toStar(pct(totals, me.total))
  const cats = {} as DailyFortune['cats']
  const ps = {} as Record<CatKey, number>
  for (const c of CATS) {
    const sorted = raws.map((x) => x.cats[c]).sort((p, q) => p - q)
    ps[c] = pct(sorted, me.cats[c])
    cats[c] = toStar(ps[c])
  }
  const sortedCats = [...CATS].sort((p, q) => ps[q] - ps[p])
  const best = ps[sortedCats[0]] >= 0.7 ? sortedCats[0] : null
  const care = ps[sortedCats[3]] <= 0.25 && sortedCats[3] !== best ? sortedCats[3] : null

  const L = me.luck
  const dayBranchHit = L.hits.find((h) => h.palace === '일주' && h.target === '일지')
  let event: EventKey = null
  if (L.hits.some((h) => h.kind.startsWith('복음'))) event = 'repeat'
  else if (dayBranchHit && dayBranchHit.kind.startsWith('충')) event = 'clash_day'
  else if (dayBranchHit && dayBranchHit.kind.startsWith('합')) event = 'harmony_day'
  else if (L.hits.some((h) => h.kind.startsWith('삼합') || h.kind.startsWith('방합'))) event = 'compose'
  else if (L.hits.some((h) => h.palace === '월주' && h.kind.startsWith('충'))) event = 'clash_month'

  const seed = hash(`${iso(day)}|${a.dayStem}|${r.pillars[1].pillar.branch}`)
  const el = seed % 2 === 0 ? a.yongsin.primary : a.yongsin.heesin
  const lucky = { element: el, number: NUM[el][(seed >>> 3) % 2], direction: DIR[el], color: COLOR[el] }
  void STEM_INFO; void roleOf
  return {
    date: iso(day), dayGanzi: L.ganzi, stars, cats, theme: THEME[L.stemSipsin], event, seed, best, care, lucky, score: me.total,
  }
}
