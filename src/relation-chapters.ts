/**
 * 애인·싸운 친구 풀이 4종: 내 남자친구는 왜 그럴까 / 내 여자친구는 왜 그럴까 /
 * 싸운 내 친구 도대체 왜 이럴까 / 싸운 친구와 화해하려면.
 * 순서는 '한눈에 → 평소 모습 → 숨은 속마음 → 우리 둘 → 처방'이고,
 * 모든 단정에는 '왜 그렇게 읽었는지(사주 근거)'를 바로 붙인다. 재미·참고용이며 사람을 단정하지 않는다.
 */
import type { Element } from './engine/types'
import type { MatchCalc, RelKind } from './myeongri/match'
import type { Analysis, Group } from './myeongri'
import { ELEMENTS } from './myeongri'
import type { Chapter } from './match-chapters'

export type RelKindKey = 'bf' | 'gf' | 'fight' | 'makeup'
export interface RIn { kind: RelKindKey; calc: MatchCalc; a: string; b: string; A: Analysis; B: Analysis; gender: 'M' | 'F' }

const EL: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const nm = (s: string) => (s === '나' ? '나' : s + '님')
const hasBatchim = (w: string) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c % 28 !== 0 }
/** 받침에 맞는 조사: j(w,'은','는') / j(w,'이','가') / j(w,'을','를') / j(w,'과','와') */
const j = (w: string, a: string, b: string) => w + (hasBatchim(w) ? a : b)
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const L = (...s: (string | false | undefined | null)[]) => s.filter(Boolean) as string[]
const pct = (v: number) => Math.round(v * 100)

/* ───────── 비유 만들기: 일간 + 강약 + 모자란 기운 → 자연물 한 문장 ───────── */
const STEM_IMG: Record<string, string> = {
  甲: '곧게 뻗은 큰 나무', 乙: '바람에 휘어도 꺾이지 않는 덩굴과 풀꽃', 丙: '한낮의 태양', 丁: '밤길을 비추는 촛불', 戊: '꿈쩍 않는 큰 산',
  己: '씨앗을 받아주는 논밭', 庚: '다듬지 않은 큰 바위', 辛: '잘 갈린 칼날과 보석', 壬: '넓게 흐르는 큰 강', 癸: '조용히 스며드는 빗물',
}
const STATE: Record<string, string> = { 극신강: '기세가 넘쳐서 곁이 버거워하는', 신강: '자기 힘이 단단한', 중화: '균형이 잡힌', 신약: '상황에 쉽게 흔들리는', 극신약: '뿌리가 얕아 지쳐 있는' }
const NEED: Record<Element, string> = { fire: '햇빛이 모자란', water: '물이 모자란', earth: '받쳐줄 땅이 모자란', metal: '다듬어줄 칼이 모자란', tree: '뻗어 갈 숲이 모자란' }
export function metaphor(a: Analysis): string {
  const need = a.elementStatus.missing[0] ?? a.elementStatus.lack[0]
  return `${need ? NEED[need] + ', ' : ''}${STATE[a.strength.label] ?? ''} ${STEM_IMG[a.dayStem] ?? '한 그루 나무'}`.replace(/\s+/g, ' ').trim()
}

