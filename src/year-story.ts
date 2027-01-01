/** 신년운세를 이야기 순서로 엮는다: 올해의 이름 → 지난해 맞춰 보기 → 생기기 쉬운 일 세 가지 → 열두 달 → 사람 → 궁금한 것 → 숙제.
 *  달과 해의 좋고 나쁨은 fieldLuck만 쓰고, 자세한 글은 yearChapters를 그대로 쓴다(줄이지 않는다). */
import type { SajuResult, Element } from './engine/types'
import { GROUP_OF, type Analysis, type Group, type Sipsin } from './myeongri'
import { branchKind } from './myeongri/match'
import { calendarMonths, fieldLuck, topMonth, yearTone, type Field } from './myeongri/fieldLuck'
import { pastScene } from './myeongri/pastPlain'
import { yearLuck } from './myeongri/timing'
import { monthWhy, scene } from './scene'
import { monthTexts, stageOf, yearChapters, yearGlance, type MonthText, type Stage } from './year-chapters'

type Tone = 'up' | 'flat' | 'down'
type Mood = 'good' | 'mid' | 'bad'
type Age = 0 | 1 | 2 // 학생 · 어른 · 55세부터

const NAME: Record<Group, Record<Tone, [string, string]>> = {
  비겁: { up: ['든든한 내 편이 생기는 해', '여럿이 함께 크게 웃는 해'], flat: ['오랜 친구가 다시 보이는 해', '진짜 내 사람을 알아보는 해'], down: ['내 것을 야무지게 지키는 해', '거절 한마디가 나를 살리는 해'] },
  식상: { up: ['숨은 재주가 들통나는 해', '말 한마디로 길을 여는 해'], flat: ['잊었던 재미를 되찾는 해', '한 가지를 끝까지 해 보는 해'], down: ['벌이기보다 마무리가 빛나는 해', '말을 아껴 덕을 보는 해'] },
  재성: { up: ['주머니가 두둑해지는 해', '애쓴 값을 제대로 받는 해'], flat: ['번 돈에 이름표를 붙이는 해', '살림 솜씨가 빛나는 해'], down: ['지갑에 빗장을 거는 해', '지킨 돈이 번 돈이 되는 해'] },
  관성: { up: ['내 이름값이 올라가는 해', '드디어 알아주는 해'], flat: ['맡은 자리에서 단단해지는 해', '약속을 지켜 믿음을 얻는 해'], down: ['어깨의 짐을 나누는 해', '잘 쉬어야 이기는 해'] },
  인성: { up: ['귀한 도움이 찾아오는 해', '묵은 숙제가 풀리는 해'], flat: ['배움이 약이 되는 해', '천천히 속을 채우는 해'], down: ['걱정을 반으로 접는 해', '서두르지 않아 덕을 보는 해'] },
}
const KEY: Record<Group, [string, string]> = { 비겁: ['내 편', '거절'], 식상: ['재주', '말조심'], 재성: ['돈', '지출'], 관성: ['인정', '휴식'], 인성: ['도움', '걱정 덜기'] }
const TONE_KEY: Record<Tone, string> = { up: '도전', flat: '꾸준함', down: '지키기' }

