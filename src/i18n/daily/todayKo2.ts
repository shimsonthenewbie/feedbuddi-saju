/** 오늘의 운세 2.0 보강 문구 (시간대 비유·영역 중간문장·행운 확장·근거·프로필·띠·별자리). "경향" 어조. */
import type { Element } from '../../engine/types'
import type { TodayData, SlotKey } from '../../myeongri/today'
import { soft } from '../../myeongri/today'
import { DM } from '../../myeongri/plain'
import { SIP_FAV, UNS_FAV, type Fav } from '../../myeongri/daily'
import { getTwelveMeteor } from '../../engine/saju'

export type Tier = 'hi' | 'mid' | 'lo'
// 자리(salt)마다 서로 독립적으로 고르도록 섞는다. 예전 식은 문장들이 늘 같은 조합으로 묶여 나왔다.
export const pick = <T>(a: T[], seed: number, salt = 0): T => a[((): number => { let h = (seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0 })() % a.length]

export const SLOT2: Record<SlotKey, Record<Tier, string[]>> = {
  morning: {
    hi: ['해가 떠오르는 길 위를 달리는 듯한 오전이에요. 머리가 맑고 손이 빨라지기 쉬우니 중요한 일을 먼저 끝내 두세요.', '맑게 갠 아침 하늘처럼 시작이 산뜻한 오전이에요. 회의나 면담, 부탁할 일이 있다면 이 시간에 꺼내 보세요.', '첫 단추가 잘 끼워지기 쉬운 오전이에요. 오늘 계획 중 가장 어려운 일을 앞에 두면 흐름이 풀리기 쉬우니 먼저 손대 보세요.'],
    mid: ['안개가 서서히 걷히는 아침 같은 오전이에요. 처음엔 느리지만 갈수록 속도가 붙을 수 있으니 조급해하지 않고 이어 가세요.', '잔잔한 호수 같은 오전이에요. 큰일을 벌이기보다 할 일을 정리하고 메일과 연락부터 훑어보세요.', '평소 리듬대로 흘러가기 쉬운 오전이에요. 아침 루틴을 지키면 컨디션이 안정적으로 이어질 수 있으니 평소 페이스를 유지하세요.'],
    lo: ['짙은 안개 속을 천천히 걷는 듯한 오전이에요. 몸과 마음이 무거워질 수 있으니 중요한 결정은 오후로 미루세요.', '출발선에서 발이 걸리기 쉬운 오전이에요. 서두르면 실수가 생길 수 있으니 한 번 더 확인하고 움직이세요.', '아침부터 변수가 끼어들기 쉬운 오전이에요. 일정을 느슨하게 잡고 급한 말은 줄이세요.'],
  },
  afternoon: {
    hi: ['한낮의 햇살처럼 기운이 밝게 퍼지기 쉬운 오후예요. 사람을 만나고 제안을 건네기에 알맞은 시간이니 적극적으로 움직여 보세요.', '순풍을 만난 돛단배 같은 오후예요. 미뤄 둔 연락이나 협의를 이 시간에 진행하면 좋은 반응이 따를 수 있으니 활용해 보세요.', '일이 손에 잘 붙는 오후예요. 성과가 눈에 보이기 쉬우니 평가받는 일정은 이때 잡아 두세요.'],
    mid: ['잔잔한 강물처럼 이어지는 오후예요. 속도는 평범하지만 꾸준히 하면 할 일이 차곡차곡 마무리되기 쉬우니 차분히 이어 가세요.', '점심 뒤 나른함만 넘기면 무난한 오후예요. 집중 시간을 길게 잡고 쉬는 시간은 짧게 가져가세요.', '큰 기복 없이 흘러가기 쉬운 오후예요. 회의나 약속은 평소 방식대로 진행하세요.'],
    lo: ['구름이 해를 가리는 듯한 오후예요. 의견이 엇갈리거나 변수가 생길 수 있으니 말은 짧고 부드럽게 하세요.', '역풍을 만난 배처럼 힘이 들 수 있는 오후예요. 욕심내서 밀어붙이기보다 정리와 점검에 시간을 쓰세요.', '작은 오해가 커지기 쉬운 오후예요. 메시지는 보내기 전에 한 번 더 읽어 보세요.'],
  },
  night: {
    hi: ['별이 켜지는 저녁처럼 마음이 풀리기 쉬운 밤이에요. 약속이나 모임, 좋은 사람과의 대화에 잘 맞으니 편하게 시간을 보내세요.', '하루의 수고가 보상받기 쉬운 밤이에요. 아이디어가 떠오를 수 있으니 메모장을 곁에 두세요.', '따뜻한 불빛 아래 앉은 듯한 밤이에요. 미뤄 둔 이야기를 꺼내 보세요.'],
    mid: ['조용히 물결이 잦아드는 밤이에요. 내일 준비를 해 두고 일찍 마무리하세요.', '차분하게 하루를 정리하기 좋은 밤이에요. 가벼운 취미나 산책으로 긴장을 풀어 주세요.', '특별한 일 없이 평온하기 쉬운 밤이에요. 화면을 줄이고 잠자리를 일찍 준비하세요.'],
    lo: ['달이 구름에 가린 듯 생각이 많아질 수 있는 밤이에요. 잠이 얕아질 수 있으니 일찍 쉬세요.', '밤에 꺼낸 말은 아침에 후회하기 쉬워요. 큰 결정과 감정적인 연락은 다음 날 아침으로 미루세요.', '피로가 한꺼번에 몰려올 수 있는 밤이에요. 야식과 늦은 일정은 줄이고 따뜻하게 쉬세요.'],
  },
}

type Ax = 'money' | 'love' | 'work' | 'health' | 'study'
export const MIDS: Record<Ax, Record<Tier, string[]>> = {
  money: {
    hi: ['지출보다 들어오는 돈의 흐름이 앞서기 쉬운 날이에요.', '고민하던 거래라면 상대 반응이 호의적일 가능성이 높아요.', '받을 돈이나 정산할 일이 있다면 챙겨 두면 순조로워요.'],
    mid: ['큰 이득을 노리기보다 지키며 쌓는 쪽이 어울려요.', '예상한 만큼만 들고 나는 안정적인 흐름이 예상돼요.', '작은 지출이 모이기 쉬우니 카드 내역을 훑어보세요.'],
    lo: ['기분에 따라 충동적으로 쓰는 돈이 늘어나기 쉬운 날이에요.', '남의 말만 듣고 서둘러 결정하면 손해를 볼 수 있어요.', '오늘 놓치는 돈은 크지 않으니 조급해하지 않아도 돼요.'],
  },
  love: {
    hi: ['말투와 표정이 부드러워 처음 만나는 사람에게도 호감을 줘요.', '연인이 있다면 사소한 다정함이 오래 기억에 남는 시기예요.', '혼자라면 일상 속 우연한 대화에서 설렘이 시작될 수 있어요.'],
    mid: ['화려한 이벤트보다 평소처럼 편안한 시간이 관계를 단단하게 해요.', '상대가 바쁘거나 무심해 보여도 오늘은 깊이 고민하지 마세요.', '혼자만의 시간을 보내는 것도 마음을 채우는 데 도움이 돼요.'],
    lo: ['마음이 불안해 상대의 말을 곡해해서 듣기 쉬운 편이에요.', '작은 서운함이 쌓이면 괜히 예민하게 반응할 수 있어요.', '상대 반응이 미지근해도 마음이 식은 게 아니라 오늘 흐름 탓일 수 있어요.'],
  },
  work: {
    hi: ['판단이 빠르고 정확해 어려운 결정도 매끄럽게 풀리는 편이에요.', '윗사람이나 거래처의 신뢰를 얻기에 순조로운 흐름이에요.', '망설이던 일을 시작하면 생각보다 빠르게 속도가 붙어요.'],
    mid: ['새로운 시도보다는 하던 일의 완성도를 높이세요.', '당장 알아주지 않아도 오늘 쌓은 성실함은 훗날 평가로 돌아와요.', '회의가 길어질 수 있으니 핵심만 정리해 가는 편이 수월해요.'],
    lo: ['서두르면 순서가 꼬이고 놓친 부분에서 실수가 생기기 쉬워요.', '의견이 엇갈려도 이기려 하기보다 한 걸음 물러서세요.', '중요한 일일수록 오늘은 초안만 잡고 내일 마무리하세요.'],
  },
  health: {
    hi: ['푹 자고 일어난 듯 몸이 가볍고 소화와 컨디션도 안정적이에요.', '운동 효과가 잘 나타나는 날이라 평소보다 강도를 조금 높여도 무난해요.', '기분이 활력을 불어넣어 활동량이 많아도 평소보다 덜 지쳐요.'],
    mid: ['큰 탈은 없지만 오래 앉아 있으면 어깨와 목이 뻐근해지기 쉬워요.', '카페인과 간식에 기대기 쉬우니 물과 식사 시간을 챙기세요.', '저녁에 가볍게 산책하는 것만으로도 컨디션이 한결 가벼워져요.'],
    lo: ['몸이 보내는 작은 신호를 놓치기 쉬우니 피곤하면 바로 쉬세요.', '마음이 급해질수록 위장과 목, 어깨가 먼저 긴장하기 쉬워요.', '컨디션이 떨어질 때 억지로 버티면 내일까지 피로가 이어질 수 있어요.'],
  },
  study: {
    hi: ['이해가 단번에 되는 느낌이 들고 외운 내용도 오래 남는 편이에요.', '까다로운 개념도 차근차근 풀어 보면 길이 보이는 흐름이에요.', '시험이나 자격증 준비 중이라면 오늘의 집중력을 적극 활용하세요.'],
    mid: ['빠른 속도보다 꾸준함이 힘을 발휘하는 날이에요.', '이미 아는 내용을 다시 정리하는 시간이 가장 큰 효과를 내요.', '오래 앉아 있기보다 짧은 시간을 여러 번 나누어 집중하세요.'],
    lo: ['책을 펼쳐도 잡념이 끼어들어 집중의 흐름이 자주 끊기기 쉬워요.', '오늘 암기가 잘 안 되는 건 실력이 아니라 컨디션 탓이니 자책하지 마세요.', '새로운 지식을 채우기보다 이미 배운 내용을 훑어보는 편이 효율적이에요.'],
  },
}

export const CHECK_T: Record<Ax, string> = { money: '수입·거래 확인하기', love: '먼저 안부 건네기', work: '중요한 일 먼저 처리하기', health: '가볍게 몸 움직이기', study: '미뤄 둔 공부 펴기' }
/** 오늘의 '주의' 칸 글. 점수가 좋은 날에도 조심할 말만 나오게 따로 둔다 */
export const CAUTION_X: Record<Ax, string[]> = {
  money: ['싸다는 말에 계획에 없던 물건을 사기 쉬워요. 장바구니에 담아 두고 내일 다시 보세요.', '작은 결제가 모여 커지기 쉬운 날이에요. 저녁에 오늘 쓴 돈을 한번 더해 보세요.', '돈을 빌려 달라거나 같이 투자하자는 말에는 바로 답하지 마세요. 하루만 미뤄도 생각이 달라져요.'],
  love: ['편한 사이라고 말이 짧아지기 쉬워요. 부탁할 때 “고마워” 한마디를 붙이세요.', '무심코 한 말이 서운하게 들릴 수 있어요. 답이 없으면 짐작하지 말고 괜찮은지 물어보세요.', '지난 일을 다시 꺼내기 쉬운 날이에요. 오늘 일만 이야기하면 다툼이 커지지 않아요.'],
  work: ['서류나 문자를 급하게 넘기면 다시 할 일이 생겨요. 이름, 날짜, 금액을 한 번 더 확인하세요.', '부탁을 받으면 선뜻 맡기 쉬워요. 언제까지 해야 하는지 먼저 물어보고 답하세요.', '서두르다 순서를 건너뛰기 쉬워요. 시작하기 전에 할 일을 세 줄로 적어 보세요.'],
  health: ['의욕이 앞서 무리하기 쉬워요. 약속 사이에 삼십 분은 비워 두세요.', '끼니를 대충 넘기면 저녁에 기운이 빠져요. 따뜻한 것으로 한 끼는 제대로 드세요.', '늦게까지 깨어 있기 쉬운 날이에요. 평소보다 삼십 분 일찍 누우세요.'],
  study: ['휴대전화를 잠깐 본다는 게 한 시간이 되기 쉬워요. 집중할 때는 다른 방에 두세요.', '여러 가지를 한꺼번에 보면 남는 게 적어요. 오늘은 한 가지만 끝까지 보세요.', '아는 것 같아서 넘긴 부분이 헷갈리기 쉬워요. 한 번 소리 내어 설명해 보세요.'],
}
export const CAUTION_T: Record<Ax, string> = { money: '충동 결제 줄이기', love: '말끝 다듬기', work: '서명·결정 미루기', health: '무리한 일정 피하기', study: '산만함 줄이기' }

export const EL_EXT: Record<Element, { color: string; avoid: string; food: string[]; item: string[]; coordi: string[]; place: string[] }> = {
  tree: { color: '초록', avoid: '초록색', food: ['신선한 샐러드', '제철 나물', '녹차'], item: ['작은 화분', '나무 소재 펜', '초록색 노트'], coordi: ['연한 초록 상의에 베이지 하의', '린넨 셔츠에 편한 면바지'], place: ['공원 산책로', '서점'] },
  fire: { color: '빨강', avoid: '빨간색', food: ['매콤한 음식', '붉은 과일', '따뜻한 국물'], item: ['붉은 계열 파우치', '따뜻한 텀블러', '향초'], coordi: ['붉은 포인트가 들어간 니트', '밝은 상의에 어두운 하의'], place: ['햇볕 드는 카페', '밝은 조명의 매장'] },
  earth: { color: '노랑·베이지', avoid: '노랑·베이지', food: ['고구마·단호박', '잡곡밥', '꿀차'], item: ['가죽 지갑', '도자기 컵', '베이지색 에코백'], coordi: ['베이지·카멜 톤 코트', '황토색 니트에 청바지'], place: ['집·정원', '단골 식당'] },
  metal: { color: '흰색·은색', avoid: '흰색·은색', food: ['배·무', '흰살생선', '두부 요리'], item: ['은색 시계', '금속 볼펜', '흰색 손수건'], coordi: ['흰 셔츠에 회색 재킷', '은색 액세서리를 더한 단정한 룩'], place: ['도서관', '정돈된 사무실'] },
  water: { color: '파랑·검정', avoid: '파랑·검정', food: ['미역국', '해산물', '물 넉넉히'], item: ['투명한 물병', '네이비 에코백', '유리 소품'], coordi: ['네이비 재킷에 검정 팬츠', '짙은 블루 계열의 차분한 룩'], place: ['강가·호수 근처', '조용한 서재'] },
}

const SK = '갑을병정무기경신임계', BK = '자축인묘진사오미신유술해'
const SH = '甲乙丙丁戊己庚辛壬癸', BH = '子丑寅卯辰巳午未申酉戌亥'
export const ganziKo = (g: string) => `${SK[SH.indexOf(g[0])]}${BK[BH.indexOf(g[1])]}(${g})`
const COLOR_OF = ['푸른', '푸른', '붉은', '붉은', '황금', '황금', '하얀', '하얀', '검은', '검은']
const ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지']
const EL_OF_STEM = ['나무', '나무', '불', '불', '흙', '흙', '쇠', '쇠', '물', '물']
export function profileOf(w: TodayData['who']) {
  const si = SH.indexOf(w.dayStem); const bi = BH.indexOf(w.dayBranch)
  return { el: EL_OF_STEM[si], animal: `${COLOR_OF[si]} ${ANIMAL[bi]}`, image: DM[w.dayStem], strength: w.strength, gyeok: w.gyeok }
}

const SIP: Record<string, string> = { 비견: '나와 닮은 기운', 겁재: '경쟁하며 나누는 기운', 식신: '즐겁게 표현하는 기운', 상관: '재능을 드러내는 기운', 편재: '움직이며 얻는 재물 기운', 정재: '차곡차곡 쌓는 재물 기운', 편관: '압박과 책임의 기운', 정관: '질서와 신뢰의 기운', 편인: '직감과 새 배움의 기운', 정인: '도움과 안정의 기운' }
const ROLE: Record<string, string> = { 용신: '가장 필요한 기운이 들어와 점수를 크게 높여 줘요.', 희신: '나를 돕는 기운이 더해져 점수가 한층 올라가요.', 한신: '점수에는 별다른 영향을 주지 않아요.', 구신: '다소 부담스러운 기운이라 점수가 조금 낮아져요.', 기신: '가장 부담이 되는 기운이 들어와 점수가 크게 낮아져요.' }
const SEAT_OF: Record<string, string> = { 일지: '나 자신과 집안', 일간: '나 자신', 월지: '일과 부모·형제', 월간: '일과 부모·형제', 년지: '웃어른과 바깥 사람들', 년간: '웃어른과 바깥 사람들', 시지: '아랫사람과 앞날의 계획', 시간: '아랫사람과 앞날의 계획', 세운지: '올해의 흐름', 세운간: '올해의 흐름', 대운지: '요즘 십 년의 흐름', 대운간: '요즘 십 년의 흐름' }
const HIT_KO = (k: string) => (k.startsWith('합') || k.startsWith('삼합') || k.startsWith('방합') ? '쪽은 편안하게 풀리기 쉬워요.' : k.startsWith('복음') ? '쪽에서는 같은 일이 되풀이되기 쉬워요.' : k.startsWith('충') || k.startsWith('천극') ? '쪽에서는 계획이 갑자기 바뀌기 쉬워요.' : '쪽에서는 일이 꼬이기 쉬우니 천천히 움직이세요.')
const TODAY_IS: Record<string, string> = { 비겁: '나와 닮은 사람들과 어울리는 기운', 식상: '말과 재주가 살아나는 기운', 재성: '돈과 살림에 관한 기운', 관성: '일과 책임에 관한 기운', 인성: '도움과 배움에 관한 기운' }
const GRP: Record<string, string> = { 비견: '비겁', 겁재: '비겁', 식신: '식상', 상관: '식상', 편재: '재성', 정재: '재성', 편관: '관성', 정관: '관성', 편인: '인성', 정인: '인성' }

export function reasonOf(t: TodayData): { rows: [string, string][]; note: string } {
  const L = t.luck
  const rows: [string, string][] = []
  const sd: Fav = t.who.strength.includes('강') ? 'strong' : t.who.strength.includes('약') ? 'weak' : 'mid'
  const v = (SIP_FAV[sd][L.stemSipsin] ?? 0) + (SIP_FAV[sd][L.branchSipsin] ?? 0)
  const g1 = TODAY_IS[GRP[L.stemSipsin]], g2 = TODAY_IS[GRP[L.branchSipsin]]
  rows.push(['오늘 들어온 기운', g1 === g2 ? `오늘은 ${g1}이 하루 종일 이어져요.` : `오전에는 ${g1}이, 오후로 갈수록 ${g2}이 강해져요.`])
  rows.push(['나와 맞는지', v >= 0.8 ? '지금 내 사주에 반가운 기운이라 점수가 올라갔어요.' : v <= -0.8 ? '지금 내 사주에는 조금 버거운 기운이라 점수가 내려갔어요.' : '내 사주에 크게 이롭지도 해롭지도 않은 기운이에요.'])
  const seen = new Set<string>()
  const hs = [...L.hits].filter((h) => Math.abs(h.effect) >= 0.3).sort((p, q) => Math.abs(q.effect) - Math.abs(p.effect)).filter((h) => { const k = SEAT_OF[h.target] ?? ''; return k && !seen.has(k) && seen.add(k) }).slice(0, 2)
  rows.push(['영향을 받는 곳', hs.length === 2 && HIT_KO(hs[0].kind) === HIT_KO(hs[1].kind) ? `${SEAT_OF[hs[0].target]}, 그리고 ${SEAT_OF[hs[1].target]} ${HIT_KO(hs[0].kind)}` : hs.length ? hs.map((h) => `${SEAT_OF[h.target]} ${HIT_KO(h.kind)}`).join(' ') : '오늘은 특별히 흔들리는 곳이 없어요.'])
  return { rows, note: `이 세 가지를 합쳐 오늘 총운 ${t.score}점이 나왔어요. 내 사주의 앞뒤 한 달을 비교한 점수예요.` }
}

/* ───────── 띠별 운세 (오늘 일진의 땅 기운 vs 12띠) ───────── */
const HAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]
const WON = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]
type Rel = 'hap' | 'sam' | 'same' | 'chung' | 'won' | 'none'
export const REL_LABEL: Record<Rel, string> = { hap: '오늘의 흐름과 조화를 이루어 서로 잘 맞아요.', sam: '오늘의 기운이 한곳으로 모여 힘이 실려요.', same: '나와 같은 결의 기운이 찾아오는 날이에요.', chung: '오늘 일진과 충 · 변동에 주의', won: '오늘의 흐름과 결이 달라 마음이 어긋나기 쉬워요.', none: '오늘 일진과 무난한 사이' }
const REL_RAW: Record<Rel, number> = { hap: 2, sam: 1.5, same: 0.6, chung: -2, won: -1, none: 0 }
const REL_TXT: Record<Rel, string[]> = {
  hap: ['주변 사람들과 손발이 잘 맞는 날이에요. 부탁하거나 협의할 일이 있다면 오늘 진행하세요.', '도움을 줄 사람이 가까이 있는 흐름이에요. 먼저 말을 건네면 뜻밖의 지원을 받을 수 있어요.', '인연이 부드럽게 이어지는 시기예요. 미뤄 둔 약속을 잡거나 먼저 연락해 보세요.'],
  sam: ['뜻이 맞는 사람들이 모여드는 흐름이에요. 함께하는 일에 힘이 실리니 팀 일정에 잘 맞아요.', '모임이나 협업에서 존재감이 살아나기 쉬운 날이에요. 여럿이 함께할수록 기회에 가까워지니 적극적으로 어울려 보세요.', '주변의 지지를 받기 쉬운 하루예요. 혼자 끌어안기보다 필요한 도움을 망설이지 않고 청하세요.'],
  same: ['내 페이스를 지키기 좋은 날이에요. 남의 속도에 휘둘리지 말고 맡은 일에 차분히 집중하세요.', '평소의 나다움이 자연스럽게 드러나는 날이에요. 같은 실수가 되풀이될 수 있으니 마무리 확인을 한 번 더 하세요.', '자기 자신에게 집중하기 좋은 하루예요. 혼자 차분히 정리할 일이 있다면 오늘 처리하세요.'],
  chung: ['일정이나 이동에서 변동이 생기기 쉬운 날이에요. 이동 시간을 넉넉히 잡고 서두르지 마세요.', '세워 둔 계획에 변화가 생길 수 있어요. 유연하게 받아들이면 새 길이 열릴 수 있으니 마음을 열어 두세요.', '말과 행동이 엇갈려 신경 쓸 일이 생기기 쉬운 날이에요. 중요한 결정은 한 템포 늦추세요.'],
  won: ['마음은 있지만 표현이 엇나가기 쉬운 하루예요. 말은 부드럽게 건네고 오해가 생기면 바로 푸세요.', '인간관계에서 사소한 서운함이 생기기 쉬워요. 상대의 말을 한 번 더 좋게 헤아려 보세요.', '속마음을 감추면 답답해지기 쉬워요. 짧고 솔직하게 전하세요.'],
  none: ['큰 파도 없이 흘러가기 쉬운 날이에요. 해야 할 일상을 차분히 이어 가세요.', '평소 리듬이 유지되는 하루예요. 작은 루틴을 지키면 마음이 한결 편안해질 수 있어요.', '무난하게 지나가는 날이에요. 미뤄 둔 정리나 점검을 하기에 순조로운 흐름이에요.'],
}
// 출생연도별 한 줄: 오늘 하늘 기운(일진 천간)의 오행 T 와 태어난 해 천간의 오행 Y 의 관계
type YRel = 'same' | 'help' | 'out' | 'press' | 'gain'
const YREL_TXT: Record<YRel, string[]> = {
  same: ['오늘의 {T} 기운이 태어난 해의 {Y} 기운과 결이 같아 내 편이 늘어나기 쉬워요. 동료나 또래와 힘을 합쳐 보세요.', '같은 {Y} 기운이 겹쳐 자신감이 붙지만 고집도 세지기 쉬운 날이에요. 한 발 양보하면 일이 한결 순조로워져요.', '{Y} 기운이 더해져 하던 일을 밀고 나가기 좋아요. 불필요한 지출 경쟁만 조심하세요.'],
  help: ['오늘의 {T} 기운이 태어난 해의 {Y} 기운을 길러 주어 어른이나 윗사람의 도움이나 소식이 닿기 쉬워요. 고마운 마음으로 받아들이세요.', '{T} 기운이 {Y} 기운을 받쳐 주어 배우고 묻는 일에 힘이 실려요. 궁금한 점은 미루지 말고 바로 물어보세요.', '{T}이(가) {Y}을(를) 살려 주어 문서나 계약, 공부처럼 차분한 일이 잘 풀리기 쉬워요. 꼼꼼히 챙기며 진행하세요.'],
  out: ['태어난 해의 {Y} 기운이 오늘의 {T} 기운을 낳아 재능을 보여 주기 좋아요. 밖으로 쓰는 힘이 크니 체력은 아껴 두세요.', '{Y} 기운이 {T} 기운으로 흘러 발표나 제안에 힘이 실려요. 말이 길어질 것 같을 때 한 박자 멈추세요.', '내 {Y} 기운을 써서 {T} 기운을 키우는 날이라 베푼 만큼 돌아오기 쉬워요. 주변을 먼저 챙겨 보세요.'],
  press: ['오늘의 {T} 기운이 태어난 해의 {Y} 기운을 눌러 책임질 일이 늘어나기 쉬워요. 약속과 규칙을 먼저 챙기세요.', '{T} 기운이 {Y} 기운을 다듬어 조금 답답해도 맡은 일을 해내면 신뢰가 쌓이기 쉬워요. 끝까지 차분히 이어 가세요.', '{T}이(가) {Y}을(를) 누르는 날이라 직장이나 윗사람과 신경 쓸 일이 생기기 쉬워요. 대답은 짧게 하고 일은 정확히 하세요.'],
  gain: ['태어난 해의 {Y} 기운이 오늘의 {T} 기운을 다스려 실속 있는 기회가 보이기 쉬워요. 돈이나 거래 이야기는 미루지 말고 챙겨 보세요.', '{Y} 기운이 {T} 기운을 쥐어 실속을 챙기기 좋아요. 욕심을 한 걸음만 줄이면 무리 없이 흘러가요.', '내 {Y} 기운으로 {T} 기운을 움직여 발로 뛰는 만큼 결실이 보이기 쉬워요. 직접 확인하고 직접 만나 보세요.'],
}
const EL_IDX = (stemIdx: number) => Math.floor(stemIdx / 2) // 0목 1화 2토 3금 4수
export interface YearLine { year: number; ganzi: string; text: string }
export function yearLines(dayStem: string, zodiac: number, seed: number): YearLine[] {
  const T = EL_IDX(SH.indexOf(dayStem))
  const out: YearLine[] = []
  for (let y = 1948 + zodiac - 12; y <= 2008; y++) {
    if (((y - 4) % 12 + 12) % 12 !== zodiac || y < 1942) continue
    const si = ((y - 4) % 10 + 10) % 10
    const Y = EL_IDX(si)
    const rel: YRel = T === Y ? 'same' : (T + 1) % 5 === Y ? 'help' : (Y + 1) % 5 === T ? 'out' : (T + 2) % 5 === Y ? 'press' : 'gain'
    const text = pick(YREL_TXT[rel], seed, y).replace(/\{T\}/g, EL_OF_STEM[T * 2]).replace(/\{Y\}/g, EL_OF_STEM[Y * 2]).replace(/(나무|불|흙|쇠|물)이\(가\)/g, (_, w) => w + (w === '나무' || w === '쇠' ? '가' : '이')).replace(/(나무|불|흙|쇠|물)을\(를\)/g, (_, w) => w + (w === '나무' || w === '쇠' ? '를' : '을'))
    out.push({ year: y, ganzi: SH[si] + BH[zodiac], text })
  }
  return out.slice(-6)
}
/* 띠별 풀이 세 칸: 한 줄 요약 + 총운·일상 / 연애·대인관계 / 실천 팁. 변형은 날짜·띠 seed로 고른다. 경향 어조, 단정·공포 조장 금지 */
export interface ZParts { head: string; life: string; love: string; tip: string }
const ZP: Record<Rel, { head: string[]; life: string[]; love: string[]; tip: string[] }> = {
  hap: {
    head: ['손발이 잘 맞아 술술 풀리는 하루예요.', '도움이 가까이 있는 든든한 하루예요.', '사람 덕을 보기 쉬운 하루예요.'],
    life: ['오전부터 일의 흐름이 매끄럽고 협의나 부탁이 잘 통하기 쉬워요. 미뤄 둔 일을 오늘 꺼내면 생각보다 빨리 정리될 수 있어요.', '손발이 맞는 사람이 곁에 있어 혼자 하던 일도 수월해지기 쉬워요. 작은 성과가 눈에 보이니 흐름을 이어 가기 좋아요.', '일상의 리듬이 안정되고 뜻밖의 도움이 닿기 쉬운 하루예요. 필요한 일은 오늘 요청해 보세요.'],
    love: ['마음을 표현하면 상대에게 부드럽게 전달되기 쉬운 날이에요. 미뤄 둔 연락이나 약속을 먼저 잡아 보세요.', '가까운 사람과 말이 잘 통해 정이 깊어지기 쉬워요. 고마운 마음을 한마디로 건네 보세요.', '인연이 자연스럽게 이어지는 흐름이에요. 새로운 만남보다 이미 곁에 있는 사람에게 먼저 다가가세요.'],
    tip: ['부탁하거나 협의할 일은 오늘 먼저 말을 꺼내 보세요.', '미뤄 둔 연락 한 통을 오늘 보내 보세요.', '도움을 받으면 그 자리에서 고마움을 말로 남기세요.'],
  },
  sam: {
    head: ['함께할수록 힘이 실리는 하루예요.', '모임에서 존재감이 살아나는 하루예요.', '주변 지지를 받기 쉬운 하루예요.'],
    life: ['여럿이 함께하는 일에 힘이 실려 팀 일정이나 모임이 잘 맞아떨어지기 쉬워요. 혼자 끌어안기보다 역할을 나누면 속도가 붙어요.', '협업에서 내 몫이 또렷이 드러나기 쉬운 하루예요. 의견을 내면 받아들여질 가능성이 높으니 망설이지 마세요.', '기회가 사람을 통해 들어오기 쉬운 날이에요. 일정이 바쁘더라도 모임이나 자리를 피하지 마세요.'],
    love: ['함께 어울릴수록 가까워지기 쉬운 흐름이에요. 단둘보다 여럿이 있는 자리에서 호감이 깊어질 수 있어요.', '주변 사람들과 분위기가 좋아 관계가 넓어지기 쉬워요. 연락이 뜸했던 사람에게 먼저 안부를 건네 보세요.', '마음이 통하는 사람이 가까이 있는 날이에요. 속마음을 솔직하게 나누면 한층 편해질 수 있어요.'],
    tip: ['혼자 끌어안은 일 하나를 오늘 누군가와 나눠 보세요.', '모임이나 단톡방에 먼저 말을 걸어 보세요.', '도움이 필요하면 망설이지 말고 오늘 청해 보세요.'],
  },
  same: {
    head: ['혼자 정리하고 다지기 좋은 하루예요.', '내 페이스를 지키기 좋은 하루예요.', '나다움이 드러나는 하루예요.'],
    life: ['평소의 리듬이 그대로 유지되어 맡은 일에 집중하기 좋아요. 남의 속도에 휘둘리지 않는 만큼 성과가 안정적으로 쌓여요.', '익숙한 일에서 실수가 되풀이되기 쉬운 날이에요. 속도보다 확인을 한 번 더 하면 결과가 달라져요.', '혼자 차분히 정리할 일이 잘 풀리기 쉬운 하루예요. 쌓아 둔 서류나 연락을 오늘 정리해 보세요.'],
    love: ['평소처럼 자연스럽게 대하는 것이 가장 좋은 날이에요. 꾸미기보다 있는 그대로를 보여 주면 편안한 관계가 이어져요.', '비슷한 성향의 사람과 부딪히기 쉬우니 내 방식만 고집하지 마세요. 상대 이야기를 끝까지 들어 주세요.', '혼자만의 시간도 필요한 날이에요. 연락이 늦어져도 서운해하기보다 여유를 두고 기다려 보세요.'],
    tip: ['오늘 끝낸 일은 제출 전에 한 번 더 읽어 보세요.', '미뤄 둔 정리 한 가지를 15분만 해 보세요.', '내 속도를 지키되 약속 시간은 여유 있게 잡으세요.'],
  },
  chung: {
    head: ['변동에 여유를 두면 좋은 하루예요.', '한 템포 늦추면 좋은 하루예요.', '유연하게 받으면 길이 열리는 하루예요.'],
    life: ['세운 계획이 바뀌거나 이동과 약속이 어긋나기 쉬운 하루예요. 시간을 넉넉히 잡고 중요한 결정은 내일로 미루세요.', '급한 일이 끼어들어 순서가 흐트러지기 쉬워요. 우선순위를 먼저 정해 두면 흔들림이 줄어들어요.', '변동이 많아 마음이 분주해지기 쉬운 날이에요. 큰 계약이나 서명은 한 번 더 확인하고 진행하세요.'],
    love: ['말과 마음이 엇갈려 오해가 생기기 쉬운 날이에요. 감정이 올라올 때는 답장을 잠시 미루고 말끝을 다듬어 보세요.', '사소한 일로 다툼이 커질 수 있으니 이기려 하기보다 들어 주는 쪽을 택하세요.', '관계에 작은 변화가 생길 수 있어요. 갑작스러운 연락에도 반응을 서두르지 말고 차분히 받아 주세요.'],
    tip: ['이동 시간은 평소보다 20분 넉넉히 잡으세요.', '중요한 결정과 서명은 하루 묵혀서 확인하세요.', '화가 날 때는 보내기 전에 메시지를 한 번 더 읽어 보세요.'],
  },
  won: {
    head: ['말을 고르면 편해지는 하루예요.', '서운함을 바로 풀면 좋은 하루예요.', '속마음은 짧게 전하면 좋은 하루예요.'],
    life: ['일 자체는 무난하지만 사람 사이의 말투와 타이밍에서 마음이 어긋나기 쉬워요. 메시지는 짧고 분명하게 쓰세요.', '신경 쓰이는 일이 마음에 걸려 집중이 흐트러지기 쉬운 하루예요. 할 일을 쪼개 하나씩 끝내면 마음이 가벼워져요.', '기대한 만큼 반응이 오지 않아 답답할 수 있어요. 결과를 서두르지 말고 내 몫에 집중해 보세요.'],
    love: ['마음은 있는데 표현이 서툴러 상대에게 다르게 전해지기 쉬워요. 말은 부드럽게, 오해가 생기면 그날 바로 푸세요.', '상대의 말을 한 번 더 좋게 헤아려 보면 서운함이 줄어들어요. 속마음을 숨기면 더 답답해지니 짧게라도 전해 보세요.', '가까운 사람에게 기대가 커져 서운해지기 쉬워요. 원하는 것을 돌려 말하지 말고 솔직하게 부탁해 보세요.'],
    tip: ['서운한 일은 오늘 안에 한마디로 풀어 보세요.', '말하기 전에 한 번 숨을 고르고 첫 문장만 부드럽게 시작하세요.', '속마음은 길게 설명하지 말고 한 문장으로 전하세요.'],
  },
  none: {
    head: ['차분히 이어 가기 좋은 하루예요.', '평소 리듬이 편안한 하루예요.', '정리와 점검에 좋은 하루예요.'],
    life: ['특별한 변동 없이 흘러가는 날이라 해야 할 일을 차분히 이어 가기 좋아요. 작은 루틴을 지키면 마음이 한결 안정돼요.', '평소 하던 대로 해도 무리가 없는 하루예요. 쌓아 둔 점검이나 정리를 오늘 해 두면 이후가 편해져요.', '기복이 적어 계획대로 움직이기 쉬워요. 새로 벌이기보다 하던 일을 마무리하는 쪽이 좋아요.'],
    love: ['관계도 무난하게 흘러 큰 부딪힘이 없는 날이에요. 평소 못 전한 안부를 가볍게 건네기 좋아요.', '특별한 사건은 없지만 작은 관심이 관계를 단단하게 만들어요. 상대의 근황을 한 번 물어봐 주세요.', '편하게 지내는 것이 가장 좋은 날이에요. 무리하게 분위기를 만들기보다 자연스럽게 대해 보세요.'],
    tip: ['오늘 하루 지킬 작은 루틴 한 가지를 정해 보세요.', '미뤄 둔 정리 하나를 끝내고 마무리 표시를 해 보세요.', '가까운 사람에게 짧은 안부 메시지를 보내 보세요.'],
  },
}
export function zodiacParts(rel: Rel, seed: number, i: number): ZParts {
  const z = ZP[rel]
  return { head: pick(z.head, seed, i + 100), life: pick(z.life, seed, i + 200), love: pick(z.love, seed, i + 300), tip: pick(z.tip, seed, i + 400) }
}

