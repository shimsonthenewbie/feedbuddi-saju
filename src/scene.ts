/** 여덟 글자를 한 폭의 풍경으로 옮기고, 달·해가 왜 좋고 나쁜지를 글자의 만남으로 설명한다. 모든 풀이 글이 근거를 댈 때 쓴다. */
import type { Element, SajuResult } from './engine/types'
import { STEM_INFO } from './engine/constants'
import { CTRL, GEN, GROUP_OF, mainStemOf, sipsinOf, type Analysis, type Group } from './myeongri'
import { branchKind, type RelKind } from './myeongri/match'
import { calendarMonths, josa } from './myeongri/fieldLuck'
import { yearLuck } from './myeongri/timing'

export const STEM_PIC: Record<string, string> = { 甲: '큰 나무', 乙: '덩굴과 풀꽃', 丙: '한낮의 해', 丁: '밤을 밝히는 등불', 戊: '큰 산', 己: '일구어 놓은 밭', 庚: '단단한 무쇠', 辛: '잘 닦인 보석', 壬: '넓은 강', 癸: '소리 없이 내리는 비' }
export const BR_PIC: Record<string, string> = { 子: '한겨울 밤의 물', 丑: '물기 머금은 겨울 흙', 寅: '이른 봄의 큰 나무', 卯: '봄날의 풀', 辰: '물기 있는 봄 흙', 巳: '초여름의 불', 午: '한여름의 불', 未: '한여름의 마른 흙', 申: '초가을의 쇠', 酉: '한가을의 맑은 쇠', 戌: '메마른 늦가을 흙', 亥: '초겨울의 물' }
export const BR_ANI: Record<string, string> = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' }
const SEASON: Record<string, string> = { 寅: '바람 끝이 아직 찬 이른 봄', 卯: '풀이 한창 올라오는 봄', 辰: '비가 땅을 적시는 늦봄', 巳: '볕이 뜨거워지기 시작한 초여름', 午: '해가 가장 높이 뜨는 한여름', 未: '땅이 바싹 마르는 늦여름', 申: '첫 서늘한 바람이 부는 초가을', 酉: '하늘이 높고 맑은 한가을', 戌: '낙엽이 마르는 늦가을', 亥: '첫 얼음이 어는 초겨울', 子: '밤이 가장 긴 한겨울', 丑: '땅이 꽁꽁 언 늦겨울' }
export const EL: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
/** 다섯 역할을 사람 사는 말로 */
export const ROLE: Record<Group, string> = { 비겁: '나와 닮은 사람들', 식상: '말과 재주', 재성: '돈과 생활', 관성: '책임과 약속', 인성: '배움과 보살핌' }
/** 그 사람의 성격을 말할 때 쓰는 말 */
export const NATURE: Record<Group, string> = { 비겁: '고집과 승부욕', 식상: '말과 재주', 재성: '현실 감각', 관성: '책임감', 인성: '깊은 생각' }
const EASE: Record<Group, string> = { 비겁: '내 편이 되어 줄 사람이 늘어요', 식상: '말과 재주가 살아나요', 재성: '돈과 생활이 풀리기 시작해요', 관성: '맡은 일이 자리를 잡아요', 인성: '배움과 도움이 따라와요' }
const HEAVY: Record<Group, string> = { 비겁: '사람들 사이에서 부딪히는 일이 늘어요', 식상: '말이 생각보다 앞서 나가요', 재성: '돈 나갈 일과 챙길 일이 겹쳐요', 관성: '맡은 일의 무게가 커져요', 인성: '생각이 많아져 몸이 안 움직여요' }
const SPOT = ['태어난 시', '태어난 날', '태어난 달', '태어난 해']

export const groupOfEl = (a: Analysis, e: Element): Group => (e === a.dayElement ? '비겁' : GEN[a.dayElement] === e ? '식상' : CTRL[a.dayElement] === e ? '재성' : CTRL[e] === a.dayElement ? '관성' : '인성')
/** 어떤 자리(0시 1일 2월 3해) 아래 글자가 나에게 어떤 역할인지 */
export const seatGroup = (r: SajuResult, a: Analysis, k: number): Group => GROUP_OF[sipsinOf(a.dayStem, mainStemOf(r.pillars[k].pillar.branch))]
const has = (r: SajuResult) => r.pillars.map((q, k) => ({ s: q.pillar.stem, b: q.pillar.branch, k })).filter((x) => !(x.k === 0 && r.input.unknownTime))

/** 다루는 해가 다음 해면 '올해'를 '내년'으로 바꿔 읽는 사람이 헷갈리지 않게 한다 */
export function yearWord<T extends { title: string; paras: string[]; list?: string[] }>(cs: T[], y: number, now: Date): T[] {
  if (y !== now.getFullYear() + 1) return cs
  const f = (t: string) => t.replace(/올해는(?=[^.“”]*(?:해예요|해란다|고요하구나|드는구나))/g, '내년은').replace(/올해는/g, '내년에는').replace(/올해 가장/g, '내년에 가장').replace(/올해(가|를|와)?/g, (_, q) => '내년' + (({ 가: '이', 를: '을', 와: '과' } as Record<string, string>)[q] ?? ''))
  return cs.map((c) => ({ ...c, title: f(c.title), paras: c.paras.map(f), list: c.list?.map(f) }))
}

