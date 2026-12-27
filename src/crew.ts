/**
 * 우리 무리 지도: 저장된 사람들(나 + 친구)의 사주로
 *  1) 내게 부족한 기운을 채워주는 친구(귀인 Lv)
 *  2) 무리 안에서 맡는 역할
 *  3) 무리 전체의 기운 균형·역할 겹침·부딪히는 짝
 * 을 계산한다. 점수·역할은 재미와 참고용이며 사람의 서열이 아니다.
 * 귀인지도처럼 일간 생극으로 관계 이름을 붙이지 않고, '오행 보완'과 '십성 비중'만 쓴다.
 */
import type { Element, SajuResult } from './engine/types'
import { analyze, ELEMENTS, type Analysis, type Group } from './myeongri'
import { branchKind } from './myeongri/match'

export interface CrewPerson { id: string; name: string; gender: 'M' | 'F'; r: SajuResult; a: Analysis }

export const EL_KO: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
export const EL_EMOJI: Record<Element, string> = { tree: '🌳', fire: '🔥', earth: '⛰️', metal: '⚔️', water: '💧' }
/** 그 기운이 무리에서 하는 일 */
export const EL_DOES: Record<Element, string> = {
  tree: '시작을 밀어주는',
  fire: '분위기를 살리는',
  earth: '중심을 잡아주는',
  metal: '맺고 끊어주는',
  water: '생각을 풀어주는',
}
/** 그 기운이 무리에 없을 때 벌어지는 일 (직설) */
export const EL_MISSING: Record<Element, string> = {
  tree: '새로 뭘 벌이는 사람이 없어요. “이번엔 어디 갈까”를 꺼내는 사람이 늘 같은 한 명이거나, 아무도 없어요.',
  fire: '다들 조용해요. 모여도 각자 폰만 보다 헤어지기 쉬워요.',
  earth: '싸우면 말려줄 사람이 없어요. 서운한 게 쌓여도 풀어줄 중심이 없어요.',
  metal: '결정이 안 나요. 메뉴도 일정도 “아무거나”로 끝나고, 선 넘는 사람이 있어도 말하는 사람이 없어요.',
  water: '눈치와 정보가 부족해요. 누가 상처받았는지, 지금 분위기가 어떤지 늦게 알아채요.',
}
/** 무리에 그 기운이 너무 많을 때 */
export const EL_HEAVY: Record<Element, string> = {
  tree: '다들 자기 계획이 있어서 의견이 갈려요. 한 명이 접어주지 않으면 각자 따로 놀아요.',
  fire: '다 같이 신나서 끝이 없어요. 대신 뒷수습과 계산은 아무도 안 해요.',
  earth: '다들 고집이 세요. 안 움직이는 사람끼리 모이면 모임이 점점 줄어요.',
  metal: '다들 칼 같아서 말이 세요. 농담으로 시작해도 진짜 싸움이 되기 쉬워요.',
  water: '다들 속으로만 생각해요. 말 안 하고 서운해하다가 조용히 멀어져요.',
}

/** 부족한 기운을 채워주는 정도 */
export interface FillInfo { el: Element; lv: 0 | 1 | 2 | 3; ratio: number }
const lvOf = (v: number): 0 | 1 | 2 | 3 => (v >= 0.34 ? 3 : v >= 0.22 ? 2 : v >= 0.12 ? 1 : 0)

/** 내게 필요한 기운 목록(용신·희신·비어 있거나 모자란 기운), 중요한 순서 */
export function needsOf(a: Analysis): Element[] {
  const out: Element[] = []
  const add = (e: Element) => { if (!out.includes(e)) out.push(e) }
  add(a.yongsin.primary)
  for (const e of a.elementStatus.missing) add(e)
  add(a.yongsin.heesin)
  for (const e of a.elementStatus.lack) add(e)
  return out.slice(0, 3)
}

/** me 가 필요한 기운을 other 가 가장 잘 채워주는 한 가지(비슷하면 더 급한 기운 먼저) */
export function bestFill(me: Analysis, other: Analysis): FillInfo {
  const needs = needsOf(me)
  let best: FillInfo = { el: needs[0], lv: lvOf(other.elements[needs[0]]), ratio: other.elements[needs[0]] }
  for (const e of needs.slice(1)) {
    const v = other.elements[e]
    if (lvOf(v) > best.lv) best = { el: e, lv: lvOf(v), ratio: v }
  }
  return best
}
export const fillTitle = (f: FillInfo) => `${EL_EMOJI[f.el]} ${EL_DOES[f.el]} 친구`
export const LV_NAME = ['아직 인연이 얕아요', '귀인 Lv.1', '귀인 Lv.2', '귀인 Lv.3']
export const LV_NOTE = [
  '내게 필요한 기운이 거의 없어요. 대신 편한 사이일 수는 있어요.',
  '필요한 기운을 조금 나눠줘요. 가끔 만나면 숨통이 트이는 사이.',
  '필요한 기운을 꽤 채워줘요. 이 친구 만나고 오면 기운이 달라져요.',
  '내게 모자란 기운이 가득한 사람이에요. 놓치면 아까운 귀인이에요.',
]