export interface ZodiacRow { key: number; name: string; years: string; rel: Rel; relLabel: string; score: number; text: string; parts: ZParts; mine: boolean; byYear: YearLine[] }
export function zodiacToday(dayBranch: string, myBranch: string, seed: number, dayStem = '甲'): ZodiacRow[] {
  const d = BH.indexOf(dayBranch)
  return ANIMAL.map((nm, i) => {
    const pair = (L: number[][]) => L.some(([x, y]) => (x === d && y === i) || (x === i && y === d))
    const rel: Rel = i === d ? 'same' : (i - d + 12) % 12 === 6 ? 'chung' : pair(HAP) ? 'hap' : (i % 4 === d % 4) ? 'sam' : pair(WON) ? 'won' : 'none'
    const jit = ((seed + i * 31) % 7) - 3
    const score = soft(Math.max(40, Math.min(94, Math.round(62 + REL_RAW[rel] * 11 + jit))))
    const years = [2020, 2008, 1996, 1984, 1972, 1960].map((y) => y - (((y - 4) % 12) - i + 12) % 12).filter((y) => y <= 2020).slice(0, 4).map((y) => String(y).slice(2)).join('·')
    return { key: i, name: nm + '띠', years: years, rel, relLabel: REL_LABEL[rel], score, text: pick(REL_TXT[rel], seed, i), parts: zodiacParts(rel, seed, i), mine: BH[i] === myBranch, byYear: yearLines(dayStem, i, seed) }
  })
}

