/**
 * 내 사주와 잘 맞는 MBTI (재미용).
 * MBTI와 사주는 서로 다른 체계라 과학적 대응 관계는 없다.
 * 여기서는 "성향의 기질을 오행으로 가늠한 값"을 "내게 잘 맞는 기운·부담되는 기운"과 견줘서 점수를 낸다.
 * 환산표와 글은 용용사주가 새로 정한 것이다.
 */
import type { Element } from '../engine/types'
import { roleOf, type Analysis, type Role } from './index'

const ELS: Element[] = ['tree', 'fire', 'earth', 'metal', 'water']
export const EL_KO: Record<Element, string> = { tree: '목(木)', fire: '화(火)', earth: '토(土)', metal: '금(金)', water: '수(水)' }
const EL_FEEL: Record<Element, string> = { tree: '뻗어 나가는 성장', fire: '열정과 표현', earth: '안정과 현실감', metal: '원칙과 결단', water: '유연함과 깊은 생각' }

type V = Record<Element, number>
const v = (tree: number, fire: number, earth: number, metal: number, water: number): V => ({ tree, fire, earth, metal, water })
/** 글자 하나가 더하는 오행 기질(어림값) */
const LETTER: Record<string, V> = {
  E: v(0.5, 1, 0, 0, 0), I: v(0, 0, 0.5, 0, 1),
  N: v(1, 0, 0, 0, 0.5), S: v(0, 0, 1, 0.5, 0),
  T: v(0, 0, 0, 1, 0.5), F: v(0, 0.7, 0.3, 0, 0.3),
  J: v(0, 0, 0.6, 0.6, 0), P: v(0.6, 0, 0, 0, 0.6),
}
export const TYPES: Record<string, string> = {
  INTJ: '멀리 내다보고 계획부터 세우는 성향', INTP: '혼자 파고들며 원리를 따지는 성향', ENTJ: '목표를 정하면 밀고 나가는 성향', ENTP: '새 아이디어로 흐름을 바꾸는 성향',
  INFJ: '조용하지만 속이 깊고 신념이 굳은 성향', INFP: '가치관이 뚜렷한 감성 성향', ENFJ: '사람을 챙기며 이끌어 가는 성향', ENFP: '열정과 호기심으로 사람을 끄는 성향',
  ISTJ: '약속과 원칙을 지키는 성실한 성향', ISFJ: '묵묵히 챙겨 주는 든든한 성향', ESTJ: '규칙과 실행으로 판을 움직이는 성향', ESFJ: '분위기와 사람을 살뜰히 챙기는 성향',
  ISTP: '말보다 손으로 풀어 내는 담백한 성향', ISFP: '조용히 제 감각대로 사는 부드러운 성향', ESTP: '일단 부딪혀 보는 행동파', ESFP: '현장을 즐기는 분위기 메이커',
}
const profileOf = (t: string): V => {
  const o = v(0, 0, 0, 0, 0)
  for (const ch of t) for (const e of ELS) o[e] += LETTER[ch][e]
  const sum = ELS.reduce((s, e) => s + o[e], 0)
  for (const e of ELS) o[e] /= sum
  return o
}
const ROLE_W: Record<Role, number> = { 용신: 2, 희신: 1.2, 한신: 0, 구신: -0.8, 기신: -1.5 }

export interface MbtiRead { type: string; line: string; score: number; reason: string }
export interface MbtiOut { best: MbtiRead[]; worst: MbtiRead[]; yong: string; careEl: string; head: string }

