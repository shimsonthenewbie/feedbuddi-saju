/** 궁합 결과의 장별 풀이. 모든 문장은 두 사람의 계산값(일간 관계·일지·월지·년지·오행 보완)에서 골라 쓴다. */
import type { Element } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind, type MatchCalc, type RelKind } from './myeongri/match'

export interface Chapter { no: string; title: string; paras: string[]; list?: string[] }
const EL: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const good = (k: RelKind) => k === 'harmony' || k === 'half'

export interface MatchIn { calc: MatchCalc; a: string; b: string; dayBranchA: string; dayBranchB: string; yearA: number; yearB: number; now: Date }

const NA: [RegExp, string][] = [[/나님이/g, '내가'], [/나님은/g, '나는'], [/나님 쪽/g, '내 쪽'], [/나님에게/g, '나에게'], [/나님을/g, '나를'], [/나님과/g, '나와'], [/나님의/g, '나의'], [/나님/g, '나']]
const fixNa = (t: string) => NA.reduce((r, [re, to]) => r.replace(re, to), t)
export function matchChapters(x: MatchIn): Chapter[] {
  const r = build(x)
  return x.a === '나' || x.b === '나' ? r.map((c) => ({ ...c, title: fixNa(c.title), paras: c.paras.map(fixNa), list: c.list?.map(fixNa) })) : r
}
function build(x: MatchIn): Chapter[] {
  const { calc: c, a, b } = x
  const who = (d: 'a' | 'b' | null) => (d === 'a' ? a : d === 'b' ? b : '')
  const other = (d: 'a' | 'b' | null) => (d === 'a' ? b : a)
  const out: Chapter[] = []

  // 1. 연애하면 드러나는 모습
  const p1: string[] = []
  if (c.stemRel === 'feed') p1.push(`${who(c.direction)}님이 챙기고 베푸는 쪽, ${other(c.direction)}님이 받아서 힘을 얻는 쪽이에요. 처음엔 자연스럽지만 한쪽만 계속 주면 지치기 쉬워서, ${who(c.direction)}님이 "나만 하는 것 같다"는 말을 꺼내는 순간이 첫 위기가 되기 쉬워요.`)
  else if (c.stemRel === 'control') p1.push(`${who(c.direction)}님이 관계의 방향을 잡고 이끄는 쪽, ${other(c.direction)}님이 맞춰 주는 쪽이에요. 편할 때는 든든하지만, ${other(c.direction)}님이 말을 삼키는 일이 쌓이면 어느 날 갑자기 크게 터질 수 있어요.`)
  else if (c.stemRel === 'combine') p1.push('두 사람의 중심 기운이 서로 끌어당기는 짝이에요. 만나면 말이 잘 통하고 거리가 빨리 좁혀지지만, 너무 빨리 가까워져서 서로의 단점도 빨리 보게 돼요.')
  else if (c.stemRel === 'clash') p1.push('두 사람의 중심 기운이 정면으로 부딪히는 짝이에요. 끌림은 강한데 사소한 말투 하나에도 날이 서서, 좋을 때와 싸울 때의 온도 차가 큰 연애가 되기 쉬워요.')
  else if (c.stemRel === 'same') p1.push('비슷한 기운끼리라 서로 마음을 읽기 쉬워요. 대신 같은 약점을 같이 가지고 있어서, 둘 다 예민한 날에는 아무도 달래 주지 못하는 상황이 생겨요.')
  else p1.push('큰 끌림이나 큰 충돌 없이 담백하게 시작하는 관계예요. 천천히 쌓이는 만큼 계기가 없으면 흐지부지될 수도 있어서, 먼저 표현하는 쪽이 있어야 가까워져요.')
  p1.push(c.axes.conflict < 55 ? '싸움이 반복되는 진짜 이유는 내용이 아니라 "말하는 방식"에 있어요. 같은 주제로 같은 싸움을 세 번 했다면 그게 이 관계의 약한 고리예요.' : c.axes.conflict < 72 ? '싸움은 가끔 있지만 풀리는 속도가 있는 편이에요. 다만 서운한 감정을 하루 이상 묵히면 크게 번지니 그날 안에 한마디라도 하는 게 좋아요.' : '크게 싸울 일이 적은 편이에요. 오히려 불만을 말하지 않고 넘기다 거리가 생기는 쪽을 조심해야 해요.')
  p1.push(c.axes.express < 55 ? '연락 방식과 감정 표현이 많이 달라요. 한쪽은 "말해야 아는 사람", 다른 쪽은 "말 안 해도 알아주길 바라는 사람"이 되기 쉬워서, 자주 확인하는 습관이 필요해요.' : c.axes.express < 72 ? '표현 속도는 조금 다르지만 맞춰 갈 수 있는 수준이에요. 답장 간격 같은 작은 기준만 합의해도 편해져요.' : '대화의 결이 잘 맞아서 말이 길어져도 피곤하지 않은 사이예요. 이 장점은 오래 갈수록 더 크게 느껴져요.')
  out.push({ no: '01', title: '연애하면 드러나는 두 사람의 모습', paras: p1 })

  // 2. 오행 궁합
  const p2: string[] = []
  const richFill = c.fills.filter((f) => f.level === 'rich')
  for (const f of c.fills) p2.push(`${f.who === 'a' ? a : b}님에게 필요한 ${EL[f.el]}의 기운을 ${f.who === 'a' ? b : a}님이 ${f.level === 'rich' ? '넉넉히' : '어느 정도'} 가지고 있어요. 곁에 있기만 해도 ${f.level === 'rich' ? '마음이 편해지고 힘이 나는' : '조금씩 보탬이 되는'} 관계예요.`)
  for (const s of c.strains) p2.push(`${s.who === 'a' ? a : b}님이 부담스러워하는 ${EL[s.el]}의 기운이 ${s.who === 'a' ? b : a}님에게 강하게 있어요. 같이 있을수록 알게 모르게 에너지가 소모되는 구간이 생기니 쉬는 시간을 따로 두는 게 좋아요.`)
  if (!p2.length) p2.push('서로 부족한 부분을 크게 채우거나 소모시키기보다 일상에서 관계를 만들어 가기 쉬워요. 서로의 생활 습관을 존중하고 불편한 점은 솔직하게 이야기해 보세요.')
  p2.push(richFill.length >= 2 && !c.strains.length ? '정리하면 서로를 살리는 관계예요. 시간이 갈수록 지치기보다 오히려 안정감이 커질 가능성이 높아요.' : c.strains.length >= 2 ? '정리하면 서로 소모되기 쉬운 관계예요. 같이 있는 시간이 길어질수록 지치는 구조가 될 수 있어서, 거리 두기와 각자의 시간을 꼭 지켜야 해요.' : '정리하면 서로를 살리는 면과 소모하는 면이 섞여 있어요. 편한 날과 버거운 날이 번갈아 오는 관계예요.')
  out.push({ no: '02', title: '오행으로 보는 궁합: 서로를 살릴까, 소모시킬까', paras: p2 })

  // 3. 끌림과 주도권
  const p3: string[] = []
  p3.push(good(c.dayBranch) ? '가장 가까운 자리에서 두 사람의 기운이 서로 잡아당겨요. 몸과 마음이 가까워지는 속도가 빠르고, 떨어져 있으면 허전함을 크게 느끼는 편이에요.' : bad(c.dayBranch) ? '가까운 자리에서 기운이 부딪혀요. 끌림은 강하지만 감정이 롤러코스터처럼 오르내리기 쉬워서, 뜨거울 때와 식을 때의 차이가 큰 관계예요.' : '가까운 자리의 기운은 평온한 편이에요. 불꽃 같은 끌림보다는 편안함과 익숙함으로 깊어지는 관계예요.')
  p3.push(c.direction ? `관계의 주도권은 ${who(c.direction)}님 쪽에 조금 더 실려 있어요. ${other(c.direction)}님이 의견을 내는 연습을 해야 균형이 맞아요.` : '한쪽이 계속 이끌기보다 상황에 따라 주도권이 바뀌기 쉬워요. 서로 잘하는 일을 나누고 상대가 맡은 역할도 존중해 주세요.')
  p3.push(c.axes.together >= 72 ? '시간이 지나도 끌림이 유지될 가능성이 높아요. 익숙해져도 서로를 새롭게 보는 계기가 계속 생겨요.' : c.axes.together >= 58 ? '시간이 지나면 끌림이 편안함으로 바뀌어요. 의식적으로 둘만의 시간과 새로운 경험을 만들어야 식지 않아요.' : '초반의 끌림에 비해 유지하는 힘이 약한 편이에요. 습관처럼 만나기만 하면 식기 쉬우니 변화를 주는 노력이 필요해요.')
  out.push({ no: '03', title: '끌림과 주도권', paras: p3 })

  // 4. 동거·결혼궁합
  const p4: string[] = []
  p4.push(good(c.monthBranch) ? '생활 리듬이 비슷해요. 같이 살면 식사·수면·씀씀이 같은 일상의 박자가 크게 어긋나지 않아요.' : bad(c.monthBranch) ? '생활 방식이 달라요. 같이 살기 시작하면 청소, 돈 쓰는 방식, 쉬는 방법 같은 사소한 습관에서 부딪히기 쉬워서, 동거 전에 규칙을 정해 두는 게 좋아요.' : '생활 방식은 무난하게 맞춰 갈 수 있는 수준이에요.')
  p4.push(bad(c.yearBranch) ? '집안 분위기와 가치관의 결이 달라요. 결혼으로 가면 양가 문제나 명절·호칭 같은 일에서 의견이 갈리기 쉬우니, 결혼 전에 서로의 가족 이야기를 충분히 해 보세요.' : good(c.yearBranch) ? '가치관과 집안 분위기가 닮은 편이에요. 양가와의 관계도 큰 무리 없이 이어지기 쉬워요.' : '가치관은 크게 다르지 않지만, 돈과 가족 문제는 미리 대화해 두는 게 안전해요.')
  p4.push(c.score >= 85 ? '결혼 궁합은 매우 좋은 편이에요. 큰 결정을 같이 내릴 때 힘이 실리는 짝이에요.' : c.score >= 72 ? '결혼 궁합은 좋은 편이에요. 서로 맞춰 가면 안정적인 가정이 될 가능성이 커요.' : c.score >= 58 ? '결혼 궁합은 노력이 필요한 편이에요. 장점도 분명하지만 대화 방식을 다듬어야 오래 가요.' : '결혼 궁합은 쉽지 않은 편이에요. 부딪히는 지점이 뚜렷해서, 결정 전에 충분한 시간과 대화가 필요해요.')
  out.push({ no: '04', title: '동거·결혼궁합', paras: p4 })

  // 5. 흔들리는 시기 (계산)
  const y0 = x.now.getFullYear() + (x.now.getMonth() >= 9 ? 1 : 0)
  const shake: string[] = [], warm: string[] = []
  for (let y = y0; y <= y0 + 5; y++) {
    const yb = EARTH[(((y - 4) % 12) + 12) % 12]
    const ka = branchKind(yb, x.dayBranchA), kb = branchKind(yb, x.dayBranchB)
    const hit = [ka, kb].filter(bad).length, join = [ka, kb].filter(good).length
    if (hit === 2) shake.push(`${y}년: 두 사람 모두 흔들리는 해예요. 큰 다툼이나 거리두기, 이사·이직 같은 변화가 관계를 시험하기 쉬워요.`)
    else if (hit === 1) shake.push(`${y}년: ${ka !== 'none' && bad(ka) ? a : b}님 쪽에서 마음이 흔들리거나 환경 변화가 생기기 쉬운 해예요.`)
    if (join >= 1 && hit === 0) warm.push(`${y}년: 관계가 가까워지기 좋은 해예요. 만남·동거·약속 같은 결정을 하기 좋아요.`)
  }
  const yrs = [...shake, ...warm].sort()
  out.push({ no: '05', title: '가장 크게 흔들리는 시기', paras: [shake.length ? '아래 해에는 특히 서로를 더 챙겨야 해요. 이별을 걱정하기보다, 이 시기를 미리 알고 대화를 늘리는 게 중요해요.' : '앞으로 몇 년간 두 사람의 관계가 크게 흔들리기보다 환경 변화에 영향을 받기 쉬워요. 이사나 이직 같은 계획이 있다면 미리 상의하고 함께 준비해 보세요.', ...(warm.length ? [] : [])], list: yrs })

  // 6. 평생 갈 인연인가
  out.push({ no: '06', title: '이 인연, 평생 갈 인연일까', paras: [c.tier === 'top' || c.tier === 'good' ? '오래 이어질 가능성이 높은 인연이에요. 놓치면 후회할 수 있는 짝에 가까워요. 서로 인생에 안정과 힘을 보태는 쪽이에요.' : c.tier === 'work' ? '노력 여하에 따라 길게 갈 수도, 일정 시기 지나 정리될 수도 있는 인연이에요. 평생 갈지 여부는 사주보다 두 사람이 맞춰 가는 방식이 정해요.' : '짧고 강한 인연이 되기 쉬워요. 서로에게 배우는 점은 크지만, 오래 가려면 의식적인 조율이 많이 필요해요.', c.direction ? `서로의 인생에 미치는 영향은 ${who(c.direction)}님이 ${other(c.direction)}님에게 더 크게 작용해요. ${c.stemRel === 'feed' ? '든든한 후원자 같은 역할이에요.' : '긴장감과 성장의 자극을 주는 역할이에요.'}` : '서로의 인생에 주고받는 영향이 비슷한 편이에요.'] })

  // 7. 관계 살리는 법
  const tips: string[] = []
  if (c.axes.conflict < 65) tips.push('서운한 일은 그날 안에 "나는 이게 서운했어" 한 문장으로 말하기. 상대의 행동을 비난하지 말고 내 감정만 말하면 싸움이 반으로 줄어요.')
  if (c.axes.express < 65) tips.push('답장·연락 기준 정하기. "바쁠 땐 이모티콘 하나라도 남기기" 같은 작은 약속이 불안을 줄여요.')
  if (c.strains.length) tips.push('각자 혼자 쉬는 시간 확보하기. 같이 있는 시간이 길수록 에너지가 소모되는 구조라 충전 시간이 꼭 필요해요.')
  if (c.direction) tips.push(`${who(c.direction)}님은 베푸는 만큼 요청도 하기, ${other(c.direction)}님은 받는 만큼 표현하기. 한쪽만 주고 한쪽만 받는 균형을 깨는 게 핵심이에요.`)
  tips.push('한 달에 한 번, 둘만의 새로운 경험 만들기. 식기 쉬운 관계일수록 변화를 의도적으로 넣어야 해요.')
  out.push({ no: '07', title: '관계를 살리는 현실적인 방법', paras: ['싸움을 줄이는 말버릇과 관계가 좋아지는 방법은 아래와 같아요.'], list: tips })

  // 8. 총평
  out.push({ no: '08', title: '궁합 총평', paras: [`${a}님과 ${b}님의 궁합은 ${c.score}점이에요. ` + (c.tier === 'top' ? '계속 가도 좋고, 결혼까지 이어가도 좋은 짝이에요.' : c.tier === 'good' ? '계속 가도 좋은 관계예요. 결혼도 충분히 고려해 볼 만해요.' : c.tier === 'work' ? '계속 갈 수 있지만 조율이 필요한 관계예요. 결혼은 충분히 대화한 뒤에 결정해도 늦지 않아요.' : '쉽지 않은 관계지만, 부딪히는 지점을 알고 있다면 다르게 갈 수 있어요. 결혼은 서두르지 마세요.'), `꼭 조심할 점은 ${c.axes.conflict < 65 ? '반복되는 싸움을 쌓아 두지 않는 것' : c.axes.express < 65 ? '표현 방식의 차이를 오해로 키우지 않는 것' : c.strains.length ? '함께 있는 시간이 서로를 지치게 하지 않도록 쉼을 챙기는 것' : '익숙함 때문에 표현이 줄어드는 것'}이에요. 점수는 참고용이고, 두 사람이 어떻게 맞춰 가느냐가 결과를 만들어요.`] })
  return out
}
