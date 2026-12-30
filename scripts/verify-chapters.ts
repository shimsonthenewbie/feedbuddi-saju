// 분야별 풀이 검사: 여러 생년월일로 글을 만들어 달 판정 모순, 없는 내용 참조, 조사 오류, 지나친 반복을 찾는다.
import { analyze } from '../src/myeongri/index'
import { calculateSaju } from '../src/engine/index'
import { fieldLuck, calendarMonths, type Field } from '../src/myeongri/fieldLuck'
import { loveChapters } from '../src/love-chapters'
import { wealthChapters } from '../src/wealth-chapters'
import { yearChapters } from '../src/year-chapters'
import { examChapters } from '../src/exam-chapters'
import { topicChapters, TOPIC_KEYS } from '../src/topic-chapters'

const now = new Date('2026-12-30T12:00:00+09:00')
const errs = new Map<string, string>()
const fail = (k: string, d: string) => { if (!errs.has(k)) errs.set(k, d) }
const sent = (s: string) => s.split(/(?<=[.?!])\s+|\n/).map((x) => x.trim()).filter((x) => x.length > 12)
const pool: Record<string, Set<string>[]> = {}
let n = 0
for (let i = 0; i < 300; i++) {
  const input = { year: 1960 + (i * 7) % 48, month: 1 + (i * 5) % 12, day: 1 + (i * 11) % 28, hour: (i * 13) % 24, minute: 10, gender: i % 2 ? 'M' : 'F', latitude: 37.5665, longitude: 126.978, timezone: 'Asia/Seoul', unknownTime: i % 10 === 0 } as any
  const r = calculateSaju(input), a = analyze(r), id = JSON.stringify(input).slice(0, 60)
  const cm = calendarMonths(r, a, 2027)
  for (const f of ['love', 'money', 'work', 'people', 'body', 'move', 'study', 'all'] as Field[]) {
    const l = fieldLuck(r, a, 2027, f)
    if (l.good.some((g) => l.bad.some((b) => b.m === g.m))) fail(`좋은 달·나쁜 달 겹침(${f})`, id)
    if (l.good.some((g) => cm[g.m - 1].luck.score <= -1)) fail(`전체 흐름이 나쁜 달을 좋다고 함(${f})`, id)
  }
  const T: Record<string, any[]> = { 연애: loveChapters(r, a, now), 재물: wealthChapters(r, a, now), 올해: yearChapters(r, a, 2027), 시험: examChapters(r, a) }
  for (const j of ['office', 'biz', 'free', 'study', 'rest'] as const) T[`재물-${j}`] = wealthChapters(r, a, now, j)
  for (const j of ['solo', 'some', 'date', 'married', 'after'] as const) T[`연애-${j}`] = loveChapters(r, a, now, j)
  for (const k of TOPIC_KEYS) T[k] = topicChapters(k, r, a, now)
  for (const [k, cs] of Object.entries(T)) {
    const s = cs.map((c) => [c.title, ...c.paras, ...(c.list ?? [])].join('\n')).join('\n'); n++
    for (const [re, name] of [[/undefined|NaN|null|\[object/, '빈 값 노출'], [/위에서 말한|위의 달/, '없는 내용 참조'], [/계열 계열/, '낱말 중복'], [/달이 없어요(,|이에요)/, '어색한 달 문장'], [/(쇠|나무|기)이에요|(쇠|나무|기)과 |부을 /, '조사 오류'], [/\.\./, '마침표 중복']] as [RegExp, string][]) {
      const m = re.exec(s); if (m) fail(`${name}(${k})`, s.slice(Math.max(0, m.index - 25), m.index + 25).replace(/\n/g, ' '))
    }
    ;(pool[k] ??= []).push(new Set(sent(s)))
  }
}
for (const [k, sets] of Object.entries(pool)) {
  let sum = 0, c = 0
  for (let i = 0; i + 1 < sets.length; i += 2) { const A = sets[i], B = sets[i + 1]; sum += [...A].filter((x) => B.has(x)).length / A.size; c++ }
  console.log(k.padEnd(9), '두 사람이 같은 문장 평균', Math.round((100 * sum) / c) + '%')
}
if (errs.size) { for (const [k, d] of errs) console.log('실패:', k, '→', d); process.exit(1) }
console.log(`풀이 글 ${n}건 검사 통과`)
