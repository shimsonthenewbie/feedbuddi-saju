// 악용 방지 검사: 가짜 AI와 임시 DB로 질문권 환불 반복, 너무 큰 요청, 무리 지도 기록 정리를 확인한다.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import worker from '../worker/index'
import { DAILY_CAP, MAX_FAILS, MemoryStore } from '../worker/tickets'

const db = new DatabaseSync(':memory:')
db.exec(readFileSync(new URL('../worker/schema.sql', import.meta.url), 'utf8'))
const DB = { prepare: (sql: string) => ({ bind: (...v: any[]) => ({
  run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...v).changes) } }),
  first: async () => (db.prepare(sql).get(...v) as any) ?? null,
  all: async () => ({ results: db.prepare(sql).all(...v) as any[] }),
}) }) }
let calls = 0, good = false
globalThis.fetch = (async () => { calls++; return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: good ? '풀이 '.repeat(100) : '짧음' }] } }] })) }) as any
const T = 'dummy-admin-token-1'
const env: any = { DB, GEMINI_API_KEY: 'dummy', ADMIN_TOKEN: T, ASSETS: { fetch: async () => new Response('x') } }
const O = 'https://saju.feedbuddi.com'
const post = (p: string, b: unknown, h: Record<string, string> = {}) => worker.fetch(new Request(O + p, { method: 'POST', headers: { origin: O, ...h }, body: JSON.stringify(b) }), env)
const js = async (r: Response | Promise<Response>) => (await (await r).json()) as any
const grant = async (owner: string) => ({ authorization: 'Bearer ' + (await js(post('/api/admin/grant', { owner, count: 1, reason: 't', kind: 'test' }, { 'x-admin-token': T }))).tickets[0] })
let ok = 0, bad = 0
const t = (n: string, c: boolean) => { c ? ok++ : (bad++, console.log('실패:', n)) }
const realNow = Date.now
let clock = Date.UTC(2027, 0, 5, 1)
Date.now = () => clock
const dream = { dream: '가'.repeat(30) }

const a = await grant('u1')
t('AI 실패 시 질문권 환불', (await js(post('/api/dream', dream, a))).refunded === true)
t('환불 직후 연속 사용 차단', (await js(post('/api/dream', dream, a))).reason === 'cooldown')
for (let i = 0; i < 50; i++) { clock += 61_000; await post('/api/dream', dream, a) }
t('질문권 1장의 실패 반복이 하루 상한에서 멈춤', calls === MAX_FAILS * 2)
t('실패한 호출도 하루 사용량에 남음', (db.prepare('SELECT n FROM budget').get() as any).n === MAX_FAILS)
good = true; clock += 86400_000
t('다음 날에는 같은 질문권으로 정상 사용', (await js(post('/api/dream', dream, a))).mode === 'ai')
clock += 61_000
t('사용한 질문권 재사용 차단', (await js(post('/api/dream', dream, a))).reason === 'used_or_expired')

// 종합 리포트: 2파트부터 실패하면 질문권이 돌아오고, 잘린 글(MAX_TOKENS)은 완성으로 보지 않는다
{
  const tk = await grant('rp'), save = globalThis.fetch
  let k = 0
  // 요청에 적힌 장 제목을 모두 채운 가짜 원고
  const draft = (i: any) => { const u = JSON.parse(i.body).contents[0].parts[0].text as string; const h = [...u.slice(u.indexOf('[이번에 쓸 부분')).matchAll(/^## (.+?) \(약/gm)].map((m) => `## ${m[1]}\n` + (m[1].includes('열두 달') ? Array.from({ length: 12 }, (_, n) => `### ${n + 1}월, 제목\n풀이`).join('\n') : '')); return h.join('\n\n') + '\n' + '풀이 '.repeat(2500) }
  globalThis.fetch = (async (_u: any, i: any) => { k++; return new Response(JSON.stringify({ candidates: [{ finishReason: k <= 1 ? 'STOP' : 'MAX_TOKENS', content: { parts: [{ text: draft(i) }] } }] })) }) as any
  const out = (await (await post('/api/report', { data: 'x'.repeat(300) }, tk)).text()).trim().split('\n').map((l) => JSON.parse(l))
  t('리포트 중간 실패 시 환불', out.filter((o) => o.text).length === 1 && out.some((o) => o.error && o.refunded) && (await js(post('/api/ticket/status', {}, tk))).status === 'unused')
  let n = 0
  globalThis.fetch = (async (_u: any, i: any) => { n++; return new Response(JSON.stringify({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: n === 1 ? '## 한 장으로 보는 결론\n' + '풀이 '.repeat(2500) : draft(i) }] } }] })) }) as any
  clock += 61_000
  const all = (await (await post('/api/report', { data: 'x'.repeat(300) }, tk)).text()).trim().split('\n').map((l) => JSON.parse(l))
  t('장이 빠진 파트는 다시 쓰기', n === 4)
  t('리포트 완성 시 질문권 사용', all.at(-1).parts === 3 && (await js(post('/api/ticket/status', {}, tk))).status === 'used')
  globalThis.fetch = save
}

const card = { kind: 'k', title: 't', paras: ['x'] }
const ask = { lang: 'ko', cat: 'work', question: 'q', facts: 'f' }
t('정상 상담 요청 통과', (await post('/api/ask', { ...ask, cards: [card] })).status === 200)
t('너무 긴 카드 거부', (await post('/api/ask', { ...ask, cards: [{ ...card, paras: ['가'.repeat(40000)] }] })).status === 400)
t('너무 큰 본문 거부', (await post('/api/ask', {}, { 'content-length': '9000000' })).status === 413)

const m = new MemoryStore(), id = await m.issue('o', clock)
for (let i = 0; i < 10; i++) { clock += 61_000; if (!(await m.consume(id, clock, DAILY_CAP))) await m.release(id, clock) }
t('메모리 저장소도 같은 규칙', [...m.b.values()][0] === MAX_FAILS)

const mk = async () => (await js(post('/api/crew', { op: 'create', title: 't' })))
const join = (slug: string) => post('/api/crew', { op: 'join', slug, name: 'n', y: 1990, m: 1, d: 1, unk: true, gender: 'M', consent: true })
const old = await mk(), live = await mk()
await join(old.slug); await join(live.slug)
clock += 60 * 86400_000; await join(live.slug); clock += 40 * 86400_000
let p: Promise<unknown> = Promise.resolve()
await worker.scheduled({}, env, { waitUntil: (x) => { p = x } }); await p
const left = db.prepare('SELECT slug, COUNT(*) n FROM crew_members GROUP BY slug').all() as any[]
t('90일 지난 무리만 삭제', left.length === 1 && left[0].slug === live.slug && left[0].n === 2 && (db.prepare('SELECT COUNT(*) n FROM crew_rooms').get() as any).n === 1)
Date.now = realNow
console.log(`악용 방지 검사 ${ok}/${ok + bad} 통과`)
if (bad) process.exit(1)