/* ───────── 무리 안의 역할 ───────── */
export type RoleKey = 'leader' | 'joker' | 'tank' | 'brain' | 'foodie' | 'listener' | 'myway' | 'geek'
export interface RoleDef { key: RoleKey; emoji: string; male: string; female: string; line: string; trap: string }
export const ROLES: Record<RoleKey, RoleDef> = {
  leader: { key: 'leader', emoji: '👑', male: '암묵적 리더', female: '카리스마 넘치는 친구', line: '말은 안 해도 모임을 잡고 방향을 정해요. 이 친구가 빠지면 약속이 안 잡혀요.', trap: '혼자 다 짊어지다 서운함을 쌓아요. 가끔은 “너도 좀 해”라고 말해줘야 해요.' },
  joker: { key: 'joker', emoji: '🤡', male: '분위기 광대', female: '분위기 메이커', line: '말이 많고 웃겨서 어색한 자리를 살려요. 이 친구 덕에 모임이 모임다워져요.', trap: '웃기느라 진짜 속마음은 안 보여줘요. 혼자 있을 때 제일 조용한 타입이에요.' },
  tank: { key: 'tank', emoji: '🛡️', male: '앞장서는 탱커', female: '총대 메는 친구', line: '싸움이든 계산이든 앞에 서요. 누가 선 넘으면 대신 말해줘요.', trap: '손해를 봐도 참다가 한 번에 터져요. 고맙다는 말을 의외로 못 들어요.' },
  brain: { key: 'brain', emoji: '🧠', male: '제일 공부 잘했던 놈', female: '현명한데 고집 있는 친구', line: '의견이 갈리면 다들 이 친구한테 물어봐요. 아는 게 많고 판단이 정확해요.', trap: '맞는 말을 해도 상대가 상처받는 걸 늦게 알아요. 고집은 덤이에요.' },
  foodie: { key: 'foodie', emoji: '🍜', male: '먹잘알 박사', female: '맛집·약속 장소 담당', line: '이 친구가 없으면 메뉴가 “아무거나”로 끝나요. 장소, 시간, 예약까지 현실 감각이 좋아요.', trap: '기대치가 높아서 별로인 곳에 가면 표정에 다 나와요.' },
  listener: { key: 'listener', emoji: '🫶', male: '다 받아주는 순둥이', female: '안정형 들어주는 친구', line: '얘기를 끝까지 들어주고 싸움을 말려요. 무리의 안전망이에요.', trap: '들어주기만 하다 자기 얘기는 못 꺼내요. 제일 먼저 지치는 사람이기도 해요.' },
  myway: { key: 'myway', emoji: '🧭', male: '마이웨이 한 명', female: '마이웨이 친구', line: '남 눈치 안 보고 자기 페이스로 가요. 이 친구 덕에 무리가 한쪽으로 쏠리지 않아요.', trap: '연락이 끊겨도 본인은 별일 아니라고 생각해요. 서운함을 눈치채지 못해요.' },
  geek: { key: 'geek', emoji: '🎮', male: '한 우물 파는 놈', female: '한 가지에 빠진 친구', line: '게임이든 운동이든 맛집이든 한번 꽂히면 끝까지 가요. 무리의 전문가 한 명이에요.', trap: '관심 없는 주제엔 말수가 줄어요. 대화가 이어지지 않는 순간이 가끔 있어요.' },
}

