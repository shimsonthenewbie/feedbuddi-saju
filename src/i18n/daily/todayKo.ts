/** 오늘의 운세 2.0 한국어 문구. 모든 문장은 "경향" 어조, 단정·겁주기 금지. 변형은 날짜·사람 seed로 고른다. */
import type { AxisKey, SlotKey, TodayData } from '../../myeongri/today'
import type { Element } from '../../engine/types'
import { ko } from './ko'
import { HEAD2, BODY2, AXP as AXP0, AXP_SENIOR, SLOTP as SLOTP0 } from './todayTone'
import { SLOT2, MIDS, CHECK_T, CAUTION_T, EL_EXT, profileOf, reasonOf, slotTail } from './todayKo2'

type Tier = 'hi' | 'mid' | 'lo'
export const tierOf = (n: number): Tier => (n >= 68 ? 'hi' : n >= 46 ? 'mid' : 'lo')
// 자리(salt)마다 서로 독립적으로 고르도록 섞는다. 예전 식은 문장들이 늘 같은 조합으로 묶여 나왔다.
const pick = <T>(a: T[], seed: number, salt = 0): T => a[((): number => { let h = (seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0 })() % a.length]
const hasBatchim = (w: string) => { const c = w.charCodeAt(w.length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0 }
const eun = (w: string) => w + (hasBatchim(w) ? '은' : '는')

export const AXIS_NAME: Record<AxisKey, string> = { total: '총운', money: '재물', love: '연애', work: '일·사업', health: '건강', study: '학업' }
export const SLOT_NAME: Record<SlotKey, { name: string; sub: string }> = {
  morning: { name: '오전', sub: '9시 전후' }, afternoon: { name: '오후', sub: '3시 전후' }, night: { name: '밤', sub: '9시 전후' },
}

const HEAD: Record<string, [string, string, string]> = {
  bijeon: ['자기만의 방식으로 밀어붙일 때 힘이 실리기 쉬운 하루입니다. 소신을 지키며 꾸준히 나아가세요.', '자신의 페이스를 유지할 때 일이 편안하게 풀리기 쉬운 하루입니다. 남의 속도에 끌려가지 마세요.', '남과 비교할수록 쉽게 지치기 쉬운 날입니다. 다른 사람보다 내 속도에만 맞춰 움직이세요.'],
  geopjae: ['사람들과 함께할 때 힘이 커지고 흐름이 살아나기 쉬운 하루입니다. 혼자보다 여럿이 힘을 모으세요.', '협력과 경쟁이 나란히 나타날 수 있는 하루입니다. 상대의 움직임을 살피며 균형을 잡으세요.', '함께 나누는 일에서 욕심을 내면 마음이 번거로워지기 쉽습니다. 한 발 물러서서 여유를 두세요.'],
  siksin: ['아이디어와 즐거움이 자연스럽게 떠오르기 쉬운 하루입니다. 떠오르는 생각을 가볍게 실행해 보세요.', '여유를 가질 때 마음의 긴장이 풀리기 쉬운 하루입니다. 쫓기듯 움직이기보다 숨을 고르세요.', '식사와 휴식에 마음을 쓸 때 컨디션이 살아나기 쉬운 하루입니다. 몸을 돌보는 시간을 챙기세요.'],
  sanggwan: ['말솜씨와 재능이 돋보이기 쉬운 하루입니다. 생각을 분명하게 표현해 보세요.', '표현력은 살아나지만 말끝에서 오해가 생기기 쉬운 하루입니다. 전하는 말투를 한 번 더 다듬으세요.', '솔직한 말이 날카롭게 들릴 수 있는 하루입니다. 불필요한 말은 아끼고 신중하게 말하세요.'],
  pyeonjae: ['직접 발로 뛰고 움직인 만큼 기회가 따르기 쉬운 하루입니다. 망설이기보다 먼저 움직이세요.', '사람과 돈이 오가며 변수도 생기기 쉬운 하루입니다. 오가는 조건과 내역을 꼼꼼히 살피세요.', '큰돈이 오가는 일에서 실수가 생기기 쉬운 하루입니다. 결정하기 전에 한 번 더 확인하세요.'],
  jeongjae: ['그동안 쌓아 둔 노력의 결실이 보이기 쉬운 하루입니다. 성실히 해 온 일을 차분히 마무리하세요.', '꼼꼼하고 성실하게 챙길 때 마음이 놓이기 쉬운 하루입니다. 기본적인 일부터 놓치지 마세요.', '금전이나 실무에서 작은 빈틈이 생기기 쉬운 하루입니다. 소소한 정산부터 먼저 해 두세요.'],
  pyeongwan: ['압박을 이겨내고 성취를 얻는 하루예요', '책임질 일이 늘어나지만 충분히 해낼 수 있는 하루입니다. 부담을 피하기보다 정면으로 다루세요.', '조급해지면 일의 부담이 커지기 쉬운 하루입니다. 서두르지 않고 순서를 밟아 가세요.'],
  jeonggwan: ['쌓아 둔 신뢰가 힘이 되어 일이 순조롭게 풀리기 쉬운 하루입니다. 약속과 기본을 지키세요.', '약속과 규칙을 지킬 때 흐름이 무난해지기 쉬운 하루입니다. 정해진 기준을 따르세요.', '형식과 틀에 얽매여 답답함을 느끼기 쉬운 하루입니다. 마음의 여유를 두며 숨통을 틔우세요.'],
  pyeonin: ['직감이나 촉이 잘 맞아떨어지기 쉬운 하루입니다. 문득 떠오르는 느낌을 눈여겨보세요.', '생각이 많아져 머릿속이 복잡해지기 쉬운 하루입니다. 할 일을 하나씩 정리하며 줄여 가세요.', '걱정과 생각이 꼬리를 물기 쉬운 하루입니다. 혼자만의 조용한 휴식 시간을 갖으세요.'],
  jeongin: ['도움의 손길과 배울 점이 자연스럽게 들어오기 쉬운 하루입니다. 주변의 조언에 귀를 기울이세요.', '마음이 차분히 채워지며 안정감을 느끼기 쉬운 하루입니다. 편안한 분위기에 머무세요.', '누군가에게 기대고 싶은 마음에 결정을 미루기 쉬운 하루입니다. 중요한 선택은 미루지 말고 살피세요.'],
}

const TOTAL_ADVICE: Record<Tier, string[]> = {
  hi: ['미뤄 둔 중요한 일이 있다면 진전을 보기 쉬운 날입니다. 오늘 꺼내어 조금씩 움직여 보세요.', '주저하던 연락이나 제안에서 긍정적인 반응이 나오기 쉬운 날입니다. 먼저 말을 건네 보세요.', '컨디션과 주변 분위기가 함께 받쳐 주기 쉬운 날입니다. 중요한 약속이나 발표는 오늘 진행하세요.', '오늘 시작한 일은 끝까지 이어 가기 쉬운 흐름입니다. 작은 것이라도 첫걸음을 떼 두세요.'],
  mid: ['새로운 모험보다 해 오던 일을 이어 갈 때 무난히 흘러가기 쉬운 날입니다. 익숙한 흐름을 지키세요.', '할 일이 많아도 핵심을 추리면 성취감을 얻기 쉬운 날입니다. 세 가지만 골라 먼저 끝내세요.', '크게 치우치지 않는 흐름이라 준비와 점검에 어울리는 날입니다. 주변을 정돈하고 계획을 다듬으세요.', '속도를 내기보다 평소 습관을 지킬 때 유리해지기 쉬운 날입니다. 무리하지 않고 루틴을 유지하세요.'],
  lo: ['중요한 결정이나 큰 결제는 서두르지 않는 편이 나을 수 있습니다. 오늘은 쉬어 가며 다음을 보세요.', '일정이 빡빡해지면 마음이 급해지기 쉬운 날입니다. 여유 시간을 넉넉히 두고 움직이세요.', '말이 길어질수록 뜻이 어긋나거나 오해가 생기기 쉽습니다. 꼭 필요한 말만 짧게 전하세요.', '무리하게 밀어붙이기보다 점검과 휴식을 택할 때 더 나은 결과로 이어지기 쉽습니다. 잠시 멈춰 돌아보세요.'],
}

type AX = { lead: string[]; act: string[] }
const AXT: Record<Exclude<AxisKey, 'total'>, Record<Tier, AX>> = {
  money: {
    hi: { lead: ['수입이나 거래, 제안에서 반가운 소식이 기대되기 쉬운 날입니다. 들어오는 기회를 잘 살피세요.', '재물 관련 흐름에 힘이 실리기 쉬운 날입니다. 눈여겨둔 것이 있다면 조건을 꼼꼼히 비교해 보세요.', '필요한 곳에 쓴 돈은 만족도가 높고 들어올 돈도 순조롭게 이어지기 쉬운 날입니다. 지출과 수입의 균형을 맞추세요.'], act: ['계약이나 견적에서 신경 쓸 일이 생기기 쉽습니다. 조건을 꼼꼼히 확인하고 진행하세요.', '필요한 지출이 생길 수 있습니다. 영수증과 조건을 챙겨 두세요.', '작은 수익 기회가 찾아올 수 있습니다. 놓치지 말고 메모해 두세요.'] },
    mid: { lead: ['재물 흐름이 큰 변동 없이 무난하게 이어지기 쉽습니다. 평소 페이스를 유지하세요.', '수입과 지출의 균형이 잔잔하게 흐르는 경향이 있습니다. 무리하지 않고 흐름을 지켜보세요.', '큰 수익이나 손실 없이 차분한 재물 흐름이 예상됩니다. 욕심내기보다 차분히 보내세요.'], act: ['지출 내역을 돌아보기 좋은 흐름입니다. 가계부나 구독 목록을 정리해 보세요.', '구매 욕구가 생길 수 있습니다. 장바구니에 두고 하루 지켜보세요.', '새는 돈이 눈에 띄기 쉬운 날입니다. 고정 지출을 한 번 훑어보세요.'] },
    lo: { lead: ['충동적인 지출이 늘기 쉽습니다. 기분 따라 결제하지 말고 한 템포 쉬어 가세요.', '예상 밖 지출로 돈이 새기 쉬운 흐름입니다. 지갑을 열기 전에 한 번 더 따져 보세요.', '재물 쪽에서는 한 발 물러서 지키는 흐름이 유리할 수 있습니다. 무리한 투자나 지출을 줄이세요.'], act: ['큰 금전 결정에서 실수가 생기기 쉽습니다. 결제는 미루고 지출 내역만 확인하세요.', '금전 거래로 신경 쓸 일이 생기기 쉽습니다. 돈을 빌려주거나 보증 서는 일은 피하세요.', '불필요한 소비로 이어지기 쉬운 날입니다. 꼭 필요한 것만 사고 나머지는 내일 다시 보세요.'] },
  },
  love: {
    hi: { lead: ['대인관계에서 마음이 잘 통하고 호감을 얻기 쉬운 날입니다. 부드럽게 마음을 전해 보세요.', '인연의 흐름이 따뜻하게 움직일 수 있습니다. 반가운 소식이나 만남에 열린 마음으로 응해 보세요.', '상대와 가까워지기 좋은 분위기가 흐릅니다. 솔직한 마음으로 다가가 보세요.'], act: ['관계에 긍정적인 신호가 찾아올 수 있습니다. 망설였던 안부 인사를 먼저 건네 보세요.', '만남의 분위기가 무르익기 쉬운 날입니다. 약속을 저녁 시간대로 잡아 보세요.', '진심이 상대에게 잘 닿기 쉬운 흐름입니다. 솔직한 칭찬을 건네 보세요.'] },
    mid: { lead: ['가까운 관계가 편안하게 이어지기 쉽습니다. 부담 주지 말고 자연스럽게 지내세요.', '설렘보다 편안한 안정감이 자리 잡기 쉬운 날입니다. 조급해하지 않고 차분히 맞춰 가세요.', '인연의 흐름이 큰 파도 없이 잔잔하게 흘러갑니다. 서두르지 말고 일상의 온기를 챙기세요.'], act: ['가벼운 대화로도 마음이 통하기 쉬운 날입니다. 오늘 있었던 일을 먼저 물어봐 주세요.', '관계에서 좋은 인상을 남기기 쉬운 흐름입니다. 상대의 이야기를 끝까지 들어 주세요.', '새로운 인연이 자연스럽게 이어질 수 있습니다. 취미 모임이나 지인 소개에 마음을 열어 두세요.'] },
    lo: { lead: ['감정이 예민해져 말 한마디에 마음이 쓰이기 쉽습니다. 말을 아끼고 한 템포 쉬어 가세요.', '서운함이나 오해가 쌓이기 쉬운 날입니다. 감정이 앞설 때는 한 걸음 물러나세요.', '진심과 달리 표현이 엇나가기 쉬운 흐름입니다. 성급히 결론 내리지 말고 차분히 풀어나가세요.'], act: ['대화에서 오해가 생기기 쉬운 날입니다. 중요한 이야기는 미루고 상대의 말을 들으세요.', '연락 문제로 마음이 조급해지기 쉽습니다. 재촉하지 말고 여유를 두고 기다리세요.', '말실수로 오해를 부르기 쉬운 흐름입니다. 입을 열기 전에 한 번 숨을 고르세요.'] },
  },
  work: {
    hi: { lead: ['업무 집중력이 높아지고 성과가 눈에 띄기 쉽습니다. 평가나 협의 자리에 자신 있게 임하세요.', '맡은 일이 순조롭게 풀리고 신뢰도 쌓이기 쉽습니다. 흐름을 살려 적극적으로 움직여 보세요.', '판단이 또렷해져 일 처리 속도가 붙을 수 있습니다. 미뤄 둔 일을 마무리해 보세요.'], act: ['업무 효율이 오르기 쉬운 날입니다. 가장 중요한 일을 컨디션 좋은 시간에 배치하세요.', '제안이나 보고, 면접에서 힘을 얻기 쉬운 흐름입니다. 준비한 내용을 당당히 전해 보세요.', '새로운 일을 시작하기에 힘이 실리는 날입니다. 작은 첫걸음을 떼어 보세요.'] },
    mid: { lead: ['맡은 일을 차분히 풀어 가기 좋은 흐름입니다. 다른 곳에 마음 쓰지 말고 주어진 역할에 집중하세요.', '큰 변수 없이 계획대로 흘러가기 쉬운 날입니다. 정해진 순서대로 차근차근 진행하세요.', '속도는 평범해도 꾸준함이 결실로 이어지기 쉽습니다. 조급해하지 말고 묵묵히 이어 가세요.'], act: ['할 일이 여럿 겹쳐 정리가 필요한 날입니다. 우선순위 세 가지를 정해 하나씩 지우세요.', '주변과의 협업이 좋은 흐름으로 이어질 수 있습니다. 동료의 도움 요청에 가볍게 응해 보세요.', '마감 막바지에 작은 실수가 생길 수 있습니다. 제출 전에 한 번 더 점검하세요.'] },
    lo: { lead: ['일정이 꼬이거나 변수 확인이 생기기 쉽습니다. 여유 시간을 두고 움직이세요.', '의욕에 비해 일 속도가 더딜 수 있습니다. 스스로를 몰아붙이기보다 페이스를 조절하세요.', '실수나 오해가 끼어들기 쉬운 날입니다. 평소보다 한 번 더 신중하게 확인하세요.'], act: ['중요한 결정이나 서명에서 신중함이 필요한 날입니다. 미룰 수 있는 일은 뒤로하고 점검하세요.', '전달 과정에서 실수가 생기기 쉽습니다. 보내기 전에 메일과 숫자를 다시 확인하세요.', '업무 부담이 혼자 몰리기 쉬운 흐름입니다. 혼자 끌어안지 말고 일찍 도움을 구하세요.'] },
  },
  health: {
    hi: { lead: ['몸이 가볍고 의욕이 살아나기 쉬운 날입니다. 활력을 살려 가볍게 움직여 보세요.', '컨디션이 좋아 활동량을 늘려도 잘 받쳐 줄 수 있습니다. 무리하지 않는 선에서 활기차게 보내세요.', '기운이 고르게 유지되어 피로 회복이 빠른 편입니다. 규칙적인 리듬을 이어 가세요.'], act: ['몸을 움직이기에 좋은 기운이 흐릅니다. 미뤄 둔 운동을 시작해 가볍게 땀을 내 보세요.', '컨디션이 좋아도 방심하면 피로가 쌓일 수 있습니다. 수분을 챙기고 무리하지 마세요.', '몸과 마음의 기운을 끌어올리기 좋은 날입니다. 산책이나 스트레칭으로 숨을 돌려 보세요.'] },
    mid: { lead: ['건강 컨디션은 평소 수준을 유지하기 쉽습니다. 무리 없이 일상을 이어가세요.', '몸 상태가 크게 처지지도 넘치지도 않는 보통 흐름입니다. 평소 리듬을 지켜 보세요.', '건강 면에서 피로가 조금씩 쌓이는 중일 수 있습니다. 틈틈이 숨을 고르세요.'], act: ['컨디션 관리를 위해 물을 자주 마시고 잠자는 시간을 지켜 보세요.', '건강 관리를 위해 식사를 거르지 말고 가볍게 걸어 보세요.', '화면을 오래 보면 눈과 목에 피로가 오기 쉽습니다. 중간중간 풀어 주세요.'] },
    lo: { lead: ['건강 면에서 피로가 쌓이기 쉽고 몸이 무겁게 느껴질 수 있습니다. 휴식을 챙기세요.', '컨디션에서 작은 불편이 신경 쓰이기 쉬운 날입니다. 무리하지 마세요.', '긴장이 몸으로 나타나기 쉬운 경향이 있습니다. 마음을 편히 가지세요.'], act: ['컨디션이 떨어질 수 있으니 무리한 운동이나 늦은 밤 일정은 피하고 일찍 쉬세요.', '몸이 지치기 쉬울 때는 따뜻한 음료와 충분한 수면으로 쉬어 주세요.', '이동이 많다면 안전과 컨디션에 한 번 더 신경 쓰세요.'] },
  },
  study: {
    hi: { lead: ['공부나 학습에서 이해가 빠른 날입니다. 새로운 것을 익히기에 잘 맞으니 도전해 보세요.', '학습과 업무에서 집중이 깊어지고 암기와 정리가 잘되는 흐름입니다. 중요한 정리를 해 두세요.', '배움과 시험, 자격 준비에서 좋은 흐름이 보입니다. 계획한 공부를 이어 가세요.'], act: ['어려워서 미뤄 둔 과목이나 자료를 오늘 먼저 펴 보세요.', '학습 효율을 높이기 위해 공부 시간을 길게 잡고 짧은 휴식을 사이에 두세요.', '배운 내용을 소리 내어 설명해 보면 오래 남기 쉬우니 활용해 보세요.'] },
    mid: { lead: ['공부와 업무 지식이 차분히 쌓이는 시기입니다. 꾸준히 이어 가세요.', '집중력은 보통이지만 꾸준함으로 채울 수 있는 날입니다. 페이스대로 차분히 나아가세요.', '학습에서는 새로운 걸 늘리기보다 아는 걸 다지기에 알맞은 흐름입니다. 기본기를 점검하세요.'], act: ['복습과 오답 정리에 시간을 쓰면 효율이 높아지기 쉬우니 챙겨 보세요.', '집중이 흐트러지기 쉬울 때는 25분 집중, 5분 휴식으로 나눠서 진행하세요.', '집중력을 높이기 위해 책상 위를 정리하고 시작하세요.'] },
    lo: { lead: ['공부나 일에서 생각이 산만해져 집중이 흩어지기 쉬운 날입니다. 할 일을 줄여 보세요.', '암기나 이해에서 외워도 금방 날아가는 것 같아 답답할 수 있습니다. 조급해하지 마세요.', '공부보다 걱정이 앞서기 쉬운 경향이 있습니다. 마음을 가라앉히고 시작하세요.'], act: ['어려운 내용은 내일로 두고 쉬운 문제부터 풀며 감을 잡으세요.', '집중하기 어렵다면 휴대폰은 멀리 두고 짧게라도 끝까지 해 보세요.', '머리가 무겁다면 충분히 자고 나면 내일 훨씬 맑아질 수 있으니 일찍 쉬세요.'] },
  },
}

const SLOT_TXT: Record<SlotKey, Record<Tier, string[]>> = {
  morning: {
    hi: ['아침부터 기운이 실리는 날입니다. 중요한 일을 오전에 먼저 끝내면 하루가 가벼워지기 쉬우니 활용해 보세요.', '오전은 판단이 맑은 시간대입니다. 회의나 면담은 이때 잡아 보세요.'],
    mid: ['오전 일정은 무난하게 시작하기 쉽습니다. 천천히 속도를 올리세요.', '오전에는 급한 일보다 정리부터 해 보세요.'],
    lo: ['오전에는 몸이 무겁고 일이 더딜 수 있습니다. 중요한 일은 뒤로 미루세요.', '아침에 서두르면 실수가 생기기 쉽습니다. 여유 있게 출발하세요.'],
  },
  afternoon: {
    hi: ['오후에 일과 만남의 흐름이 활발해지기 쉽습니다. 사람을 만나거나 제안을 건네기에 알맞은 때입니다.', '오후에는 일이 순조롭게 풀릴 수 있습니다. 미뤄 둔 연락을 이때 해 보세요.'],
    mid: ['오후 흐름은 평소 속도로 이어지기 쉽습니다. 집중 시간을 길게 잡아 보세요.', '점심 이후에는 졸음만 조심하면 무난하게 보낼 수 있습니다. 가볍게 움직여 보세요.'],
    lo: ['오후에는 의견 충돌이나 변수가 생기기 쉽습니다. 말은 짧고 부드럽게 하세요.', '오후 변수가 생길 수 있으니 일정은 느슨하게 두고 확인을 한 번 더 하세요.'],
  },
  night: {
    hi: ['저녁부터 마음이 편안해지고 좋은 이야기가 오가기 쉽습니다. 약속이나 모임에 잘 맞으니 활용해 보세요.', '밤 시간에 아이디어가 떠오르기 쉬운 흐름입니다. 바로 메모해 두세요.'],
    mid: ['저녁은 차분하게 마무리되기 쉽습니다. 내일 준비를 미리 해 두세요.', '밤에는 긴장이 쌓일 수 있으니 가벼운 취미로 풀어 주세요.'],
    lo: ['밤에는 생각이 많아져 잠이 얕을 수 있습니다. 일찍 쉬세요.', '늦은 시간에는 판단이 흐려질 수 있으니 큰 결정이나 연락은 아침으로 미루세요.'],
  },
}

const EL: Record<Element, { color: string; food: string[]; wear: string[]; num: [number, number] }> = {
  tree: { color: '초록', food: ['신선한 샐러드', '제철 나물', '녹차'], wear: ['초록 포인트 소품', '식물 무늬 스카프', '면 소재 편한 옷'], num: [3, 8] },
  fire: { color: '빨강', food: ['매콤한 음식', '붉은 과일', '따뜻한 국물'], wear: ['빨강 양말·포인트', '밝은 톤 상의', '따뜻한 색 머플러'], num: [2, 7] },
  earth: { color: '노랑·베이지', food: ['고구마·단호박', '잡곡밥', '꿀차'], wear: ['베이지·황토 톤 옷', '가죽 소품', '편안한 니트'], num: [5, 10] },
  metal: { color: '흰색·은색', food: ['배·무', '흰살생선', '두부 요리'], wear: ['흰 셔츠', '은색 액세서리', '단정한 깔끔한 룩'], num: [4, 9] },
  water: { color: '파랑·검정', food: ['미역국', '해산물', '물 충분히'], wear: ['네이비·블랙 톤', '유리·물방울 무늬 소품', '시원한 소재 옷'], num: [1, 6] },
}

export const LOADING_TIPS = [
  '일진은 그날의 하늘과 땅을 나타내는 두 글자입니다. 내 일간과 어떤 관계인지가 점수의 바탕입니다.',
  '같은 일진이라도 사주가 강한 사람과 약한 사람은 좋고 나쁨이 반대로 나올 수 있습니다.',
  '충은 부딪힘, 합은 어우러짐입니다. 오늘 일진이 내 일지와 만나는지도 함께 봅니다.',
  '점수는 나의 앞뒤 한 달 흐름 안에서 오늘이 어디쯤인지 보여 줍니다. 그래서 사람마다 다릅니다.',
  '오전·오후·밤은 그 시간의 간지를 내 사주와 따로 맞춰 본 값입니다.',
]

const scoreLabel = (s: number) => (s >= 84 ? '오늘은 최고의 날' : s >= 73 ? '아주 좋은 날' : s >= 62 ? '좋은 흐름' : s >= 52 ? '무난한 하루' : s >= 41 ? '차분하게 가는 날' : '쉬어 가는 날')
const md = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return `${m}/${d}` }
const mdKo = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return `${m}월 ${d}일` }
const DNAME = ['그제', '어제', '오늘', '내일', '모레']