/* ───────── 사람 읽기: 가장 큰 기운·가장 약한 기운 ───────── */
const GROUPS: Group[] = ['비겁', '식상', '재성', '관성', '인성']
const TOP: Record<Group, { core: string; show: string; hidden: string; fight: string; script: string; avoid: string }> = {
  비겁: { core: '자존심과 승부욕', show: '자기 방식이 확실하고 지는 걸 싫어해요', hidden: '인정받고 싶은데 먼저 숙이기는 죽기보다 싫어해요', fight: '자존심이 상하면 옳고 그름보다 “내가 졌다”는 기분이 먼저 와서 더 세게 나가요', script: '“내가 말이 심했어. 근데 네 입장도 다시 생각해봤어.” — 먼저 숙이되 상대 체면은 살려주는 말', avoid: '“네가 잘못했잖아”처럼 이기려는 말. 이기려 들면 끝까지 안 풀려요' },
  식상: { core: '표현과 말', show: '생각이 바로 입으로 나오고 말로 풀어야 직성이 풀려요', hidden: '알아봐 주고 들어주길 바라는 마음이 커요', fight: '말로 풀어야 하는데 말이 상대를 찔러서 싸움이 커져요', script: '“그날 일 얘기 좀 하자. 네 얘기부터 끝까지 들을게.” — 말할 기회를 먼저 주는 말', avoid: '말을 자르거나 “그만해”라고 막는 것. 입이 막히면 더 크게 터져요' },
  재성: { core: '현실감과 계산', show: '감정보다 실속과 안정을 먼저 따져요', hidden: '손해 보는 관계, 쓸모없이 감정만 소모하는 관계를 제일 싫어해요', fight: '서운함을 말로 안 하고 “이 관계가 나한테 남는 게 있나”를 조용히 계산해요', script: '“밥 한번 먹자. 내가 살게.” — 말보다 구체적인 행동과 자리를 내미는 쪽', avoid: '감정 호소만 길게 하는 것. 구체적인 해결 없이 눈물만 보이면 오히려 식어요' },
  관성: { core: '책임과 체면', show: '참고 맞춰주다가 어느 순간 한 번에 터져요', hidden: '존중받지 못한다고 느끼면 말없이 마음을 닫아요', fight: '쌓아둔 게 한꺼번에 터지거나, 아예 조용히 선을 그어버려요', script: '“먼저 연락해서 미안해. 그때 내가 선을 넘었어.” — 정중하고 분명한 사과', avoid: '장난처럼 넘기는 사과. 가볍게 넘기려 하면 존중받지 못했다고 판단해요' },
  인성: { core: '생각과 인정욕구', show: '속으로 오래 곱씹고 말은 늦게 꺼내요', hidden: '이해받고 싶은데 설명하는 건 귀찮아해요', fight: '말없이 잠수를 타요. 화가 난 게 아니라 정리가 안 돼서 숨는 경우가 많아요', script: '“답장 안 해도 돼. 그냥 네 생각 정리되면 얘기하자.” — 시간을 주면서 문은 열어두는 말', avoid: '답을 재촉하는 것. 재촉할수록 더 깊이 숨어요' },
}
const WEAK: Record<Group, string> = {
  비겁: '버티는 힘이 약해서 남 눈치를 많이 보고, 부딪히기 전에 피해요',
  식상: '속마음을 말로 못 꺼내서, 서운해도 “괜찮아”라고만 해요',
  재성: '돈과 현실 계산에 느슨해서, 약속이나 계획이 흐지부지되기 쉬워요',
  관성: '규칙과 약속에 느슨해서, 지켜야 할 선을 가볍게 넘어요',
  인성: '혼자 쉬며 마음 정리할 시간이 부족해서, 감정이 쌓이면 갑자기 폭발해요',
}
const topOf = (a: Analysis) => GROUPS.reduce((m, k) => (a.groups[k] > a.groups[m] ? k : m), GROUPS[0])
const lowOf = (a: Analysis) => GROUPS.reduce((m, k) => (a.groups[k] < a.groups[m] ? k : m), GROUPS[0])

/** 상대에게 지금 필요한 기운 → 색·행동·선물 */
const GIVE: Record<Element, { color: string; act: string }> = {
  tree: { color: '초록색', act: '같이 산책하거나 작은 화분·식물을 건네기' },
  fire: { color: '붉은색·따뜻한 색', act: '따뜻한 국물 있는 밥을 같이 먹기' },
  earth: { color: '노란색·베이지', act: '조용히 앉아 오래 이야기하며 먹기' },
  metal: { color: '흰색·은색', act: '깔끔하게 정리된 선물이나 정확한 약속 잡기' },
  water: { color: '검정·짙은 파랑', act: '밤에 물가나 조용한 카페에서 천천히 보기' },
}
const needOf = (a: Analysis): Element => a.elementStatus.missing[0] ?? a.yongsin.primary

/** 두 사람이 부딪히는 이유(근거 포함) */
function cause(c: MatchCalc, a: string, b: string): string[] {
  const o: string[] = []
  if (bad(c.dayBranch)) o.push(`가장 가까운 자리(일지)가 서로 부딪히는 조합이에요. 근거: 두 사람의 일지가 ${c.dayBranch === 'clash' ? '충' : c.dayBranch === 'punish' ? '형' : c.dayBranch === 'harm' ? '해' : '파'}의 관계예요. 그래서 사소한 말투나 행동이 유난히 크게 걸려요.`)
  if (c.stemRel === 'control') o.push(`${c.direction === 'a' ? nm(a) : nm(b)}의 기운이 ${j(c.direction === 'a' ? nm(b) : nm(a), '을', '를')} 누르는 구조예요. 근거: 일간끼리 극의 관계예요. 누르는 쪽은 “맞는 말 했는데 왜?”, 눌리는 쪽은 “또 지적이야”라고 느껴요.`)
  if (c.stemRel === 'clash') o.push('서로의 중심(일간)이 정면충돌하는 조합이에요. 근거: 일간끼리 충이에요. 한 번 어긋나면 서로 한 발도 안 물러서요.')
  if (c.stemRel === 'same') o.push('둘이 거의 같은 기질이라 같은 지점에서 동시에 고집을 부려요. 근거: 일간이 같은 오행이에요. 닮아서 편하지만, 닮아서 서로 안 숙여요.')
  c.strains.forEach((s) => o.push(`${j(nm(s.who === 'a' ? a : b), '이', '가')} 꺼리는 ${EL[s.el]} 기운이 상대에게 강해요. 근거: 오행 보완에서 거슬리는 기운이 겹쳐요. 같이 있으면 이유 없이 피곤한 순간이 생겨요.`))
  if (c.axes.conflict < 55 && !o.length) o.push('특별한 한 방은 없는데 작은 서운함이 쌓이는 조합이에요. 근거: 갈등 지수가 낮게 나왔어요. 그날 바로 말하지 않으면 한 달 뒤에 터져요.')
  if (!o.length) o.push('구조적으로 크게 부딪히는 조합은 아니에요. 그래서 이번 싸움은 사주보다 그날의 타이밍과 말투 탓일 가능성이 커요.')
  return o
}