const g = (a: Analysis, k: Group) => a.groups[k]
/** 사람마다 역할 점수. 가장 높은 역할이 그 사람의 기본 역할 */
export function roleScores(a: Analysis): Record<RoleKey, number> {
  const strong = a.strength.label === '신강' || a.strength.label === '극신강'
  const weak = a.strength.label === '신약' || a.strength.label === '극신약'
  return {
    leader: g(a, '비겁') * 1.1 + g(a, '관성') * 0.5 + (strong ? 0.12 : 0),
    joker: g(a, '식상') * 1.4 + a.elements.fire * 0.4,
    tank: g(a, '관성') * 1.2 + a.elements.metal * 0.5 + (strong ? 0.08 : 0),
    brain: g(a, '인성') * 1.2 + a.elements.water * 0.4,
    foodie: g(a, '재성') * 1.3 + a.elements.earth * 0.3,
    listener: (weak ? 0.2 : 0.05) + g(a, '인성') * 0.5 + a.elements.earth * 0.6 + a.elements.water * 0.2,
    myway: g(a, '비겁') * 0.7 + g(a, '식상') * 0.5 + (strong ? 0 : -0.1),
    geek: g(a, '식상') * 0.7 + a.elements.metal * 0.6 + g(a, '재성') * 0.3,
  }
}
export interface Assigned { person: CrewPerson; role: RoleKey; score: number; dup: boolean }
/** 한 방 안에서 역할을 겹치지 않게 나눠 준다(점수 높은 사람부터 먼저 고름). 못 나누면 dup */
export function assignRoles(people: CrewPerson[]): Assigned[] {
  const all = people.map((p) => ({ p, s: roleScores(p.a) }))
  const pairs: { i: number; k: RoleKey; v: number }[] = []
  all.forEach((x, i) => (Object.keys(x.s) as RoleKey[]).forEach((k) => pairs.push({ i, k, v: x.s[k] })))
  pairs.sort((x, y) => y.v - x.v)
  const used = new Set<RoleKey>(), done = new Map<number, { k: RoleKey; v: number }>()
  for (const q of pairs) { if (done.has(q.i) || used.has(q.k)) continue; done.set(q.i, { k: q.k, v: q.v }); used.add(q.k) }
  const top = (i: number) => (Object.keys(all[i].s) as RoleKey[]).reduce((m, k) => (all[i].s[k] > all[i].s[m] ? k : m), 'leader' as RoleKey)
  return all.map((x, i) => {
    const d = done.get(i)
    const own = top(i)
    return { person: x.p, role: d ? d.k : own, score: d ? d.v : x.s[own], dup: !d }
  })
}
/** 방 분위기가 남자 위주면 남자 무리 이름, 아니면 여자 무리 이름 */
export function roleName(role: RoleKey, male: boolean) { return male ? ROLES[role].male : ROLES[role].female }
export const isMaleRoom = (people: CrewPerson[]) => people.filter((p) => p.gender === 'M').length * 2 >= people.length

/* ───────── 방 전체 ───────── */
export interface Room {
  n: number
  title: string
  next: { at: number; name: string } | null
  mix: Record<Element, number>
  missing: Element[]
  heavy: Element[]
  roles: Assigned[]
  missingRoles: RoleKey[]
  clashes: { a: CrewPerson; b: CrewPerson }[]
  harmonies: { a: CrewPerson; b: CrewPerson }[]
  glue: CrewPerson | null
  verdict: string
}
export const STAGES: { at: number; name: string }[] = [
  { at: 1, name: '첫 인연' }, { at: 3, name: '첫 별자리' }, { at: 5, name: '한 방 사람들' }, { at: 7, name: '단골 무리' }, { at: 10, name: '작은 마을' },
]
export function stageOf(friends: number): { title: string; next: { at: number; name: string } | null } {
  let cur = '혼자 걷는 중'
  for (const s of STAGES) if (friends >= s.at) cur = s.name
  const next = STAGES.find((s) => s.at > friends) ?? null
  return { title: cur, next }
}

export function analyzeRoom(people: CrewPerson[]): Room {
  const n = people.length
  const mix = { tree: 0, fire: 0, earth: 0, metal: 0, water: 0 } as Record<Element, number>
  people.forEach((p) => ELEMENTS.forEach((e) => { mix[e] += p.a.elements[e] / n }))
  const missing = ELEMENTS.filter((e) => mix[e] < 0.1)
  const heavy = ELEMENTS.filter((e) => mix[e] >= 0.34)
  const roles = assignRoles(people)
  const have = new Set(roles.filter((r) => !r.dup).map((r) => r.role))
  const missingRoles = (['leader', 'joker', 'tank', 'listener'] as RoleKey[]).filter((k) => !have.has(k))
  const clashes: Room['clashes'] = [], harmonies: Room['harmonies'] = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const k = branchKind(people[i].r.pillars[1].pillar.branch, people[j].r.pillars[1].pillar.branch)
    if (k === 'clash') clashes.push({ a: people[i], b: people[j] })
    else if (k === 'harmony') harmonies.push({ a: people[i], b: people[j] })
  }
  // 모두와 무난하게 이어주는 사람: 다른 사람 오행 부족분을 가장 많이 채워주는 사람
  let glue: CrewPerson | null = null, gs = 0
  if (n >= 3) people.forEach((p) => {
    const s = people.filter((q) => q !== p).reduce((t, q) => t + bestFill(q.a, p.a).lv, 0)
    if (s > gs) { gs = s; glue = p }
  })
  const st = stageOf(n - 1)
  let verdict = ''
  if (missing.length) verdict = `우리 무리엔 ${EL_EMOJI[missing[0]]} ${EL_KO[missing[0]]} 기운이 없어요. ${EL_MISSING[missing[0]]}`
  else if (heavy.length) verdict = `우리 무리는 ${EL_EMOJI[heavy[0]]} ${EL_KO[heavy[0]]} 기운이 너무 많아요. ${EL_HEAVY[heavy[0]]}`
  else verdict = '기운이 고르게 섞여 있어요. 서로 부족한 걸 채워주는, 오래 가기 좋은 구성이에요.'
  return { n, title: st.title, next: st.next, mix, missing, heavy, roles, missingRoles, clashes, harmonies, glue, verdict }
}

export function personOf(id: string, name: string, gender: 'M' | 'F', r: SajuResult): CrewPerson {
  return { id, name, gender, r, a: analyze(r) }
}