/** 들어오는 기운이 만들기 쉬운 장면. [제목, 글] × 학생·어른·55세부터 */
const EV: Record<Group, Record<'good' | 'bad', [string, string][]>> = {
  비겁: {
    good: [['마음 맞는 친구가 생긴다', '자리를 바꾸거나 새 모임에 들어갔다가 말이 잘 통하는 친구를 만나기 쉬워요. 먼저 인사한 쪽이 더 빨리 친해져요.'], ['옛 인연이 먼저 연락해 온다', '한동안 소식이 없던 사람에게서 전화가 와요. 안부로 시작한 이야기가 일이나 좋은 소식으로 이어질 수 있어요.'], ['오랜 친구와 다시 뭉친다', '“우리 얼굴 한번 보자”는 전화가 와요. 오랜만에 모여 옛날이야기로 웃다 보면 몸까지 가벼워져요.']],
    bad: [['친구 일에 휘말린다', '친구 둘이 다투는데 내가 가운데 끼기 쉬워요. 누구 편을 들기 전에 “나는 둘 다 좋아”라고 말해 두세요.'], ['돈 부탁이나 동업 이야기를 듣는다', '가까운 사람이 어렵게 말을 꺼내요. 거절도 승낙도 그 자리에서 하지 마세요. 하루만 지나도 생각이 정리돼요.'], ['가까운 사람이 돈 이야기를 꺼낸다', '형제나 오랜 지인이 잠깐만 빌려 달라고 할 수 있어요. 미안해도 노후 자금은 따로라고 처음부터 말씀하세요.']],
  },
  식상: {
    good: [['내가 잘하는 것을 들킨다', '발표나 만들기, 운동처럼 재미로 하던 일을 보고 “너 이거 잘한다”는 말을 들어요. 그 말을 적어 두세요. 진로를 정할 때 도움이 돼요.'], ['취미로 하던 일을 부탁받는다', '“그거 나도 좀 해 줘”라는 말을 들어요. 한두 번은 그냥 해 주더라도 세 번째부터는 값을 정해 보세요.'], ['손맛과 솜씨를 칭찬받는다', '음식이나 텃밭, 오래 해 온 손재주로 사람들이 모여요. 가르쳐 달라는 사람이 생기면 못 이기는 척 가르쳐 주세요.']],
    bad: [['하고 싶은 게 너무 많아진다', '새로 시작한 것이 여러 개인데 끝난 게 없을 수 있어요. 세 가지 중 하나만 남기면 오히려 실력이 늘어요.'], ['말 한마디로 분위기가 바뀐다', '웃자고 한 말에 상대가 정색하는 일이 생기기 쉬워요. 글로 보낼 말은 한 번 읽고 보내세요.'], ['의욕이 몸보다 앞선다', '마음은 청춘이라 이것저것 맡았다가 며칠 앓아눕기 쉬워요. 하루에 큰일은 하나만 하세요.']],
  },
  재성: {
    good: [['용돈이나 상을 받는다', '잘한 일에 눈에 보이는 보답이 따라요. 받은 것의 반은 바로 쓰고 반은 모아 두면 기쁨이 두 번 와요.'], ['받을 돈이 들어온다', '늦어지던 돈이 들어오거나 벌이가 나아지는 이야기가 나와요. 들어온 날 먼저 얼마를 떼어 둘지 정하세요.'], ['잊고 있던 돈을 찾는다', '안 쓰던 통장, 청구하지 않은 보험, 돌려받을 세금처럼 묵혀 둔 돈을 찾기 쉬워요. 서랍과 서류철을 한번 열어 보세요.']],
    bad: [['갖고 싶은 것 때문에 고민한다', '친구가 산 물건이 자꾸 눈에 들어와요. 일주일 뒤에도 갖고 싶으면 그때 부모님과 의논하세요.'], ['목돈 나갈 일이 겹친다', '차나 가전이 고장 나는 달에 경조사까지 몰리기 쉬워요. 미리 석 달 치 비상금을 따로 두면 놀라지 않아요.'], ['집이나 식구 일로 돈이 든다', '집수리, 병원비, 경조사가 이어지기 쉬워요. 한꺼번에 하지 말고 급한 것부터 순서를 정하세요.']],
  },
  관성: {
    good: [['책임 있는 자리를 맡는다', '반장이나 조장 같은 역할이 돌아와요. 떨려도 해 보면 선생님과 친구들이 보는 눈이 달라져요.'], ['“이 일은 당신이 맡아 줘요”라는 말을 듣는다', '그동안 지켜보던 윗사람이 일을 맡겨요. 부담스러워도 내 이름이 남는 일이라면 받아 볼 만해요.'], ['어른 대접을 제대로 받는다', '모임이나 집안에서 의견을 물어 와요. 길게 말하기보다 꼭 필요한 한마디만 해 주면 더 존중받아요.']],
    bad: [['해야 할 일이 한꺼번에 몰린다', '시험과 숙제, 행사가 같은 주에 겹치기 쉬워요. 마감이 가까운 것부터 번호를 매기세요.'], ['쉬는 날에도 전화가 온다', '나를 찾는 사람이 많아져 쉬어도 쉰 것 같지 않아요. 일주일에 하루는 몇 시부터 답하지 않겠다고 미리 알려 두세요.'], ['집안일을 혼자 떠맡는다', '늘 하던 사람이라 이번에도 내 차례가 되기 쉬워요. “이번에는 나눠서 하자”고 먼저 말씀하세요.']],
  },
  인성: {
    good: [['막히던 공부가 풀린다', '어느 날 갑자기 이해되는 순간이 와요. 좋은 선생님이나 선배를 만나기도 쉬워요. 모르는 것을 부끄러워하지 말고 물어보세요.'], ['막힌 일을 풀어 줄 어른을 만난다', '혼자 끙끙대던 서류나 계약을 먼저 겪어 본 사람이 도와줘요. 전화 한 통이 한 달을 아껴 줘요.'], ['미뤄 둔 서류가 말끔히 정리된다', '집, 연금, 보험처럼 골치 아프던 서류가 한 번에 풀리기 쉬워요. 잘 아는 사람과 같이 가면 더 빨라요.']],
    bad: [['고민하느라 시작이 늦어진다', '잘하고 싶어서 계획만 고치게 돼요. 첫 문제 하나만 풀고 나면 나머지는 따라와요.'], ['생각이 많아 잠을 설친다', '아직 생기지 않은 일을 미리 걱정하기 쉬워요. 걱정을 종이에 적고, 내일 할 수 있는 것 하나에만 동그라미를 치세요.'], ['괜한 걱정으로 밤이 길어진다', '자식 걱정, 몸 걱정이 밤에 더 커 보여요. 낮에 삼십 분 걷고 오면 밤 생각이 짧아져요.']],
  },
}
const SEAT_EV: Record<'good' | 'bad', [string, string][]> = {
  good: [
    ['미뤄 둔 계획이 다시 움직인다', '접어 두었던 일이나 오래 바라던 계획에 기회가 와요. 나보다 어린 사람이 반가운 소식을 들고 오기도 해요.'],
    ['집에 웃을 일이 생긴다', '가장 가까운 사람과 마음이 잘 맞는 해예요. 집을 꾸미거나 함께 떠나는 일을 계획하면 오래 남는 추억이 돼요.'],
    ['하던 일에 가족이 힘을 보탠다', '혼자 버티던 일을 식구가 알아주고 거들어요. 도와 달라는 말을 먼저 꺼내면 생각보다 쉽게 풀려요.'],
    ['바깥에서 좋은 소식이 온다', '웃어른이나 오랜만에 만난 사람이 길을 열어 줘요. 불러 주는 자리에는 한 번쯤 나가 보세요.'],
  ],
  bad: [
    ['세워 둔 계획이 한 번 바뀐다', '날짜가 밀리거나 순서가 바뀌기 쉬워요. 망한 게 아니라 더 맞는 길로 고치는 중이에요. 두 번째 계획을 미리 적어 두세요.'],
    ['내 생활 방식이 크게 바뀐다', '잠자는 시간, 사는 곳, 가까운 사람과 지내는 방식이 달라지기 쉬워요. 서두르지 말고 한 번에 하나씩 바꾸세요.'],
    ['하던 일이나 집안 사정이 달라진다', '맡은 일이 바뀌거나 식구 일로 바빠지기 쉬워요. 중요한 일정 앞뒤로 하루씩 비워 두면 덜 지쳐요.'],
    ['바깥 약속이 자주 바뀐다', '사람들과 말이 엇갈려 약속이 미뤄지기 쉬워요. 날짜와 장소는 꼭 글로 한 번 더 확인하세요.'],
  ],
}
const CALM: [string, string] = ['큰 흔들림 없이 내 속도로 간다', '올해는 내 생활을 뒤집어 놓을 만한 큰 부딪힘이 보이지 않아요. 이런 해에는 조용히 시작한 습관 하나가 연말에 가장 크게 남아요.']