/* ───────── 별자리 운세 (오늘의 달 별자리 vs 12별자리) ───────── */
export const SIGN_KO = ['양자리', '황소자리', '쌍둥이자리', '게자리', '사자자리', '처녀자리', '천칭자리', '전갈자리', '사수자리', '염소자리', '물병자리', '물고기자리']
export const SIGN_DATE = ['3.21~4.19', '4.20~5.20', '5.21~6.21', '6.22~7.22', '7.23~8.22', '8.23~9.23', '9.24~10.23', '10.24~11.22', '11.23~12.24', '12.25~1.19', '1.20~2.18', '2.19~3.20']
type SRel = 'same' | 'trine' | 'sextile' | 'square' | 'opp' | 'none'
const SREL_RAW: Record<SRel, number> = { same: 1.5, trine: 1.5, sextile: 1, square: -1, opp: -0.4, none: 0 }
export const SREL_LABEL: Record<SRel, string> = { same: '마음이 편해지는 흐름', trine: '호흡이 잘 맞는 흐름', sextile: '오늘의 달과 서로 돕는 사이', square: '오늘의 달과 각이 서는 사이 · 감정 조심', opp: '균형이 필요한 흐름', none: '오늘의 달과 무난한 사이' }
const SREL_TXT: Record<SRel, string[]> = {
  same: ['감정의 결이 잘 맞아 마음 가는 대로 움직여도 크게 어긋나지 않기 쉬워요. 편안한 흐름을 믿고 이어 가세요.', '내 본모습이 편안하게 드러나는 날이에요. 좋아하는 일에 시간을 쓰세요.'],
  trine: ['생각과 감정이 한 방향으로 흘러 계획한 일이 매끄럽게 이어지기 쉬워요. 차분히 다음 단계를 밟아 보세요.', '사람들과 호흡이 잘 맞아 대화나 협업에서 좋은 반응이 나오기 쉬워요. 소통을 넓혀 보세요.'],
  sextile: ['작은 기회가 가까이 다가오기 쉬운 날이에요. 먼저 손을 내밀면 도움을 받을 수 있으니 용기를 내 보세요.', '새로운 사람이나 정보가 도움이 되기 쉬운 하루예요. 열린 마음으로 귀를 기울이세요.'],
  square: ['감정이 엇갈려 신경 쓸 일이 생기기 쉬워요. 중요한 이야기는 숨을 고르고 천천히 꺼내세요.', '작은 일에도 마음이 예민해질 수 있어요. 한 박자 쉬어 가면 금방 풀리니 서두르지 마세요.'],
  opp: ['마음과 현실이 서로 다른 방향을 향해 갈등이 생기기 쉬워요. 중간 지점을 찾으면 한결 편해져요.', '상대의 입장을 한 번 더 헤아리면 오해가 줄어들기 쉬워요. 한 발 먼저 이해해 보세요.'],
  none: ['큰 기복 없이 흘러가기 쉬운 날이에요. 평소 하던 일에 집중하세요.', '무난한 하루가 이어지기 쉬워요. 작은 즐거움을 챙기면 기분이 한결 나아져요.'],
}
export interface StarRow { key: number; name: string; date: string; rel: SRel; relLabel: string; score: number; text: string; mine: boolean }
export function starToday(moonSign: number, mySign: number, seed: number): StarRow[] {
  return SIGN_KO.map((nm, i) => {
    const df = (i - moonSign + 12) % 12
    const rel: SRel = df === 0 ? 'same' : df === 4 || df === 8 ? 'trine' : df === 2 || df === 10 ? 'sextile' : df === 3 || df === 9 ? 'square' : df === 6 ? 'opp' : 'none'
    const jit = ((seed + i * 17) % 7) - 3
    return { key: i, name: nm, date: SIGN_DATE[i], rel, relLabel: SREL_LABEL[rel], score: soft(Math.max(40, Math.min(94, Math.round(62 + SREL_RAW[rel] * 10 + jit)))), text: pick(SREL_TXT[rel], seed, i), mine: i === mySign }
  })
}

