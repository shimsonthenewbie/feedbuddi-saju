/**
 * 우리 무리 지도 초대: 방장이 방을 만들고, 친구가 링크로 들어와 생일을 넣는다. 로그인은 필요 없다.
 * - 방장은 방을 만들 때 받는 비밀 열쇠(ownerKey)를 자기 기기에만 보관한다. 서버에는 열쇠의 SHA-256만 저장한다.
 * - 친구가 넣은 생년월일시는 방장의 지도를 계산하는 데만 쓰고, 화면에는 이름과 결과만 보인다(방장 열쇠로만 읽을 수 있다).
 * - 방 하나에 최대 12명. 방은 90일 동안 새로 들어온 사람이 없으면 매일 새벽 자동으로 지운다(purgeCrew).
 */
import type { D1 } from './tickets'

interface CrewEnv { DB?: D1 }
const MAX_MEMBERS = 12
export const CREW_KEEP_MS = 90 * 86400_000
const enc = new TextEncoder()
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)))
const ALPHA = 'abcdefghijkmnpqrstuvwxyz23456789'
const slugOf = () => [...crypto.getRandomValues(new Uint8Array(8))].map((x) => ALPHA[x % ALPHA.length]).join('')
const res = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })
const clean = (s: unknown, n: number) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n)
const int = (v: unknown, lo: number, hi: number) => { const n = Number(v); return Number.isInteger(n) && n >= lo && n <= hi ? n : null }

let ready = false
async function bootstrap(db: D1) {
  if (ready) return
  await db.prepare('CREATE TABLE IF NOT EXISTS crew_rooms (slug TEXT PRIMARY KEY, owner_hash TEXT NOT NULL, title TEXT NOT NULL, created_at INTEGER NOT NULL)').bind().run()
  await db.prepare('CREATE TABLE IF NOT EXISTS crew_members (id TEXT PRIMARY KEY, slug TEXT NOT NULL, name TEXT NOT NULL, gender TEXT NOT NULL, y INTEGER NOT NULL, m INTEGER NOT NULL, d INTEGER NOT NULL, hh INTEGER NOT NULL, mm INTEGER NOT NULL, unk INTEGER NOT NULL, created_at INTEGER NOT NULL)').bind().run()
  await db.prepare('CREATE INDEX IF NOT EXISTS crew_members_slug ON crew_members(slug)').bind().run()
  ready = true
}

/** 마지막 활동(방 생성 또는 새 친구)이 90일을 넘은 방과 그 안의 생년월일 기록을 지운다. */
export async function purgeCrew(db: D1, now: number): Promise<void> {
  await bootstrap(db)
  const cut = now - CREW_KEEP_MS
  await db.prepare('DELETE FROM crew_rooms WHERE created_at<?1 AND NOT EXISTS (SELECT 1 FROM crew_members c WHERE c.slug=crew_rooms.slug AND c.created_at>=?1)').bind(cut).run()
  await db.prepare('DELETE FROM crew_members WHERE created_at<? AND slug NOT IN (SELECT slug FROM crew_rooms)').bind(cut).run()
}

export async function handleCrew(req: Request, env: CrewEnv, now: number): Promise<Response | null> {
  const url = new URL(req.url)
  if (url.pathname !== '/api/crew') return null
  if (!env.DB) return res({ error: 'no_db' }, 503)
  let b: any
  try { b = await req.json() } catch { return res({ error: 'bad_json' }, 400) }
  const db = env.DB
  await bootstrap(db)
  const op = String(b?.op ?? '')
  const slug = clean(b?.slug, 12).toLowerCase()

  if (op === 'create') {
    const title = clean(b.title, 20) || '우리 무리'
    const key = hex(crypto.getRandomValues(new Uint8Array(16)))
    // 같은 날 방을 너무 많이 만드는 걸 막는다(하루 전체 500개)
    const day = new Date(now).toISOString().slice(0, 10)
    const n = await db.prepare('SELECT COUNT(*) AS n FROM crew_rooms WHERE created_at>?').bind(now - 86400_000).first<{ n: number }>()
    if ((n?.n ?? 0) > 500) return res({ error: 'busy', day }, 429)
    const s = slugOf()
    await db.prepare('INSERT INTO crew_rooms (slug,owner_hash,title,created_at) VALUES (?,?,?,?)').bind(s, await sha(key), title, now).run()
    return res({ slug: s, key, title })
  }

  const room = slug ? await db.prepare('SELECT slug,owner_hash,title FROM crew_rooms WHERE slug=?').bind(slug).first<{ slug: string; owner_hash: string; title: string }>() : null
  if (!room) return res({ error: 'not_found' }, 404)

  if (op === 'info') {
    const c = await db.prepare('SELECT COUNT(*) AS n FROM crew_members WHERE slug=?').bind(slug).first<{ n: number }>()
    return res({ title: room.title, count: c?.n ?? 0, max: MAX_MEMBERS })
  }

  if (op === 'join') {
    if (b.consent !== true) return res({ error: 'consent' }, 400)
    const y = int(b.y, 1900, new Date(now).getUTCFullYear()), m = int(b.m, 1, 12), d = int(b.d, 1, 31)
    const unk = b.unk === true
    const hh = unk ? 12 : int(b.hh, 0, 23), mm = unk ? 0 : int(b.mm, 0, 59)
    const gender = b.gender === 'F' ? 'F' : b.gender === 'M' ? 'M' : null
    if (y === null || m === null || d === null || hh === null || mm === null || !gender) return res({ error: 'invalid' }, 400)
    const dt = new Date(Date.UTC(y, m - 1, d))
    if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return res({ error: 'invalid' }, 400)
    const name = clean(b.name, 10) || '친구'
    const c = await db.prepare('SELECT COUNT(*) AS n FROM crew_members WHERE slug=?').bind(slug).first<{ n: number }>()
    if ((c?.n ?? 0) >= MAX_MEMBERS) return res({ error: 'full' }, 409)
    const id = hex(crypto.getRandomValues(new Uint8Array(5)))
    await db.prepare('INSERT INTO crew_members (id,slug,name,gender,y,m,d,hh,mm,unk,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)').bind(id, slug, name, gender, y, m, d, hh, mm, unk ? 1 : 0, now).run()
    return res({ id, title: room.title })
  }

  // 아래는 방장 열쇠가 있어야 한다
  const key = clean(b.key, 64)
  if (!key || (await sha(key)) !== room.owner_hash) return res({ error: 'forbidden' }, 403)

  if (op === 'list') {
    const r = await db.prepare('SELECT id,name,gender,y,m,d,hh,mm,unk FROM crew_members WHERE slug=? ORDER BY created_at').bind(slug).all<any>()
    return res({ title: room.title, members: r.results.map((x) => ({ ...x, unk: !!x.unk })) })
  }
  if (op === 'remove') {
    await db.prepare('DELETE FROM crew_members WHERE slug=? AND id=?').bind(slug, clean(b.id, 16)).run()
    return res({ ok: true })
  }
  return res({ error: 'op' }, 400)
}