const ALLY: Record<Group, [string, string]> = {
  비겁: ['나와 비슷한 길을 걷는 사람', '또래 친구나 옛 동료예요. 내 사정을 길게 설명하지 않아도 알아들어요.'],
  식상: ['내 이야기를 재미있게 듣는 사람', '나보다 어리거나 취미로 만난 사람이에요. 같이 있으면 새로운 생각이 떠올라요.'],
  재성: ['작은 약속을 꼭 지키는 사람', '말은 수수해도 시간과 돈 약속을 어기지 않아요. 올해는 이런 사람 곁에서 실속이 생겨요.'],
  관성: ['조금 어렵게 느껴지는 윗사람', '칭찬은 적어도 뒤에서 내 이름을 말해 주는 사람이에요. 먼저 안부를 여쭤보세요.'],
  인성: ['먼저 겪어 본 사람', '나보다 연배가 높거나 같은 일을 이미 해 본 사람이에요. 짧은 조언 하나가 큰 수고를 덜어 줘요.'],
}
const WATCH: Record<Group, [string, string]> = {
  비겁: ['“우리 사이에”를 자주 말하는 사람', '정을 앞세워 돈이나 부탁을 쉽게 꺼내요. 좋은 사이일수록 금액과 날짜를 적어 두세요.'],
  식상: ['남의 이야기를 들고 오는 사람', '재미있게 듣다 보면 내 말도 밖으로 나가요. 맞장구는 짧게 치고 화제를 바꾸세요.'],
  재성: ['“지금 아니면 안 돼”라고 재촉하는 사람', '급하게 돈을 내라는 제안은 좋은 제안이 아니에요. 사흘 뒤에도 괜찮은지 물어보세요.'],
  관성: ['일을 슬쩍 미루는 사람', '한번 대신해 주면 계속 내 일이 돼요. 처음에 어디까지 할지 분명히 말하세요.'],
  인성: ['걱정을 부풀리는 사람', '듣고 나면 괜히 불안해져요. 중요한 일은 그 사람 말고 잘 아는 곳에 직접 물어보세요.'],
}
/** 올해의 숙제: 해가 지나기 전에 실제로 해 볼 일 */
const TASK: Record<Group, [string, string, string]> = {
  비겁: ['먼저 사과하거나 고맙다고 말할 친구 한 명 정하기', '일 년 넘게 못 본 사람 세 명에게 먼저 연락하기', '마음 편한 친구와 한 달에 한 번 점심 먹기'],
  식상: ['좋아하는 것 하나를 끝까지 완성해 보기', '잘하는 일 하나를 남에게 보여 주기', '배우고 싶던 취미 하나 등록하기'],
  재성: ['용돈 기록 석 달 해 보기', '안 쓰는 구독과 자동이체 모두 끊기', '잠자는 통장과 보험 한 번에 조회하기'],
  관성: ['매일 같은 시각에 공부 시작하기', '맡은 일 가운데 하나는 남에게 넘기기', '맡은 자리 하나는 끝나는 날짜 정하기'],
  인성: ['모르는 것을 선생님께 직접 물어보기', '미뤄 둔 자격증이나 강의 하나 끝내기', '집·연금·보험 서류를 한 봉투에 모으기'],
}
const TONE_TASK: Record<Tone, [string, string, string]> = {
  up: ['떨려서 못 했던 일에 한 번 손 들기', '망설이던 일 하나를 상반기 안에 시작하기', '가 보고 싶던 곳 한 군데 다녀오기'],
  flat: ['하루 십 분 습관 하나를 백 일 이어 가기', '하루 십 분 습관 하나를 백 일 이어 가기', '하루 삼십 분 걷기를 백 일 이어 가기'],
  down: ['힘든 날 이야기할 어른 한 명 정해 두기', '큰돈 쓰기 전에 하룻밤 자고 결정하기', '돈과 서류는 자녀나 믿을 사람과 같이 보기'],
}
const BODY_TASK: Record<Element, string> = { tree: '아침마다 목과 어깨 오 분 풀기', fire: '일주일에 세 번은 숨이 조금 찰 만큼 걷기', earth: '늦은 저녁 대신 제때 밥 먹기', metal: '물을 자주 마시고 잠자는 방 건조하지 않게 하기', water: '한 시간에 한 번 일어나 허리 펴기' }

