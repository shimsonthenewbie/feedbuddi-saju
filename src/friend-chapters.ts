/** 친구 찰떡궁합 · 배신자 사주: 두 사람의 궁합 계산값(matchCalc)으로 쓴 관계 풀이. 재미·참고용이며 사람을 단정하지 않는다. */
import type { SajuResult } from './engine/types'
import type { Analysis, Group } from './myeongri'
import type { MatchCalc, RelKind } from './myeongri/match'
import type { Chapter } from './match-chapters'
import { fieldLuck, josa, topMonth } from './myeongri/fieldLuck'
import { EL, monthWhy } from './scene'
import { J, nm, pairLine } from './pair-scene'

const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const good = (k: RelKind) => k === 'harmony' || k === 'half'
const lines = (...s: (string | false | undefined)[]) => s.filter(Boolean) as string[]
export interface FIn { calc: MatchCalc; a: string; b: string; ra: SajuResult; A: Analysis; rb: SajuResult; B: Analysis; now: Date }
const topOf = (a: Analysis) => (Object.keys(a.groups) as Group[]).sort((p, q) => a.groups[q] - a.groups[p])[0]
/** 두 사람 모두에게 좋은(나쁜) 달. 겹치는 달이 없으면 첫 사람 기준 */
function sharedMonth(x: FIn, mood: 'good' | 'bad') {
  const y = x.now.getFullYear() + (x.now.getMonth() >= 10 ? 1 : 0)
  const P = fieldLuck(x.ra, x.A, y, 'people')[mood], Q = fieldLuck(x.rb, x.B, y, 'people')[mood]
  const both = P.filter((m) => Q.some((n) => n.m === m.m)), t = topMonth(both.length ? both : P, mood === 'good' ? 1 : -1)
  return t && { y, m: t.m, both: both.length > 0, why: monthWhy(x.ra, x.A, y, t.m, mood) }
}
const TRIP: Record<Group, string> = { 비겁: '가고 싶은 곳이 분명해서 앞장서요', 식상: '분위기를 띄우고 사진을 찍어요', 재성: '숙소와 경비를 챙겨요', 관성: '시간표를 짜고 늦지 않게 깨워요', 인성: '맛집보다 이야기가 있는 곳을 찾아내요' }
const KEEP: Record<Group, string> = { 비겁: '연락은 뜸해도 부르면 나와요', 식상: '웃긴 걸 보면 바로 보내요', 재성: '생일과 필요한 것을 기억해요', 관성: '답장을 빼먹지 않아요', 인성: '한참 뒤에 긴 답장을 보내요' }
/** 상대에게 이런 글자로 보일 때 서운해지는 순간 */
const HURT: Record<string, string> = {
  비견: '내가 한 일을 상대가 자기 일처럼 말할 때예요. “우리가 했지”라는 말에 속이 상해요', 겁재: '똑같이 나누기로 한 것이 조금 모자랄 때예요. 액수보다 말 안 하고 넘어간 게 걸려요',
  식신: '해 준 것을 당연하게 여길 때예요. 고맙다는 말 한마디가 빠진 날을 오래 기억해요', 상관: '진심으로 한 조언을 잔소리로 들을 때예요. 그 뒤로는 알면서도 말을 안 해 줘요',
  편재: '급할 때만 찾는다고 느낄 때예요. 볼일이 있는 연락이 세 번 이어지면 마음이 식어요', 정재: '약속을 가볍게 바꿀 때예요. 시간을 비워 둔 쪽은 하루를 잃은 기분이 돼요',
  편관: '여럿 앞에서 놀림감이 될 때예요. 그 자리에서는 웃고 집에 와서 생각나요', 정관: '실망했다는 표정을 볼 때예요. 말로 혼나는 것보다 그 표정이 오래 남아요',
  편인: '비밀 얘기를 다른 사람에게서 들을 때예요. 한 번이면 속 얘기는 다시 안 해요', 정인: '힘들다고 했는데 해결책만 돌아올 때예요. 듣고 싶었던 건 “힘들었겠다”였어요',
}