const WANT: Record<Element, string> = { tree: '새로운 일을 함께 시작해 주는', fire: '밝고 따뜻하게 마음을 표현하는', earth: '한결같고 믿음직한', metal: '분명하게 정리해 주는', water: '조용히 들어 주고 깊이 이해하는' }
const HEAVY: Record<Element, string> = { tree: '계속 새 일을 벌이는', fire: '감정이 크고 빠른', earth: '좀처럼 바꾸지 않는', metal: '옳고 그름을 세게 따지는', water: '속마음을 잘 안 보여 주는' }
const GOOD_WHY: Record<string, string> = {
  INTJ: '내가 흔들릴 때 큰 그림을 보여 주는 사람이에요. 말은 적어도 한마디가 정확해요. 고민이 길어지면 이 사람에게 먼저 물어보세요.', INTP: '내가 당연하게 여긴 것에 “왜?”를 던져 주는 사람이에요. 같이 이야기하면 생각이 넓어져요. 답을 재촉하지만 않으면 오래가요.', ENTJ: '망설이는 나를 앞에서 끌어 주는 사람이에요. 일을 같이 하면 속도가 달라져요. 대신 쉬는 날은 내가 정하세요.', ENTP: '지루한 하루에 재미를 가져오는 사람이에요. 막힌 일도 다른 길로 풀어 줘요. 약속 시간만 미리 정해 두면 편해요.',
  INFJ: '말하지 않은 마음까지 알아채는 사람이에요. 속 이야기를 꺼내기 좋아요. 들어 준 만큼 나도 안부를 먼저 물어 주세요.', INFP: '내 편이 되어 마음을 들어 주는 사람이에요. 지친 날 같이 있으면 숨이 쉬어져요. 가벼운 말도 오래 기억하니 다정하게 말하세요.', ENFJ: '내 장점을 먼저 알아보고 북돋아 주는 사람이에요. 사람들 사이에서 나를 편하게 해 줘요. 고맙다는 말을 자주 하면 더 좋아져요.', ENFP: '조용한 내 생활에 바람을 넣어 주는 사람이에요. 혼자라면 안 갔을 곳에 데려가요. 쉬고 싶은 날은 솔직하게 말하세요.',
  ISTJ: '말한 것은 지키는 사람이에요. 약속이 어긋나 마음 졸일 일이 없어요. 계획을 미리 알려 주면 이 사람도 편해해요.', ISFJ: '말없이 챙겨 주는 사람이에요. 내가 놓친 것을 조용히 메워 줘요. 당연하게 여기지 말고 꼭 알아봐 주세요.', ESTJ: '흩어진 일을 단번에 정리해 주는 사람이에요. 결정이 어려울 때 같이 있으면 든든해요. 내 사정은 숨기지 말고 먼저 말하세요.', ESFJ: '밥은 먹었는지부터 묻는 사람이에요. 곁에 있으면 생활이 따뜻해져요. 모임이 많으니 둘만의 시간도 따로 정하세요.',
  ISTP: '말보다 손으로 도와주는 사람이에요. 고장 난 것도, 꼬인 일도 담담하게 풀어요. 대답이 짧아도 화난 게 아니에요.', ISFP: '나를 바꾸려 하지 않는 사람이에요. 같이 조용히 있어도 어색하지 않아요. 싫은 일을 말 못 하니 먼저 물어봐 주세요.', ESTP: '생각만 하던 일을 바로 해 보게 만드는 사람이에요. 같이 있으면 몸이 가벼워져요. 돈 쓰는 일만 미리 정해 두세요.', ESFP: '같이 있는 시간을 즐겁게 만드는 사람이에요. 무거운 기분을 금방 털어 줘요. 진지한 이야기는 밥 먹은 뒤에 꺼내세요.',
}
const HARD_WHY: Record<string, string> = {
  INTJ: '답이 정해진 사람처럼 느껴져 말을 꺼내기 어려울 수 있어요. 결론부터 묻지 말고 “어떻게 생각해?”로 시작해 보세요.', INTP: '내 감정보다 이유를 먼저 따져서 서운할 수 있어요. “들어만 줘”라고 미리 말하면 달라져요.', ENTJ: '속도가 빨라 끌려가는 기분이 들 수 있어요. 바로 답하지 말고 하루만 시간을 달라고 하세요.', ENTP: '말이 자꾸 바뀌어 정신이 없을 수 있어요. 중요한 약속은 글로 남기면 편해요.',
  INFJ: '속마음을 늦게 말해서 갑자기 멀어진 듯 느껴질 수 있어요. 가끔 “요즘 괜찮아?” 하고 먼저 물어보세요.', INFP: '가벼운 말에도 마음을 다칠 수 있어요. 고칠 점보다 좋았던 점을 먼저 말하세요.', ENFJ: '챙겨 주는 마음이 때로는 부담이 될 수 있어요. 고맙지만 혼자 해 보겠다고 부드럽게 말하세요.', ENFP: '계획이 자주 바뀌고 새 일을 계속 벌여서 따라가다 지칠 수 있어요. 같이 할 일은 한 달에 한두 가지만 정하세요.',
  ISTJ: '규칙을 바꾸기 싫어해서 답답할 수 있어요. 갑자기 말하지 말고 며칠 전에 미리 알려 주세요.', ISFJ: '싫다는 말을 안 해서 나중에 한꺼번에 터질 수 있어요. 괜찮다고 해도 한 번 더 물어보세요.', ESTJ: '맞고 틀림을 바로 말해서 혼나는 기분이 들 수 있어요. 말투 말고 내용만 골라 들으세요.', ESFJ: '연락과 관심을 많이 바라서 버거울 수 있어요. 답이 늦는 날은 미리 말해 두세요.',
  ISTP: '혼자만의 시간이 길어서 마음이 없나 싶을 수 있어요. 캐묻지 말고 만날 날만 정하세요.', ISFP: '갈등을 피하려고 말없이 물러날 수 있어요. 급하게 결론을 내지 말고 기다려 주세요.', ESTP: '일단 저지르고 보는 면이 있어 불안할 수 있어요. 돈이 드는 일은 둘이 같이 정하세요.', ESFP: '분위기를 좋아해 진지한 이야기를 미룰 수 있어요. 중요한 말은 날짜를 정해 꺼내세요.',
}
export function mbtiOf(a: Analysis): MbtiOut {
  const roles = Object.fromEntries(ELS.map((e) => [e, roleOf(a, e)])) as Record<Element, Role>
  const yongEl = ELS.reduce((m, e) => (ROLE_W[roles[e]] > ROLE_W[roles[m]] ? e : m), ELS[0])
  const careEl = ELS.reduce((m, e) => (ROLE_W[roles[e]] < ROLE_W[roles[m]] ? e : m), ELS[0])
  const all = Object.keys(TYPES).map((t) => {
    const p = profileOf(t)
    const score = ELS.reduce((s, e) => s + p[e] * ROLE_W[roles[e]], 0)
    const top = ELS.reduce((m, e) => (p[e] > p[m] ? e : m), ELS[0])
    return { type: t, p, score, top }
  }).sort((x, y) => y.score - x.score)
  const mk = (x: (typeof all)[number], good: boolean): MbtiRead => {
    const give = ELS.filter((e) => ROLE_W[roles[e]] > 0).reduce((m, e) => (x.p[e] > x.p[m] ? e : m), yongEl)
    const reason = good ? GOOD_WHY[x.type] : HARD_WHY[x.type]
    return { type: x.type, line: TYPES[x.type], score: x.score, reason }
  }
  return {
    best: all.slice(0, 3).map((x) => mk(x, true)),
    worst: all.slice(-2).reverse().map((x) => mk(x, false)),
    yong: EL_KO[yongEl], careEl: EL_KO[careEl],
    head: `당신에게는 ${WANT[yongEl]} 사람이 곁에 있을 때 힘이 나요. 반대로 ${HEAVY[careEl]} 사람과는 속도를 맞추는 시간이 필요해요.`,
  }
}

