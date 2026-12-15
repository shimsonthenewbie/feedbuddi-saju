/**
 * 지난 해를 "쉬운 말"로 풀어 쓰기 — 한자·용어 없이, 어느 시기에 어떤 영역이 흔들렸을지와 그때의 대처를 먼저 말한다.
 * 계산 근거(충·형 같은 용어)는 따로 돌려줘서 화면에서 접어 두는 칸에만 쓴다.
 *
 * 주의: 어떤 사주는 특정 달이 "해마다" 부담스럽게 계산된다(원국 글자와 그 달의 글자가 늘 부딪히는 경우).
 * 그런 달을 매년 "이 해에 특히 흔들렸다"고 하면 틀린 말이 되므로,
 *  - 해마다 반복되는 달은 따로 한 번만 알려 주고(usual),
 *  - 해별 카드에는 그해에 평소보다 변화가 컸던 달만 올린다.
 */
import type { SajuResult } from '../engine/types'
import type { Analysis } from './index'
import { yearLuck, type Hit, type Luck } from './timing'

export interface ShakenMonth {
  /** 예: 4월 초부터 약 한 달 */
  when: string
  /** 이 시기에 흔들린 영역 한 줄 */
  text: string
  /** 대처 한 줄 */
  advice: string
  /** 접어 두는 계산 근거 */
  basis: string
  score: number
}
export interface PastYearRead {
  headline: string
  months: ShakenMonth[]
  /** 흔들림이 몰린 영역 이름(많이 겹친 순) */
  areas: string[]
}
export interface UsualMonths {
  /** 해마다 부담이 되풀이되는 달 (예: 4월 초) */
  whens: string[]
  /** 그 달들에 자주 닿는 영역 */
  areas: string[]
}

const NATAL_PAL = ['년주', '월주', '일주', '시주']
const ORDER = ['년주', '월주', '일주', '시주']

const AREA: Record<string, { short: string; advice: string }> = {
  년주: { short: '집안 분위기·어른들과의 관계', advice: '집안일은 바로 결론을 내기보다 한 걸음 물러나서 지켜보는 것이 좋습니다.' },
  월주: { short: '부모·형제 관계나 직장·진로', advice: '가족이나 윗사람과의 일은 감정이 가라앉은 뒤에 이야기하는 것이 좋습니다.' },
  일주: { short: '가까운 사람, 사는 곳, 몸 컨디션', advice: '서운한 말은 아끼고, 이사나 이별 같은 큰 결정은 미루는 것이 좋습니다.' },
  시주: { short: '앞날 계획이나 자녀·후배 관련 일', advice: '새 계획은 서두르지 말고 지금 하는 일부터 점검하는 것이 좋습니다.' },
  대운: { short: '생활 전반', advice: '변화가 큰 시기라 무리한 확장보다 지금 기반을 지키는 것이 좋습니다.' },
  세운: { short: '생활 전반', advice: '변화가 큰 시기라 무리한 확장보다 지금 기반을 지키는 것이 좋습니다.' },
}
const TOPIC: Record<string, string> = { 년주: '집안 분위기', 월주: '부모·형제나 직장', 일주: '가까운 사람', 시주: '앞날 계획', 대운: '생활 전반', 세운: '생활 전반' }

function kindClause(kind: string): string {
  if (kind.startsWith('천극지충')) return '환경이 크게 바뀌기 쉬운 시기'
  if (kind.startsWith('충')) return '변화가 눈에 띄게 찾아오기 쉬운 시기'
  if (kind.startsWith('형')) return '신경 쓸 일이 늘어나기 쉬운 시기'
  if (kind.startsWith('복음')) return '예전과 비슷한 일이 반복되기 쉬운 시기'
  return '오해나 서운함이 생기기 쉬운 시기'
}

const part = (d: number) => (d <= 10 ? '초' : d <= 20 ? '중순' : '말')
function ymd(lk: Luck): [number, number] {
  const [, m, d] = (lk.from ?? '').split('-').map(Number)
  return [m || 0, d || 0]
}

const bad = (h: Hit) => h.effect < 0 || h.kind.startsWith('복음') || h.kind.startsWith('천극')
const natalBad = (lk: Luck) => lk.hits.filter((h) => NATAL_PAL.includes(h.palace) && bad(h))