/** 상대가 나에게 어떤 친구인지(내 글자에서 본 상대 글자의 역할) */
const AS_FRIEND: Record<string, string> = {
  비견: '거울 같은 친구예요. 말을 반만 해도 알아들어요. 대신 내 못난 점까지 비춰 줘서 가끔 이유 없이 얄미워요',
  겁재: '지고 싶지 않은 친구예요. 같이 있으면 더 잘하게 돼요. 밥값과 순서만 분명히 하면 평생 가는 맞수예요',
  식신: '챙겨 주고 싶은 친구예요. 맛있는 걸 먹으면 생각나요. 해 주는 게 기쁜데, 가끔은 받는 연습도 시켜 주세요',
  상관: '입이 풀리는 친구예요. 만나면 평소 못 하던 말이 나와요. 너무 풀려서 선을 넘는 날이 있으니 그것만 조심하세요',
  편재: '판을 벌이게 되는 친구예요. 여행도 일도 이 친구와는 바로 시작돼요. 돈 계산만 그날그날 하세요',
  정재: '생활이 이어지는 친구예요. 화려하지 않은데 제일 자주 봐요. 고맙다는 말을 빼먹기 쉬운 사이예요',
  편관: '긴장하게 만드는 친구예요. 이 친구 앞에서는 허투루 못 해요. 자극이 되는데 오래 있으면 지쳐요',
  정관: '반듯해지는 친구예요. 큰 결정을 앞두고 전화하게 돼요. 가끔은 바보 같은 얘기만 하는 날도 만드세요',
  편인: '묘하게 통하는 친구예요. 남들은 이해 못 하는 얘기를 둘만 재미있어해요. 연락이 뜸해도 서운해하지 마세요',
  정인: '기대게 되는 친구예요. 힘든 날 제일 먼저 생각나요. 기대는 쪽이 늘 같다면 이번엔 먼저 안부를 물어보세요',
}
const friendRole = (c: MatchCalc, a: string, b: string) => `${nm(a)}에게 ${J(b, '은/는')} ${AS_FRIEND[c.aSeesB]}.`