export const TYPE_LIST = Object.keys(TYPES)
const scoreOf = (a: Analysis, t: string): number => {
  const p = profileOf(t)
  return ELS.reduce((s, e) => s + p[e] * ROLE_W[roleOf(a, e)], 0)
}
const rankOf = (a: Analysis, t: string): number => {
  const sc = scoreOf(a, t)
  return TYPE_LIST.filter((x) => scoreOf(a, x) > sc + 1e-9).length + 1
}
const tierOf = (rank: number) => (rank <= 4 ? '잘 맞는 편' : rank <= 12 ? '무난한 편' : '신경 써야 하는 편')

/** 내가 고른 유형과 내 사주를 견준 글 */
export function myTypeRead(a: Analysis, t: string): { head: string; lines: string[] } {
  const rank = rankOf(a, t)
  const g = a.groups
  const out = g.식상 + g.비겁, inn = g.인성 + g.관성
  const lines: string[] = []
  const E = t[0] === 'E'
  if (E && out < 0.4) lines.push('겉으로는 활발해 보여도 속에는 모으는 기운이 더 많은 편입니다. 사람들을 만난 뒤 혼자 쉬는 시간을 두세요.')
  else if (!E && out > 0.55) lines.push('겉으로는 조용해 보여도 속에는 표현하는 기운이 많은 편입니다. 가까운 사람 앞에서는 말이 늘어날 수 있습니다.')
  else lines.push(E ? '활발한 성향과 표현하는 기운이 잘 맞물리는 편입니다. 앞에 나서는 자리에서도 자연스럽게 힘을 낼 수 있습니다.' : '조용한 성향과 모으는 기운이 잘 어우러지는 편입니다. 혼자 깊이 생각하는 시간이 재충전에 도움이 됩니다.')
  const J = t[3] === 'J'
  if (J && g.식상 > 0.3) lines.push('계획을 세우는 성향인데 즉흥적인 기운도 함께 있는 편입니다. 일정표에 여유를 두면 한결 수월해집니다.')
  else if (!J && g.관성 > 0.3) lines.push('자유로운 성향인데 책임과 규율의 기운도 자리 잡고 있습니다. 마감이 다가오면 집중력이 살아날 수 있습니다.')
  else lines.push(J ? '계획하는 성향이 질서를 잡는 기운과 잘 맞습니다.' : '유연한 성향이 자연스러운 흐름과 잘 맞습니다.')
  const reads = ELS.map((e) => ({ e, p: profileOf(t)[e], r: roleOf(a, e) })).sort((x, y) => y.p - x.p)[0]
  lines.push(reads.r === '용신' || reads.r === '희신'
    ? `이 유형의 중심 기운인 ${EL_KO[reads.e]}은 내게 필요한 기운입니다. 타고난 성향을 살릴수록 기회가 열리기 쉽습니다.`
    : reads.r === '기신' || reads.r === '구신'
      ? `이 유형의 중심 기운인 ${EL_KO[reads.e]}은 넘치기 쉬운 쪽입니다. 성향이 강해질 때 한 템포 쉬어 가세요.`
      : `이 유형의 중심 기운인 ${EL_KO[reads.e]}은 큰 부담도 도움도 아닌 무난한 기운으로 작용하기 쉽습니다.`)
  return { head: `${t} (${TYPES[t]}) — 나와는 16유형 중 ${rank}위, ${tierOf(rank)}입니다.`, lines }
}