/* ───────── 오늘 나에게 온 기운 이야기 (일간 × 오늘 일진, 자연 비유) ───────── */
import { STEM_INFO, BRANCH_ELEMENT } from '../../engine/constants'
const EN: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const SN: Record<string, string> = { 甲: '갑목', 乙: '을목', 丙: '병화', 丁: '정화', 戊: '무토', 己: '기토', 庚: '경금', 辛: '신금', 壬: '임수', 癸: '계수' }
export const STEM_KEY: Record<string, string> = { 甲: 'gap', 乙: 'eul', 丙: 'byeong', 丁: 'jeong', 戊: 'mu', 己: 'gi', 庚: 'gyeong', 辛: 'sin', 壬: 'im', 癸: 'gye' }
// 오늘(T) 기운이 내(M) 기운을 만났을 때. PAIR[T][M]
const PAIR: Record<Element, Record<Element, string>> = {
  tree: {
    tree: '같은 편이 생기지만 자리나 몫을 두고 신경 쓸 일이 생기기 쉬운 날이에요. 서로의 영역을 존중하며 조율하세요.',
    fire: '도와주는 손길과 배움이 들어와 기운에 힘이 실리기 쉬워요. 주변의 조언을 열린 마음으로 받아들이세요.',
    earth: '책임과 할 일이 늘어나기 쉽지만 잘 감당하면 큰 결실로 이어질 수 있어요. 무리하지 않되 맡은 역할을 차분히 품어 보세요.',
    metal: '일과 돈 쪽으로 움직임이 생기기 쉬운 날이에요. 직접 다듬고 챙기는 만큼 실속을 얻기 좋으니 꼼꼼히 진행하세요.',
    water: '쏟은 만큼 결과가 자라기 쉽지만 에너지가 빨리 빠질 수 있어요. 휴식 시간을 미리 챙겨 두세요.',
  },
  fire: {
    tree: '내 안의 재능이 밖으로 드러나기 쉽지만 체력 소모가 커질 수 있어요. 열정을 쏟은 뒤에는 충분히 쉬어 주세요.',
    fire: '활기는 커지지만 열이 과해져 신경 쓸 일이 생기기 쉬워요. 페이스를 조절하며 과열을 피하세요.',
    earth: '막혔던 마음이 풀리고 도움이나 배움이 따뜻하게 들어오기 쉬운 날이에요. 고마운 마음을 표현하며 인연을 이어 가세요.',
    metal: '압박감이 느껴질 수 있지만 잘 버티면 단단한 힘이 생기기 쉬워요. 조급해하지 말고 기준을 지키며 나아가세요.',
    water: '주도권을 쥐고 움직이기 좋아 재물과 기회가 열리기 쉬워요. 망설이기보다 우선순위를 정해 실행해 보세요.',
  },
  earth: {
    tree: '가꾸고 얻는 일에 힘이 실리고 재물 기회가 보이기 쉬운 날이에요. 헛된 욕심보다 실질적인 성과를 챙기세요.',
    fire: '쏟은 열정이 결과로 남기 쉽지만 기운이 빠질 수 있어요. 마무리 뒤에는 무리하지 말고 컨디션을 회복하세요.',
    earth: '든든한 동료가 생길 수 있지만 서로 양보 없이 버티다 신경 쓸 일이 생길 수 있어요. 한 발 물러서 조율하세요.',
    metal: '마음의 안정을 돕는 든든한 기운이 들어오기 쉬운 날이에요. 믿을 만한 기반을 다지며 차분히 지내세요.',
    water: '규칙과 책임감 때문에 마음이 답답해지기 쉬워요. 기준과 순서를 차근차근 세워 흐름을 잡으세요.',
  },
  metal: {
    tree: '생활과 일의 틀이 가지런히 정돈되기 쉬운 날이에요. 부담이 되더라도 기준을 바로잡아 두세요.',
    fire: '내가 앞장서서 일을 만들고 결과를 내기 쉬운 날이에요. 주도적으로 움직이며 추진력을 살리세요.',
    earth: '갖춘 역량을 밖으로 꺼내 보이기 쉽지만 기운이 금방 빠질 수 있어요. 힘을 쓴 뒤에는 충분히 쉬세요.',
    metal: '협력과 경쟁이 함께 찾아와 긴장감이 생기기 쉬운 날이에요. 상황에 맞춰 유연하게 호흡을 조절하세요.',
    water: '차분한 지혜와 주변의 도움이 스며들기 쉬운 날이에요. 조급해하지 말고 필요한 조언을 받아들이세요.',
  },
  water: {
    tree: '배움과 도움의 기운이 들어와 성장을 돕기 쉬운 날이에요. 새로운 지식이나 조언을 열린 마음으로 받으세요.',
    fire: '의욕이나 열정이 한풀 꺾이기 쉬운 흐름이에요. 무리해 달리기보다 휴식과 속도를 조절하세요.',
    earth: '흐름을 주도하며 기회와 재물을 모으기 좋은 날이에요. 중심을 잡고 실속 있게 움직이세요.',
    metal: '재능과 표현력이 밖으로 흐르지만 에너지 소모가 큰 날이에요. 쓸 곳을 가려 쓰며 체력을 아끼세요.',
    water: '생각과 감정이 많아져 마음이 산만해지기 쉬워요. 한 번에 한 가지 일에만 집중해 보세요.',
  },
}
export interface Story { meKey: string; meName: string; meImage: string; skyKey: string; skyName: string; skyImage: string; earthName: string; sky: string; earth: string; extra: string | null }
export function storyOf(t: TodayData): Story {
  const me = t.who.dayStem; const sky = t.dayGanzi[0]; const br = t.dayGanzi[1]
  const M = STEM_INFO[me].element as Element; const Ts = STEM_INFO[sky].element as Element; const Tb = BRANCH_ELEMENT[br] as Element
  const lack = (e: Element) => t.who.missing.includes(e) ? '없던' : t.who.lack.includes(e) ? '모자랐던' : ''
  const key = (e: Element) => (e === t.who.yongEl ? '내게 꼭 필요한' : lack(e))
  let extra: string | null = null
  for (const e of [Ts, Tb]) {
    const k = key(e)
    if (k === '내게 꼭 필요한') { extra = `오늘은 ${k} ${EN[e]} 기운이 들어오는 날이에요. 미뤄 둔 부탁이나 제안을 꺼내 보면 좋은 반응을 기대해 볼 만해요.`; break }
    if (k) { extra = `내 사주에 ${k} ${EN[e]} 기운이 들어오는 날이에요. 빈자리가 채워지는 느낌이 들 수 있으니, 평소 부족하다고 느낀 일 한 가지를 오늘 시작해 보세요.`; break }
  }
  return { meKey: STEM_KEY[me], meName: SN[me], meImage: DM[me], skyKey: STEM_KEY[sky], skyName: SN[sky], skyImage: DM[sky], earthName: `${BK[BH.indexOf(br)]}(${EN[Tb]})`, sky: PAIR[Ts][M], earth: PAIR[Tb][M], extra }
}

