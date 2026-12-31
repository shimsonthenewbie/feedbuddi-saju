/** 궁합 결과의 장별 풀이. 모든 문장은 두 사람의 계산값(일간 관계·일지·월지·년지·오행 보완)에서 골라 쓴다. */
import { EARTH } from './engine/constants'
import { branchKind, type MatchCalc, type RelKind } from './myeongri/match'
import { josa } from './myeongri/fieldLuck'
import { BR_ANI, EL } from './scene'
import { J, nm, pairLine } from './pair-scene'

export interface Chapter { no: string; title: string; paras: string[]; list?: string[] }
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const good = (k: RelKind) => k === 'harmony' || k === 'half'

export interface MatchIn { calc: MatchCalc; a: string; b: string; dayBranchA: string; dayBranchB: string; yearA: number; yearB: number; now: Date }

type Rows = [boolean, string][]
const pick = (rows: Rows) => rows.find(([ok]) => ok)![1]
/** 상대가 나에게 어떤 사람으로 느껴지는지 */
const FEEL: Record<string, string> = {
  비견: '친구 같은 사람이에요. 꾸미지 않아도 되는 게 제일 큰 매력이에요', 겁재: '지고 싶지 않은 사람이에요. 사소한 일에도 이기려 들다가 나중에 미안해져요',
  식신: '맛있는 걸 먹이고 싶은 사람이에요. 해 주면서 행복해요', 상관: '말이 많아지게 만드는 사람이에요. 다 보여 주고 싶은데 가끔 말이 지나쳐요',
  편재: '자꾸 눈이 가고 같이 놀고 싶은 사람이에요. 잡힐 듯 안 잡혀서 더 끌려요', 정재: '내 사람이라는 느낌이 드는 사람이에요. 같이 살 집을 그려 보게 돼요',
  편관: '조금 어렵고 그래서 더 신경 쓰이는 사람이에요. 잘 보이고 싶어 몸에 힘이 들어가요', 정관: '믿고 따라가도 될 것 같은 사람이에요. 이 사람 앞에서는 나도 반듯해져요',
  편인: '속을 알 것도 같고 모를 것도 같은 사람이에요. 이유 없이 생각나요', 정인: '기대고 싶은 사람이에요. 힘든 날 목소리만 들어도 풀려요',
}
export function matchChapters(x: MatchIn): Chapter[] {
  const { calc: c, a, b } = x
  const lead = c.direction === 'a' ? a : c.direction === 'b' ? b : '', led = c.direction === 'a' ? b : a
  const out: Chapter[] = []
  out.push({ no: '01', title: '두 사람이 만나면 이런 그림이에요', paras: [pairLine(c, a, b), ...(c.aSeesB === c.bSeesA ? [`서로에게 ${FEEL[c.aSeesB]}.`] : [`${nm(a)}에게 ${J(b, '은/는')} ${FEEL[c.aSeesB]}.`, `${nm(b)}에게 ${J(a, '은/는')} ${FEEL[c.bSeesA]}.`]), c.aSeesB === c.bSeesA ? '서로를 비슷하게 느껴요. 말하지 않아도 되는 게 많은 대신, 당연해지는 것도 빨라요.' : '같은 연애를 하면서 서로 다른 걸 느끼고 있어요. “너는 나랑 있으면 어때?” 하고 한번 물어보세요. 생각과 다른 대답이 나올 거예요.'] })

  const f2: string[] = []
  for (const d of ['a', 'b'] as const) {
    const fs = c.fills.filter((f) => f.who === d).slice(0, 1); if (!fs.length) continue
    const me = d === 'a' ? a : b, you = d === 'a' ? b : a, rich = fs.some((f) => f.level === 'rich')
    f2.push(`${nm(me)}에게 힘이 되는 것은 ${josa(fs.map((f) => EL[f.el]).join('과 ').replace('나무과', '나무와').replace('쇠과', '쇠와'), '이에요/예요')}. ${J(you, '이/가')} 그걸 ${rich ? '넉넉히' : '조금'} 가지고 있어요. ${rich ? (d === 'a' ? '만나고 돌아오는 길에 이상하게 힘이 나는 까닭이에요.' : '이 사람 옆에서는 애쓰지 않아도 마음이 놓여요.') : '큰 도움은 아니어도 곁에 있으면 숨이 편해요.'}`)
  }
  for (const q of c.strains) f2.push(`${nm(q.who === 'a' ? a : b)}에게 버거운 것은 ${EL[q.el]}인데, ${nm(q.who === 'a' ? b : a)}에게 그 기운이 많아요. 싸우지 않았는데도 피곤한 날이 있어요. 미워진 게 아니라 쉬어야 하는 거예요.`)
  if (!f2.length) f2.push('서로에게 없는 것을 채워 주지도, 가진 것을 뺏지도 않아요. 그래서 관계가 저절로 깊어지지는 않고, 함께 보낸 시간만큼 깊어져요.')
  f2.push(pick([[c.fills.length >= 2 && !c.strains.length, '시간이 갈수록 좋아지는 짝이에요. 처음보다 삼 년 뒤가 더 편할 거예요.'], [c.strains.length >= 2, '매일 붙어 있으면 둘 다 말라요. 일주일에 하루는 각자의 날로 정하세요. 떨어져 있는 하루가 나머지 엿새를 지켜 줘요.'], [c.strains.length > 0, '힘이 되는 날과 버거운 날이 번갈아 와요. 버거운 날에 관계를 평가하지 마세요. 그날은 누구를 만나도 버거웠을 거예요.'], [true, '무리 없이 오래 볼 수 있는 짝이에요. 심심하다고 느껴질 때가 사실은 안정된 때예요.']]))
  out.push({ no: '02', title: '서로를 살릴까, 지치게 할까', paras: f2 })

  out.push({ no: '03', title: '끌림과 주도권', paras: [pick([[good(c.dayBranch), '가장 가까운 자리, 태어난 날의 글자끼리 손을 잡고 있어요. 손을 잡거나 나란히 앉았을 때 말보다 먼저 통해요. 떨어져 있으면 허전함도 커요.'], [bad(c.dayBranch), '가장 가까운 자리, 태어난 날의 글자끼리 부딪혀요. 그래서 뜨거워요. 좋을 때는 하늘을 날고 싸울 때는 바닥을 쳐요. 이 오르내림을 사랑의 크기로 착각하지 마세요.'], [true, '가장 가까운 자리는 조용해요. 불꽃보다 온기에 가까운 끌림이에요. “설레지 않는데 왜 계속 보고 싶지?” 하는 쪽이에요.']]), lead ? `키를 쥔 쪽은 ${nm(lead)}이에요. 편한 날에는 든든한데, ${J(led, '이/가')} “아무거나 좋아”를 자주 말하기 시작하면 신호예요. 정말 아무거나 좋은 게 아니라 말하기를 그만둔 거예요.` : '키를 번갈아 쥐는 사이예요. 여행은 한 사람이, 살림은 다른 한 사람이 정하는 식으로 나누면 싸울 일이 없어요.', c.axes.together >= 65 ? '익숙해져도 쉽게 식지 않아요. 같이 새로운 걸 시작할 때마다 처음처럼 보여요.' : '가만히 두면 식어요. 한 달에 한 번은 둘 다 처음 가 보는 곳에서 만나세요. 새로운 장소가 상대를 새롭게 보이게 해요.'] })

  out.push({ no: '04', title: '싸울 때의 두 사람', paras: [c.axes.conflict < 55 ? '같은 일로 세 번 싸웠다면, 그 일이 문제가 아니에요. 설거지로 싸우지만 진짜 하고 싶은 말은 “나 좀 알아줘”예요. 다음에는 설거지 얘기 말고 그 말을 하세요.' : c.axes.conflict < 72 ? '가끔 싸우고 금방 풀어요. 다만 푸는 방식이 달라요. 한 사람은 바로 얘기하고 싶고 한 사람은 시간이 필요해요. “한 시간 뒤에 얘기하자”라고 시간을 정하면 둘 다 편해요.' : c.stemRel === 'same' ? '둘 다 먼저 숙이기를 어려워해요. 대신 한쪽이 웃으면 금방 풀려요. 먼저 웃는 사람이 이기는 싸움이에요.' : c.axes.express >= 60 ? '크게 싸우는 일이 드물고, 서운한 것도 말로 푸는 편이에요. 이 힘을 당연하게 여기지만 않으면 돼요.' : '잘 안 싸워요. 그래서 더 조심해야 해요. 말을 안 하고 넘긴 것이 있을 수 있어요. 서운한 건 작을 때 꺼내세요.', c.axes.express < 60 ? '한 사람은 말해야 안다고 하고, 한 사람은 말 안 해도 알아주길 바라요. 정답은 없고 약속만 있어요. 바쁜 날에는 “오늘 바빠, 밤에 전화할게” 한 줄만 남기기로 하세요.' : '표현하는 결이 비슷해요. 싸운 날에도 이 장점은 남아 있으니, 먼저 말 거는 쪽이 지는 게 아니라는 것만 기억하세요.', c.stemRel === 'feed' ? `${J(lead, '이/가')} “나만 하는 것 같아”라고 말하는 날이 올 수 있어요. 그 전에 ${J(led, '이/가')} 먼저 “늘 고마워, 오늘은 내가 할게” 하면 그날이 안 와요.` : c.stemRel === 'control' ? `${J(led, '은/는')} 참다가 한꺼번에 말하는 쪽이에요. ${J(lead, '이/가')} 먼저 “요즘 나한테 서운한 거 하나만 말해 줘” 하고 물어보세요.` : '싸운 날 밤에는 결론을 내지 말고, 다시 얘기할 때만 정하고 주무세요.'] })

  out.push({ no: '05', title: '같이 산다면', paras: [pick([[good(c.monthBranch), '생활의 박자가 닮았어요. 배고픈 때도, 졸린 때도, 돈 쓰는 감각도 비슷해요. 같이 살면서 더 좋아질 짝이에요.'], [bad(c.monthBranch), '생활의 박자가 달라요. 한 사람은 바로 치우고 한 사람은 모아서 치워요. 누가 옳은지 따지면 평생 싸워요. 집안일은 반씩 나누지 말고, 덜 싫은 걸로 나누세요.'], [true, '생활은 맞추면 맞춰지는 정도예요. 처음 석 달에 정한 습관이 십 년을 가요. 그 석 달에 많이 얘기하세요.']]), pick([[bad(c.yearBranch), '자라 온 집의 분위기가 달라요. 명절, 용돈, 연락 횟수처럼 각자에게 당연한 것이 서로에게는 놀라워요. 결혼 전에 “우리 집은 원래 이랬어”를 서로 열 개씩 꺼내 보세요.'], [good(c.yearBranch), '자라 온 집의 분위기가 닮았어요. 양가 어른을 만나도 크게 어색하지 않아요.'], [true, '자라 온 집은 다르지만 부딪힐 만큼은 아니에요. 돈과 부모님 얘기만 미리 해 두면 돼요.']]), '살기 전에 이 질문을 해 보세요. “혼자 있고 싶은 날에는 나한테 어떻게 말해 줄래?” 이 대답을 미리 들어 둔 두 사람은 문이 닫혀도 불안하지 않아요.'] })

  const y0 = x.now.getFullYear() + (x.now.getMonth() >= 9 ? 1 : 0)
  const rows: string[] = []
  let shaken = 0
  for (let y = y0; y <= y0 + 5; y++) {
    const yb = EARTH[(((y - 4) % 12) + 12) % 12], ka = branchKind(yb, x.dayBranchA), kb = branchKind(yb, x.dayBranchB), ani = BR_ANI[yb]
    if (bad(ka) && bad(kb)) { shaken++; rows.push(`${y}년: 그해에 들어오는 ${josa(ani, '이/가')} 두 사람 모두를 건드려요. 이사나 이직 같은 큰일이 겹치면 서로에게 날이 서요. 큰 결정은 하나만 하세요.`) }
    else if (bad(ka) || bad(kb)) { shaken++; const w = bad(ka) ? a : b; rows.push(`${y}년: ${josa(ani, '이/가')} ${w === '나' ? '내' : nm(w)} 쪽을 건드려요. ${J(w, '이/가')} 예민한 해예요. ${J(w === a ? b : a, '이/가')} 이유를 캐묻지 않고 옆에 있어 주면 잘 지나가요.`) }
    else if (good(ka) || good(kb)) rows.push(`${y}년: ${josa(ani, '이/가')} ${good(ka) && good(kb) ? '두 사람 모두와' : ((good(ka) ? a : b) === '나' ? '내' : nm(good(ka) ? a : b) + '의') + ' 글자와'} 손을 잡아요. 약속을 정하고 한 걸음 나아가기 좋은 해예요.`)
  }
  out.push({ no: '06', title: '가까워지는 해, 흔들리는 해', paras: [shaken ? '흔들리는 해는 헤어지는 해가 아니에요. 서로에게 여유가 적은 해예요. 미리 알면 “아, 이래서 그렇구나” 하고 넘어갈 수 있어요.' : '앞으로 여섯 해 동안 두 사람을 크게 흔드는 해는 보이지 않아요.'], list: rows })

  out.push({ no: '07', title: '이번 주에 해 볼 것', paras: ['관계는 큰 이벤트보다 작은 반복으로 바뀌어요. 하나만 골라서 이번 주에 해 보세요.'], list: [c.axes.conflict < 65 ? '서운한 말은 “너는 왜”로 시작하지 말고 “나는 이럴 때 서운해”로 말하기' : '고마웠던 일 하나를 구체적으로 말하기. “어제 데리러 와 줘서 좋았어”처럼', c.strains.length ? '각자 혼자 쉬는 저녁을 하루 정하고, 그날은 연락이 늦어도 묻지 않기' : '처음 만난 날 갔던 곳에 다시 가 보기', lead ? `${J(led, '이/가')} 다음 데이트를 처음부터 끝까지 정해 보기` : '서로 상대가 좋아하는 것 하나를 배워 보기'] })

  // 점수가 왜 이렇게 나왔는지
  const plus = [good(c.dayBranch) && '가장 가까운 자리의 글자끼리 손을 잡아서', c.stemRel === 'combine' && '나를 나타내는 두 글자가 짝이라서', c.stemRel === 'feed' && '한쪽이 한쪽을 키워 주는 사이라서', c.stemRel === 'same' && '닮은 글자끼리라 말이 빨리 통해서', good(c.monthBranch) && '생활의 박자가 닮아서', good(c.yearBranch) && '자라 온 분위기가 닮아서', c.fills.length > 0 && `서로에게 힘이 되는 기운(${[...new Set(c.fills.map((f) => EL[f.el]))].join(', ')})을 가지고 있어서`].filter(Boolean) as string[]
  const minus = [bad(c.dayBranch) && '가장 가까운 자리의 글자끼리 부딪혀서', c.stemRel === 'clash' && '나를 나타내는 두 글자가 마주 서서', c.stemRel === 'control' && '한쪽으로 힘이 기울어서', bad(c.monthBranch) && '생활의 박자가 달라서', bad(c.yearBranch) && '자라 온 분위기가 달라서', c.strains.length > 0 && '상대의 센 기운이 버거울 때가 있어서'].filter(Boolean) as string[]
  out.push({ no: '08', title: '궁합 총평', paras: [`이 점수는 이렇게 나왔어요. ${plus.length ? `${plus.join(', ')} 올라갔어요.` : '크게 올려 준 것은 없어요.'} ${minus.length ? `${minus.join(', ')} 내려갔어요.` : '크게 깎인 것도 없어요.'}`, `${J(a, '과/와')} ${nm(b)}의 궁합은 ${c.score}점이에요. ${c.tier === 'top' ? '흔하지 않은 짝이에요. 좋은 짝일수록 당연하게 여기는 게 제일 큰 적이에요.' : c.tier === 'good' ? '오래 볼수록 고마워지는 짝이에요. 큰 결정도 같이 내려 볼 만해요.' : c.tier === 'work' ? '저절로 굴러가지는 않지만, 애쓴 만큼 돌아오는 짝이에요. 맞춰 본 두 사람은 점수 높은 사이보다 단단해져요.' : '쉬운 짝은 아니에요. 다만 어디서 부딪히는지 이제 알았으니, 모르고 싸우던 때와는 달라요. 큰 약속은 천천히 하세요.'}`, '점수는 두 사람의 글자를 견준 것일 뿐이에요. 오늘 저녁에 어떤 말투로 말을 거느냐가 이 점수보다 힘이 세요.'] })
  return out
}
