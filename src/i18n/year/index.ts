/** 올해 달별 흐름: 엔진이 정한 성격(kind)과 영역(areas)을 우리 문장으로 풀어 준다. */
import { yearLuck, dayLuck, type Luck, type LuckKind, type AreaKey, type YearLuck } from '../../myeongri/timing'
import { monthTexts, type MonthText } from '../../year-chapters'
import { natalSals, yearSals, type SalKey } from '../../myeongri/sal'
import type { SajuResult } from '../../engine/types'
import type { Analysis } from '../../myeongri'
export type Lang = 'ko' | 'en'

const P = {
  ko: {
    kind: {
      event: ['변화의 달', '생활 터전과 주변 환경에 변화가 생기기 쉽습니다. 이사나 이직, 관계 정리가 찾아올 수 있습니다.'],
      mind: ['마음 챙길 달', '일이 크게 터지기보다 마음이 꼬이고 지치기 쉬우니 오해와 불안을 조심하는 것이 좋습니다.'],
      work: ['일 많은 달', '해야 할 일과 책임이 늘어나기 쉬우니 새로 벌이기보다 마무리와 확인이 유리합니다.'],
      chance: ['기회의 달', '기운이 받쳐 주어 새로 시작하거나 부탁하기에 순조로운 시기입니다.'],
      calm: ['쉬어가는 달', '큰 마찰 없이 고른 흐름이니 밀린 정리와 휴식을 챙기는 것이 좋습니다.'],
    } as Record<LuckKind, [string, string]>,
    area: { love: '애정운', self: '마음·건강', work: '직장·일', home: '집안·환경', plan: '계획·미래', big: '큰 흐름', money: '재물운', body: '몸 다침 주의', legal: '문서·구설 주의', study: '학업·문서운', start: '새 출발' } as Record<AreaKey, string>,
    bad: { love: '큰 결정은 감정이 가라앉은 뒤에 내리고 말투를 한 번 고르면 오해가 줄어듭니다.', self: '혼자 끌어안지 말고 가까운 사람에게 속마음을 털어놓는 것이 좋습니다.', work: '큰 이동보다 마무리와 꼼꼼한 확인에 힘을 쏟는 것이 좋습니다.', home: '이사나 집안의 큰 결정은 서두르지 않고 신중하게 보는 것이 좋습니다.', plan: '새 계획은 작게 시험해 본 뒤 조금씩 넓혀 가는 것이 좋습니다.', big: '한 번에 바꾸려 하기보다 조금씩 조정해 나가는 것이 좋습니다.', money: '큰 지출과 투자, 보증은 미루고 충동구매는 하루 뒤에 결정하는 것이 좋습니다.', body: '무리한 운동과 공구·칼·운전은 한 번 더 조심하는 것이 좋습니다.', legal: '계약서와 문서는 두 번 확인하고 감정적인 대응은 피하는 것이 좋습니다.', study: '자격과 문서 일은 서두르지 말고 꼼꼼히 확인하는 것이 좋습니다.', start: '새로 벌이는 일은 작게 시작해 보는 것이 좋습니다.' } as Record<AreaKey, string>,
    good: { start: '새로 시작하거나 제안할 일은 이 달에 움직여 보는 것이 좋습니다.', work: '평가와 면접, 인정받을 일은 이 달에 맞춰 준비하는 것이 좋습니다.', money: '수입원과 거래를 점검하고 작게 시작해 보는 것이 좋습니다.', study: '자격과 공부, 문서 일은 이 달에 집중해서 처리하는 것이 좋습니다.', self: '나를 돌보는 일에 시간을 써 보는 것이 좋습니다.', love: '마음을 표현하기에 순조로운 시기입니다.', home: '정리하고 변화를 주기 좋은 시기입니다.', plan: '계획을 세우기에 좋습니다.', big: '흐름을 타고 움직여 보기에 좋습니다.', body: '몸 상태를 챙기기에 좋습니다.', legal: '문서를 정리하기에 좋습니다.' } as Record<AreaKey, string>,
    calmTip: '정리할 일과 쉬는 시간을 먼저 챙기는 것이 좋습니다.',
    title: (y: number) => `${y}년 달별 흐름`,
    sum: (y: number, care: string[], good: string[]) => `${y}년은 조심할 달이 ${care.length}개, 기회의 달이 ${good.length}개입니다.${care.length ? ` 조심할 달: ${care.join(', ')}.` : ''}${good.length ? ` 기회의 달: ${good.join(', ')}.` : ''}`,
    mon: (m: number) => `${m}월`,
    now: '지금',
    note: '달별 흐름은 타고난 구조로 본 경향이며 실제 상황은 다를 수 있으니 참고로 보는 것이 좋습니다.',
  },
  en: {
    kind: {
      event: ['A month for big change', 'Your base and surroundings can shake. Moves, job changes or relationship resets are more likely.'],
      mind: ['A sensitive month', 'Less about events, more about feelings tangling and fatigue. Watch for misunderstandings and worry.'],
      work: ['A heavy-duty month', 'Workload and pressure rise. Wrap up and double-check rather than start new things.'],
      chance: ['A good month to move', 'Energy supports you. A good time to start or ask for something.'],
      calm: ['A steady month', 'No sharp clashes. Good for tidying up and resting.'],
    } as Record<LuckKind, [string, string]>,
    area: { love: 'Love & close ties', self: 'Mind & body', work: 'Work', home: 'Home & surroundings', plan: 'Plans & juniors', big: 'Big picture', money: 'Money & spending', body: 'Mind your body', legal: 'Contracts & disputes', study: 'Study & papers', start: 'New starts' } as Record<AreaKey, string>,
    bad: { love: 'Decide big things after feelings settle. Softening your tone once prevents misunderstandings.', self: 'Do not carry it alone. Talk to someone close.', work: 'Focus on wrapping up and checking rather than big moves.', home: 'Do not rush a move or big family decision.', plan: 'Test new plans small, then widen.', big: 'Change things bit by bit rather than all at once.', money: 'Postpone big spending, investing or guarantees. Decide impulse buys a day later.', body: 'Take extra care with hard workouts, tools, knives and driving.', legal: 'Check contracts and papers twice, and avoid emotional replies.', study: 'Check certificates and papers carefully.', start: 'Start new things small.' } as Record<AreaKey, string>,
    good: { start: 'Put new starts and proposals in this month.', work: 'Place reviews, interviews and visibility here.', money: 'Review income and deals, and start small.', study: 'Batch your study and paperwork here.', self: 'Spend time looking after yourself.', love: 'A good time to say how you feel.', home: 'Good for tidying and changing things.', plan: 'Good for planning.', big: 'You can ride the flow.', body: 'Good for looking after your body.', legal: 'Good for sorting paperwork.' } as Record<AreaKey, string>,
    calmTip: 'Tidy up and make time to rest first.',
    title: (y: number) => `${y} month by month`,
    sum: (y: number, care: string[], good: string[]) => `${y} has ${care.length} careful month${care.length === 1 ? '' : 's'} and ${good.length} good month${good.length === 1 ? '' : 's'}.${care.length ? ` Careful: ${care.join(', ')}.` : ''}${good.length ? ` Good: ${good.join(', ')}.` : ''}`,
    mon: (m: number) => (['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as string[])[m],
    now: 'Now',
    note: 'Monthly flow is a tendency calculated from your chart structure. Real events vary by person and situation. Take it for fun and reference.',
  },
} as const

/** 양력 기간 표기: "2월 4일 ~ 3월 5일" */
function rangeKo(from: string, nextFrom?: string): string {
  const mo = +from.slice(5, 7), da = +from.slice(8, 10)
  if (!nextFrom) return `${mo}월 ${da}일 ~`
  const e = new Date(+nextFrom.slice(0, 4), +nextFrom.slice(5, 7) - 1, +nextFrom.slice(8, 10) - 1)
  return `${mo}월 ${da}일 ~ ${e.getMonth() + 1}월 ${e.getDate()}일`
}
/** 같은 말이 달마다 반복되지 않도록 달 숫자로 문장을 돌려 쓴다(같은 사주·같은 달이면 항상 같은 문장). */
const HEADV: Record<LuckKind, string[]> = {
  event: ['생활에 큰 변화가 오기 쉬운 달입니다. 이사·이직·관계 정리 같은 일이 생길 수 있습니다.', '가만히 있던 일이 움직이기 시작하는 달입니다. 바뀌는 걸 막기보다 방향을 고르는 것이 좋습니다.', '정리할 건 정리하고 떠날 건 떠나게 되는 달입니다. 미뤄 둔 결정이 이 달에 나오기 쉽습니다.', '주변이 한 번 어수선해진 뒤에 자리가 잡히는 달입니다. 서두르지 않아도 괜찮습니다.'],
  mind: ['일이 터진다기보다 마음이 먼저 지치기 쉬운 달입니다. 괜한 오해와 불안을 조심하는 것이 좋습니다.', '생각이 많아지고 말 한마디가 오래 남는 달입니다. 답장은 한 박자 늦춰도 괜찮습니다.', '별일 없는데 기운이 빠지기 쉬운 달입니다. 쉬는 시간도 일정에 넣어 두는 것이 좋습니다.', '속마음이 예민해지는 달입니다. 중요한 이야기는 감정이 가라앉은 뒤에 꺼내는 것이 좋습니다.'],
  work: ['해야 할 일과 책임이 늘어나는 달입니다. 새로 벌이기보다 마무리와 확인에 힘쓰는 것이 좋습니다.', '바쁘지만 일한 만큼 남는 달입니다. 챙길 서류와 약속을 한 번 더 확인하는 것이 좋습니다.', '맡은 일이 몰리기 쉬운 달입니다. 혼자 다 하려 하지 말고 나눠서 하는 것이 좋습니다.', '성과를 내라는 압박이 오기 쉬운 달입니다. 우선순위만 잡으면 오히려 인정받을 수 있습니다.'],
  chance: ['기운이 등을 밀어 주는 달입니다. 시작하거나 부탁하기에 좋은 때입니다.', '말을 꺼내면 받아 주는 사람이 생기기 쉬운 달입니다. 미뤄 둔 제안을 이 달에 해 보는 것이 좋습니다.', '발걸음이 가벼운 달입니다. 만나고 연락하고 움직일수록 길이 열리기 쉽습니다.', '일이 슬슬 풀리기 쉬운 달입니다. 준비해 둔 것이 있다면 지금 내놓는 것이 좋습니다.'],
  calm: ['큰 부딪힘 없이 평탄한 달입니다. 밀린 정리와 쉬는 시간을 챙기기 좋습니다.', '조용히 힘을 모으는 달입니다. 다음 달을 위한 준비를 해 두는 것이 좋습니다.', '바람이 잔잔한 달입니다. 평소 못 하던 작은 일부터 처리해 보는 것이 좋습니다.', '무리하지 않아도 되는 달입니다. 몸과 마음을 고르는 데 쓰는 것이 좋습니다.'],
}
const hv = (k: LuckKind, mo: number) => HEADV[k][mo % HEADV[k].length]

export interface MonthView { from: string; month: number; range: string; kind: LuckKind; label: string; head: string; areas: { key: AreaKey; label: string }[]; tip: string; isNow: boolean }
export interface YearView { title: string; summary: string; months: MonthView[]; note: string; nowLabel: string }

export function composeYear(yl: YearLuck, lang: Lang, now = new Date()): YearView {
  const T = P[lang]
  const nowKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const starts = yl.months.map((m) => m.from!)
  const months: MonthView[] = yl.months.map((L: Luck, i) => {
    const from = L.from!
    const nextFrom = starts[i + 1]
    const isNow = from <= nowKey && (!nextFrom || nowKey < nextFrom)
    const mo = +from.slice(5, 7), da = +from.slice(8, 10)
    const [label, head0] = T.kind[L.kind]
    const head = lang === 'ko' ? hv(L.kind, mo) : head0
    const first = L.areas[0]
    const tip = L.kind === 'chance' ? (first ? T.good[first] : T.calmTip) : L.kind === 'calm' ? T.calmTip : first ? T.bad[first] : T.calmTip
    const extra = L.kind !== 'chance' && L.kind !== 'calm' && L.areas.includes('legal') ? ` ${T.bad.legal}` : L.kind !== 'chance' && L.kind !== 'calm' && L.areas.includes('body') ? ` ${T.bad.body}` : ''
    return { from, month: mo, range: lang === 'ko' ? rangeKo(from, nextFrom) : `${mo}/${da}~`, kind: L.kind, label, head, areas: (L.kind === 'calm' ? [] : L.areas).map((key) => ({ key, label: T.area[key] })), tip: tip + (extra && !tip.includes(extra.trim()) ? extra : ''), isNow }
  })
  const care = months.filter((m, i) => m.kind === 'event' || yl.months[i].score <= -3).map((m) => T.mon(m.month))
  const good = months.filter((m) => m.kind === 'chance').map((m) => T.mon(m.month))
  return { title: T.title(yl.year), summary: T.sum(yl.year, care, good), months, note: T.note, nowLabel: T.now }
}

/* ───────── 한 화면으로 묶기: 총운 → 조심할 것 → 지난 3개월·앞으로 3개월 → 달별 보기 ───────── */
const SAL = {
  ko: {
    dohwa: ['도화살', '桃花殺', 0, '사람을 끄는 매력과 연애 기운이 올라옵니다. 인연은 늘지만 이성 관계가 복잡해지기 쉽습니다.'],
    yeokma: ['역마살', '驛馬殺', 0, '움직임과 이동이 많아지기 쉽습니다. 이사·이직·출장·여행수가 있는 기운입니다.'],
    hwagae: ['화개살', '華蓋殺', 0, '혼자 몰두하고 공부·예술·마음 공부에 끌리기 쉽습니다. 외로움을 느낄 수도 있습니다.'],
    geopsal: ['겁살', '劫殺', 1, '뜻밖의 손해나 빼앗기는 일을 조심해야 하는 기운입니다. 돈과 계약을 꼼꼼히 보는 것이 좋습니다.'],
    jaesal: ['재살', '災殺', 1, '구설·다툼·문서 문제가 생기기 쉬운 기운입니다. 말과 서류를 조심하는 것이 좋습니다.'],
    mangsin: ['망신살', '亡身殺', 1, '체면이 깎이거나 실수가 드러나기 쉽습니다. 말과 행동을 한 번 더 살피는 것이 좋습니다.'],
    jangseong: ['장성살', '將星殺', 0, '자리를 잡고 이끄는 힘이 올라옵니다. 책임 있는 자리에 서기 좋습니다.'],
    banan: ['반안살', '攀鞍殺', 0, '인정받고 안정적으로 올라서는 기운입니다. 승진·자리 잡기에 좋습니다.'],
    goegang: ['괴강살', '魁罡殺', 1, '의지와 승부욕이 아주 센 기질입니다. 추진력이 되지만 지나치면 고집으로 보일 수 있습니다.'],
    baekho: ['백호살', '白虎殺', 1, '큰일을 겪거나 다치기 쉬운 강한 기운입니다. 안전에 신경 쓰는 것이 좋습니다.'],
    yangin: ['양인살', '羊刃殺', 1, '칼날처럼 날카로운 에너지입니다. 결단력은 좋지만 다툼과 다침을 조심하는 것이 좋습니다.'],
    hakdang: ['학당귀인','學堂貴人',0,'배우고 익히는 데 복이 있는 기운입니다. 공부·자격·기술을 쌓기에 좋습니다.'],
    amrok: ['암록','暗祿',0,'겉으로 드러나지 않게 도움과 먹을 복이 따르는 기운입니다. 뜻밖의 도움이 올 수 있습니다.'],
    hyeonchim: ['현침살','懸針殺',1,'말과 눈빛이 날카로워지기 쉬운 기운입니다. 예리함은 장점이지만 말을 한 번 다듬는 것이 좋습니다.'],
    cheonra: ['천라지망','天羅地網',1,'일이 얽히거나 막힌 느낌을 받기 쉬운 기운입니다. 서두르지 말고 돌아가는 길을 찾는 것이 좋습니다.'],
    wonjin: ['원진살','怨嗔殺',1,'가까운 사이에서 괜히 서운하거나 밀고 당기기 쉬운 기운입니다. 마음을 말로 푸는 것이 좋습니다.'],
    gwimun: ['귀문관살','鬼門關殺',1,'생각이 깊고 예민해서 잠 못 드는 밤이 있을 수 있습니다. 직관과 감수성이 큰 장점이기도 합니다.'],
    hongyeom: ['홍염살', '紅艷殺', 0, '매력과 정이 많은 기운입니다. 끌리는 사람이 많습니다.'],
    cheonul: ['천을귀인', '天乙貴人', 0, '어려울 때 도와주는 사람이 나타나는 가장 좋은 귀인 기운입니다.'],
    cheonduk: ['천덕귀인', '天德貴人', 0, '큰 위기를 피해 가게 돕는 보호 기운입니다.'],
    wolduk: ['월덕귀인', '月德貴人', 0, '힘든 일이 와도 풀리는 쪽으로 돕는 보호 기운입니다.'],
    munchang: ['문창귀인', '文昌貴人', 0, '글·공부·시험에 강한 기운입니다.'],
    geumyeo: ['금여록', '金輿祿', 0, '배우자 복과 안정된 생활을 돕는 기운입니다.'],
  },
  en: {
    dohwa: ['Peach Blossom (Dohwa)', '桃花殺', 0, 'Charm and romance rise. More connections, but love life can get complicated.'],
    yeokma: ['Traveling Horse (Yeokma)', '驛馬殺', 0, 'More movement: moves, job changes, trips.'],
    hwagae: ['Canopy (Hwagae)', '華蓋殺', 0, 'Pulled toward solitude, study and inner work. Loneliness can appear.'],
    geopsal: ['Robbery (Geopsal)', '劫殺', 1, 'Watch for sudden loss. Check money and contracts carefully.'],
    jaesal: ['Disaster (Jaesal)', '災殺', 1, 'Gossip, quarrels and paperwork trouble come easier. Mind words and documents.'],
    mangsin: ['Loss of Face (Mangsin)', '亡身殺', 1, 'Slips can show and pride can be dented. Check words and actions once more.'],
    jangseong: ['General Star (Jangseong)', '將星殺', 0, 'Leadership energy rises. Good for taking responsibility.'],
    banan: ['Saddle (Banan)', '攀鞍殺', 0, 'Recognition and steady rise. Good for promotion and settling in.'],
    goegang: ['Goegang', '魁罡殺', 1, 'Very strong will and competitiveness. Drives you, but can look stubborn.'],
    baekho: ['White Tiger (Baekho)', '白虎殺', 1, 'A strong energy tied to big events and injury. Mind safety.'],
    yangin: ['Blade (Yangin)', '羊刃殺', 1, 'Sharp energy. Decisive, but mind conflict and injury.'],
    hakdang: ['Scholar star (Hakdang)','學堂貴人',0,'Luck in learning. Good for study, certificates and skills.'],
    amrok: ['Hidden support (Amrok)','暗祿',0,'Quiet help and food luck arrive unseen.'],
    hyeonchim: ['Needle star (Hyeonchim)','懸針殺',1,'A sharp tongue and gaze. Sharpness is a strength; polish your words.'],
    cheonra: ['Net star (Cheonra-jimang)','天羅地網',1,'Things feel tangled or blocked. Do not rush; find a detour.'],
    wonjin: ['Grudge star (Wonjin)','怨嗔殺',1,'Push and pull with people close to you. Say feelings out loud.'],
    gwimun: ['Gate star (Gwimun)','鬼門關殺',1,'Deep, sensitive mind that may keep you up at night. Intuition is the upside.'],
    hongyeom: ['Red Allure (Hongyeom)', '紅艷殺', 0, 'Charm and warmth. People are drawn to you.'],
    cheonul: ['Heavenly Noble (Cheonul)', '天乙貴人', 0, 'Helpers appear when you need them — the best noble star.'],
    cheonduk: ['Heaven Virtue (Cheonduk)', '天德貴人', 0, 'A protective star that helps you avoid big trouble.'],
    wolduk: ['Moon Virtue (Wolduk)', '月德貴人', 0, 'A protective star that helps hard times resolve.'],
    munchang: ['Literary Star (Munchang)', '文昌貴人', 0, 'Strong at writing, study and exams.'],
    geumyeo: ['Golden Carriage (Geumyeo)', '金輿祿', 0, 'Supports a good partner and a stable life.'],
  },
} as const
const TONE = {
  ko: { '좋은 흐름': '올해는 흐름이 받쳐 주는 해입니다. 기회의 달을 놓치지 말고 움직이는 것이 좋습니다.', '무난·약간 좋음': '큰 탈 없이 무난한 해입니다. 준비한 만큼 결과가 따라오기 쉽습니다.', '평탄·혼재': '좋은 달과 무거운 달이 섞인 해입니다. 시기를 고르는 것이 중요합니다.', '다소 부담': '조금 무거운 해입니다. 무리하지 말고 기회의 달에 힘을 모으는 것이 좋습니다.', '부담 큼': '변화와 부딪힘이 큰 해입니다. 큰 결정은 신중하게 하고 기회의 달에 움직이는 것이 좋습니다.' },
  en: { '좋은 흐름': 'A supportive year. Move in the good months.', '무난·약간 좋음': 'A smooth year. Results follow your preparation.', '평탄·혼재': 'Good and heavy months are mixed. Timing matters.', '다소 부담': 'A slightly heavy year. Do not overreach; gather strength in good months.', '부담 큼': 'A year of big change and friction. Decide big things carefully and move in good months.' },
} as const
const REASON = {
  ko: { yearClash: '태어난 해의 기운과 올해가 부딪혀 주변 환경과 인간관계에 변화가 많습니다.', workClash: '직장·사회생활 쪽에서 변화가 생길 수 있습니다.', homeClash: '생활 터전과 가까운 관계에서 변화가 생길 수 있습니다.', tangle: '마음이 꼬이거나 오해가 생기기 쉽습니다.', join: '인연과 협력의 기회도 들어옵니다.' },
  en: { yearClash: 'This year clashes with your birth-year energy, so surroundings and relationships shift.', workClash: 'Work and social life can shake.', homeClash: 'Your base and close ties can shake.', tangle: 'Feelings can tangle and misunderstandings come easier.', join: 'Chances for connection and cooperation also come in.' },
} as const
const UI = {
  ko: { totalT: (y: number) => `${y}년 총운`, careT: '올해 조심할 것', careNone: '크게 부딪히는 곳이 보이지 않습니다.', incoming: '올해 들어오는 살', natal: '타고난 살·귀인', pastT: '지난 3개월', pastIntro: '먼저 지나온 시기를 살펴봅니다. 이런 흐름이었습니다.', nowT: '이번 달', nextT: '앞으로 3개월', nextIntro: '앞으로는 이렇게 가는 것이 좋습니다.', allBtn: '달별로 보기', allHide: '접기',
    past: { event: '큰 변화나 정리가 있었을 수 있는 시기였습니다.', mind: '마음이 예민하고 지치기 쉬운 시기였습니다.', work: '일과 책임이 무겁게 느껴졌을 시기였습니다.', chance: '시작하거나 부탁하기 좋은 시기였습니다.', calm: '비교적 평탄하게 지나간 시기였습니다.' } as Record<LuckKind, string>, pastNote: '지난 시기는 흐름만 짚은 것입니다. 실제와 다를 수 있습니다.', good: '좋은 기운', care: '조심할 기운' },
  en: { totalT: (y: number) => `${y} overview`, careT: 'What to watch this year', careNone: 'No sharp friction shows up.', incoming: 'Stars coming in this year', natal: 'Your natal stars', pastT: 'The past 3 months', pastIntro: "First, the stretch you've just been through. This was the flow.", nowT: 'This month', nextT: 'The next 3 months', nextIntro: 'Going forward, this is the way to go.', allBtn: 'See month by month', allHide: 'Collapse',
    past: { event: 'A stretch where big change or clearing out may have happened.', mind: 'A stretch where feelings ran sensitive and tiring.', work: 'A stretch where work and responsibility felt heavy.', chance: 'A good stretch to start or ask for something.', calm: 'A fairly even stretch.' } as Record<LuckKind, string>, pastNote: 'Past months only point to the flow. Real life may differ.', good: 'Helpful', care: 'Watch' },
} as const

export interface SalView { name: string; hanja: string; text: string; caution: boolean }
export interface StepView { why?: string; days?: { good: string; care: string }; monthLabel: string; range: string; kind: LuckKind; label: string; line: string; areas: string[]; isNow: boolean }
export interface PageView {
  total: { title: string; tone: string; reasons: string[]; summary: string; months: string }
  care: { title: string; none: string; incomingT: string; incoming: SalView[]; natalT: string; natal: SalView[] }
  past: { title: string; intro: string; items: StepView[]; note: string }
  now: { title: string; item: StepView | null }
  next: { title: string; intro: string; items: StepView[] }
  all: YearView
  btn: { show: string; hide: string }
  note: string
}

const KIND_OF: Record<MonthText['mood'], LuckKind> = { good: 'chance', mid: 'calm', bad: 'event' }
const PAST_KO: Record<MonthText['mood'], string> = { good: '일이 비교적 잘 풀리고 도와주는 사람이 있었을 때예요.', mid: '큰일 없이 평소처럼 지나갔을 때예요.', bad: '생각지 못한 일로 바빴거나 몸과 마음이 지쳤을 때예요.' }

export function composePage(r: SajuResult, a: Analysis, year: number, lang: Lang, now = new Date(), headYear = now.getFullYear()): PageView {
  const U = UI[lang], T = P[lang], S = SAL[lang]
  const y0 = now.getFullYear()
  const ylThis = yearLuck(r, a, y0, true)
  const ylSel = year === y0 ? ylThis : yearLuck(r, a, year, true)
  const flat = [y0 - 1, y0, y0 + 1].flatMap((y) => (y === y0 ? ylThis : yearLuck(r, a, y, true)).months)
  const nowKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  let ci = flat.findIndex((m, i) => m.from! <= nowKey && (i === flat.length - 1 || nowKey < flat[i + 1].from!))
  if (ci < 0) ci = 0
  /** 한국어 달 글은 신년운세와 같은 것을 쓴다 */
  const txt = lang === 'ko' ? [y0 - 1, y0, y0 + 1, year + 1].flatMap((v) => monthTexts(r, a, v)) : []
  const textOf = (L: Luck) => txt.find((q) => q.from === L.from)
  const step = (L: Luck, isNow: boolean, mode: 'past' | 'next', nextFrom?: string): StepView => {
    const mo = +L.from!.slice(5, 7), da = +L.from!.slice(8, 10)
    const first = L.areas[0]
    const tipLine = mode === 'past' ? U.past[L.kind] : L.kind === 'chance' ? (first ? T.good[first] : T.calmTip) : L.kind === 'calm' ? T.calmTip : first ? T.bad[first] : T.calmTip
    const line = lang === 'ko' && mode === 'next' ? `${hv(L.kind, mo)} ${tipLine}` : tipLine
    let days: StepView['days']
    if (lang === 'ko' && mode === 'next' && nextFrom) {
      const d0 = new Date(+L.from!.slice(0, 4), mo - 1, da, 12)
      if (isNow && d0 < now) d0.setTime(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime())
      const d1 = new Date(+nextFrom.slice(0, 4), +nextFrom.slice(5, 7) - 1, +nextFrom.slice(8, 10) - 1, 12)
      const ds: { d: Date; s: number }[] = []
      for (let d = new Date(d0); d <= d1; d.setDate(d.getDate() + 1)) ds.push({ d: new Date(d), s: dayLuck(r, a, new Date(d)).score })
      const f = (x: { d: Date }) => `${x.d.getMonth() + 1}/${x.d.getDate()}`
      const by = [...ds].sort((x, y) => y.s - x.s)
      const good = by.slice(0, 2).filter((x) => x.s > 0).sort((x, y) => +x.d - +y.d).map(f)
      const care = by.slice(-1).filter((x) => x.s < 0).map(f)
      days = { good: good.join(', '), care: care.join(', ') }
    }
    const mt = lang === 'ko' ? textOf(L) : undefined
    if (mt) return { days, monthLabel: T.mon(mo), range: rangeKo(L.from!, nextFrom), kind: KIND_OF[mt.mood], label: mt.label, line: mode === 'past' ? PAST_KO[mt.mood] : mt.text, areas: [], isNow }
    return { days, monthLabel: T.mon(mo), range: lang === 'ko' ? rangeKo(L.from!, nextFrom) : `${mo}/${da}~`, kind: L.kind, label: T.kind[L.kind][0], line, areas: (L.kind === 'calm' ? [] : L.areas).map((k) => T.area[k]), isNow }
  }
  const nf = (i: number) => flat[i + 1]?.from
  const past = flat.slice(Math.max(0, ci - 3), ci).map((L, j) => step(L, false, 'past', nf(Math.max(0, ci - 3) + j)))
  const next = flat.slice(ci + 1, ci + 4).map((L, j) => step(L, false, 'next', nf(ci + 1 + j)))
  const nowItem = flat[ci] ? step(flat[ci], true, 'next', nf(ci)) : null

  const rs: string[] = []
  const R = REASON[lang]
  const ylHead = headYear === y0 ? ylThis : yearLuck(r, a, headYear, true)
  const hs = ylHead.hits
  if (hs.some((h) => h.kind.startsWith('충') && h.palace === '년주')) rs.push(R.yearClash)
  if (hs.some((h) => h.kind.startsWith('충') && h.palace === '월주')) rs.push(R.workClash)
  if (hs.some((h) => h.kind.startsWith('충') && h.palace === '일주')) rs.push(R.homeClash)
  if (hs.some((h) => (h.kind.startsWith('원진') || h.kind.startsWith('귀문')) && h.palace === '대운')) rs.push(R.tangle)
  if (hs.some((h) => h.kind.startsWith('합'))) rs.push(R.join)
  const reasons = rs.slice(0, 3)

  const toSal = (k: SalKey): SalView => { const [name, hanja, c, text] = S[k]; return { name, hanja, text, caution: !!c } }
  const incoming = yearSals(r, headYear).map(toSal)
  const natal = natalSals(r).map(toSal)
  const plain = (v: YearView): YearView => {
    if (lang !== 'ko') return v
    const months = v.months.map((m) => { const q = txt.find((z) => z.from === m.from); return q ? { ...m, kind: KIND_OF[q.mood], label: q.label, head: q.text, areas: [], tip: '' } : m })
    const pick = (k: LuckKind) => months.filter((m) => m.kind === k).map((m) => T.mon(m.month))
    const g = pick('chance'), c = pick('event')
    return { ...v, months, summary: `${g.length ? `좋은 달은 ${g.join(', ')}이에요.` : '유난히 튀는 좋은 달은 없어요.'} ${c.length ? `조심할 달은 ${c.join(', ')}이에요.` : '크게 조심할 달은 보이지 않아요.'} 나머지 달은 무난해요.` }
  }
  const all = plain(composeYear(ylSel, lang, now))
  const thisView = year === headYear ? all : plain(composeYear(ylHead, lang, now))
  return {
    total: { title: U.totalT(headYear), tone: ylHead.tone, reasons, summary: TONE[lang][ylHead.tone], months: thisView.summary },
    care: { title: U.careT, none: U.careNone, incomingT: U.incoming, incoming, natalT: U.natal, natal },
    past: { title: U.pastT, intro: U.pastIntro, items: past, note: U.pastNote },
    now: { title: U.nowT, item: nowItem },
    next: { title: U.nextT, intro: U.nextIntro, items: next },
    all, btn: { show: U.allBtn, hide: U.allHide }, note: T.note,
  }
}