export function friendChapters(x: FIn): Chapter[] {
  const { calc: c, a, b } = x, ta = topOf(x.A), tb = topOf(x.B), up = sharedMonth(x, 'good'), dn = sharedMonth(x, 'bad')
  const tier = c.score >= 80 ? '찰떡이에요' : c.score >= 65 ? '잘 맞는 편이에요' : c.score >= 50 ? '손이 좀 가지만 오래가는 사이예요' : '달라서 재미있고 달라서 피곤한 사이예요'
  return [
    { no: '01', title: '찰떡궁합 점수', paras: [`${c.score}점, ${tier}.`, pairLine(c, a, b), friendRole(c, a, b), c.aSeesB === c.bSeesA ? '서로가 서로에게 똑같이 느껴요. 그래서 설명할 게 적은 사이예요.' : `거꾸로 ${nm(b)}에게 ${J(a, '은/는')} ${AS_FRIEND[c.bSeesA]}.`] },
    { no: '02', title: '둘이 있으면 좋은 점', paras: lines(c.fills.length ? `${(['a', 'b'] as const).filter((d) => c.fills.some((f) => f.who === d)).map((d) => `${nm(d === 'a' ? a : b)}에게 힘이 되는 ${josa(EL[c.fills.find((f) => f.who === d)!.el], '을/를')} ${J(d === 'a' ? b : a, '이/가')} 가지고 있어요.`).join(' ')} 만나고 집에 가는 길에 기운이 나는 데는 다 이유가 있어요.` : '서로에게 없는 것을 채워 주는 사이는 아니에요. 대신 뺏기는 것도 없어서 오래 봐도 지치지 않아요.', c.axes.flow >= 60 ? '얘기가 끊겨도 어색하지 않아요. 그게 제일 어려운 거예요.' : '처음 삼십 분은 늘 조금 어색해요. 그 삼십 분을 넘기면 다른 사람처럼 편해져요. 짧게 자주보다 길게 가끔이 맞아요.', c.axes.together >= 60 ? '같이 뭔가를 배우거나 여행을 가 보세요. 붙어 있을수록 좋아지는 사이예요.' : '하루 종일 붙어 있기보다 저녁 한 끼가 맞아요. 헤어질 때 아쉬운 정도가 이 우정의 비결이에요.') },
    { no: '03', title: '부딪히기 쉬운 순간', paras: lines(c.axes.conflict < 55 ? '장난이 선을 넘을 때예요. 둘 다 웃다가 한쪽이 먼저 웃음을 멈춰요. 그 표정을 봤으면 바로 “방금 건 심했다”라고 하세요. 다음 날이면 두 배로 어려워져요.' : '크게 싸우는 일은 드물어요. 대신 약속이 두 번 연달아 밀리면 조용히 멀어져요. 못 보게 되면 그 자리에서 다음 날짜를 잡으세요.', bad(c.dayBranch) && '생활 방식이 달라요. 한 사람은 여행 가서 아침 일찍 나가고 싶고 한 사람은 늦잠을 자고 싶어요. 여행 전에 “각자 다니는 반나절”을 정해 두면 싸울 일이 없어요.', good(c.dayBranch) && '생활 리듬이 닮아서 같이 여행 가도 편해요. 배고픈 시간까지 비슷해요.') },
    { no: '04', title: '둘의 역할', paras: [ta === tb ? `둘이 여행을 가면 둘 다 ${TRIP[ta]}. 같은 역할이 둘이라 편하기도 하고 부딪히기도 해요. 이번엔 한 사람만 맡고 다음엔 바꾸세요.` : `여행을 가면 ${J(a, '은/는')} ${TRIP[ta]}. ${J(b, '은/는')} ${TRIP[tb]}. 역할이 달라서 둘이 가면 빠지는 게 없어요.`, ta === tb ? `연락하는 모습도 닮았어요. 둘 다 ${KEEP[ta]}.` : `연락하는 모습도 달라요. ${J(a, '은/는')} ${KEEP[ta]}. ${J(b, '은/는')} ${KEEP[tb]}. 다른 것이지 마음이 덜한 게 아니에요.`, up ? `${up.y}년에는 ${up.m}월에 만나세요. ${up.both ? '두 사람 모두 사람 복이 드는 달이에요.' : up.why} 오래 미룬 여행이나 새로운 일을 같이 시작하기 좋아요.` : '유난히 좋은 달은 없으니 두 달에 한 번, 날짜를 미리 정해 두세요.', dn ? `${dn.m}월에는 장난을 조금 줄이세요. ${dn.both ? '둘 다 예민해지는 달이라 웃자고 한 말이 남아요.' : dn.why}` : ''].filter(Boolean) },
    { no: '05', title: '오래 가는 비결', paras: [c.stemRel === 'feed' || c.stemRel === 'control' ? `${J(c.direction === 'a' ? a : b, '이/가')} 끌고 가는 일이 많은 사이예요. 이번 약속은 반대쪽이 장소를 정해 보세요. 별것 아닌데 관계의 무게가 달라져요.` : '연락하는 쪽이 늘 같은 사람은 아닌지 보세요. 최근 세 번을 떠올려서 모두 한쪽이었다면, 오늘은 다른 쪽 차례예요.', '이 말을 한번 보내 보세요. “갑자기 생각나서. 별일 없지?” 이유 없는 연락이 제일 오래 남아요.', '친구 궁합은 재미로 보는 참고예요. 우정은 두 사람이 만들어요.'] },
  ]
}