export function relChapters(i: RIn): Chapter[] {
  const { kind, calc: c, a, b, A, B } = i
  const top = topOf(B), low = lowOf(B), T = TOP[top]
  const need = needOf(B), give = GIVE[need]
  const mine = needOf(A)
  const who = nm(b), whoIs = j(nm(b), '은', '는'), whoGa = j(nm(b), '이', '가')
  const strengthTxt = B.strength.label === '신강' || B.strength.label === '극신강' ? '자기 기준이 강해서 쉽게 안 물러나요' : B.strength.label === '신약' || B.strength.label === '극신약' ? '주변에 영향을 많이 받아서 기분이 쉽게 흔들려요' : '크게 치우치지 않아서 상황 따라 달라져요'
  const big = `${whoIs} 사주로 보면 “${metaphor(B)}” 같은 사람이에요.`
  const proof = `근거: ${EL[B.dayElement]} 기운이 중심이고, ${top}(${T.core}) 비중이 ${pct(B.groups[top])}%로 가장 커요. ${B.elementStatus.missing.length ? `${B.elementStatus.missing.map((e) => EL[e]).join('·')} 기운은 아예 없어요.` : ''}`

  if (kind === 'bf' || kind === 'gf') {
    const he = kind === 'bf' ? '남자친구' : '여자친구'
    return [
      { no: '01', title: `내 ${he}, 한 줄로 말하면`, paras: [big, proof, `${strengthTxt}. 그러니 연애에서도 같은 모양으로 나와요.`] },
      { no: '02', title: '연애할 때 이런 행동이 나와요', paras: L(`${T.show}.`, `연락은 ${top === '식상' ? '말이 많고 자주 하는 편이지만, 정작 중요한 건 돌려 말해요' : top === '인성' ? '느리고 답이 짧아요. 마음이 없어서가 아니라 생각이 길어서예요' : top === '재성' ? '필요할 때 정확히 하고, 용건 없는 연락은 귀찮아해요' : top === '관성' ? '예의는 바르지만 먼저 다가오지 않고 기다려요' : '내 페이스대로 해요. 보고 싶을 때 연락하고 바쁘면 잊어요'}.`, `서운할 때: ${T.fight}.`, `약점: ${WEAK[low]}. 근거: ${low} 기운이 ${pct(B.groups[low])}%로 가장 약해요.`) },
      { no: '03', title: '왜 그럴까, 속마음', paras: [`겉으로는 ${T.core}이 앞서는 사람처럼 보이지만, 속에는 이런 마음이 있어요. ${T.hidden}.`, `${whoGa} 가장 바라는 건 ${EL[need]} 기운이 채워지는 순간이에요. 근거: 사주에서 ${EL[need]} 기운이 부족해요. 그래서 ${need === 'fire' ? '따뜻하게 반겨주는 사람' : need === 'water' ? '말없이 이해해주는 사람' : need === 'earth' ? '흔들릴 때 받쳐주는 사람' : need === 'metal' ? '선을 분명히 해주는 사람' : '새로운 걸 같이 시작해주는 사람'}에게 마음이 크게 움직여요.`] },
      { no: '04', title: '우리 둘의 궁합', paras: L(`궁합 ${c.score}점. ${c.score >= 75 ? '잘 맞는 편이에요.' : c.score >= 60 ? '맞춰 가면 오래 가는 사이예요.' : '다른 점이 뚜렷해서 서로 노력이 필요해요.'}`, ...cause(c, a, b), c.fills.length ? `좋은 점: ${c.fills.map((f) => `${nm(f.who === 'a' ? a : b)}에게 필요한 ${EL[f.el]} 기운을 상대가 채워줘요`).join('. ')}.` : '') },
      { no: '05', title: '이렇게 하세요', paras: [`1) ${T.script}`, `2) 하지 말 것: ${T.avoid}.`, `3) 마음을 얻는 법: ${give.color} 계열을 곁에 두고 ${give.act}. 근거: ${EL[need]} 기운을 채워주는 행동이에요.`, `4) ${nm(a)} 쪽 숙제: ${nm(a)}은(는) ${EL[mine]} 기운이 필요해요. 이 사람과 있을 때 내가 편해지는지, 눈치만 보는지 솔직하게 보세요.`] },
    ]
  }

  if (kind === 'fight') {
    return [
      { no: '01', title: '이 친구, 어떤 사람이야', paras: [big, proof, `${strengthTxt}.`] },
      { no: '02', title: '왜 싸웠을까, 근거부터', paras: L(`싸움이 난 건 한쪽 잘못만은 아니에요.`, ...cause(c, a, b)) },
      { no: '03', title: '이 친구가 지금 속으로 하는 생각', paras: [`${whoIs} ${T.fight}.`, `겉으로 보이는 건 ${T.core}이지만, 속마음은 이래요. ${T.hidden}.`, `그래서 지금 연락이 없는 건 ${top === '인성' || top === '관성' ? '무시해서가 아니라 마음을 정리하는 중일 가능성이 커요' : '화가 풀리지 않았거나, 먼저 연락 오길 기다리는 중일 가능성이 커요'}.`] },
      { no: '04', title: '내가 먼저 돌아볼 것', paras: [`${j(nm(a), '은', '는')} ${EL[mine]} 기운이 필요한 사람이에요. 이게 부족하면 ${mine === 'fire' ? '여유 없이 날카로워지고' : mine === 'water' ? '속을 안 풀고 쌓아두고' : mine === 'earth' ? '쉽게 흔들리고' : mine === 'metal' ? '끊을 때를 놓치고' : '새 시작을 미루고'} 그 모습이 싸움에 섞였을 수 있어요.`, '맞는 말이어도 타이밍이 틀리면 싸움이 돼요. 그날 내가 한 말 중 하나만 골라서 “이건 내가 심했다” 인정할 수 있는지 생각해 보세요.'] },
    ]
  }

  // makeup
  const days = c.score >= 70 ? '이틀에서 사흘 안' : c.score >= 55 ? '일주일 안쪽' : '열흘쯤 지난 뒤'
  return [
    { no: '01', title: '화해, 될까요', paras: [`${j(nm(a), '과', '와')} ${who}의 궁합은 ${c.score}점이에요. ${c.score >= 70 ? '관계 바탕이 좋아서 풀기 쉬운 편이에요.' : c.score >= 55 ? '풀 수 있지만 말투를 조심해야 하는 사이예요.' : '풀리긴 하지만 시간이 걸리고, 적당한 거리가 필요한 사이예요.'}`, `${whoIs} ${T.core}이 큰 사람이에요. ${proof}`] },
    { no: '02', title: '언제 연락할까', paras: [`연락은 ${days}에 하는 게 좋아요. 근거: ${top === '인성' ? '이 친구는 정리할 시간이 필요한 유형이라 너무 빠르면 더 숨어요' : top === '비겁' || top === '식상' ? '감정이 빨리 올라오고 빨리 식는 유형이라 열이 식은 뒤가 좋아요' : '쌓아둔 걸 정리하는 유형이라 너무 오래 두면 마음을 굳혀요'}.`, `시간대는 ${need === 'water' ? '밤 시간' : need === 'fire' ? '점심 무렵' : '해가 지기 전'}이 좋아요. 근거: ${EL[need]} 기운이 부족한 사람이라 그 기운이 살아나는 시간에 마음이 열려요.`] },
    { no: '03', title: '첫 마디, 이렇게', paras: [T.script, `하지 말 것: ${T.avoid}.`, `사과는 짧게, 변명은 빼세요. “왜 그랬는지” 설명은 상대가 물을 때만 하세요.`] },
    { no: '04', title: '마음을 여는 작은 행동', paras: [`${give.color} 계열이 이 친구에게 맞아요. ${give.act}.`, '카톡은 길게 쓰지 말고 세 줄 안쪽으로 보내세요. 답이 없어도 두 번째 연락은 이틀 뒤에 하세요.', ...cause(c, a, b).slice(0, 1).map((t) => `다시 안 싸우려면: ${t}`)] },
    { no: '05', title: '그래도 안 풀리면', paras: ['세 번 정중히 연락했는데 반응이 없으면 그 사이는 지금 시간이 필요한 거예요. 매달리지 말고 한 달 뒤에 가벼운 안부만 남기세요.', `관계를 지키는 것과 나를 낮추는 것은 달라요. 계속 ${nm(a)}만 숙이는 관계라면 ${EL[mine]} 기운이 점점 더 바닥나요.`] },
  ]
}
void ELEMENTS
