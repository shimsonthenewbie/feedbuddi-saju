/** 시험 날 사주(수능·시험일). 시험 결과를 말하지 않고 그날의 컨디션·집중 흐름만 이야기한다. */
import type { DailyFortune, ThemeKey } from '../../myeongri/daily'
import { dailyPool } from '../daily'

type Lv = 'hi' | 'mid' | 'lo'
const tier = (n: number): Lv => (n >= 4 ? 'hi' : n <= 2 ? 'lo' : 'mid')

const ko = {
  title: '시험 날 사주', pickDate: '시험 날짜', dday: (d: number) => (d > 0 ? `D-${d}` : d === 0 ? 'D-DAY' : `D+${-d}`),
  examName: '2027학년도 수능', hero: { hi: '실력 발휘에 힘 받는 날', mid: '평소대로 가는 날', lo: '몸 상태 살피기' },
  theme: {
    bijeon: ['내 속도로 풀어가기', '시험장에서 주변 분위기에 마음이 쏠릴 수 있습니다. 내 속도를 지키며 차분히 푸는 것이 좋습니다.'],
    geopjae: ['마음의 여유 챙기기', '시험 중 경쟁 분위기에 마음이 급해지기 쉽습니다. 풀 수 있는 문제부터 잡고 시간을 나누는 것이 좋습니다.'],
    siksin: ['문제 풀이가 잘 풀리는 날', '글 읽기와 서술형 풀이에 힘이 실리기 쉬운 날입니다. 서두르지 않고 차분히 이어 가는 것이 좋습니다.'],
    sanggwan: ['빠른 판단 속 실수 줄이기', '생각이 빨라져 문제를 놓치거나 헷갈리기 쉽습니다. 답을 옮기기 전에 한 번 더 살피는 것이 좋습니다.'],
    pyeonjae: ['현실 감각 살려 풀기', '계산과 판단에 속도가 붙기 쉬운 날입니다. 쉬워 보이는 문제도 끝까지 읽고 확인하는 것이 좋습니다.'],
    jeongjae: ['차분하고 꼼꼼하게 풀기', '평소 준비한 내용을 안정적으로 꺼내 쓰기 쉬운 날입니다. 서두르지 않고 차분히 임하는 것이 좋습니다.'],
    pyeongwan: ['긴장을 다룰 날', '시험 중 부담감이 커질 수 있습니다. 막히는 문제는 표시해 두고 숨을 고르며 넘기는 편이 좋습니다.'],
    jeonggwan: ['정석대로 가는 날', '기본기가 드러나기 쉬운 날입니다. 요령을 부리기보다 배운 순서대로 차근차근 푸는 것이 좋습니다.'],
    pyeonin: ['생각 정리하며 나아가기', '감각이 살아나는 한편 망설임도 생기기 쉽습니다. 답을 고칠 때는 확실한 이유가 있을 때만 바꾸는 것이 좋습니다.'],
    jeongin: ['공부 집중에 유리한 날', '집중력과 안정감이 살아나기 쉬운 날입니다. 평소 연습한 흐름대로 차분히 이어 가는 것이 좋습니다.'],
  } as Record<ThemeKey, [string, string]>,
  event: {
    clash_day: '시험 당일 컨디션이나 마음이 출렁이기 쉬운 날입니다. 전날 일찍 쉬고 준비물을 미리 챙겨 두는 것이 좋습니다.',
    harmony_day: '마음이 비교적 차분해지기 쉬운 날입니다. 스스로를 다독이며 흐름을 이어 가는 것이 좋습니다.',
    repeat: '타고난 기질과 비슷한 흐름이 찾아와 평소 실력이 나오기 쉽습니다. 하던 대로 차분히 풀면 좋습니다.',
    compose: '집중력이 한곳에 모이기 쉬운 날입니다. 눈앞의 문제에 집중하며 차근차근 풀어 가는 것이 좋습니다.',
    clash_month: '낯선 시험장 분위기에 긴장하기 쉬운 날입니다. 미리 현장을 떠올리며 마음을 다잡아 두는 것이 좋습니다.',
  } as Record<string, string>,
  tier: { hi: '응원의 흐름이 따르는 날입니다.', mid: '평소 흐름대로 이어지는 날입니다.', lo: '체력이 떨어지기 쉬우니 컨디션을 더 챙기는 것이 좋습니다.' } as Record<Lv, string>,
  beforeT: '시험 전 3일 컨디션',
  before: { hi: '공부가 잘 붙는 날', mid: '핵심 내용 정리하기', lo: '무리 말고 쉬는 날' } as Record<Lv, string>,
  luckyT: '시험 날 눈여겨볼 점', luckyNote: '필기구나 옷차림 색, 좌석 번호를 가볍게 참고해 보는 것이 좋습니다.',
  checkT: '시험 날 체크', check: ['전날 밤 일찍 자기', '아침 식사 가볍게 하기', '필수 준비물 전날 챙기기', '어려운 문제 표시 후 넘기기'],
  note: '이 내용은 시험 당일의 분위기를 가볍게 짚어 보는 풀이입니다. 결과는 그동안의 준비와 실력이 좌우하니 응원으로 참고하는 것이 좋습니다.',
  past: '이미 지나간 날짜입니다. 다른 날짜를 선택해 보는 것이 좋습니다.',
}
const en: typeof ko = {
  title: 'Exam-day reading', pickDate: 'Exam date', dday: (d: number) => (d > 0 ? `D-${d}` : d === 0 ? 'D-DAY' : `D+${-d}`),
  examName: 'CSAT 2027 (Korea)', hero: { hi: 'A well-supported day', mid: 'An ordinary day', lo: 'A day to look after yourself' },
  theme: {
    bijeon: ['Hold your own pace', 'Ignore how others are doing. Keep your speed and your real ability shows.'],
    geopjae: ['Tame the rush', 'Competitive air makes you hurry. Do what you know first and set your time split early.'],
    siksin: ['Answers flow', 'Expression comes naturally. Written answers and reading get a lift; a relaxed mind helps.'],
    sanggwan: ['Quick head, check for slips', 'Thinking runs fast, but you may skim or skip. Re-check before you copy answers over.'],
    pyeonjae: ['Practical sense is sharp', 'Calculation and judgment are quick. Read to the end so easy-looking items do not catch you out.'],
    jeongjae: ['Calm and careful', 'Steady, diligent energy. Easy to bring out exactly what you prepared.'],
    pyeongwan: ['Handle the tension', 'Pressure builds easily. Mark what blocks you, move on, and breathe out slowly.'],
    jeonggwan: ['Go by the book', 'Orderly energy lets your basics show. Skip tricks and solve it the standard way.'],
    pyeonin: ['Many thoughts', 'Intuition flashes but doubt grows too. Change an answer only with a clear reason.'],
    jeongin: ['Best day for study energy', 'Focus and steadiness are supported — a good fit for exams. Just do what you have practiced.'],
  } as Record<ThemeKey, [string, string]>,
  event: {
    clash_day: 'This day clashes with a close seat in your chart, so mood and condition can wobble. Sleep early the night before and prepare items ahead.',
    harmony_day: 'A day that pulls toward your chart, so your mind settles more easily.',
    repeat: 'A day of the same energy as your day pillar. Your usual ability tends to show as it is.',
    compose: 'Energies gather, so you may get into deeper focus than usual.',
    clash_month: 'The mood differs from usual, so an unfamiliar exam room can affect you. Prepare your mind ahead.',
  } as Record<string, string>,
  tier: { hi: 'Your chart is well supported that day.', mid: 'A day at your usual condition.', lo: 'Energy runs lower, so look after your condition more.' } as Record<Lv, string>,
  beforeT: 'The 3 days before',
  before: { hi: 'Study sticks', mid: 'Review and consolidate', lo: 'Rest, do not push' } as Record<Lv, string>,
  luckyT: 'Exam-day lucky points', luckyNote: 'Use lightly: the colour of a pen or clothes, a seat number.',
  checkT: 'Exam-day checklist', check: ['Sleep early the night before', 'Eat your usual light breakfast', 'Pack ID, admission slip and watch the day before', 'Mark what blocks you and move on'],
  note: 'This reading speaks of the day\'s energy, not the result. Preparation and ability matter far more. Take it as fun and encouragement.',
  past: 'That date has passed. Pick another date.',
}
const L = (lang: string) => (lang === 'ko' ? ko : en)

