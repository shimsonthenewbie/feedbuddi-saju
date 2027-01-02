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
  return cs.map((c) => ({ ...c, title: toNextYear(c.title), paras: c.paras.map(toNextYear), list: c.list?.map(toNextYear) }))
}
const toNextYear = (t: string) => t.replace(/올해는(?=[^.“”]*(?:해예요|해란다|고요하구나|드는구나))/g, '내년은').replace(/올해는/g, '내년에는').replace(/올해 가장/g, '내년에 가장').replace(/올해(가|를|와)?/g, (_, q) => '내년' + (({ 가: '이', 를: '을', 와: '과' } as Record<string, string>)[q] ?? ''))
/** 다음 해를 미리 볼 때: 지난해 → 올해, 올해 → 내년 */
export const toNext = (t: string) => toNextYear(t.replace(/지난해|작년/g, '\u0001')).replace(/\u0001/g, '올해')

export interface Scene { me: string; season: string; foot: string; rich: Element; rare: Element }
export function scene(r: SajuResult, a: Analysis): Scene {
  const es = (Object.keys(a.elements) as Element[]).sort((p, q) => a.elements[q] - a.elements[p])
  return { me: STEM_PIC[a.dayStem], season: SEASON[r.pillars[2].pillar.branch], foot: `${BR_PIC[r.pillars[1].pillar.branch]}, ${BR_ANI[r.pillars[1].pillar.branch]}`, rich: es[0], rare: es[4] }
}
/** 태어난 날의 글자가 말하는 사람됨. [보통, 높임말] */
const PERSON: Record<string, [string, string]> = {
  甲: ['곧게 자란 큰 나무 같은 사람이에요. 한번 마음먹으면 끝까지 밀고 가고, 굽히거나 아쉬운 소리를 하는 걸 힘들어해요.', '곧게 자란 큰 나무 같은 분이에요. 한번 마음먹으면 끝까지 해내시고, 아쉬운 소리는 좀처럼 안 하세요.'],
  乙: ['어디서든 뿌리내리는 풀꽃 같은 사람이에요. 겉으로는 부드러워 보여도 속에는 끈기가 있어서, 힘든 일을 겪고도 다시 일어설 줄 알아요.', '어디서든 뿌리내리는 풀꽃 같은 분이에요. 겉으로는 부드러우셔도 속은 강하셔서, 힘든 고비를 넘기고 다시 일어서신 적이 있으실 거예요.'],
  丙: ['한낮의 해처럼 환한 사람이에요. 기쁘거나 서운한 마음이 얼굴에 금방 드러나고, 아끼는 사람에게는 아낌없이 베풀어요. 그렇게 다른 사람을 챙기고 집에 돌아와서야 내가 얼마나 지쳤는지 알아차려요.', '한낮의 해처럼 환한 분이에요. 주변 사람에게 아낌없이 베푸시고, 정작 지친 건 내색하지 않으세요.'],
  丁: ['어두운 방을 밝히는 등불 같은 사람이에요. 조용해 보여도 마음이 따뜻하고, 남의 기분을 금방 알아채요. 그만큼 상처도 오래 가요.', '어두운 방을 밝히는 등불 같은 분이에요. 말없이 남을 살피시고, 서운한 일은 혼자 오래 담아 두세요.'],
  戊: ['큰 산 같은 사람이에요. 웬만한 일에는 흔들리지 않아서 힘든 일이 생기면 주변 사람들이 먼저 찾아와 기대요. 다만 한번 마음을 정하고 나면 생각을 바꾸는 데 시간이 오래 걸려요.', '큰 산 같은 분이에요. 웬만한 일에는 흔들리지 않아 식구들이 기대고, 한번 정하신 건 잘 안 바꾸세요.'],
  己: ['무엇이든 길러 내는 밭 같은 사람이에요. 남의 사정을 잘 들어주고 잘 챙겨요. 그러다 내 일은 늘 맨 뒤로 밀려요.', '무엇이든 길러 내는 밭 같은 분이에요. 식구들한테 필요한 건 미리미리 챙기시면서 정작 본인 일은 늘 맨 뒤로 미루세요.'],
  庚: ['단단한 쇠 같은 사람이에요. 옳고 그른 게 분명하고 한번 한 말은 지켜요. 속은 정이 많은데 말투 때문에 차갑다는 오해를 받아요.', '단단한 쇠 같은 분이에요. 옳고 그른 게 분명하고 한번 하신 말은 꼭 지키세요. 정이 많은데 표현은 서투르세요.'],
  辛: ['잘 닦은 보석 같은 사람이에요. 깔끔하고 눈이 높아서 아무거나 고르지 않아요. 남이 툭 던진 말 한마디가 오래 남아요.', '잘 닦은 보석 같은 분이에요. 매사에 깔끔하시고 사람을 대할 때도 예의를 잘 지키세요. 겉으로 내색은 안 하셔도 남이 무심코 건넨 말 한마디에 오래 마음이 쓰이실 때가 있어요.'],
  壬: ['넓은 강 같은 사람이에요. 생각의 폭이 넓고 사람을 가리지 않아요. 한곳에 오래 매여 같은 일만 되풀이하면 답답해서 새로운 곳에 가 보고 싶은 마음이 커져요.', '넓은 강 같은 분이에요. 생각이 열려 있으시고 나이나 형편을 따지지 않고 사람들과 두루 어울리세요. 집에만 오래 계시면 답답해하세요.'],
  癸: ['소리 없이 땅을 적시는 비 같은 사람이에요. 눈치가 빠르고 속이 깊어요. 걱정을 말로 안 하고 혼자 안고 있는 편이에요.', '소리 없이 땅을 적시는 비 같은 분이에요. 속이 깊고 남의 마음을 헤아리는 데도 빠르세요. 걱정이 있어도 자식들까지 마음 쓸까 봐 좀처럼 말씀을 꺼내지 않으세요.'],
}
/** 어떤 사람인지 쉬운 말로. who는 읽는 사람을 부르는 말 */
export function sceneLine(r: SajuResult, a: Analysis, who = '당신'): string {
  return `사주에서 ${josa(who, '은/는')} ${who === '이 아이' ? PERSON[a.dayStem][0].replace('사람이에요', '아이예요') : PERSON[a.dayStem][who === '부모님' ? 1 : 0]}`
}
const RICH: Record<Group, string> = {
  비겁: '타고난 장점 가운데 가장 돋보이는 건 어려운 일을 내 힘으로 견뎌 내는 뚝심이에요. 남에게 아쉬운 소리를 하기가 싫어서 여럿이 나눠 할 일도 혼자 해내려고 해요.',
  식상: '타고난 재주 가운데 가장 돋보이는 건 말솜씨와 손재주예요. 좋은 생각이 떠오르면 누군가에게 설명해 주거나 내 손으로 직접 만들어 보여 줘야 속이 시원해요.',
  재성: '타고난 장점 가운데 가장 돋보이는 건 살림을 꾸려 가는 현실 감각이에요. 같은 돈과 시간을 들여도 어떤 일은 남는 게 있고 어떤 일은 손해인지 금방 알아봐요.',
  관성: '타고난 장점 가운데 가장 돋보이는 건 책임감이에요. 한번 맡은 일은 힘들어도 끝까지 해내고, 내 사정 때문에 남에게 폐를 끼치는 걸 무척 어려워해요.',
  인성: '타고난 장점 가운데 가장 돋보이는 건 한 가지를 깊이 생각하는 힘이에요. 무슨 일이든 궁금한 점을 하나씩 짚어 가며 충분히 알아보고 나서야 마음이 놓여요.',
}
const RARE: Record<Group, string> = {
  비겁: '반대로 아쉬운 건 힘든 날 마음 놓고 기댈 사람이 적다는 거예요. 속사정을 털어놓을 곳이 마땅치 않아 괜찮은 척하다가 혼자 지치는 날이 있어요.',
  식상: '반대로 가장 어려워하는 건 속마음을 말로 꺼내는 일이에요. 서운해도 아무렇지 않은 듯 지나가니 가까운 사람조차 내 마음이 상한 줄 모를 때가 많아요.',
  재성: '반대로 가장 서툰 건 애쓴 만큼 내 몫을 챙기는 일이에요. 남이 부탁한 일은 정성껏 해 주고도 막상 일한 값을 이야기할 때는 들인 수고보다 적게 부르기 쉬워요.',
  관성: '반대로 하루를 어떻게 보낼지 스스로 정하고 그대로 지키는 일은 조금 어려워해요. 정해진 약속이 없는 날에는 하루가 금방 흐트러져요.',
  인성: '반대로 가장 부족한 건 마음 놓고 쉬면서 내 기운을 되찾을 시간이에요. 그동안 다른 사람의 사정은 살뜰히 살폈어도 정작 내가 지쳤을 때는 그만큼 보살핌을 받지 못한 날이 많았어요.',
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
/** 그 시기가 좋거나 조심스러운 까닭: 걸리는 자리(0시 1일 2월 3해)가 있으면 k, 꼭 필요한 기운이면 need, 아니면 들어오는 기운 g. 가까운 자리(날→달→해→시)부터 본다. */
export function whyKey(r: SajuResult, a: Analysis, gz: string, mood: 'good' | 'bad'): { k?: number; clash?: boolean; need?: boolean; g: Group } {
  const [s, b] = [...gz], el = STEM_INFO[mainStemOf(b)].element as Element, g = groupOfEl(a, el)
  const rows = [1, 2, 3, 0].map((k) => has(r).find((x) => x.k === k)).filter(Boolean) as { s: string; b: string; k: number }[]
  const hit = rows.find((x) => (mood === 'good' ? GOOD.includes(branchKind(b, x.b)) && x.b !== b : HIT.includes(branchKind(b, x.b))))
  return { k: hit?.k, clash: !!hit && branchKind(b, hit.b) === 'clash', need: mood === 'good' && (el === a.yongsin.primary || STEM_INFO[s].element === a.yongsin.primary), g }
}
/** 까닭을 생활에서 생길 일로 말한다 */
function why(r: SajuResult, a: Analysis, gz: string, when: string, mood: 'good' | 'bad'): string {
  const { k, clash, need, g } = whyKey(r, a, gz, mood), w = josa(when, '은/는')
  if (k !== undefined) return `${w} 사주에서 ${josa(SEAT[k], '을/를')} 뜻하는 자리가 ${mood === 'good' ? '편안해지는' : clash ? '크게 흔들리는' : '조금 불편해지는'} 때라, ${(mood === 'good' ? SEAT_UP : SEAT_DN)[k]}.`
  if (need) return `${w} 이 사주에 가장 필요한 ${EL[a.yongsin.primary]}의 기운이 들어오는 때라, 평소보다 힘을 덜 들여도 일이 풀리기 쉬워요.`
  return `${when}에는 ${(mood === 'good' ? EASE : HEAVY)[g]}.`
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