export interface TodayViewKo {
  score: number; label: string; headline: string; delta: string
  axes: { key: AxisKey; name: string; score: number }[]
  total: string
  sections: { key: Exclude<AxisKey, 'total'>; name: string; score: number; text: string }[]
  slots: { key: SlotKey; name: string; sub: string; score: number; text: string }[]
  bestLine: string
  flow: { label: string; date: string; score: number; today: boolean }[]
  flowLine: string
  lucky: { label: string; value: string }[]
  avoid: string
  check: { title: string; text: string }
  caution: { title: string; text: string }
  week: { date: string; score: number; dow: string; best: boolean; low: boolean }[]
  profile: ReturnType<typeof profileOf>
  reason: ReturnType<typeof reasonOf>
  disclaimer: string
}

/** 점수가 낮은 날(lo)에는 테마 기본 문장이 "좋은 날"로 읽히지 않도록 쓰는 도입 문장 */
const LO_BODY: Record<string, string[]> = {
  bijeon: ['나와 비슷한 기운이 강해지는 날입니다. 남과 비교하기보다 내 속도로 천천히 가세요.', '대인관계나 일에서 내 고집이 세지기 쉬운 날입니다. 한 발 물러서서 듣는 쪽이 좋습니다.'],
  geopjae: ['사람들 사이에서 에너지를 뺏기기 쉬운 흐름입니다. 나눠 쓰는 일엔 욕심을 줄이고 내 몫부터 지키세요.', '주변 의견이 많아 마음이 쓰이기 쉬운 날입니다. 내 기준을 한 번 더 확인하세요.'],
  siksin: ['여유를 부리다 일정이 늘어지기 쉬운 경향이 있습니다. 먹고 노는 것도 정해 둔 만큼만 즐기세요.', '표현하고 싶은 마음은 큰데 타이밍이 어긋나기 쉽습니다. 말하기 전에 한 번 더 생각해 보세요.'],
  sanggwan: ['소통에서 말이 앞서 오해가 생기기 쉽습니다. 센스를 발휘하더라도 말은 짧고 부드럽게 하세요.', '표현력이 넘쳐 선을 넘기 쉬운 날입니다. 중요한 말은 한 템포 쉬고 꺼내세요.'],
  pyeonjae: ['움직임은 많은데 얻는 것이 적게 느껴지기 쉬운 흐름입니다. 무리한 약속과 지출은 줄이세요.', '기회가 보여도 급하게 움직이면 놓치기 쉬운 흐름입니다. 확인한 뒤 행동하세요.'],
  jeongjae: ['꼼꼼히 챙겨야 돈이나 일이 새는 것을 막을 수 있습니다. 큰 결정보다 점검에 힘을 실어 보세요.', '꾸준함이 오히려 답답하게 느껴질 수 있는 날입니다. 무리하지 않고 지키는 것만으로 충분합니다.'],
  pyeongwan: ['업무 압박이나 책임이 평소보다 크게 느껴지기 쉽습니다. 혼자 끌어안지 말고 나눠 맡으세요.', '긴장이 높아져 실수가 생기기 쉬운 시기입니다. 중요한 일은 순서를 정해 하나씩 처리하세요.'],
  jeonggwan: ['규칙과 약속이 부담으로 다가오기 쉬운 날입니다. 지킬 수 있는 약속만 잡으세요.', '체면이나 평판이 신경 쓰이기 쉬운 흐름입니다. 무리하지 말고 기본부터 챙기세요.'],
  pyeonin: ['생각이 많아져 결론이 늦어지기 쉽습니다. 새 일보다 진행하던 일을 마무리하세요.', '직감이 맞지 않기 쉬운 날입니다. 느낌만으로 정하지 말고 근거를 한 번 더 확인하세요.'],
  jeongin: ['도움을 기다리다 시간만 흘러가기 쉽습니다. 필요할 때는 먼저 요청하세요.', '배움이나 휴식이 부담으로 느껴질 수 있습니다. 무리하지 말고 쉬면서 기운을 채우세요.'],
}

