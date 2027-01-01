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
/** 태어난 날의 글자가 말하는 사람됨. [보통, 높임말] */
const PERSON: Record<string, [string, string]> = {
  甲: ['곧게 자란 큰 나무 같은 사람이에요. 한번 마음먹으면 끝까지 밀고 가고, 굽히거나 아쉬운 소리를 하는 걸 힘들어해요.', '곧게 자란 큰 나무 같은 분이에요. 한번 마음먹으면 끝까지 해내시고, 아쉬운 소리는 좀처럼 안 하세요.'],
  乙: ['어디서든 뿌리내리는 풀꽃 같은 사람이에요. 겉은 부드러운데 속은 질겨서, 힘든 일을 겪어도 결국 다시 일어나요.', '어디서든 뿌리내리는 풀꽃 같은 분이에요. 겉은 부드러우셔도 속은 강해서, 힘든 일을 겪고도 늘 다시 일어나셨을 거예요.'],
  丙: ['한낮의 해처럼 환한 사람이에요. 속을 잘 못 숨기고, 내 사람에게는 아낌없이 퍼 줘요. 그러고 집에 오면 혼자 지쳐요.', '한낮의 해처럼 환한 분이에요. 주변 사람에게 아낌없이 베푸시고, 정작 지친 건 내색하지 않으세요.'],
  丁: ['어두운 방을 밝히는 등불 같은 사람이에요. 조용해 보여도 마음이 따뜻하고, 남의 기분을 금방 알아채요. 그만큼 상처도 오래 가요.', '어두운 방을 밝히는 등불 같은 분이에요. 말없이 남을 살피시고, 서운한 일은 혼자 오래 담아 두세요.'],
  戊: ['큰 산 같은 사람이에요. 웬만한 일에는 흔들리지 않아서 사람들이 기대 와요. 대신 마음을 바꾸는 데는 시간이 오래 걸려요.', '큰 산 같은 분이에요. 웬만한 일에는 흔들리지 않아 식구들이 기대고, 한번 정하신 건 잘 안 바꾸세요.'],
  己: ['무엇이든 길러 내는 밭 같은 사람이에요. 남의 사정을 잘 들어주고 잘 챙겨요. 그러다 내 일은 늘 맨 뒤로 밀려요.', '무엇이든 길러 내는 밭 같은 분이에요. 식구들 챙기느라 당신 일은 늘 맨 뒤로 미루세요.'],
  庚: ['단단한 쇠 같은 사람이에요. 옳고 그른 게 분명하고 한번 한 말은 지켜요. 속은 정이 많은데 말투 때문에 차갑다는 오해를 받아요.', '단단한 쇠 같은 분이에요. 옳고 그른 게 분명하고 한번 하신 말은 꼭 지키세요. 정이 많은데 표현은 서투르세요.'],
  辛: ['잘 닦은 보석 같은 사람이에요. 깔끔하고 눈이 높아서 아무거나 고르지 않아요. 남이 툭 던진 말 한마디가 오래 남아요.', '잘 닦은 보석 같은 분이에요. 깔끔하고 경우가 바르세요. 겉으로 내색은 안 하셔도 말 한마디에 마음을 다치세요.'],
  壬: ['넓은 강 같은 사람이에요. 생각이 크고 사람을 가리지 않아요. 가만히 묶여 있으면 답답해서 병이 나요.', '넓은 강 같은 분이에요. 생각이 트이고 사람을 가리지 않으세요. 집에만 계시면 답답해하세요.'],
  癸: ['소리 없이 땅을 적시는 비 같은 사람이에요. 눈치가 빠르고 속이 깊어요. 걱정을 말로 안 하고 혼자 안고 있는 편이에요.', '소리 없이 땅을 적시는 비 같은 분이에요. 속이 깊고 눈치가 빠르세요. 걱정이 있어도 자식에게 말씀을 안 하세요.'],
}
/** 어떤 사람인지 쉬운 말로. who는 읽는 사람을 부르는 말 */
export function sceneLine(r: SajuResult, a: Analysis, who = '당신'): string {
  return `사주에서 ${josa(who, '은/는')} ${who === '이 아이' ? PERSON[a.dayStem][0].replace('사람이에요', '아이예요') : PERSON[a.dayStem][who === '부모님' ? 1 : 0]}`
}
const RICH: Record<Group, string> = {
  비겁: '타고난 것 가운데 가장 넉넉한 것은 내 힘으로 버티는 뚝심이에요. 남에게 손 벌리기 싫어서 혼자 다 해내려고 해요.',
  식상: '타고난 것 가운데 가장 넉넉한 것은 말솜씨와 손재주예요. 무엇이든 꺼내 보이고 해 보여야 속이 시원해요.',
  재성: '타고난 것 가운데 가장 넉넉한 것은 살림을 꾸리는 현실 감각이에요. 무엇이 남고 무엇이 손해인지 남보다 빨리 알아봐요.',
  관성: '타고난 것 가운데 가장 넉넉한 것은 책임감이에요. 맡은 일은 힘들어도 끝내고, 남에게 폐 끼치는 걸 못 견뎌요.',
  인성: '타고난 것 가운데 가장 넉넉한 것은 깊은 생각이에요. 무슨 일이든 충분히 알아보고 나서야 마음이 놓여요.',
}
const RARE: Record<Group, string> = {
  비겁: '반대로 가장 부족한 것은 내 편이에요. 힘들 때 털어놓을 사람이 적어서, 괜찮은 척하다 지치는 날이 있어요.',
  식상: '반대로 가장 부족한 것은 속마음을 꺼내는 일이에요. 서운해도 말을 안 하니 가까운 사람도 몰라요.',
  재성: '반대로 가장 부족한 것은 내 몫을 챙기는 일이에요. 고생은 많이 하고 값은 적게 받기 쉬워요.',
  관성: '반대로 가장 부족한 것은 나를 붙잡아 주는 틀이에요. 정해진 시간표가 없으면 하루가 금방 흐트러져요.',
  인성: '반대로 가장 부족한 것은 쉬면서 채우는 시간이에요. 남을 돌보는 만큼 돌봄을 받지는 못해 왔어요.',
}
/** 타고난 것 가운데 넉넉한 것과 부족한 것 */
export function balanceLine(r: SajuResult, a: Analysis): string {
  const s = scene(r, a)
  return `${RICH[groupOfEl(a, s.rich)]} ${RARE[groupOfEl(a, s.rare)]}`
}