/* ───────── 해마다 반복되는 달 (사주마다 한 번만 계산해 둔다) ───────── */
interface Base { mean: number[]; usual: UsualMonths }
const cache = new WeakMap<SajuResult, Base>()
function baseOf(r: SajuResult, a: Analysis): Base {
  const hit = cache.get(r)
  if (hit) return hit
  const sums: number[][] = Array.from({ length: 12 }, () => [])
  const pal: Record<string, number>[] = Array.from({ length: 12 }, () => ({}))
  const day: [number, number][] = Array.from({ length: 12 }, () => [0, 0])
  let years = 0
  for (let y = 2000; y <= 2030; y++) {
    const yl = yearLuck(r, a, y, true)
    years++
    yl.months.forEach((m, i) => {
      sums[i].push(m.score)
      day[i] = ymd(m)
      for (const h of natalBad(m)) pal[i][h.palace] = (pal[i][h.palace] ?? 0) + 1
    })
  }
  const mean = sums.map((x) => x.reduce((p, q) => p + q, 0) / x.length)
  const whens: string[] = []
  const areaCnt = new Map<string, number>()
  mean.forEach((m, i) => {
    if (m > -2.5) return
    const [mm, dd] = day[i]
    whens.push(`${mm}월 ${part(dd)}`)
    for (const [p, c] of Object.entries(pal[i])) if (c >= years * 0.6) areaCnt.set(p, (areaCnt.get(p) ?? 0) + 1)
  })
  const areas = Array.from(areaCnt.entries()).sort((p, q) => q[1] - p[1]).map(([p]) => TOPIC[p])
  const b: Base = { mean, usual: { whens: whens.sort((p, q) => parseInt(p) - parseInt(q)), areas: Array.from(new Set(areas)).slice(0, 3) } }
  cache.set(r, b)
  return b
}

export function usualMonths(r: SajuResult, a: Analysis): UsualMonths {
  return baseOf(r, a).usual
}

export function pastYearRead(r: SajuResult, a: Analysis, year: number): PastYearRead {
  const base = baseOf(r, a)
  const yl = yearLuck(r, a, year, true)
  // 평소(해마다 반복되는 정도)보다 눈에 띄게 나빴던 달만 올린다
  const shaken = yl.months
    .map((m, i) => ({ m, dev: m.score - base.mean[i] }))
    .filter((x) => x.m.score <= -1 && x.dev <= -1)
    .sort((p, q) => p.dev - q.dev)
    .slice(0, 3)
    .map((x) => x.m)
    .sort((p, q) => (p.from ?? '').localeCompare(q.from ?? ''))

  const months: ShakenMonth[] = shaken.map((lk) => {
    const hits = natalBad(lk)
    const ranked = [...hits].sort((x, y) => x.effect - y.effect || ORDER.indexOf(x.palace) - ORDER.indexOf(y.palace))
    const pals = Array.from(new Set(ranked.map((h) => h.palace))).sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)).slice(0, 2)
    const labels = pals.length ? pals.map((p) => AREA[p].short) : ['생활 전반']
    const first = ranked[0]
    const [mm, dd] = ymd(lk)
    const yTag = mm === 1 ? '이듬해 ' : ''
    const when = `${yTag}${mm}월 ${part(dd)}부터 약 한 달`
    const text = `${labels.join(' 그리고 ')} 쪽이 ${kindClause(first ? first.kind : '해')}입니다.`
    const advice = AREA[pals[0] ?? '세운'].advice
    const basis = `${lk.ganzi}월 · ` + (ranked.length ? ranked.map((h) => `${h.pair} ${h.kind} (${h.target})`).join(', ') : '월의 기운이 사주와 어긋남') + ` · 점수 ${lk.score}`
    return { when, text, advice, basis, score: lk.score }
  })

  const cnt = new Map<string, number>()
  for (const lk of shaken) for (const h of natalBad(lk)) cnt.set(h.palace, (cnt.get(h.palace) ?? 0) + 1)
  const uniq = Array.from(new Set(Array.from(cnt.entries()).sort((p, q) => q[1] - p[1]).map(([p]) => TOPIC[p]))).slice(0, 2)
  const where = uniq.join(', ')

  let headline: string
  if (months.length && yl.score >= 1) headline = `전체 흐름은 좋은 편이지만, ${where || '생활'} 쪽에서는 평소보다 변화가 많았을 수 있는 해입니다.`
  else if (months.length) headline = `${where || '생활'} 쪽에서 평소보다 변화가 많았을 수 있는 해입니다.`
  else if (yl.score >= 1) headline = '전반적으로 풀리는 흐름이었을 수 있는 해입니다.'
  else headline = '평소와 크게 달라지는 신호는 약한 해입니다.'

  return { headline, months, areas: uniq }
}
