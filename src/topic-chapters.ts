/** 주제별 풀이(썸·매력·솔로탈출·결혼·아이·임신·학업…): 내 사주 계산값(십신 비율·용신·세운과 일지의 관계)으로 쓴 장별 풀이.
 *  전통 풀이를 참고용으로 읽기 쉽게 옮긴 것이며, 의학·입시 결과를 예측하거나 보장하지 않는다. */
import type { SajuResult, Element } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind, type RelKind } from './myeongri/match'
import type { Analysis, Group } from './myeongri'
import type { Chapter } from './match-chapters'
import { loveChapters } from './love-chapters'

const good = (k: RelKind) => k === 'harmony' || k === 'half'
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const EL: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const COLOR: Record<Element, string> = { tree: '초록·연두', fire: '붉은 계열', earth: '노랑·베이지', metal: '흰색·은회색', water: '남색·검정' }
const HABIT: Record<Element, string> = { tree: '식물 곁에서 쉬기, 가볍게 산책하기', fire: '햇볕 쬐기, 몸을 따뜻하게 하는 운동하기', earth: '식사·수면 시간을 일정하게 지키기', metal: '주변 정리하기, 할 일 줄이기', water: '물 자주 마시기, 혼자 쉬는 시간 만들기' }
const TIME: Record<Element, string> = { tree: '이른 아침', fire: '낮 시간', earth: '오후', metal: '해 질 무렵', water: '밤 시간' }
const brOf = (y: number) => EARTH[(((y - 4) % 12) + 12) % 12]
const ml = (a: number[]) => (a.length ? a.map((m) => m + '월').join(', ') : '뚜렷하게 보이는 달이 없어요')

interface Ctx {
  r: SajuResult; a: Analysis; y: number; male: boolean
  star: number; starName: string; sik: number; inn: number; bi: number; jae: number; gwan: number
  dayBr: string; hourBr: string | null; top: Group; second: Group
  joinM: number[]; badM: number[]; yk: RelKind; nextYears: { y: number; k: RelKind }[]
  dohwa: boolean; yong: Element; str: string; weak: boolean; strong: boolean
}
function ctx(r: SajuResult, a: Analysis, now: Date): Ctx {
  const male = r.input.gender === 'M'
  const y = now.getFullYear() + (now.getMonth() >= 10 ? 1 : 0)
  const dayBr = r.pillars[1].pillar.branch
  const months = Array.from({ length: 12 }, (_, i) => ({ m: i + 1, k: branchKind(EARTH[(i + 1) % 12], dayBr) }))
  const g = a.groups
  const ranked = (Object.keys(g) as Group[]).sort((p, q) => g[q] - g[p])
  return {
    r, a, y, male,
    star: male ? g['재성'] : g['관성'], starName: male ? '재성' : '관성',
    sik: g['식상'], inn: g['인성'], bi: g['비겁'], jae: g['재성'], gwan: g['관성'],
    dayBr, hourBr: r.input.unknownTime ? null : r.pillars[0].pillar.branch,
    top: ranked[0], second: ranked[1],
    joinM: months.filter((x) => good(x.k)).map((x) => x.m), badM: months.filter((x) => bad(x.k)).map((x) => x.m),
    yk: branchKind(brOf(y), dayBr),
    nextYears: [0, 1, 2, 3, 4].map((i) => ({ y: y + i, k: branchKind(brOf(y + i), dayBr) })),
    dohwa: r.pillars.some((p) => '子午卯酉'.includes(p.pillar.branch)),
    yong: a.yongsin.primary, str: a.strength.label,
    weak: a.strength.label === '신약' || a.strength.label === '극신약', strong: a.strength.label === '신강' || a.strength.label === '극신강',
  }
}
const TRAIT: Record<Group, { charm: string; skill: string; field: string }> = {
  식상: { charm: '말과 표현, 센스에서 나오는 매력', skill: '재치 있게 말하고 분위기를 풀어 주는 힘', field: '글·말·그림·음악 같은 표현과 창작' },
  재성: { charm: '현실 감각과 센스 있는 배려에서 나오는 매력', skill: '필요한 것을 정확히 챙겨 주는 실속 있는 힘', field: '숫자·실용·경제·사람을 다루는 일' },
  관성: { charm: '믿음직하고 단정한 태도에서 나오는 매력', skill: '약속을 지키고 책임지는 힘', field: '규칙과 체계가 있는 공부, 리더 역할' },
  인성: { charm: '깊이 있는 이해심과 지적인 분위기에서 나오는 매력', skill: '잘 듣고 이해하며 깊게 파고드는 힘', field: '읽고 연구하고 이해하는 공부' },
  비겁: { charm: '당당함과 의리, 주도하는 분위기에서 나오는 매력', skill: '목표를 정하면 끝까지 밀어붙이는 힘', field: '도전, 운동, 경쟁이 있는 활동' },
}
const lines = (...s: (string | false | undefined)[]) => s.filter(Boolean) as string[]
const NOTE = '이 풀이는 전통 명리를 읽기 쉽게 옮긴 참고용이에요. 중요한 결정은 현실의 사정과 함께 판단하세요.'