// ── 올해 운세·궁합용: 같은 자연 비유를 '해'와 '사이'로 바꿔 쓴다 ──
const reword = (s: string, unit: '해' | '사이') => s.replace(/날이라/g, unit === '해' ? '해라' : '사이라').replace(/날이에요/g, unit === '해' ? '해예요' : '사이예요')
export interface Side { key: string; name: string; image: string; hanja: string }
const sideOf = (stem: string): Side => ({ key: STEM_KEY[stem], name: SN[stem], image: DM[stem], hanja: stem })
export interface YearStory { me: Side; sky: Side; earthName: string; skyLine: string; earthLine: string; extra: string | null }
/** 올해 기운(세운 간지)이 내 일간을 만났을 때 */
export function yearStory(dayStem: string, yearGanzi: string, yongEl: Element, missing: Element[], lack: Element[]): YearStory {
  const M = STEM_INFO[dayStem].element as Element; const Ts = STEM_INFO[yearGanzi[0]].element as Element; const Tb = BRANCH_ELEMENT[yearGanzi[1]] as Element
  let extra: string | null = null
  for (const e of [Ts, Tb]) {
    if (e === yongEl) { extra = `올해는 내게 꼭 필요한 ${EN[e]} 기운이 들어오는 해예요. 준비해 둔 일을 꺼내기 좋아요.`; break }
    if (missing.includes(e)) { extra = `내 사주에 없던 ${EN[e]} 기운이 들어오는 해예요. 낯설지만 빈자리가 채워지는 경험을 해요.`; break }
    if (lack.includes(e)) { extra = `내 사주에 모자랐던 ${EN[e]} 기운이 들어오는 해예요. 부족했던 부분이 조금 채워져요.`; break }
  }
  return { me: sideOf(dayStem), sky: sideOf(yearGanzi[0]), earthName: `${BK[BH.indexOf(yearGanzi[1])]}(${EN[Tb]})`, skyLine: reword(PAIR[Ts][M], '해'), earthLine: reword(PAIR[Tb][M], '해'), extra }
}
export interface PairStory { a: Side; b: Side; aGets: string; bGets: string }
/** 두 사람의 일간이 만났을 때: aGets = B의 기운이 A에게 주는 것 */
export function pairStory(stemA: string, stemB: string): PairStory {
  const A = STEM_INFO[stemA].element as Element; const B = STEM_INFO[stemB].element as Element
  return { a: sideOf(stemA), b: sideOf(stemB), aGets: reword(PAIR[B][A], '사이'), bGets: reword(PAIR[A][B], '사이') }
}
/** 올해 운세 달별 카드의 '왜' 한 줄: 그 달 하늘 기운이 내 일간을 만나면 */
export function monthWhy(dayStem: string, monthGanzi: string): string {
  const M = STEM_INFO[dayStem].element as Element; const s = monthGanzi[0]; const T = STEM_INFO[s].element as Element
  const line = PAIR[T][M].replace(/날이라/g, '달이라').replace(/날이에요/g, '달이에요')
  return `${ganziKo(monthGanzi)}월 · 하늘 기운 ${SN[s]}(${DM[s]}) — ${line}`
}
// 시간대 풀이 끝에 붙는 한 줄: 그 시간의 하늘 기운이 내 일간과 어떤 사이인지
const SLOT_TAIL: Record<YRel, string[]> = {
  same: ['나와 같은 기운이 드는 시간이라 마음 맞는 사람과 함께하면 힘이 나요.', '내 기운이 한 겹 더해지는 시간이에요. 자신 있게 밀고 가되 고집은 조금만 내려놓으세요.'],
  help: ['나를 길러 주는 기운이 드는 시간이라 배우고 묻고 쉬기에 좋아요.', '도움이 들어오는 시간이에요. 혼자 끙끙대던 일은 이때 물어보세요.'],
  out: ['내 기운이 밖으로 나가는 시간이라 말하고 보여 주는 일에 좋아요. 대신 체력은 아껴 쓰세요.', '표현이 잘 되는 시간이에요. 하고 싶던 말이나 제안을 이때 꺼내 보세요.'],
  press: ['나를 다듬는 기운이 드는 시간이라 약속과 규칙을 먼저 챙기면 탈이 없어요.', '책임질 일이 몰리기 쉬운 시간이에요. 급한 것 하나만 골라 먼저 끝내세요.'],
  gain: ['내가 쥘 수 있는 기운이 드는 시간이라 돈·거래·정리 같은 실속 있는 일에 좋아요.', '손에 잡히는 결과를 내기 좋은 시간이에요. 미뤄 둔 계산이나 정산을 해 보세요.'],
}
// 점수가 낮은 시간대에는 같은 기운을 조심하는 쪽으로 읽는다(본문과 말이 어긋나지 않게)
const SLOT_TAIL_LO: Record<YRel, string> = {
  same: '나와 같은 기운이 드는 시간이라 고집이 세지기 쉬워요. 한 발 물러서면 편해요.',
  help: '나를 길러 주는 기운이 드는 시간이니 무리하지 말고 쉬면서 채우세요.',
  out: '내 기운이 밖으로 빠지는 시간이라 금방 지쳐요. 말수와 일정을 줄이세요.',
  press: '나를 누르는 기운이 드는 시간이라 부담이 커져요. 꼭 해야 할 것만 하세요.',
  gain: '욕심이 나기 쉬운 시간이에요. 큰 결정과 지출은 미루세요.',
}
export function slotTail(dayStem: string, hourStem: string, seed: number, salt: number, low = false): string {
  const M = EL_IDX(SH.indexOf(dayStem)), T = EL_IDX(SH.indexOf(hourStem))
  const rel: YRel = T === M ? 'same' : (T + 1) % 5 === M ? 'help' : (M + 1) % 5 === T ? 'out' : (T + 2) % 5 === M ? 'press' : 'gain'
  return `이 시간의 하늘 기운은 ${SN[hourStem]}${'甲乙庚辛'.includes(hourStem) ? '이에요' : '예요'}. ${low ? SLOT_TAIL_LO[rel] : pick(SLOT_TAIL[rel], seed, salt)}`
}