/** 두 사람의 사주가 서로의 유형을 어떻게 보는지 */
export function pairRead(aA: Analysis, aB: Analysis, tA: string, tB: string): { score: number; head: string; lines: string[] } {
  const ra = rankOf(aA, tB), rb = rankOf(aB, tA)
  const raw = (17 - ra + (17 - rb)) / 32 // 0.06~1
  const score = Math.round(45 + raw * 50)
  const same = [0, 1, 2, 3].filter((i) => tA[i] === tB[i]).length
  const lines = [
    `첫 번째 사람의 흐름은 두 번째 사람의 유형(${tB})을 16유형 중 ${ra}위, ${tierOf(ra)}으로 비춥니다.`,
    `두 번째 사람의 흐름은 첫 번째 사람의 유형(${tA})을 16유형 중 ${rb}위, ${tierOf(rb)}으로 비춥니다.`,
    same === 4 ? '같은 유형이라 말없이 통하는 면이 있지만, 비슷한 지점에서 함께 지치기 쉬우니 서로 챙기세요.'
      : same === 0 ? '네 글자가 모두 달라 다른 점이 신선하게 다가오기 쉽습니다. 같은 상황도 다르게 볼 수 있어 차근히 설명하세요.'
        : `네 글자 중 ${same}개가 같아 통하는 부분이 있고, 다른 글자에서 배울 점이 생기기 쉬우니 열린 마음으로 들어 보세요.`,
  ]
  return { score, head: `${tA} × ${tB}`, lines }
}
