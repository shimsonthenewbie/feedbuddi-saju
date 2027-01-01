/**
 * 지난 해를 "쉬운 말"로 풀어 쓰기 — 한자·용어 없이, 어느 시기에 어떤 영역이 흔들렸을지와 그때의 대처를 먼저 말한다.
 * 계산 근거(충·형 같은 용어)는 따로 돌려줘서 화면에서 접어 두는 칸에만 쓴다.
 *
 * 주의: 어떤 사주는 특정 달이 "해마다" 부담스럽게 계산된다(원국 글자와 그 달의 글자가 늘 부딪히는 경우).
 * 그런 달을 매년 "변화가 특히 컸던 해"고 하면 틀린 말이 되므로,
 *  - 해마다 반복되는 달은 따로 한 번만 알려 주고(usual),
 *  - 해별 카드에는 그해에 평소보다 변화가 컸던 달만 올린다.
 */
import type { SajuResult } from '../engine/types'
import type { Analysis } from './index'
import { yearLuck, type Hit, type Luck } from './timing'
import { GROUP_OF, type Group, type Sipsin } from './index'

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
  년주: { short: '집안 분위기·어른들 관계', advice: '집안일은 성급히 결론 내리기보다 한 걸음 물러나 지켜보세요.' },
  월주: { short: '부모·형제 관계나 직장·진로', advice: '가족이나 윗사람 관련 일은 감정이 가라앉은 뒤 이야기하세요.' },
  일주: { short: '가까운 사람, 사는 곳, 몸 컨디션', advice: '서운한 말은 삼가고, 이사나 이별 같은 큰 선택은 미루세요.' },
  시주: { short: '앞날 계획이나 자녀·후배 관련 일', advice: '새 계획은 서두르지 말고 지금 하던 일부터 돌아보세요.' },
  대운: { short: '생활 전반', advice: '변화가 큰 때이니 무리한 확장보다 지금 기반을 지키세요.' },
  세운: { short: '생활 전반', advice: '변화가 큰 때이니 무리한 확장보다 지금 기반을 지키세요.' },
}
const TOPIC: Record<string, string> = { 년주: '집안 분위기', 월주: '부모·형제나 직장', 일주: '가까운 사람', 시주: '앞날 계획', 대운: '생활 전반', 세운: '생활 전반' }

function kindClause(kind: string): string {
  if (kind.startsWith('천극지충')) return '큰 변화가 한꺼번에 온 때'
  if (kind.startsWith('충')) return '갑자기 달라진 일이 생긴 때'
  if (kind.startsWith('형')) return '신경 쓸 일이 많아진 때'
  if (kind.startsWith('복음')) return '예전과 비슷한 일이 되풀이된 때'
  return '오해나 서운함이 생긴 때'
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
    const text = `${labels.join(', 그리고 ')}에서 ${kindClause(first ? first.kind : '해')}였을 수 있어요.`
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

/** 그해에 들어온 기운이 그 나이에 만들기 쉬운 장면. [스물 전, 스물~서른넷, 서른다섯~쉰넷, 쉰다섯부터] */
const SCENE: Record<Group, [string, string, string, string]> = {
  비겁: ['친구가 세상의 전부였던 때예요. 친한 무리가 바뀌거나, 친구와 비교하면서 속상했던 일이 있었을 수 있어요.', '사람 때문에 웃고 사람 때문에 힘들었던 때예요. 가까운 친구나 동료와 멀어졌거나, 돈을 빌려주고 마음고생을 했을 수 있어요.', '함께하자는 말이 많았던 때예요. 동업이나 형제 사이의 돈 문제, 직장 동료와의 경쟁으로 신경 쓴 일이 있었을 수 있어요.', '형제나 오랜 친구와 얽힌 일이 많았던 때예요. 나눠야 할 돈이나 챙겨야 할 사람이 늘었을 수 있어요.'],
  식상: ['하고 싶은 말이 많고 틀에 갇히기 싫었던 때예요. 어른과 부딪히거나, 푹 빠진 취미가 생겼을 수 있어요.', '새로운 것을 벌이고 싶었던 때예요. 전공이나 일을 바꾸고 싶었거나, 윗사람과 말이 안 통해 답답했을 수 있어요.', '아이 일이나 새 일로 바빴던 때예요. 하던 일에 싫증이 나서 다른 길을 알아봤을 수도 있어요.', '자식 일로 마음을 많이 썼거나, 새로운 취미와 일거리를 시작했을 때예요.'],
  재성: ['집안 형편이나 용돈 문제를 처음으로 크게 느꼈을 수 있는 때예요. 공부보다 다른 데 마음이 갔을 수도 있어요.', '돈을 벌고 쓰는 일이 크게 달라진 때예요. 첫 수입, 이사, 연애처럼 생활이 바뀐 일이 있었을 수 있어요.', '큰돈이 움직인 때예요. 집을 사고팔거나, 벌이가 크게 늘거나 줄어든 일이 있었을 수 있어요.', '재산을 정리하거나 큰돈이 나간 때예요. 집, 자녀 지원, 퇴직과 관련된 결정이 있었을 수 있어요.'],
  관성: ['규칙과 평가가 무거웠던 때예요. 학교를 옮기거나 시험에 눌렸고, 엄한 어른 때문에 힘들었을 수 있어요.', '책임이 갑자기 커진 때예요. 입대, 취업, 승진, 결혼처럼 어른 노릇을 해야 하는 일이 있었을 수 있어요.', '일의 무게가 가장 컸던 때예요. 자리를 옮기거나 중요한 책임을 맡았고, 몸이 신호를 보냈을 수도 있어요.', '맡은 일을 내려놓거나 새로 떠안은 때예요. 퇴직, 집안 어른 노릇, 건강 문제로 생활이 바뀌었을 수 있어요.'],
  인성: ['혼자 생각하는 시간이 많았던 때예요. 공부나 책에 빠졌거나, 돌봐 주는 어른이 바뀌었을 수 있어요.', '배우고 준비하던 때예요. 시험이나 자격 공부를 했거나, 진로를 고민하며 쉬어 갔을 수 있어요.', '문서와 어른 일이 많았던 때예요. 집 계약, 부모님 건강, 새로 배우는 일로 바빴을 수 있어요.', '부모님이나 집 문서와 관련된 일이 있었던 때예요. 조용히 쉬면서 생각이 많았을 수 있어요.'],
}
export function pastScene(r: SajuResult, a: Analysis, year: number, used = new Set<string>()): string {
  const l = yearLuck(r, a, year, false), n = year - r.input.year, k = n < 20 ? 0 : n < 35 ? 1 : n < 55 ? 2 : 3
  const g1 = GROUP_OF[l.branchSipsin as Sipsin], g2 = GROUP_OF[l.stemSipsin as Sipsin]
  return `${SCENE[g1][k]}${g2 !== g1 && !used.has(g2) && used.add(g2) ? ` ${ALSO[g2]}` : ''}`
}
const ALSO: Record<Group, string> = { 비겁: '상반기에는 사람을 만나고 헤어지는 일이 유난히 많았을 거예요.', 식상: '상반기에는 말 때문에 생긴 오해나, 새로 시작한 일이 있었을 거예요.', 재성: '상반기에는 돈 쓸 일이 먼저 찾아왔을 거예요.', 관성: '상반기에는 피할 수 없는 책임이나 평가받는 일이 있었을 거예요.', 인성: '상반기에는 결정을 못 내리고 오래 고민한 일이 있었을 거예요.' }