export function composeTodayKo(t: TodayData, age = 30): TodayViewKo {
  const old = age >= 55
  const AXP = old ? { ...AXP0, ...AXP_SENIOR } : AXP0
  const AXN = old ? { ...AXIS_NAME, love: '가족·애정', work: '일·활동', study: '배움·취미' } : AXIS_NAME
  // 출근·회의 이야기가 든 시간대 글은 빼고 고른다
  const SLOTP = old ? Object.fromEntries(Object.entries(SLOTP0).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([q, xs]) => { const ys = xs.filter((x) => !/출근|회의|협의|성과|퇴근|업무|메일|거래/.test(x)); return [q, ys.length ? ys : ['평소처럼 차분하게 흘러가는 시간입니다. 무리하지 말고 편안하게 보내세요.']] }))])) as typeof SLOTP0 : SLOTP0
  const seed = t.base.seed
  const tt = tierOf(t.score)
  const ti = tt === 'hi' ? 0 : tt === 'mid' ? 1 : 2
  const headline = HEAD2[t.base.theme as keyof typeof HEAD2][ti]
  const th = ko.theme[t.base.theme]
  const ev = t.base.event ? pick(ko.event[t.base.event], seed, 1) : ''
  const topN = AXIS_NAME[t.top]; const lowN = AXIS_NAME[t.low]
  const spread = t.axes[t.top] - t.axes[t.low]
  const axisLine = spread < 8 ? '영역별로 큰 차이 없이 고르게 흘러가는 날입니다.' : `오늘은 ${eun(topN)} 가장 힘이 실리고, ${eun(lowN)} 조금 조심해서 다루세요.`
  const intro = pick(BODY2[t.base.theme as keyof typeof BODY2][tt], seed, 0)
  const total = [intro, ev, axisLine].filter(Boolean).join(' ')
  const sections = (['money', 'love', 'work', 'health', 'study'] as const).map((k, i) => {
    const s = t.axes[k]
    const a = AXT[k][tierOf(s)]
    return { key: k, name: AXN[k], score: s, text: pick(AXP[k][tierOf(s)], seed, 10 + i) }
  })
  const slots = t.slots.map((s, i) => ({ key: s.key, ...SLOT_NAME[s.key], score: s.score, text: pick(SLOTP[s.key][tierOf(s.score)], seed, 30 + i) }))
  const mx = Math.max(...t.slots.map((s) => s.score)); const mn = Math.min(...t.slots.map((s) => s.score))
  const bestLine = mx - mn < 7 ? '하루 내내 큰 기복 없이 비슷하게 흘러갑니다.' : pick([`하루 중 ${SLOT_NAME[t.bestSlot].name}(${SLOT_NAME[t.bestSlot].sub})에 가장 힘이 실립니다. 중요한 일은 이 시간에 처리해 보세요.`, `오늘은 ${SLOT_NAME[t.bestSlot].name}(${SLOT_NAME[t.bestSlot].sub})이 가장 좋습니다. 약속과 연락은 이 시간으로 잡으세요.`, `${SLOT_NAME[t.bestSlot].name}(${SLOT_NAME[t.bestSlot].sub})에 기운이 올라옵니다. 미뤄 둔 일은 이때 시작하면 수월하겠습니다.`], seed, 77)
  const flow = t.flow.map((f, i) => ({ label: DNAME[i], date: md(f.date), score: f.score, today: f.offset === 0 }))
  const today = t.flow[2].score; const tom = t.flow[3].score
  const peak = [...t.flow].sort((p, q) => q.score - p.score)[0]
  const trend = tom - today >= 8 ? '내일은 오늘보다 올라가는 흐름입니다. 오늘은 힘을 아끼고 내일을 준비하세요.' : today - tom >= 8 ? '내일은 오늘보다 내려가는 흐름입니다. 중요한 일은 오늘 마무리해 두세요.' : '내일도 오늘과 비슷한 흐름입니다.'
  const flowLine = `${trend} 그제부터 모레까지 중 가장 좋은 날은 ${mdKo(peak.date)}입니다.`
  const delta = t.deltaYesterday > 3 ? `어제보다 ${t.deltaYesterday}점 올랐습니다` : t.deltaYesterday < -3 ? `어제보다 ${-t.deltaYesterday}점 내려갔습니다` : '어제와 비슷합니다'
  const e1 = t.base.lucky.element
  const E1 = EL[e1]; const X1 = EL_EXT[e1]
  const lucky = [
    { label: '행운의 색', value: E1.color },
    { label: '행운의 숫자', value: `${E1.num[0]}, ${E1.num[1]}` },
    { label: '좋은 방향', value: ko.lucky.dirs[t.base.lucky.direction] },
    { label: '행운의 음식', value: pick(X1.food, seed, 40) },
    { label: '행운의 소품', value: pick(X1.item, seed, 42) },
    { label: '좋은 장소', value: pick(X1.place, seed, 43) },
    { label: '행운의 코디', value: pick(X1.coordi, seed, 41) },
    { label: '힘이 실리는 시간', value: `${SLOT_NAME[t.bestSlot].name} ${SLOT_NAME[t.bestSlot].sub}` },
  ]
  const ck = t.top; const cn = t.low
  const AXA = (k: Exclude<AxisKey, 'total'>) => AXP[k][tierOf(t.axes[k])].map((x) => (old ? x : x.split(/(?<=[.])\s/).slice(-1)[0]))
  const check = { title: CHECK_T[ck], text: pick(AXA(ck), seed, 50) }
  const caution = { title: CAUTION_T[cn], text: pick(AXA(cn), seed, 51) }
  const DOW = ['일', '월', '화', '수', '목', '금', '토']
  const mxw = Math.max(...t.week.map((w) => w.score)); const mnw = Math.min(...t.week.map((w) => w.score))
  const week = t.week.map((w) => { const [y, m, d] = w.date.split('-').map(Number); return { date: `${m}/${d}`, score: w.score, dow: DOW[new Date(y, m - 1, d).getDay()], best: w.score === mxw, low: w.score === mnw } })
  return {
    score: t.score, label: scoreLabel(t.score), headline, delta,
    axes: (['total', 'money', 'love', 'work', 'health', 'study'] as AxisKey[]).map((k) => ({ key: k, name: AXN[k], score: t.axes[k] })),
    total, sections, slots, bestLine, flow, flowLine, lucky, avoid: EL_EXT[t.who.avoidEl].avoid, check, caution, week, profile: profileOf(t.who), reason: reasonOf(t), disclaimer: ko.disclaimer,
  }
}