function some(c: Ctx): Chapter[] {
  return [
    { no: '01', title: '썸 탈 때 나는 어떤 사람', paras: lines(c.sik >= 0.22 ? '말과 표현으로 호감을 만드는 사람이에요. 대화가 길어질수록 상대가 편하다고 느끼기 쉬워요.' : '말보다 행동과 분위기로 마음을 보여 주는 사람이에요. 천천히 알아가는 만큼 신뢰가 쌓여요.', c.bi >= 0.3 ? '마음이 있으면 먼저 확인하려는 편이에요. 속도가 빨라 상대가 부담을 느끼지 않는지 살펴보세요.' : '상대가 먼저 다가오길 기다리는 때가 많아요. 마음에 든다면 호응 신호를 분명히 보여 주세요.') },
    { no: '02', title: '상대의 마음을 읽는 법', paras: lines('연락의 양보다 반응의 질을 보세요. 질문을 되돌려 주고 약속을 먼저 잡는 사람이 마음이 있는 사람이에요.', c.inn >= 0.3 ? '생각이 많아 상대의 한마디를 오래 곱씹기 쉬워요. 해석이 길어질 땐 직접 물어보는 편이 나아요.' : '직감이 빠른 편이에요. 다만 첫인상만으로 단정하지 말고 세 번은 만나 보세요.') },
    { no: '03', title: `${c.y}년 썸이 깊어지기 쉬운 시기`, paras: [c.joinM.length ? `인연의 기운이 맞는 달은 ${ml(c.joinM)}이에요. 이때 약속을 잡거나 마음을 표현하면 흐름을 타기 쉬워요.` : '뚜렷하게 강한 달은 없어요. 서로의 속도를 맞추는 데 집중하세요.', good(c.yk) ? `${c.y}년 전체 흐름도 관계가 가까워지기 좋은 편이에요.` : bad(c.yk) ? `${c.y}년은 오해가 생기기 쉬운 해라, 확신이 들 때까지 속도를 늦추면 좋아요.` : `${c.y}년은 잔잔한 흐름이라 꾸준한 만남이 힘이 돼요.`] },
    { no: '04', title: '썸에서 조심할 점', paras: lines(!!c.badM.length && `갈등이 생기기 쉬운 달은 ${ml(c.badM)}이에요. 이때는 중요한 이야기를 문자로 하지 말고 직접 만나서 하세요.`, c.sik >= 0.3 ? '농담이 가볍게 들리는 순간이 있어요. 진심을 전할 때는 장난을 빼세요.' : '표현이 적어 관심이 없는 것처럼 보일 수 있어요. 고맙다, 좋다는 말을 의식적으로 한 번 더 하세요.'), list: ['고백은 둘 다 여유 있는 날에', '연락 빈도를 상대에게 맞추기', '다른 사람과 비교하지 않기'] },
    { no: '05', title: '고백, 이렇게 하면 좋아요', paras: [`나는 ${c.str} 쪽이라 ${c.weak ? '상대의 반응을 충분히 확인한 뒤 천천히' : c.strong ? '마음을 정했다면 솔직하고 짧게' : '분위기를 보며 자연스럽게'} 고백하는 편이 맞아요.`, NOTE] },
  ]
}
function charm(c: Ctx): Chapter[] {
  const t = TRAIT[c.top], s = TRAIT[c.second]
  return [
    { no: '01', title: '나의 대표 매력', paras: [`가장 두드러진 건 ${t.charm}이에요.`, `사람들은 나의 ${t.skill}에서 편안함이나 신뢰를 느끼기 쉬워요.`] },
    { no: '02', title: '아직 덜 쓴 숨은 장점', paras: [`두 번째 장점은 ${s.charm}이에요.`, `평소엔 덜 드러나지만, 가까워질수록 보이는 ${s.skill}이 반전 매력이 돼요.`] },
    { no: '03', title: '매력 어필하는 방법', paras: ['처음 만났을 때는 가장 자신 있는 한 가지를 보여 주세요.', c.sik >= 0.22 ? '대화에서 재치와 공감을 보여 주세요. 질문을 많이 하는 사람이 매력적으로 기억돼요.' : '말을 많이 하기보다 눈을 맞추고 끄덕이는 태도가 강점이에요. 작은 배려를 행동으로 보여 주세요.'], list: ['첫 만남: 웃는 얼굴과 짧은 칭찬 한마디', '대화: 상대 이야기를 두 번 되물어 주기', 'SNS: 일상에서 좋아하는 것을 솔직하게 보여 주기'] },
    { no: '04', title: '매력을 깎아 먹는 습관', paras: lines(c.bi >= 0.35 && '내 의견을 밀어붙이는 순간 매력이 가려져요. 한 번 상대 의견을 묻고 시작해 보세요.', c.inn >= 0.35 && '생각이 길어 반응이 늦어질 수 있어요. 짧게라도 먼저 답하는 습관이 도움이 돼요.', c.gwan >= 0.35 && '기준이 높아 차갑게 보일 수 있어요. 70점이면 충분하다고 생각해 보세요.', '지쳤을 때 약속을 잡으면 매력이 줄어요. 컨디션 좋은 날을 고르세요.') },
    { no: '05', title: '나에게 어울리는 분위기', paras: [`어울리는 색은 ${COLOR[c.yong]} 계열이에요.`, `기분을 끌어올리는 습관으로는 ${HABIT[c.yong]}를 추천해요.`, NOTE] },
  ]
}
function escape(c: Ctx): Chapter[] {
  return [
    { no: '01', title: '솔로가 길어지는 이유', paras: lines(c.star < 0.12 ? `이성 인연을 뜻하는 ${c.starName} 기운이 약한 편이라 관계를 시작하는 계기가 늦게 오기 쉬워요.` : '인연의 기운은 있어요. 기회를 알아채고 움직이는 속도가 관건이에요.', c.bi >= 0.35 && '혼자서도 잘하는 사람이라 도움이 필요 없어 보여요. 가끔은 기댈 틈을 보여 주세요.', c.inn >= 0.35 && '신중해서 시작이 느려요. 3번 만나 보고 결정한다는 식의 기준을 정해 보세요.') },
    { no: '02', title: `${c.y}년 인연이 오는 때`, paras: [c.joinM.length ? `인연의 문이 열리기 쉬운 달은 ${ml(c.joinM)}이에요. 소개팅·모임 일정을 이 달에 모아 보세요.` : '특별히 강한 달은 없어서, 꾸준히 사람을 만나는 쪽이 유리해요.', good(c.yk) ? `${c.y}년은 관계가 시작되기 쉬운 해예요.` : `${c.y}년은 ${bad(c.yk) ? '서두르면 어긋나기 쉬운 해라 천천히 쌓는 만남이' : '잔잔한 흐름이라 취미 모임 같은 편한 만남이'} 어울려요.`] },
    { no: '03', title: '어디서 만나면 좋을까', paras: [c.sik >= 0.22 || c.dohwa ? '취미 모임·공연·SNS처럼 말과 분위기로 어울리는 자리가 좋아요.' : c.inn >= 0.25 ? '지인 소개나 배움의 자리(클래스·스터디)에서 인연이 이어지기 쉬워요.' : '직장·거래처·오래 알던 사람 등 신뢰가 쌓이는 관계에서 인연이 나와요.'], list: ['월 2회 새로운 모임 나가기', '지인에게 소개 부탁 한 번 하기', '프로필 사진 새로 찍기'] },
    { no: '04', title: '오늘부터 해볼 세 가지', paras: ['큰 결심보다 작은 행동이 인연을 불러요.'], list: [`${COLOR[c.yong]} 계열 옷이나 소품 하나 쓰기`, `${HABIT[c.yong]}`, '연락이 끊긴 지인에게 안부 보내기'] },
    { no: '05', title: '피하면 좋은 패턴', paras: lines(!!c.badM.length && `${ml(c.badM)}에 시작한 관계는 속도를 늦추고 지켜보세요.`, '상대 조건을 너무 일찍 단정하지 말고, 대화가 편한지를 먼저 보세요.', NOTE) },
  ]
}
function marry(c: Ctx): Chapter[] {
  const best = c.nextYears.filter((x) => good(x.k)).map((x) => x.y + '년')
  const care = c.nextYears.filter((x) => bad(x.k)).map((x) => x.y + '년')
  return [
    { no: '01', title: '나의 결혼관과 배우자 자리', paras: [`배우자 자리를 뜻하는 일지가 ${c.dayBr}이에요.`, c.star >= 0.2 ? `인연을 뜻하는 ${c.starName} 기운이 충분해요. 연애가 결혼으로 이어지기 쉬운 구조예요.` : `인연을 뜻하는 ${c.starName} 기운이 적은 편이라, 결혼을 생각하는 시기가 늦어질 수 있어요. 대신 마음먹은 뒤에는 신중하게 선택하는 편이에요.`] },
    { no: '02', title: '앞으로 5년, 결혼 흐름', paras: [best.length ? `배우자 자리와 해의 기운이 맞는 해는 ${best.join(', ')}이에요. 결혼 이야기를 구체화하기 좋아요.` : '5년 안에 특별히 강하게 맞는 해는 없어요. 서로의 준비 상태에 맞추는 편이 좋아요.', care.length ? `${care.join(', ')}은 갈등이 커지기 쉬워 일정을 서두르지 않는 편이 좋아요.` : ''] },
    { no: '03', title: '어울리는 배우자의 모습', paras: [c.male ? (c.star > 0.25 ? '활발하고 사교적인 사람과 어울려요.' : '차분하고 살림을 잘 챙기는 사람과 어울려요.') : (c.star > 0.25 ? '책임감 있고 안정감을 주는 사람과 어울려요.' : '자유롭고 배려심 있는 사람과 어울려요.'), `나에게 힘이 되는 기운은 ${EL[c.yong]}이라, ${EL[c.yong]} 기운이 있는 사람(성격·직업·분위기)에게 편안함을 느끼기 쉬워요.`] },
    { no: '04', title: '결혼 후 부딪히기 쉬운 점', paras: lines(c.bi >= 0.3 && '각자의 생활 방식을 고집해 부딪히기 쉬워요. 집안일·돈 관리 규칙을 미리 정해 두세요.', c.sik >= 0.3 && '솔직한 말이 상처가 되기도 해요. 서운한 건 그날 풀고 자세요.', c.inn >= 0.3 && '생각이 많아 말하지 않고 쌓아 두기 쉬워요. 한 주에 한 번 대화 시간을 가지세요.', '결혼 준비 때는 가치관(돈·자녀·거주지)을 먼저 맞춰 보세요.') },
    { no: '05', title: '결혼 준비 체크', paras: ['날짜를 고를 때는 택일(좋은 날 고르기)도 함께 활용해 보세요.', NOTE], list: ['결혼 시기에 대한 서로의 생각 확인', '결혼 자금과 대출 현황 공유', '양가 상견례 일정 상의'] },
  ]
}
function kid(c: Ctx): Chapter[] {
  return [
    { no: '01', title: '타고난 기질', paras: [`아이의 중심 기운은 ${EL[c.a.dayElement]}이에요.`, { tree: '호기심이 많고 새로운 걸 시작하길 좋아하는 아이예요.', fire: '표현이 풍부하고 분위기를 환하게 만드는 아이예요.', earth: '묵직하고 안정감을 좋아하는 아이예요.', metal: '또렷하고 정리·규칙을 좋아하는 아이예요.', water: '생각이 깊고 적응력이 좋은 아이예요.' }[c.a.dayElement]] },
    { no: '02', title: '배우는 스타일', paras: [`${TRAIT[c.top].field}에서 흥미를 보이기 쉬워요.`, c.inn >= 0.3 ? '읽고 이해하는 학습이 잘 맞아요. 이유를 설명해 주면 더 잘 따라와요.' : c.sik >= 0.3 ? '직접 해 보고 말로 표현하는 학습이 잘 맞아요.' : '짧은 시간 집중하는 방식이 잘 맞아요.'] },
    { no: '03', title: '친구 관계와 사회성', paras: [c.bi >= 0.3 ? '친구에게 당당하고 주도하려는 편이에요. 양보와 차례를 놀이처럼 배우면 좋아요.' : c.gwan >= 0.3 ? '규칙을 잘 지키지만 눈치를 많이 봐요. 마음 표현을 편하게 할 수 있게 도와 주세요.' : '친구와 어울리는 속도가 아이마다 달라요. 편한 친구 한두 명부터 시작하면 좋아요.'] },
    { no: '04', title: '생활 습관과 컨디션', paras: [`기운을 채워 주는 생활로는 ${HABIT[c.yong]}가 좋아요.`, '이는 의학적 진단이 아니라 생활 습관을 정할 때 쓰는 참고예요. 건강 걱정은 소아과에서 상담하세요.'] },
    { no: '05', title: '부모가 알면 좋은 한 가지', paras: [c.weak ? '아이가 여린 만큼 안정된 일과가 큰 힘이 돼요. 칭찬을 구체적으로 해 주세요.' : c.strong ? '힘이 넘치는 아이라 에너지를 쓸 곳이 필요해요. 운동이나 만들기 활동을 넣어 주세요.' : '균형이 잡힌 아이예요. 어떤 활동이든 천천히 맞는 걸 찾아가면 돼요.', NOTE] },
  ]
}
function kidguide(c: Ctx): Chapter[] {
  return [
    { no: '01', title: '이 아이에게 먹히는 칭찬', paras: [c.inn >= 0.3 ? '"어떻게 그걸 알았어?"처럼 이해한 점을 칭찬해 주세요.' : c.sik >= 0.3 ? '"네 생각 정말 재밌다"처럼 표현을 칭찬해 주세요.' : c.gwan >= 0.3 ? '"약속을 지켰네, 고마워"처럼 책임을 칭찬해 주세요.' : '"끝까지 해냈구나"처럼 과정을 칭찬해 주세요.'] },
    { no: '02', title: '훈육할 때 이렇게', paras: [c.strong ? '정면으로 맞서기 쉬운 아이예요. 선택지를 두 개 주고 고르게 하는 방식이 잘 통해요.' : c.weak ? '꾸중을 크게 받아들이는 아이예요. 단둘이 있을 때 짧고 차분하게 말해 주세요.' : '이유를 설명하면 잘 받아들여요. 약속은 미리 정해 두세요.'] },
    { no: '03', title: '공부 환경과 습관', paras: [`${TIME[c.yong]}에 집중이 잘 되기 쉬워요.`, `책상 주변에는 ${COLOR[c.yong]} 소품을 두면 차분히 앉는 데 도움이 될 수 있어요.`] },
    { no: '04', title: '마음이 힘들 때', paras: [`아이의 기운을 채우는 활동은 ${HABIT[c.yong]}이에요.`, c.inn >= 0.3 ? '속으로 삭이는 편이라, 하루 한 번 감정 이야기를 나누는 시간을 만들어 주세요.' : '몸을 움직이고 나면 감정이 풀려요. 같이 걷거나 뛰어 주세요.'] },
    { no: '05', title: `${c.y}년 아이의 흐름`, paras: [good(c.yk) ? `${c.y}년은 새로운 도전이나 환경 변화에 잘 적응하기 쉬운 해예요.` : bad(c.yk) ? `${c.y}년은 환경 변화로 마음이 흔들릴 수 있어요. 일과를 일정하게 유지해 주세요.` : `${c.y}년은 잔잔하게 실력을 쌓기 좋은 해예요.`, NOTE] },
  ]
}
function gifted(c: Ctx): Chapter[] {
  return [
    { no: '01', title: '가장 빛나는 재능', paras: [`가장 큰 재능은 ${TRAIT[c.top].skill}이에요.`, `${TRAIT[c.top].field} 쪽에서 소질이 드러나기 쉬워요.`] },
    { no: '02', title: '두 번째 재능과 조합', paras: [`${TRAIT[c.second].skill}이 보조 재능이에요.`, `${TRAIT[c.top].field}과 ${TRAIT[c.second].field}을 함께 쓰는 활동에서 재능이 커져요.`] },
    { no: '03', title: '몰입하는 방식', paras: [c.inn >= 0.3 ? '혼자 깊이 파고드는 몰입형이에요. 방해받지 않는 시간을 만들어 주세요.' : c.sik >= 0.3 ? '말하고 보여 주며 배우는 표현형이에요. 발표·전시 기회를 주세요.' : c.bi >= 0.3 ? '경쟁이나 목표가 있을 때 힘이 나는 도전형이에요. 작은 대회를 활용하세요.' : '차근차근 쌓아 가는 꾸준형이에요. 매일 같은 시간에 하는 습관이 좋아요.', `집중이 잘 되는 시간은 ${TIME[c.yong]}이에요.`] },
    { no: '04', title: '재능을 키우는 방법', paras: [`아이에게 힘이 되는 기운은 ${EL[c.yong]}이에요. ${HABIT[c.yong]} 활동을 곁들이면 균형이 잡혀요.`, '결과보다 과정을 인정해 주세요. 재능은 비교가 아니라 즐거움에서 자라요.'] },
    { no: '05', title: '꼭 알아 둘 점', paras: ['사주로 재능을 단정하거나 진로를 정하지 마세요. 아이가 직접 해 본 경험과 흥미가 더 중요한 근거예요.', NOTE] },
  ]
}
function pregFlow(c: Ctx) {
  const best = c.nextYears.filter((x) => good(x.k)).map((x) => x.y + '년')
  const hour = c.hourBr ? branchKind(brOf(c.y), c.hourBr) : null
  return { best, hour }
}
function preg(c: Ctx): Chapter[] {
  const { best, hour } = pregFlow(c)
  const kidStar = c.male ? c.gwan : c.sik
  return [
    { no: '01', title: '아이 인연의 구조', paras: [`전통 명리에서는 ${c.male ? '남자는 관성' : '여자는 식상'}을 자녀 인연의 별로, 시주를 자녀 자리로 읽어요.`, kidStar >= 0.15 ? '자녀 별의 기운이 충분해서, 마음의 준비가 되었을 때 인연이 열리기 쉬운 구조예요.' : '자녀 별의 기운이 약한 편이에요. 서두르기보다 컨디션과 일상의 균형을 먼저 챙기는 쪽이 좋아요.', c.hourBr ? `시지(자녀 자리)는 ${c.hourBr}이에요.` : '태어난 시간을 몰라 자녀 자리는 보지 못했어요.'] },
    { no: '02', title: '앞으로 5년의 흐름', paras: [best.length ? `기운이 잘 맞는 해는 ${best.join(', ')}이에요. 이때 계획을 세우면 마음이 편해지기 쉬워요.` : '5년 안에 특별히 강하게 맞는 해는 없어요. 몸과 마음 상태를 기준으로 천천히 계획하세요.', hour ? (good(hour) ? `올해는 자녀 자리와 해의 기운이 맞는 편이에요.` : bad(hour) ? '올해는 자녀 자리와 해의 기운이 부딪혀, 일정을 무리하게 잡지 않는 편이 좋아요.' : '올해는 자녀 자리와 큰 부딪힘 없이 잔잔해요.') : ''] },
    { no: '03', title: '마음과 생활의 균형', paras: [`나에게 힘이 되는 기운은 ${EL[c.yong]}이에요. ${HABIT[c.yong]}로 기운을 채워 보세요.`, c.a.elementStatus.missing.length || c.a.elementStatus.lack.length ? `부족한 기운(${[...c.a.elementStatus.missing, ...c.a.elementStatus.lack].map((e) => EL[e]).join('·')})은 색과 습관으로 가볍게 보완해 보세요.` : ''] },
    { no: '04', title: '이 풀이로 알 수 없는 것', paras: ['임신 가능성이나 성별은 사주로 알 수 없어요.', '임신과 건강에 관한 일은 병원과 전문의의 안내가 우선이에요.', NOTE] },
  ]
}
function samsin(c: Ctx): Chapter[] {
  const { best } = pregFlow(c)
  return [
    { no: '01', title: '삼신할매가 보는 아기 길목', paras: ['"아이고, 오래 기다렸구나. 아기 길목부터 살펴보자."', c.hourBr ? `자녀 자리(시지)는 ${c.hourBr}이야. ${(c.male ? c.gwan : c.sik) >= 0.15 ? '길목이 열려 있으니 마음만 편히 가져.' : '길목이 좁은 편이니 서두르지 말고 몸을 돌봐.'}` : '태어난 시간을 몰라 자녀 자리는 못 봤어. 그래도 마음이 편한 것이 제일 큰 길이야.'] },
    { no: '02', title: '아기가 오기 좋은 때', paras: [best.length ? `"기운이 맞는 해는 ${best.join(', ')}이야."` : '"이 몇 해 안에는 유난히 강한 해는 없구나. 서두르지 마."', c.joinM.length ? `달로는 ${ml(c.joinM)}이 마음 편히 준비하기 좋아.` : ''] },
    { no: '03', title: '삼신할매의 당부', paras: ['"밥은 거르지 말고, 잠은 충분히 자고, 걱정은 하루에 한 번만 해라."', `${EL[c.yong]} 기운이 힘이 되니 ${HABIT[c.yong]}도 곁들여 보렴.`] },
    { no: '04', title: '부부가 함께', paras: ['"아기는 엄마 아빠 둘이 맞이하는 거란다. 서로 탓하지 말고 다독여 줘라."', NOTE, '임신·건강은 병원 진료가 먼저이고, 성별이나 가능성은 사주로 알 수 없어요.'] },
  ]
}
function univ(c: Ctx): Chapter[] {
  const field = c.top === '인성' ? '인문·사범·연구 계열' : c.top === '식상' ? '예체능·미디어·언어 계열' : c.top === '재성' ? '경영·경제·실용 계열' : c.top === '관성' ? '법·행정·의약 등 체계가 뚜렷한 계열' : '체육·공학 등 도전과 실습 계열'
  return [
    { no: '01', title: '입시를 대하는 기운', paras: [c.inn >= 0.25 ? '배움의 기운이 든든해서 꾸준히 쌓은 공부가 점수로 이어지기 쉬워요.' : '공부 기운이 약한 편이라 생활 리듬을 만드는 것이 먼저예요.', c.gwan >= 0.25 ? '시험 압박을 견디는 힘이 있어요.' : '시험 압박에 약할 수 있어 실전 연습이 중요해요.'] },
    { no: '02', title: '앞으로 5년 중 흐름이 좋은 해', paras: [c.nextYears.filter((x) => good(x.k)).length ? `기운이 맞는 해는 ${c.nextYears.filter((x) => good(x.k)).map((x) => x.y + '년').join(', ')}이에요.` : '뚜렷한 해는 없어요. 매년 꾸준함이 결과를 만들어요.', bad(c.yk) ? `${c.y}년은 컨디션이 흔들리기 쉬워 수면 관리가 특히 중요해요.` : ''] },
    { no: '03', title: '잘 맞는 전형 스타일', paras: [c.inn >= 0.3 || c.gwan >= 0.3 ? '학업 성적과 시험 비중이 큰 전형이 잘 맞아요.' : c.sik >= 0.3 ? '면접·논술·실기처럼 표현이 반영되는 전형이 잘 맞아요.' : '내신과 활동을 고르게 보는 전형이 잘 맞아요.'] },
    { no: '04', title: '어울리는 학과 방향', paras: [`${field}에서 소질이 드러나기 쉬워요.`, `나에게 힘이 되는 기운이 ${EL[c.yong]}이라, ${EL[c.yong]}과 연결되는 분야에 끌릴 수도 있어요. 흥미와 성적이 우선이에요.`] },
    { no: '05', title: '막판 한 달 관리', paras: ['새 문제집을 늘리기보다 틀린 문제를 정리하세요.', `집중이 잘 되는 시간대는 ${TIME[c.yong]}이니 그때 어려운 과목을 배치하세요.`, NOTE] },
  ]
}
function study(c: Ctx): Chapter[] {
  return [
    { no: '01', title: '나의 공부 스타일', paras: [c.inn >= 0.3 ? '이해가 되어야 외우는 이해형이에요. 개념 정리 노트가 잘 맞아요.' : c.sik >= 0.3 ? '설명하며 배우는 표현형이에요. 친구에게 가르치듯 말해 보세요.' : c.bi >= 0.3 ? '목표와 경쟁이 있을 때 힘이 나요. 주간 목표를 세우세요.' : '차근차근 쌓는 꾸준형이에요. 하루 분량을 정해 두세요.'] },
    { no: '02', title: '집중이 잘 되는 시간', paras: [`${TIME[c.yong]}에 집중이 잘 되기 쉬워요.`, `어려운 과목은 이 시간대에 배치하고, 지치는 시간엔 복습이나 정리를 하세요.`] },
    { no: '03', title: '슬럼프가 오기 쉬운 달', paras: [c.badM.length ? `기운이 부딪히는 달은 ${ml(c.badM)}이에요. 이 달에는 계획을 가볍게 잡으세요.` : '특별히 크게 흔들리는 달은 보이지 않아요.', c.joinM.length ? `성과가 붙기 쉬운 달은 ${ml(c.joinM)}이에요. 이때 모의고사나 시험을 맞춰 보세요.` : ''] },
    { no: '04', title: '공부 환경 만들기', paras: [`책상 곁에 ${COLOR[c.yong]} 계열 소품을 두면 차분해지기 쉬워요.`, `쉬는 시간에는 ${HABIT[c.yong]}가 좋아요.`] },
    { no: '05', title: `${c.y}년 학업 흐름`, paras: [good(c.yk) ? `${c.y}년은 성과가 붙기 쉬운 해예요. 목표를 한 단계 높여 보세요.` : bad(c.yk) ? `${c.y}년은 흔들림이 있는 해라 무리한 계획보다 꾸준함이 좋아요.` : `${c.y}년은 잔잔하게 실력을 쌓는 해예요.`, NOTE] },
  ]
}