const MONEY_STAR = ['겁재', '편재']
export function betrayChapters(x: FIn): Chapter[] {
  const { calc: c, a, b } = x, dn = sharedMonth(x, 'bad')
  const risk = 100 - c.score
  const lv = risk >= 55 ? '마음을 다 열기 전에 천천히 알아 가면 좋은 사이' : risk >= 38 ? '선만 분명하면 괜찮은 사이' : '믿고 지내도 편안한 사이'
  const money = MONEY_STAR.includes(c.aSeesB) || MONEY_STAR.includes(c.bSeesA)
  return [
    { no: '01', title: '이 사람, 믿어도 될까', paras: [`${lv}예요. ${c.score >= 62 ? (good(c.dayBranch) ? '가장 가까운 자리의 글자끼리 손을 잡고 있거든요.' : '크게 부딪히는 글자가 적거든요.') : (bad(c.dayBranch) ? '가장 가까운 자리의 글자끼리 부딪혀서, 친해진 뒤에 오해가 생기기 쉬워요.' : '서로 다른 데가 많아서 익숙해지는 데 시간이 걸려요.')}`, pairLine(c, a, b), '배신할 사람인지를 맞히는 풀이가 아니에요. 어디서 서운해지고 어디서 틀어지기 쉬운지를 미리 보는 풀이예요. 알고 있으면 대부분 막을 수 있어요.'] },
    { no: '02', title: '틀어지기 쉬운 지점', paras: lines(money ? '돈이 끼면 조심하세요. 서로의 글자에서 상대가 “내 몫을 나누는 사람”으로 보여요. 친해서 말로만 정한 돈이 제일 위험해요. 빌려줄 때는 못 받아도 되는 만큼만, 같이 할 때는 나누는 비율부터 적으세요.' : '돈보다 말이 문제예요. 다른 사람에게 한 얘기가 돌아서 들어올 때 마음이 상해요. 비밀이라면 “이건 너만 알고 있어”를 꼭 붙이세요. 안 붙이면 비밀인 줄 몰라요.', bad(c.dayBranch) && '가까이 지낼수록 작은 습관이 걸려요. 늦는 버릇, 말을 끊는 버릇 같은 거예요. 세 번 참고 네 번째에 터지지 말고, 처음에 웃으면서 말하세요.', bad(c.monthBranch) && '일로 엮이면 입장이 갈려요. 같은 자리를 두고 겨루거나 한쪽이 윗사람이 되면 우정이 시험받아요. 일은 일대로, 밥은 밥대로 하세요.', c.stemRel === 'control' && `${J(c.direction === 'a' ? a : b, '이/가')} 정하고 상대가 따르는 일이 많아요. 따르던 쪽은 불만을 말하지 않고 어느 날 조용히 사라져요. “너는 어떻게 하고 싶어?”를 자주 물어보세요.`) },
    { no: '03', title: '서운해지는 순간', paras: [`${J(a, '이/가')} 서운해지는 건 ${HURT[c.aSeesB]}.`, c.aSeesB === c.bSeesA ? `${nm(b)}도 똑같은 데서 서운해해요. 내가 싫었던 일은 상대에게도 하지 않으면 돼요.` : `${J(b, '이/가')} 서운해지는 건 ${HURT[c.bSeesA]}.`, dn ? `${dn.y}년에는 ${dn.m}월을 조심하세요. ${dn.both ? '두 사람 모두 오해가 생기기 쉬운 달이에요.' : dn.why} 이달에 들은 말은 하루 묵히고, 돈 얘기는 다음 달로 넘기세요.` : '가까운 때에 두 사람을 크게 흔드는 달은 보이지 않아요.', '서운한 날에는 이렇게 말해 보세요. “별거 아닌데, 아까 그 말이 좀 걸렸어.” 별거 아니라고 먼저 말해 주면 상대도 방어하지 않아요.'] },
    { no: '04', title: '믿을 수 있는 신호', paras: [c.axes.express >= 60 ? '속마음을 늦게 꺼내도, 한쪽이 먼저 꺼내면 금방 풀리는 사이예요. 이게 이 사이의 제일 큰 힘이에요.' : '둘 다 속마음을 잘 안 꺼내요. 이상하다 싶으면 혼자 해석하지 말고 물어보세요. “혹시 나한테 서운한 거 있어?” 열에 여덟은 다른 일 때문이에요.', '사주보다 정확한 신호가 세 가지 있어요. 이 가운데 둘이 보이면 마음을 열어도 돼요.'], list: ['작은 약속을 지키거나, 못 지킬 때 미리 말한다', '내가 잘됐을 때도 연락이 온다', '없는 사람 얘기를 할 때 말을 아낀다'] },
    { no: '05', title: '관계를 지키는 방법', paras: ['사이가 좋을 때 선을 정하세요. 나빠진 다음에 정하는 선은 벽이 돼요.', '서운함은 다른 친구가 아니라 그 사람에게 먼저 말하세요. 제삼자를 거친 말은 반드시 더 아프게 도착해요.', '재미로 보는 참고예요. 실제 사람을 판단하는 근거로 쓰지 마세요.'] },
  ]
}