/** 장 제목 → 사람들이 실제로 묻는 말 */
const ASK: [RegExp, string, Field?][] = [
  [/재물운/, '올해 돈은 모일까?', 'money'], [/건강운/, '몸은 괜찮을까?', 'body'], [/공부운/, '공부는 잘될까?', 'study'], [/직장·사업/, '일은 잘 풀릴까?', 'work'], [/일과 활동/, '무슨 일로 바빠질까?', 'work'],
  [/가족/, '우리 식구는 편안할까?'], [/연애·결혼/, '올해 인연이 올까?', 'love'], [/부부·애정/, '사랑과 부부 사이는 어떨까?', 'love'], [/사람 복/, '누가 나를 도와줄까?', 'people'], [/이사·이동/, '이사하거나 계약해도 될까?', 'move'],
  [/꼭 조심할/, '나도 올해 삼재일까?'], [/총운/, '왜 이런 해로 보았을까?'],
]
/** 질문에 바로 주는 짧은 대답 [좋음, 무난, 조심] */
const ANS: Partial<Record<Field, [string, string, string]>> = {
  money: ['모여요. 새는 곳만 막으세요', '버는 만큼 나가요', '버는 것보다 지키는 해예요'], body: ['몸이 잘 받쳐 줘요', '무리만 안 하면 괜찮아요', '쉬엄쉬엄 가야 해요'],
  study: ['한 만큼 올라요', '꾸준하면 올라요', '양보다 습관이 먼저예요'], work: ['자리를 잡아 가요', '하던 대로 하면 돼요', '버티는 것도 실력인 해예요'],
  love: ['마음이 가까워져요', '편안하게 이어져요', '천천히 알아 가야 편한 해예요'], people: ['도와줄 사람이 생겨요', '오래된 사람이 편해요', '기대를 조금 줄이면 편해요'],
  move: ['옮겨도 잘 풀려요', '급하지 않으면 지금 자리가 편해요', '한 번 더 알아보고 정하세요'],
}
/** 나이마다 먼저 궁금해하는 순서 */
const ORDER: Record<Stage, RegExp[]> = {
  teen: [/공부/, /사람/, /가족/, /건강/], young: [/재물/, /연애/, /직장/, /사람/, /이사/, /건강/, /가족/], mid: [/재물/, /직장/, /건강/, /가족/, /부부/, /이사/, /사람/], senior: [/건강/, /재물/, /가족/, /부부/, /사람/, /일과/, /이사/],
}