const BODY: Record<Element, string> = { tree: '간·눈·근육·관절', fire: '심장·혈압·혈액순환', earth: '소화기·위장·입맛', metal: '폐·호흡기·피부', water: '신장·허리·뼈·귀' }
const CARE: Record<Element, string> = { tree: '무리한 근력운동보다 스트레칭과 가벼운 걷기, 눈 쉬게 하기', fire: '갑자기 흥분하거나 과로하지 않기, 체온 유지하기', earth: '식사 시간 지키기, 과식과 야식 줄이기', metal: '환기와 보습, 미세먼지 날 마스크 쓰기', water: '몸을 차게 하지 않기, 허리를 따뜻하게 하고 물 자주 마시기' }
function parent(c: Ctx): Chapter[] {
  const weakEls = [...c.a.elementStatus.missing, ...c.a.elementStatus.lack]
  const strongEls = c.a.elementStatus.excess
  return [
    { no: '01', title: '타고난 체력의 결', paras: [c.weak ? '기운을 아껴 쓰며 오래 가는 타입이에요. 무리한 일정 뒤에는 꼭 쉬는 시간이 필요해요.' : c.strong ? '체력을 믿고 몸을 쓰는 타입이에요. 그래서 피로가 쌓여도 모르고 지나치기 쉬워요.' : '체력이 비교적 고르게 균형 잡힌 타입이에요. 생활 리듬만 지키면 안정적이에요.', `기운을 북돋우는 쪽은 ${EL[c.yong]}이에요. ${HABIT[c.yong]}가 도움이 돼요.`] },
    { no: '02', title: '신경 써 드리면 좋은 곳', paras: [weakEls.length ? `${weakEls.map((e) => EL[e]).join('·')} 기운이 약해요. 전통 풀이에서는 ${weakEls.map((e) => BODY[e]).join(', ')} 쪽을 살피라고 읽어요.` : '부족한 기운이 뚜렷하지 않아요. 한쪽으로 치우치지 않은 편이에요.', strongEls.length ? `${strongEls.map((e) => EL[e]).join('·')} 기운이 넘치는 편이라 ${strongEls.map((e) => BODY[e]).join(', ')} 쪽이 지치기 쉬워요.` : '', weakEls.length ? `생활 속에서는 ${CARE[weakEls[0]]}가 좋아요.` : ''] },
    { no: '03', title: `${c.y}년 컨디션`, paras: [good(c.yk) ? `${c.y}년은 기운이 맞는 해라 컨디션이 비교적 안정적이에요. 이때 건강검진을 미루지 말고 받아 보세요.` : bad(c.yk) ? `${c.y}년은 기운이 부딪히는 해예요. 계절이 바뀔 때와 과로한 뒤에 특히 몸을 살펴 드리세요.` : `${c.y}년은 큰 흔들림 없이 지나가는 해예요. 평소 습관을 꾸준히 지키는 게 최고예요.`, c.badM.length ? `컨디션이 흔들리기 쉬운 달은 ${ml(c.badM)}이에요. 이 달에는 일정과 외출을 가볍게 잡아 드리세요.` : '', c.joinM.length ? `기운이 편안한 달은 ${ml(c.joinM)}이에요. 검진이나 여행 계획은 이때가 좋아요.` : ''] },
    { no: '04', title: '앞으로 5년 흐름', paras: [c.nextYears.map((x) => `${x.y}년 ${good(x.k) ? '편안함' : bad(x.k) ? '조심' : '보통'}`).join(' · '), '조심하는 해에는 새로운 일을 벌이기보다 몸을 먼저 챙기게 도와 드리세요.'] },
    { no: '05', title: '하루 리듬과 생활 습관', paras: [`몸이 가장 편안한 시간은 ${TIME[c.yong]}이에요. 그 시간에 산책이나 가벼운 운동을 권해 보세요.`, `옷이나 소품은 ${COLOR[c.yong]} 계열이 마음을 편하게 해요.`] },
    { no: '06', title: '자녀가 해 드리면 좋은 것', paras: ['"건강 챙기세요"라는 말보다 함께 걷기나 같이 식사하기처럼 같이 하는 방식이 마음에 닿아요.', '정기 건강검진 날짜를 대신 알아보고 같이 가 드리면 가장 든든해요.', c.inn >= 0.3 ? '마음의 안정이 건강으로 이어지는 분이에요. 자주 안부를 묻고 이야기를 들어 드리세요.' : '혼자 참고 지나치는 편이라 몸이 보내는 신호를 먼저 물어봐 드리세요.'] },
    { no: '07', title: '꼭 알아 둘 점', paras: ['이 풀이는 전통 명리의 오행 균형을 읽기 쉽게 옮긴 참고용이에요. 질병을 진단하거나 예측하지 않아요.', '몸에 불편한 곳이 있으면 풀이보다 병원 진료가 먼저예요.', NOTE] },
  ]
}
export type TopicKey = 'parent' | 'some' | 'love' | 'charm' | 'escape' | 'marry' | 'kid' | 'kidguide' | 'gifted' | 'preg' | 'samsin' | 'univ' | 'study'
const BUILD: Record<TopicKey, (c: Ctx) => Chapter[]> = { some, love: (c) => loveChapters(c.r, c.a, new Date()), charm, escape, marry, kid, kidguide, gifted, preg, samsin, univ, study, parent }
export const TOPIC_KEYS = Object.keys(BUILD) as TopicKey[]
export const isTopic = (m: string): m is TopicKey => (TOPIC_KEYS as string[]).includes(m)
/** 풀이 맨 앞에 두는 "먼저 맞춰 보기": 내 사주와 지난 세 해의 관계(충·합 등)로 겪었을 법한 일을 단정적으로 짚어 신뢰를 먼저 쌓는다. */
const PAST: Record<RelKind, { rel: string; any: string }> = {
  clash: { rel: '가까운 사람과의 관계가 한 번 크게 흔들렸거나, 정리할 건 정리한 일이 있었을 거예요', any: '이사·이직·자리 이동처럼 몸이 움직이는 큰 변화를 하나는 겪었을 거예요' },
  punish: { rel: '말로 풀리지 않는 일로 마음고생을 길게 한 관계가 있었을 거예요', any: '풀릴 듯 안 풀리며 신경을 오래 쓴 일이 하나 있었을 거예요' },
  harm: { rel: '믿었던 사람에게 서운함이 쌓였다가 거리를 둔 일이 있었을 거예요', any: '잘해 주고도 속으로 서운했던 일이 있었을 거예요' },
  break: { rel: '이어질 듯하던 관계가 틀어졌다가 다시 맞춰진 일이 있었을 거예요', any: '세워 둔 계획이 한 번 틀어졌다가 다시 짜인 일이 있었을 거예요' },
  harmony: { rel: '새로 가까워진 사람, 또는 더 깊어진 관계가 하나 생겼을 거예요', any: '새로 맺은 약속이나 인연이 하나 생겼을 거예요' },
  half: { rel: '조금씩 가까워지다 자리를 잡은 사람이 있었을 거예요', any: '천천히 자리를 잡은 일이 하나 있었을 거예요' },
  none: { rel: '큰 사건보다 조용히 쌓아 온 관계가 중심이었을 거예요', any: '눈에 띄는 큰 사건보다 조용히 버틴 해였을 거예요' },
}
const GROUP_LINE: Record<Group, string> = {
  재성: '돈이든 사람이든 내 손으로 직접 챙겨야 하는 일이 유난히 많았죠.',
  식상: '말 한마디로 덕을 보기도, 곤란해지기도 한 적이 있었죠.',
  관성: '책임이나 눈치 때문에 마음이 눌린다고 느낀 때가 있었죠.',
  인성: '혼자 오래 고민하고 결론을 미룬 일이 있었죠.',
  비겁: '혼자 다 감당하다가 지친 적이 있었죠.',
}
function pastCheck(key: TopicKey, c: Ctx, now: Date): Chapter {
  const ny = now.getFullYear()
  const rel = ['some', 'love', 'charm', 'escape', 'marry'].includes(key)
  const row = (y: number) => {
    const k = branchKind(brOf(y), c.dayBr)
    return `${y}년엔 ${(rel ? PAST[k].rel : PAST[k].any)}.`
  }
  return {
    no: '00', title: '풀이 전에, 먼저 맞춰 볼게요',
    paras: [
      '앞날을 말하기 전에 지나온 길부터 짚어 볼게요. 맞는 부분이 있다면 뒤의 이야기도 믿고 들어 보세요.',
      row(ny - 1), row(ny),
      `${GROUP_LINE[c.top]} 이건 사주에 타고난 결이라서, 앞으로도 같은 자리에서 반복되기 쉬워요.`,
      '여기까지 고개가 끄덕여졌다면, 지금부터가 진짜 풀이예요.',
    ],
  }
}
const PAST_TOPICS: TopicKey[] = ['some', 'love', 'charm', 'escape', 'marry', 'parent']
export function topicChapters(key: TopicKey, r: SajuResult, a: Analysis, now: Date): Chapter[] {
  const base = BUILD[key](ctx(r, a, now))
  if (!PAST_TOPICS.includes(key)) return base
  return [pastCheck(key, ctx(r, a, now), now), ...base]
}

