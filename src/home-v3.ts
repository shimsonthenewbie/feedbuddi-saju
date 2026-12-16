/** 홈 개편: 오늘 카드(점수) → 오늘 해볼 것(체크리스트) → 날씨 한 줄 → 쿠키(주의 한마디) → 띠별 한마디.
 *  계산은 기존 today 엔진을 그대로 쓰고, 여기서는 화면 조각과 저장(기기 안 localStorage)만 맡는다. */

export interface Axis { key: string; name: string; score: number }
export interface HomeData {
  dateKey: string
  dateLabel: string
  name: string
  score: number
  label: string
  headline: string
  check: { title: string; text: string }
  caution: { title: string; text: string }
  lucky: { label: string; value: string }[]
  avoid: string
  axes: Axis[]
  zodiac: { name: string; text: string } | null
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/* ───────── 영역별 신호 → 오늘 할 일 한 줄 ───────── */
type Sig = 'go' | 'ok' | 'care'
const sigOf = (s: number): Sig => (s >= 62 ? 'go' : s >= 42 ? 'ok' : 'care')
const SIG_LABEL: Record<Sig, string> = { go: '진행', ok: '무난', care: '조심' }
const TODO: Record<string, Record<Sig, string>> = {
  work: { go: '미뤄 둔 일 먼저 시작하기', ok: '해야 할 일 순서대로 처리하기', care: '큰 결정은 내일로 미루기' },
  money: { go: '필요한 계약·지출 꼼꼼히 검토하기', ok: '이번 달 지출 한 번 훑어보기', care: '충동 결제 줄이기' },
  love: { go: '먼저 안부 연락하기', ok: '고마운 사람에게 한 줄 보내기', care: '중요한 대화는 내일로 미루기' },
  health: { go: '땀 날 만큼 가볍게 움직이기', ok: '스트레칭 5분 하기', care: '무리하지 말고 일찍 쉬기' },
  study: { go: '집중할 시간 두 시간 잡기', ok: '짧게 나눠 공부하기', care: '새 진도보다 복습하기' },
}
const AXIS_NAME: Record<string, string> = { work: '일·사업', money: '재물', love: '연애', health: '건강', study: '학업' }

/** 오늘 메시지: 가장 좋은 영역은 "진행", 가장 낮은 영역은 "조심"으로 한 줄씩 */
export function signals(axes: Axis[]): { best: { key: string; name: string; sig: Sig; todo: string } | null; worst: { key: string; name: string; sig: Sig; todo: string } | null; all: { key: string; name: string; sig: Sig }[] } {
  const rows = axes.filter((a) => a.key !== 'total' && TODO[a.key])
  if (!rows.length) return { best: null, worst: null, all: [] }
  const sorted = [...rows].sort((p, q) => q.score - p.score)
  const mk = (a: Axis) => { const sig = sigOf(a.score); return { key: a.key, name: AXIS_NAME[a.key] ?? a.name, sig, todo: TODO[a.key][sig] } }
  return { best: mk(sorted[0]), worst: mk(sorted[sorted.length - 1]), all: rows.map((a) => ({ key: a.key, name: AXIS_NAME[a.key] ?? a.name, sig: sigOf(a.score) })) }
}

/* ───────── 날씨 (Open-Meteo, 키 없음 · 위치는 사용자가 누를 때만 요청) ───────── */
export interface Weather { temp: number; feels: number; code: number; rain: number; wind: number; hum: number; max: number; min: number }
const GEO_KEY = 'yy3_geo'
function geoSaved(): { lat: number; lon: number } | null { try { const j = JSON.parse(localStorage.getItem(GEO_KEY) || 'null'); return j && typeof j.lat === 'number' ? j : null } catch { return null } }
async function fetchWeather(lat: number, lon: number): Promise<Weather> {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`
  const r = await fetch(u); if (!r.ok) throw new Error('weather')
  const j = await r.json()
  return { temp: j.current.temperature_2m, feels: j.current.apparent_temperature, code: j.current.weather_code, rain: j.daily.precipitation_probability_max?.[0] ?? 0, wind: j.current.wind_speed_10m, hum: j.current.relative_humidity_2m, max: j.daily.temperature_2m_max[0], min: j.daily.temperature_2m_min[0] }
}
function wxName(c: number): string { return c === 0 ? '맑음' : c <= 3 ? '구름 조금' : c <= 48 ? '안개·흐림' : c <= 67 ? '비' : c <= 77 ? '눈' : c <= 82 ? '소나기' : c <= 86 ? '눈' : '뇌우' }
/** 사주 건강 흐름(health 점수) + 날씨 → 오늘 몸 챙기기 한 줄들 */
export function weatherTips(w: Weather, healthScore: number): string[] {
  const tips: string[] = []
  const low = healthScore < 46
  if (w.feels <= 0) tips.push(low ? '추운 날 · 목과 어깨 따뜻하게 보온하기' : '추운 날 · 따뜻한 물 자주 마시기')
  else if (w.feels <= 8) tips.push('쌀쌀한 날 · 겉옷 챙기기')
  if (w.feels >= 28) tips.push('더운 날 · 물 자주 마시고 한낮 야외 줄이기')
  if (w.rain >= 50 || (w.code >= 51 && w.code <= 67) || (w.code >= 80 && w.code <= 82)) tips.push('비 예보 · 우산 챙기고 미끄럼 조심하기')
  if (w.code >= 71 && w.code <= 77) tips.push('눈 예보 · 이동 시간 넉넉히 잡기')
  if (w.wind >= 30) tips.push('바람 강함 · 가벼운 외출 위주로 하기')
  if (w.hum <= 30) tips.push('건조한 날 · 물 한 컵 마시고 보습하기')
  if (w.code <= 1 && !low && w.feels > 2 && w.feels < 27) tips.push('맑은 날 · 햇볕 쬐며 15분 걷기')
  if (low && !tips.length) tips.push('컨디션 낮은 날 · 물 자주 마시고 일찍 쉬기')
  return tips.slice(0, 2)
}

/* ───────── 체크리스트 저장 ───────── */
interface TodoState { done: Record<string, boolean>; mine: { id: string; text: string; done: boolean }[] }
const todoKey = (d: string) => 'yy3_todo_' + d
function loadTodo(d: string): TodoState { try { const j = JSON.parse(localStorage.getItem(todoKey(d)) || 'null'); if (j && j.done && Array.isArray(j.mine)) return j } catch { /* 무시 */ } return { done: {}, mine: [] } }
function saveTodo(d: string, s: TodoState) { try { localStorage.setItem(todoKey(d), JSON.stringify(s)); for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('yy3_todo_') && k < todoKey(d)) { const dk = k.slice(9); if (dk < d) { /* 지난 날짜는 3일 뒤 정리 */ const old = new Date(dk).getTime(); if (Date.now() - old > 3 * 86400000) localStorage.removeItem(k) } } } } catch { /* 무시 */ } }

let wx: Weather | null = null
let wxTips: string[] = []
let wxState: 'idle' | 'loading' | 'ok' | 'denied' | 'error' = 'idle'

/* ───────── 손그림풍 선화 (잉크 선 + 포인트 한 가지) ───────── */
const INK = 'stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'
function spot(band: 'hi' | 'mid' | 'lo'): string {
  if (band === 'hi') return `<svg class="h3spot" viewBox="0 0 96 96" aria-hidden="true"><g ${INK}><path d="M48 24c5-.4 10 1.6 13.4 5.2 3.6 3.4 5.4 8.4 5 13.2-.4 5-3 9.6-7 12.4-4 2.8-9 3.6-13.6 2.6-4.6-1.2-8.6-4.4-10.4-8.8-1.8-4.4-1.4-9.6 1-13.6C38 29 42.6 25.2 48 24z"/><path d="M48 10v8M48 78v8M14 48h8M74 48h8M24 24l5.6 5.6M66.4 66.4L72 72M24 72l5.6-5.6M66.4 29.6L72 24"/></g><path d="M41 45c2 3 4 4 7 4s5-1 7-4" ${INK} stroke="#c8553d"/><circle cx="42" cy="40" r="1.2" fill="currentColor"/><circle cx="54" cy="40" r="1.2" fill="currentColor"/></svg>`
  if (band === 'mid') return `<svg class="h3spot" viewBox="0 0 96 96" aria-hidden="true"><g ${INK}><path d="M28 66c-8.4.4-14-4.6-14-11 0-5.8 4.4-10.4 10.4-11 1.6-8 8.6-14 17.4-14 7.4 0 13.4 4 16 10 1-.4 2.2-.6 3.4-.6 6.4 0 11.4 4.8 11.4 10.8 0 6.2-5 11.4-11.6 11.8z"/><path d="M34 74l-3 6M48 74l-3 6M62 74l-3 6" stroke="#c8553d"/></g></svg>`
  return `<svg class="h3spot" viewBox="0 0 96 96" aria-hidden="true"><g ${INK}><path d="M16 50c2-18 16-28 32-28s30 10 32 28z"/><path d="M48 50v22c0 5-4 8-8 6"/><path d="M30 50c1-8 5-14 10-17M66 50c-1-8-5-14-10-17" opacity=".5"/></g><path d="M58 14c2 3 3 5 0 8-3-3-2-5 0-8z" fill="#c8553d" stroke="none"/></svg>`
}
const COOKIE = `<svg class="h3cookie" viewBox="0 0 120 80" aria-hidden="true"><g ${INK}><path d="M18 52c2-17 18-28 38-26 10 1 18 6 22 14 4 6 3 12-2 16-8 2-14-2-22-2-10 0-20 4-34 2-3-1-4-2-2-4z"/><path d="M56 26c-4 8-4 18 2 28" opacity=".6"/><path d="M78 40c8-8 20-10 26-4-4 8-14 14-24 14" /></g><rect x="88" y="26" width="22" height="9" rx="1" transform="rotate(-14 99 30)" fill="#efd68f" stroke="currentColor" stroke-width="1.4"/></svg>`

const band = (s: number) => (s >= 68 ? 'hi' : s >= 46 ? 'mid' : 'lo') as 'hi' | 'mid' | 'lo'

/* ───────── 화면 ───────── */
function autoItems(d: HomeData): { id: string; text: string; tag: string }[] {
  const sg = signals(d.axes)
  const out: { id: string; text: string; tag: string }[] = []
  if (sg.best) out.push({ id: 'best', text: sg.best.todo, tag: sg.best.name + ' ' + SIG_LABEL[sg.best.sig] })
  out.push({ id: 'check', text: d.check.title, tag: '오늘 체크' })
  if (sg.worst && sg.worst.key !== sg.best?.key) out.push({ id: 'worst', text: sg.worst.todo, tag: sg.worst.name + ' ' + SIG_LABEL[sg.worst.sig] })
  wxTips.forEach((t, i) => out.push({ id: 'wx' + i, text: t.split(' · ')[1] ?? t, tag: t.split(' · ')[1] ? t.split(' · ')[0] : '날씨' }))
  return out
}
function todoHtml(d: HomeData): string {
  const st = loadTodo(d.dateKey)
  const rows = [...autoItems(d).map((a) => ({ id: a.id, text: a.text, tag: a.tag, done: !!st.done[a.id], mine: false })), ...st.mine.map((m) => ({ id: m.id, text: m.text, tag: '내 할 일', done: m.done, mine: true }))]
  const left = rows.filter((r) => !r.done).length
  return `<ul class="h3list" id="h3list">${rows.map((r) => `<li class="${r.done ? 'done' : ''}"><label><input type="checkbox" data-todo="${esc(r.id)}" data-mine="${r.mine ? 1 : 0}" ${r.done ? 'checked' : ''}><span class="h3box" aria-hidden="true"></span><span class="h3t">${esc(r.text)}<i>${esc(r.tag)}</i></span></label>${r.mine ? `<button type="button" class="h3x" data-del="${esc(r.id)}" aria-label="삭제">×</button>` : ''}</li>`).join('')}</ul>
  <form class="h3add" id="h3add"><input type="text" id="h3in" maxlength="40" placeholder="내 할 일 추가하기" aria-label="내 할 일 추가"><button type="submit">추가</button></form>
  <p class="h3left" id="h3left">${left ? `남은 할 일 ${left}개` : '오늘 할 일 모두 완료'}</p>`
}
function wxHtml(d: HomeData): string {
  const hs = d.axes.find((a) => a.key === 'health')?.score ?? 50
  if (wxState === 'ok' && wx) return `<div class="h3wx"><b>${Math.round(wx.temp)}°</b><span>${esc(wxName(wx.code))} · 최저 ${Math.round(wx.min)}° / 최고 ${Math.round(wx.max)}° · 강수 ${Math.round(wx.rain)}%</span></div>${wxTips.length ? `<p class="h3wtip">${wxTips.map((t) => esc(t)).join('<br>')}</p>` : '<p class="h3wtip">오늘 날씨는 무난한 편 · 건강 흐름: ' + (hs >= 46 ? '무난' : '낮은 편, 무리하지 않기') + '</p>'}`
  if (wxState === 'loading') return '<p class="h3wtip">날씨 불러오는 중</p>'
  if (wxState === 'denied') return '<p class="h3wtip">위치 권한이 꺼져 있습니다. 브라우저 설정에서 허용하면 날씨와 함께 볼 수 있습니다.</p><button type="button" class="h3btn" id="h3geo">다시 시도하기</button>'
  if (wxState === 'error') return '<p class="h3wtip">날씨를 가져오지 못했습니다. 잠시 뒤 다시 시도하기</p><button type="button" class="h3btn" id="h3geo">다시 시도하기</button>'
  return `<p class="h3wtip">내 위치 날씨와 오늘 건강 흐름을 함께 보고 몸 챙기기 팁 받기. 위치는 날씨 확인에만 쓰고, 대략적인 좌표는 이 기기에만 저장합니다.</p><button type="button" class="h3btn" id="h3geo">내 위치 날씨 켜기</button>`
}

export function homeV3Html(d: HomeData): string {
  const b = band(d.score)
  const sg = signals(d.axes)
  const pick = sg.best && sg.best.sig === 'go' ? sg.best : sg.worst && sg.worst.sig === 'care' ? sg.worst : sg.best
  const lead = pick ? `${pick.name} 흐름 ${SIG_LABEL[pick.sig]}` : ''
  return `<section class="h3 h3today ${b}" aria-label="오늘 카드">
    <p class="h3date">${esc(d.dateLabel)} · ${esc(d.name)}의 하루</p>
    <div class="h3top"><div class="h3sc"><b>${d.score}</b><span>점</span></div>${spot(b)}</div>
    <p class="h3lab">${esc(d.label)}</p>
    <h2 class="h3hl">${esc(d.headline)}</h2>
    ${lead ? `<p class="h3lead">${esc(lead)} · ${esc(pick!.todo)}</p>` : ''}
    <div class="h3sig">${sg.all.map((a) => `<span class="${a.sig}"><i></i>${esc(a.name)} ${SIG_LABEL[a.sig]}</span>`).join('')}</div>
    <div class="h3btns"><button type="button" class="h3btn ghost" data-hero="tomorrow">내일 미리 보기</button><button type="button" class="h3btn solid" data-hero="today">오늘 풀이 전체 보기</button></div>
  </section>
  <section class="h3 h3todo" aria-label="오늘 해볼 것"><h3>오늘 해볼 것</h3><p class="h3sub">오늘의 흐름으로 고른 할 일 · 체크하고 내 할 일도 추가하기</p><div id="h3todo">${todoHtml(d)}</div></section>
  <section class="h3 h3weather" aria-label="날씨와 컨디션"><h3>날씨와 컨디션</h3><div id="h3wx">${wxHtml(d)}</div></section>
  <section class="h3 h3cookie-sec" aria-label="오늘의 쿠키"><h3>오늘의 쿠키</h3>
    <details class="h3ck"><summary>${COOKIE}<span>눌러서 쿠키 열기</span></summary><div class="h3slip"><b>${esc(d.caution.title)}</b><p>${esc(d.caution.text)}</p><small>행운의 ${esc(d.lucky[0]?.label.replace('행운의 ', '') ?? '색')}: ${esc(d.lucky[0]?.value ?? '')} · 줄이면 좋은 색: ${esc(d.avoid)}</small></div></details>
  </section>
  ${d.zodiac ? `<section class="h3 h3zod" aria-label="오늘의 한마디"><h3>${esc(d.zodiac.name)} 오늘의 한마디</h3><p class="h3say">${esc(d.zodiac.text)}</p></section>` : ''}`
}

export function bindHomeV3(root: HTMLElement, d: HomeData) {
  const refreshTodo = () => { const t = root.querySelector('#h3todo'); if (t) { t.innerHTML = todoHtml(d); bindTodo() } }
  const bindTodo = () => {
    root.querySelectorAll<HTMLInputElement>('#h3list input[data-todo]').forEach((c) => c.addEventListener('change', () => {
      const st = loadTodo(d.dateKey); const id = c.dataset.todo!
      if (c.dataset.mine === '1') { const m = st.mine.find((x) => x.id === id); if (m) m.done = c.checked } else st.done[id] = c.checked
      saveTodo(d.dateKey, st); refreshTodo()
    }))
    root.querySelectorAll<HTMLElement>('#h3list [data-del]').forEach((b) => b.addEventListener('click', () => { const st = loadTodo(d.dateKey); st.mine = st.mine.filter((x) => x.id !== b.dataset.del); saveTodo(d.dateKey, st); refreshTodo() }))
    root.querySelector<HTMLFormElement>('#h3add')?.addEventListener('submit', (e) => {
      e.preventDefault(); const inp = root.querySelector<HTMLInputElement>('#h3in')!; const v = inp.value.trim(); if (!v) return
      const st = loadTodo(d.dateKey); if (st.mine.length >= 20) return
      st.mine.push({ id: 'm' + Date.now().toString(36), text: v, done: false }); saveTodo(d.dateKey, st); refreshTodo()
    })
  }
  bindTodo()
  const hs = d.axes.find((a) => a.key === 'health')?.score ?? 50
  const draw = () => { const w = root.querySelector('#h3wx'); if (w) { w.innerHTML = wxHtml(d); bindGeo() }; refreshTodo() }
  const load = async (lat: number, lon: number) => {
    wxState = 'loading'; draw()
    try { wx = await fetchWeather(lat, lon); wxTips = weatherTips(wx, hs); wxState = 'ok' } catch { wxState = 'error' }
    draw()
  }
  const bindGeo = () => root.querySelector('#h3geo')?.addEventListener('click', () => {
    if (!navigator.geolocation) { wxState = 'error'; draw(); return }
    wxState = 'loading'; draw()
    navigator.geolocation.getCurrentPosition(
      (p) => { try { localStorage.setItem(GEO_KEY, JSON.stringify({ lat: Math.round(p.coords.latitude * 100) / 100, lon: Math.round(p.coords.longitude * 100) / 100 })) } catch { /* 무시 */ } void load(p.coords.latitude, p.coords.longitude) },
      (e) => { wxState = e.code === 1 ? 'denied' : 'error'; draw() },
      { timeout: 8000, maximumAge: 600000 })
  })
  bindGeo()
  const g = geoSaved()
  if (g && wxState === 'idle') void load(g.lat, g.lon)
  else if (wxState === 'ok') { /* 이미 불러옴 */ }
}