const GOOD: RelKind[] = ['harmony', 'half'], HIT: RelKind[] = ['clash', 'punish', 'harm', 'break']
/** 사주의 네 자리가 뜻하는 것(0시 1일 2월 3해) */
export const SEAT = ['아랫사람과 앞으로의 계획', '나 자신과 집안', '하는 일과 부모·형제', '웃어른과 바깥 사람들']
const SEAT_UP = ['미뤄 둔 계획이 다시 움직이고 아랫사람에게서 반가운 말을 듣기 쉬워요', '집안이 편안하고 몸과 마음에 여유가 생기기 쉬워요', '하던 일이 매끄럽게 이어지고 가족이 힘을 보태 주기 쉬워요', '오랜만에 연락 온 사람이나 웃어른에게서 도움을 받기 쉬워요']
const SEAT_DN = ['세워 둔 계획이 바뀌거나 아랫사람 일로 마음 쓸 일이 생기기 쉬워요', '쉽게 피곤해지고 집에서 사소한 말이 커지기 쉬워요', '하던 일이 갑자기 바뀌거나 가족 일로 바빠지기 쉬워요', '바깥 사람과 말이 엇갈리거나 약속이 어그러지기 쉬워요']
/** 들어오는 기운이 왜 반갑거나 버거운지를 생활에서 생길 일로 말한다. 가까운 자리(날→달→해→시)부터 본다. */
function why(r: SajuResult, a: Analysis, gz: string, when: string, mood: 'good' | 'bad'): string {
  const [s, b] = [...gz], el = STEM_INFO[mainStemOf(b)].element as Element
  const rows = [1, 2, 3, 0].map((k) => has(r).find((x) => x.k === k)).filter(Boolean) as { s: string; b: string; k: number }[]
  const w = josa(when, '은/는')
  if (mood === 'good') {
    const j = rows.find((x) => GOOD.includes(branchKind(b, x.b)) && x.b !== b)
    if (j) return `${w} 사주에서 ${josa(SEAT[j.k], '을/를')} 뜻하는 자리가 편안해지는 때라, ${SEAT_UP[j.k]}.`
    if (el === a.yongsin.primary || STEM_INFO[s].element === a.yongsin.primary) return `${w} 이 사주에 가장 필요한 ${EL[a.yongsin.primary]}의 기운이 들어오는 때라, 평소보다 힘을 덜 들여도 일이 풀리기 쉬워요.`
    return `${when}에는 ${EASE[groupOfEl(a, el)]}.`
  }
  const h = rows.find((x) => HIT.includes(branchKind(b, x.b)))
  if (h) return `${w} 사주에서 ${josa(SEAT[h.k], '을/를')} 뜻하는 자리가 ${branchKind(b, h.b) === 'clash' ? '크게 흔들리는' : '조금 불편해지는'} 때라, ${SEAT_DN[h.k]}.`
  return `${when}에는 ${HEAVY[groupOfEl(a, el)]}.`
}
const COUNT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟']
/** 어떤 역할의 글자가 몇 개 있는지. name은 '돈을 뜻하는 글자'처럼 쓴다 */
export function spotsLine(r: SajuResult, a: Analysis, g: Group, name: string): string {
  const el = (Object.keys(EL) as Element[]).find((e) => groupOfEl(a, e) === g)!
  const xs = has(r), n = xs.reduce((c, x) => c + (x.k !== 1 && STEM_INFO[x.s].element === el ? 1 : 0) + (STEM_INFO[mainStemOf(x.b)].element === el ? 1 : 0), 0)
  const all = xs.length === 4 ? '여덟' : '여섯'
  return n ? `사주 ${all} 글자 가운데 ${josa(name, '이/가')} ${COUNT[n]} 있어요.${n >= 3 ? ' 고르게 나뉘면 한두 개씩이니 많은 편이에요.' : ''}` : `사주 ${all} 글자 가운데 ${josa(name, '은/는')} 겉으로 보이지 않아요.`
}
export function monthWhy(r: SajuResult, a: Analysis, y: number, m: number, mood: 'good' | 'bad'): string {
  return why(r, a, calendarMonths(r, a, y)[m - 1].luck.ganzi, `${m}월`, mood)
}
export const yearWhy = (r: SajuResult, a: Analysis, y: number, mood: 'good' | 'bad') => why(r, a, yearLuck(r, a, y, false).ganzi, `${y}년`, mood)