export interface TopicMeta { go: TopicKey | 'match'; hj: string; name: string; desc: string; cats: string[]; hook: string; gives: string[]; who: string; pts: string[]; tag?: string }
export const TOPICS: TopicMeta[] = [
  { go: 'some', hj: '心', name: '썸 사주', desc: '썸이 연애로 이어지는 시기와 대처법', cats: ['연애·결혼'], hook: '연락은 오는데 마음은 모르겠고, 고백할 타이밍은 더 모르겠을 때.', gives: ['썸에서의 내 모습', '상대 마음 읽는 법', '썸이 깊어지는 달', '고백 타이밍'], who: '요즘 마음에 둔 사람이 있는 분', pts: ['썸에서 드러나는 내 성향', '호감이 깊어지기 쉬운 달', '고백할 때 맞는 방식'], tag: 'NEW' },
  { go: 'love', hj: '戀', name: '연애 사주', desc: '나의 연애 성향과 인연이 오는 시기', cats: ['연애·결혼'], hook: '왜 매번 비슷한 사람에게 끌리고 비슷한 이유로 끝날까요? 연애 패턴을 사주로 짚어 봐요.', gives: ['타고난 연애 매력', '올해 연애 흐름', '인연이 오는 시기', '피해야 할 인연'], who: '연애운이 궁금한 분', pts: ['연애 성향과 매력', '올해 연애가 시작되는 시기', '이별수와 조심할 인연'] },
  { go: 'charm', hj: '華', name: '나의 매력 사주', desc: '내 매력과 장점을 살리는 어필 방법', cats: ['연애·결혼'], hook: '나의 어떤 점이 사람을 끌어당길까요? 장점을 알면 어필이 쉬워져요.', gives: ['대표 매력', '숨은 장점', '어필 방법', '깎아 먹는 습관'], who: '첫인상과 매력이 고민인 분', pts: ['대표 매력과 숨은 장점', '상황별 어필 방법', '어울리는 색과 분위기'], tag: 'NEW' },
  { go: 'match', hj: '緣', name: '궁합 보기', desc: '서로 끌리는 이유와 부딪히는 부분', cats: ['연애·결혼'], hook: '', gives: [], who: '썸·연애·결혼을 앞둔 분', pts: [] },
  { go: 'escape', hj: '出', name: '솔로 탈출 사주', desc: '인연이 오는 때와 만나는 방법', cats: ['연애·결혼'], hook: '솔로가 길어지는 데도 이유가 있어요. 구조를 알면 움직일 방향이 보여요.', gives: ['솔로가 길어지는 이유', '인연이 오는 달', '만나기 좋은 자리', '오늘 할 일 3가지'], who: '새로운 인연을 만나고 싶은 분', pts: ['솔로가 길어지는 이유', '인연이 오는 시기', '오늘부터 해볼 행동'], tag: 'NEW' },
  { go: 'marry', hj: '婚', name: '결혼 사주', desc: '결혼 시기와 배우자 자리 풀이', cats: ['연애·결혼'], hook: '결혼을 생각할 때 가장 궁금한 건 시기와 사람이에요.', gives: ['결혼관과 배우자 자리', '5년 결혼 흐름', '어울리는 배우자', '결혼 후 조심할 점'], who: '결혼을 앞두었거나 고민하는 분', pts: ['배우자 자리와 인연의 기운', '앞으로 5년의 결혼 흐름', '결혼 후 부딪히기 쉬운 점'], tag: 'NEW' },
  { go: 'kid', hj: '兒', name: '우리 아이 사주', desc: '아이의 타고난 기질과 배움 스타일', cats: ['가족·아이'], hook: '우리 아이는 어떤 아이일까요? 타고난 기질을 알면 대화가 쉬워져요.', gives: ['타고난 기질', '배우는 스타일', '친구 관계', '생활 습관'], who: '아이를 키우는 부모님', pts: ['기질과 성향', '배우는 방식', '부모가 알면 좋은 점'], tag: 'NEW' },
  { go: 'kidguide', hj: '導', name: '우리 아이 길라잡이', desc: '아이에게 맞는 칭찬·훈육·공부법', cats: ['가족·아이'], hook: '같은 말도 아이마다 다르게 들려요. 우리 아이에게 맞는 방법을 알려 드려요.', gives: ['먹히는 칭찬', '훈육 방법', '공부 환경', '올해 흐름'], who: '아이와의 대화가 어려운 부모님', pts: ['칭찬과 훈육 방법', '집중 잘 되는 시간', '올해 아이의 흐름'], tag: 'NEW' },
  { go: 'gifted', hj: '才', name: '영재 사주', desc: '아이의 재능과 키우는 방법', cats: ['가족·아이'], hook: '아이의 재능은 놀이처럼 먼저 나타나요. 어떤 쪽이 빛날지 짚어 봐요.', gives: ['가장 빛나는 재능', '조합 재능', '몰입 방식', '키우는 법'], who: '아이의 재능이 궁금한 부모님', pts: ['재능 유형', '몰입하는 방식', '재능을 키우는 방법'], tag: 'NEW' },
  { go: 'preg', hj: '胎', name: '임신 사주', desc: '아이 인연의 구조와 5년 흐름', cats: ['가족·아이'], hook: '아이를 기다리는 마음에 참고가 될 수 있는 전통 풀이예요. 가능성이나 성별은 알려주지 않아요.', gives: ['아이 인연의 구조', '5년 흐름', '마음과 생활의 균형'], who: '아이를 기다리는 분', pts: ['자녀 별과 자녀 자리', '앞으로 5년의 흐름', '마음과 생활 균형'], tag: 'NEW' },
  { go: 'samsin', hj: '祖', name: '삼신할매 임신 사주', desc: '삼신할매가 들려주는 아기 길목 이야기', cats: ['가족·아이'], hook: '"아이고, 오래 기다렸구나." 삼신할매가 따뜻하게 말해 주는 임신 준비 이야기예요.', gives: ['아기 길목', '아기가 오기 좋은 때', '삼신할매의 당부'], who: '아이를 기다리며 위로가 필요한 분', pts: ['아기 길목 풀이', '오기 좋은 해와 달', '부부가 함께 읽는 당부'], tag: 'NEW' },
  { go: 'parent', hj: '孝', name: '부모님 건강 사주', desc: '부모님의 체질 흐름과 챙겨 드릴 습관', cats: ['가족·아이'], hook: '부모님 건강이 걱정될 때, 타고난 체질의 결과 올해 컨디션을 짚어 드려요. 병을 진단하는 풀이는 아니에요.', gives: ['타고난 체력의 결', '신경 써 드릴 곳', '올해 컨디션과 5년 흐름', '자녀가 해 드릴 것'], who: '부모님 건강이 걱정되는 자녀', pts: ['체력의 결과 약한 기운', '조심할 달과 편안한 달', '생활 리듬과 소품', '효도 방법'], tag: 'NEW' },
  { go: 'univ', hj: '學', name: '대학 사주', desc: '입시 흐름과 어울리는 전형·학과 방향', cats: ['시험·학업'], hook: '합격은 노력이 만들지만, 컨디션이 흐르는 때는 알아 두면 도움이 돼요.', gives: ['입시 기운', '좋은 해', '전형 스타일', '학과 방향'], who: '대학 입시를 준비하는 학생과 부모님', pts: ['입시 기운과 흐름', '맞는 전형 스타일', '학과 방향'], tag: 'NEW' },
  { go: 'study', hj: '習', name: '학업 사주', desc: '공부 스타일과 집중 잘 되는 시간', cats: ['시험·학업'], hook: '공부법은 사람마다 달라요. 나에게 맞는 시간과 방법을 찾아 봐요.', gives: ['공부 스타일', '집중 시간', '슬럼프 시기', '공부 환경'], who: '공부 효율을 높이고 싶은 분', pts: ['공부 스타일', '집중 잘 되는 시간', '슬럼프가 오기 쉬운 달'], tag: 'NEW' },
]
