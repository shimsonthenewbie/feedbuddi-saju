// 분야별 풀이 검사: 여러 생년월일로 글을 만들어 달 판정 모순, 없는 내용 참조, 조사 오류, 지나친 반복을 찾는다.
import { analyze } from '../src/myeongri/index'
import { calculateSaju } from '../src/engine/index'
import { fieldLuck, calendarMonths, type Field } from '../src/myeongri/fieldLuck'
import { loveChapters } from '../src/love-chapters'
import { wealthChapters } from '../src/wealth-chapters'
import { yearChapters } from '../src/year-chapters'
import { yearStory, storyText } from '../src/year-story'
import { examChapters } from '../src/exam-chapters'
import { topicChapters, TOPIC_KEYS } from '../src/topic-chapters'
import { matchCalc } from '../src/myeongri/match'
import { matchChapters } from '../src/match-chapters'
import { friendChapters, betrayChapters } from '../src/friend-chapters'
import { relChapters } from '../src/relation-chapters'
import { petChapters, PETS } from '../src/pet-chapters'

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
  const T: Record<string, any[]> = { 연애: loveChapters(r, a, now), 재물: wealthChapters(r, a, now), 올해: yearChapters(r, a, 2027), 시험: examChapters(r, a), 새해이야기: [{ title: '', paras: storyText(yearStory(r, a, 2027)) }] }
  for (const j of ['office', 'biz', 'free', 'study', 'rest'] as const) T[`재물-${j}`] = wealthChapters(r, a, now, j)
  for (const j of ['solo', 'some', 'date', 'married', 'after'] as const) T[`연애-${j}`] = loveChapters(r, a, now, j)
  for (const k of TOPIC_KEYS) T[k] = topicChapters(k, r, a, now)
  const i2 = { ...input, year: 1965 + (i * 11) % 42, month: 1 + (i * 7) % 12, day: 1 + (i * 3) % 28, gender: i % 3 ? 'F' : 'M' } as any
  const r2 = calculateSaju(i2), a2 = analyze(r2), mc = matchCalc(r, a, r2, a2), A = i % 2 ? '나' : '민수', B = i % 4 === 3 ? '하늘' : '서연'
  T['궁합'] = matchChapters({ calc: mc, a: A, b: B, dayBranchA: r.pillars[1].pillar.branch, dayBranchB: r2.pillars[1].pillar.branch, yearA: input.year, yearB: i2.year, now })
  T['친구'] = friendChapters({ calc: mc, a: A, b: B, ra: r, A: a, rb: r2, B: a2, now }); T['배신자'] = betrayChapters({ calc: mc, a: A, b: B, ra: r, A: a, rb: r2, B: a2, now })
  for (const k of ['bf', 'gf', 'fight', 'makeup'] as const) T[k] = relChapters({ kind: k, calc: mc, a: A, b: B, A: a, B: a2, gender: i2.gender })
  T['반려동물'] = petChapters(r, a, PETS[i % PETS.length].k, i % 3 ? '콩이' : '', 2010 + (i % 15))
  for (const [k, cs] of Object.entries(T)) {
    const s = cs.map((c) => [c.title, ...c.paras, ...(c.list ?? [])].join('\n')).join('\n'); n++
    for (const [re, name] of [[/undefined|NaN|null|\[object/, '빈 값 노출'], [/위에서 말한|위의 달/, '없는 내용 참조'], [/계열 계열/, '낱말 중복'], [/달이 없어요(,|이에요)/, '어색한 달 문장'], [/(쇠|나무|기)이에요|(쇠|나무|기)과 |부을 /, '조사 오류'], [/\.\./, '마침표 중복'], [/(^|\s)나(님| 쪽)|은\(는\)/m, '이름 조사 오류'], [/근거:/, '자료 말투'], [/(쥐|소|호랑이|토끼|용|뱀|말|양|원숭이|닭|개|돼지)(이|가) 태어난|손을 잡아요|껄끄러|정면으로 부딪|글자가 앉아|(하늘에 떠요)/, '암호 같은 근거 문장'], [/[\u4e00-\u9fff]/, '한자 노출']] as [RegExp, string][]) {
      const m = re.exec(s); if (m) fail(`${name}(${k})`, s.slice(Math.max(0, m.index - 25), m.index + 25).replace(/\n/g, ' '))
    }
    if (2027 - input.year >= 55 && ['올해', '재물', '연애', '새해이야기'].includes(k)) { const q = /사직서|승진|소개팅|연봉|면접/.exec(s); if (q) fail(`55세 이상에게 안 맞는 말(${k})`, q[0]) }
    if (2027 - input.year < 20 && k === '새해이야기') { const q = /관공서|받지 못|거래|보증|투자|승진|연봉|배우자|퇴직|대출/.exec(s); if (q) fail('학생에게 안 맞는 말', s.slice(Math.max(0, q.index - 30), q.index + 20)) }
    ;(pool[k] ??= []).push(new Set(sent(s)))
  }
}
for (const [k, sets] of Object.entries(pool)) {
  let sum = 0, c = 0
  for (let i = 0; i + 1 < sets.length; i += 2) { const A = sets[i], B = sets[i + 1]; sum += [...A].filter((x) => B.has(x)).length / A.size; c++ }
  console.log(k.padEnd(9), '두 사람이 같은 문장 평균', Math.round((100 * sum) / c) + '%')
}
// 모든 풀이 글은 해요체로 통일한다. 타로 78장은 자리 셋 × 방향 둘을 모두 본다.
const { readFileSync, readdirSync } = await import('node:fs')
for (const dir of ['src', 'src/face', 'src/hand', 'src/i18n', 'src/i18n/daily', 'src/i18n/consult', 'src/i18n/free', 'src/i18n/year', 'src/i18n/astro', 'src/i18n/match', 'src/i18n/exam', 'src/myeongri'])
  for (const f of readdirSync(dir)) if (f.endsWith('.ts') && !/legal|prompt|report-v2/.test(f))
    for (const l of readFileSync(`${dir}/${f}`, 'utf8').split('\n')) if (!/^\s*(\/\/|\*|\/\*)/.test(l)) { const m = /[가-힣})>]니다[.'"`<]/.exec(l.replace(/네 탓이 아니다/g, '')); if (m && !/아니다|다니다/.test(m[0])) fail(`합니다체(${f})`, l.slice(Math.max(0, m.index - 20), m.index + 6)) }
const { DECK, cardText } = await import('../src/i18n/tarot')
if (DECK.length !== 78 || DECK.some((c) => [0, 1, 2].some((p) => [true, false].some((reversed) => /undefined|[\u4e00-\u9fff]/.test(cardText({ card: c, reversed }, p)))))) fail('타로 카드 글', '78장이 아니거나 빈 글')
if (errs.size) { for (const [k, d] of errs) console.log('실패:', k, '→', d); process.exit(1) }
console.log(`풀이 글 ${n}건 검사 통과`)