export interface Scene { me: string; season: string; foot: string; rich: Element; rare: Element }
export function scene(r: SajuResult, a: Analysis): Scene {
  const es = (Object.keys(a.elements) as Element[]).sort((p, q) => a.elements[q] - a.elements[p])
  return { me: STEM_PIC[a.dayStem], season: SEASON[r.pillars[2].pillar.branch], foot: `${BR_PIC[r.pillars[1].pillar.branch]}, ${BR_ANI[r.pillars[1].pillar.branch]}`, rich: es[0], rare: es[4] }
}
/** 풍경 두 문장. who는 읽는 사람을 부르는 말 */
export function sceneLine(r: SajuResult, a: Analysis, who = '당신'): string {
  const s = scene(r, a), polite = who === '부모님'
  return `${josa(who, '은/는')} ${s.season}에 ${polite ? '태어나신' : '태어난'} ${josa(s.me, '이에요/예요')}. 바로 발밑에는 ${josa(s.foot, '이/가')} 있어요.`
}
export function balanceLine(r: SajuResult, a: Analysis): string {
  const s = scene(r, a), g = groupOfEl(a, s.rich), q = groupOfEl(a, s.rare), zero = a.elements[s.rare] < 0.03
  return `여덟 글자에서 가장 많은 것은 ${EL[s.rich]}이고, 가장 적은 것은 ${josa(EL[s.rare], '이에요/예요')}${zero ? '. 겉으로는 거의 보이지 않을 만큼 적어요' : ''}. 여기서 ${josa(EL[s.rich], '은/는')} ${josa(ROLE[g], '을/를')}, ${josa(EL[s.rare], '은/는')} ${josa(ROLE[q], '을/를')} 뜻해요.`
}

const GOOD: RelKind[] = ['harmony', 'half'], HIT: RelKind[] = ['clash', 'punish', 'harm', 'break']
/** 들어오는 두 글자가 왜 반갑거나 버거운지 한 문장. 앞쪽 자리일수록 가까운 자리(날→달→해→시)부터 본다. */
function why(r: SajuResult, a: Analysis, gz: string, when: string, mood: 'good' | 'bad'): string {
  const [s, b] = [...gz], el = STEM_INFO[mainStemOf(b)].element as Element
  const rows = [1, 2, 3, 0].map((k) => has(r).find((x) => x.k === k)).filter(Boolean) as { s: string; b: string; k: number }[]
  const ani = BR_ANI[b]
  if (mood === 'good') {
    const j = rows.find((x) => GOOD.includes(branchKind(b, x.b)) && x.b !== b)
    if (j) return `${when}에 들어오는 ${josa(ani, '이/가')} ${SPOT[j.k]}의 ${josa(BR_ANI[j.b], '과/와')} 손을 잡아요.`
    if (el === a.yongsin.primary) return `${when}에는 이 사주가 가장 반기는 ${josa(EL[el], '이/가')} 들어와요.`
    if (STEM_INFO[s].element === a.yongsin.primary) return `${when}에는 이 사주가 가장 반기는 ${josa(EL[a.yongsin.primary], '이/가')} 하늘에 떠요.`
    return `${when}에는 ${josa(BR_PIC[b], '이/가')} 들어와요. ${EASE[groupOfEl(a, el)]}.`
  }
  const h = rows.find((x) => HIT.includes(branchKind(b, x.b)))
  if (h) return `${when}에 들어오는 ${josa(ani, '이/가')} ${SPOT[h.k]}의 ${josa(BR_ANI[h.b], '과/와')} ${branchKind(b, h.b) === 'clash' ? '정면으로 부딪혀요' : '사이가 껄끄러워요'}.`
  const d = rows.find((x) => x.b === b)
  if (d) return `${when}에는 ${SPOT[d.k]}에 이미 있는 ${josa(ani, '이/가')} 한 번 더 들어와 한쪽으로 기울어요.`
  return `${when}에는 ${josa(BR_PIC[b], '이/가')} 들어와요. ${HEAVY[groupOfEl(a, el)]}.`
}
/** 어떤 역할의 글자가 어느 자리에 몇 개 있는지. 주제마다 다른 첫머리를 만든다 */
export function spotsLine(r: SajuResult, a: Analysis, g: Group, name: string): string {
  const el = (Object.keys(EL) as Element[]).find((e) => groupOfEl(a, e) === g)!
  const at = has(r).flatMap((x) => [...(x.k !== 1 && STEM_INFO[x.s].element === el ? [`${SPOT[x.k]} 위`] : []), ...(STEM_INFO[mainStemOf(x.b)].element === el ? [`${SPOT[x.k]} 아래`] : [])])
  return at.length ? `이 사주에서 ${josa(name, '은/는')} ${josa(EL[el], '이에요/예요')}. 여덟 글자 가운데 ${at.join(', ')}에 ${at.length > 1 ? `모두 ${at.length}개` : '하나'} 있어요.` : `이 사주에서 ${josa(name, '은/는')} ${EL[el]}인데, 겉으로 드러난 여덟 글자에는 보이지 않아요.`
}
export function monthWhy(r: SajuResult, a: Analysis, y: number, m: number, mood: 'good' | 'bad'): string {
  return why(r, a, calendarMonths(r, a, y)[m - 1].luck.ganzi, `${m}월`, mood)
}
export const yearWhy = (r: SajuResult, a: Analysis, y: number, mood: 'good' | 'bad') => why(r, a, yearLuck(r, a, y, false).ganzi, `${y}년`, mood)