export interface YearStory {
  year: number; name: string; line: string; keys: string[]
  last?: { year: number; text: string }
  events: { when: string; title: string; text: string; mood: 'good' | 'bad' }[]
  months: (MonthText & { h: number; why: string })[]
  peak?: number; dip?: number
  ally: [string, string]; watch: [string, string]; allyZ: string[]; watchZ: string
  asks: { q: string; tone: Mood; a: string; paras: string[] }[]
  tasks: string[]; closing: string[]
}
const BR = '子丑寅卯辰巳午未申酉戌亥'
const ga = (g: Stage): Age => (g === 'teen' ? 0 : g === 'senior' ? 2 : 1)
const F_OF: Record<Group, Field> = { 비겁: 'people', 식상: 'work', 재성: 'money', 관성: 'work', 인성: 'study' }

export function yearStory(r: SajuResult, a: Analysis, y: number, now = new Date()): YearStory {
  const yl = yearLuck(r, a, y, false), b = yl.ganzi[1], st = stageOf(r, y), age = ga(st), tone = yearTone(r, a, y)
  const gs = GROUP_OF[yl.stemSipsin as Sipsin], gb = GROUP_OF[yl.branchSipsin as Sipsin]
  const bad = (role: string) => role === '기신' || role === '구신' || (role === '한신' && yl.score < 0)
  const m1 = bad(yl.stemRole) ? 'bad' : 'good', m2 = bad(yl.branchRole) ? 'bad' : 'good'
  const when = (g: Group, mood: 'good' | 'bad', from: number, to: number, dflt: string) => {
    const t = topMonth(fieldLuck(r, a, y, F_OF[g])[mood].filter((x) => x.m >= from && x.m <= to), mood === 'good' ? 1 : -1)
    return t ? `${t.m}월 무렵` : dflt
  }
  const ev = (g: Group, mood: 'good' | 'bad', w: string) => ({ when: w, mood, title: EV[g][mood][age][0], text: EV[g][mood][age][1] })
  const events: YearStory['events'] = [ev(gs, m1, when(gs, m1, 2, 7, '봄과 여름 사이'))]
  if (gb !== gs) events.push(ev(gb, m2, when(gb, m2, 8, 12, '가을과 겨울 사이')))
  const seat = [1, 2, 0, 3].filter((k) => !(k === 0 && r.input.unknownTime)).map((k) => ({ k, rel: branchKind(b, r.pillars[k].pillar.branch) })).find((x) => x.rel !== 'none' && x.rel !== 'break')
  const sm = seat && (seat.rel === 'harmony' || seat.rel === 'half') ? 'good' : 'bad'
  const s3 = seat ? SEAT_EV[sm][seat.k] : CALM
  events.push({ when: '일 년에 걸쳐', mood: seat ? sm : 'good', title: s3[0], text: s3[1] })

  const all = fieldLuck(r, a, y, 'all'), peak = topMonth(all.good, 1)?.m
  // 셋 다 조심할 일이면, 가장 좋은 달에 생기기 쉬운 반가운 일도 함께 보여 준다
  if (peak && events.every((e) => e.mood === 'bad')) {
    const l = calendarMonths(r, a, y)[peak - 1].luck, used = [gs, gb], g = [l.branchSipsin, l.stemSipsin].map((x) => GROUP_OF[x as Sipsin]).find((x) => !used.includes(x)) ?? GROUP_OF[l.branchSipsin as Sipsin]
    events.push(ev(g, 'good', `그래도 ${peak}월 무렵`))
  }
  const sc = calendarMonths(r, a, y).map((x) => x.luck.score), lo = Math.min(...sc), hi = Math.max(...sc)
  const months = monthTexts(r, a, y).map((t, i) => ({ ...t, h: Math.round(28 + (72 * (sc[i] - lo)) / (hi - lo || 1)), why: t.mood === 'mid' ? '' : monthWhy(r, a, y, t.m, t.mood) }))
  const mine = r.pillars[3].pillar.branch, kind = [...BR].map((x) => ({ x, k: branchKind(mine, x) }))

  const cs = yearChapters(r, a, y, now), LV = { up: 0, flat: 1, down: 2 } as const, TN: Mood[] = ['good', 'mid', 'bad']
  const fk = st === 'senior' ? 0 : 2, fr = fk === 0 && r.input.unknownTime ? 'none' : branchKind(b, r.pillars[fk].pillar.branch), fam = fr === 'harmony' || fr === 'half' ? 0 : fr === 'none' ? 1 : 2
  const pos = (t: string) => { const i = ORDER[st].findIndex((re) => re.test(t)); return i < 0 ? 50 + (/조심할/.test(t) ? 0 : 1) : i }
  const asks = cs.filter((c) => ASK.some(([re]) => re.test(c.title))).sort((p, q) => pos(p.title) - pos(q.title)).map((c) => {
    const [, q, f] = ASK.find(([re]) => re.test(c.title))!, l = f ? LV[fieldLuck(r, a, y, f).year] : /가족/.test(c.title) ? fam : 1
    const ans = f ? ANS[f]![l] : /가족/.test(c.title) ? ['웃을 일이 생겨요', '평소처럼 지내요', '함께 의논할 일이 생겨요'][l] : /조심할/.test(c.title) ? (/삼재가 아니에요/.test(c.paras[0]) ? '올해는 아니에요' : '올해 삼재예요. 미리 알면 괜찮아요') : '사주에서 본 까닭'
    return { q, tone: TN[l], a: ans, paras: c.paras }
  })
  return {
    year: y, name: NAME[gb][tone]['甲丙戊庚壬'.includes(a.dayStem) ? 0 : 1], line: yearGlance(r, a, y).headline,
    keys: [...new Set([KEY[gs][m1 === 'good' ? 0 : 1], KEY[gb][m2 === 'good' ? 0 : 1], TONE_KEY[tone]])],
    last: y - 1 - r.input.year >= 8 ? { year: y - 1, text: pastScene(r, a, y - 1) } : undefined,
    events, months, peak, dip: topMonth(all.bad, -1)?.m,
    ally: ALLY[gs], watch: WATCH[gb], allyZ: kind.filter((x) => x.k === 'harmony' || (x.k === 'half' && x.x !== mine)).map((x) => x.x), watchZ: kind.find((x) => x.k === 'clash')!.x,
    asks, tasks: [TASK[gb][age], TONE_TASK[tone][age], BODY_TASK[scene(r, a).rare]], closing: cs[cs.length - 1].paras,
  }
}
/** 검사용: 화면에 나오는 모든 글 */
export const storyText = (s: YearStory) => [s.name, s.line, ...s.keys, s.last?.text ?? '', ...s.events.flatMap((e) => [e.when, e.title, e.text]), ...s.months.flatMap((m) => [m.text, m.why]), ...s.ally, ...s.watch, ...s.asks.flatMap((q) => [q.q, q.a, ...q.paras]), ...s.tasks, ...s.closing]