export interface ExamView {
  title: string; pickDate: string; dday: string; examName: string
  stars: number; label: string; headline: string; body: string; event: string | null; tierLine: string
  beforeT: string; before: { date: string; stars: number; line: string }[]
  luckyT: string; luckyNote: string; lucky: { label: string; value: string }[]
  checkT: string; check: string[]; note: string
}
export const EXAM_DATE = '2026-11-12'
export const examText = (lang: string) => ({ title: L(lang).title, pickDate: L(lang).pickDate, past: L(lang).past })

export function composeExam(f: DailyFortune, before: DailyFortune[], dday: number, lang: string): ExamView {
  const t = L(lang), d = dailyPool(lang), lv = tier(f.stars)
  const th = t.theme[f.theme]
  return {
    title: t.title, pickDate: t.pickDate, dday: t.dday(dday), examName: t.examName,
    stars: f.stars, label: t.hero[lv], headline: th[0], body: th[1], event: f.event ? t.event[f.event] : null, tierLine: t.tier[lv],
    beforeT: t.beforeT, before: before.map((b) => ({ date: b.date, stars: b.stars, line: t.before[tier(b.stars)] })),
    luckyT: t.luckyT, luckyNote: t.luckyNote,
    lucky: [{ label: d.lucky.color, value: d.lucky.colors[f.lucky.color] }, { label: d.lucky.number, value: String(f.lucky.number) }, { label: d.lucky.direction, value: d.lucky.dirs[f.lucky.direction] }],
    checkT: t.checkT, check: t.check, note: t.note,
  }
}
