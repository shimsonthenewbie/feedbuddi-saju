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
  work: { go: '미뤄 둔 일 먼저 시작하기', ok: '해야 할 일을 순서대로 끝내기', care: '큰 결정은 내일로 미루기' },
  money: { go: '필요한 계약·지출 꼼꼼히 검토하기', ok: '이번 달 지출 돌아보기', care: '충동적인 결제 줄이기' },
  love: { go: '먼저 안부 전하기', ok: '고마운 사람에게 짧은 메시지 보내기', care: '중요한 대화는 내일로 미루기' },
  health: { go: '가볍게 땀이 날 정도로 움직이기', ok: '5분 동안 스트레칭하기', care: '무리하지 말고 일찍 쉬기' },
  study: { go: '집중할 시간 두 시간 확보하기', ok: '짧게 나눠 공부하기', care: '새 진도보다 복습에 집중하기' },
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
  if (w.feels <= 0) tips.push(low ? '추운 날 · 목과 어깨를 따뜻하게 유지하기' : '추운 날 · 따뜻한 물 자주 마시기')
  else if (w.feels <= 8) tips.push('쌀쌀한 날 · 겉옷 챙기기')
  if (w.feels >= 28) tips.push('더운 날 · 물 자주 마시고 한낮 외출 줄이기')
  if (w.rain >= 50 || (w.code >= 51 && w.code <= 67) || (w.code >= 80 && w.code <= 82)) tips.push('비 예보 · 우산 챙기고 미끄럼 조심하기')
  if (w.code >= 71 && w.code <= 77) tips.push('눈 예보 · 이동 시간 넉넉히 잡기')
  if (w.wind >= 30) tips.push('강한 바람 · 외출은 가볍게 하기')
  if (w.hum <= 30) tips.push('건조한 날 · 물 한 컵 마시고 보습하기')
  if (w.code <= 1 && !low && w.feels > 2 && w.feels < 27) tips.push('맑은 날 · 햇볕 쬐며 15분 걷기')
  if (low && !tips.length) tips.push('컨디션이 좋지 않은 날 · 물 자주 마시고 일찍 쉬기')
  return tips.slice(0, 2)
}

/* ───────── 체크리스트 저장 ───────── */
interface TodoState { done: Record<string, boolean>; mine: { id: string; text: string; done: boolean }[]; edit?: Record<string, string>; hide?: Record<string, boolean> }
const todoKey = (d: string) => 'yy3_todo_' + d
function loadTodo(d: string): TodoState { try { const j = JSON.parse(localStorage.getItem(todoKey(d)) || 'null'); if (j && j.done && Array.isArray(j.mine)) return { edit: {}, hide: {}, ...j } } catch { /* 무시 */ } return { done: {}, mine: [], edit: {}, hide: {} } }
function saveTodo(d: string, s: TodoState) { try { localStorage.setItem(todoKey(d), JSON.stringify(s)); for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('yy3_todo_') && k < todoKey(d)) { const dk = k.slice(9); if (dk < d) { /* 지난 날짜는 3일 뒤 정리 */ const old = new Date(dk).getTime(); if (Date.now() - old > 3 * 86400000) localStorage.removeItem(k) } } } } catch { /* 무시 */ } }

let wx: Weather | null = null
let wxTips: string[] = []
let wxState: 'idle' | 'loading' | 'ok' | 'denied' | 'error' = 'idle'

/* ───────── 손그림풍 선화 (잉크 선 + 포인트 한 가지) ───────── */
const INK = 'stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'
const COOKIE = `<svg class="h3cookie" viewBox="0 0 120 80" aria-hidden="true"><g ${INK}><path d="M18 52c2-17 18-28 38-26 10 1 18 6 22 14 4 6 3 12-2 16-8 2-14-2-22-2-10 0-20 4-34 2-3-1-4-2-2-4z"/><path d="M56 26c-4 8-4 18 2 28" opacity=".6"/><path d="M78 40c8-8 20-10 26-4-4 8-14 14-24 14" /></g><rect x="88" y="26" width="22" height="9" rx="1" transform="rotate(-14 99 30)" fill="#efd68f" stroke="currentColor" stroke-width="1.4"/></svg>`

import { zxImg, exprByScore } from './zx'
const ZK: Record<string, string> = { 쥐: 'rat', 소: 'ox', 호: 'tiger', 토: 'rabbit', 용: 'dragon', 뱀: 'snake', 말: 'horse', 양: 'sheep', 원: 'monkey', 닭: 'rooster', 개: 'dog', 돼: 'pig' }
const zodKey = (n: string) => ZK[n[0]] ?? ''
const band = (s: number) => (s >= 68 ? 'hi' : s >= 46 ? 'mid' : 'lo') as 'hi' | 'mid' | 'lo'

/* ───────── 화면 ───────── */
function autoItems(d: HomeData): { id: string; text: string; tag: string }[] {
  const sg = signals(d.axes)
  const out: { id: string; text: string; tag: string }[] = []
  if (sg.best) out.push({ id: 'best', text: sg.best.todo, tag: sg.best.name + ' ' + SIG_LABEL[sg.best.sig] })
  out.push({ id: 'check', text: d.check.title, tag: '오늘의 체크리스트' })
  if (sg.worst && sg.worst.key !== sg.best?.key) out.push({ id: 'worst', text: sg.worst.todo, tag: sg.worst.name + ' ' + SIG_LABEL[sg.worst.sig] })
  wxTips.forEach((t, i) => out.push({ id: 'wx' + i, text: t.split(' · ')[1] ?? t, tag: t.split(' · ')[1] ? t.split(' · ')[0] : '날씨' }))
  return out
}
function todoHtml(d: HomeData): string {
  const st = loadTodo(d.dateKey)
  const hid = st.hide ?? {}; const ed = st.edit ?? {}
  const rows = [...autoItems(d).filter((a) => !hid[a.id]).map((a) => ({ id: a.id, text: ed[a.id] ?? a.text, tag: a.tag, done: !!st.done[a.id], mine: false })), ...st.mine.map((m) => ({ id: m.id, text: m.text, tag: '내 할 일', done: m.done, mine: true }))]
  const hiddenN = autoItems(d).filter((a) => hid[a.id]).length
  const left = rows.filter((r) => !r.done).length
  return `<ul class="h3list" id="h3list">${rows.map((r) => `<li class="${r.done ? 'done' : ''}"><label><input type="checkbox" data-todo="${esc(r.id)}" data-mine="${r.mine ? 1 : 0}" ${r.done ? 'checked' : ''}><span class="h3box" aria-hidden="true"></span><span class="h3t">${esc(r.text)}<i>${esc(r.tag)}</i></span></label><button type="button" class="h3e" data-edit="${esc(r.id)}" data-mine="${r.mine ? 1 : 0}" aria-label="수정">수정</button><button type="button" class="h3x" data-del="${esc(r.id)}" data-mine="${r.mine ? 1 : 0}" aria-label="삭제">×</button></li>`).join('')}</ul>
  <form class="h3add" id="h3add"><input type="text" id="h3in" maxlength="40" placeholder="할 일 직접 입력하기" aria-label="내 할 일 추가하기"><button type="submit">추가</button></form>
  <p class="h3left" id="h3left">${left ? `남은 할 일 ${left}개` : '오늘 할 일 모두 완료하기'}${hiddenN ? ' · <button type="button" class="h3rs" id="h3rs">삭제한 추천 할 일 다시 보기</button>' : ''}</p>
  <p class="h3cal"><button type="button" class="h3rs" id="h3ics">달력에 추가하기 (.ics 파일)</button></p>`
}
function wxHtml(d: HomeData): string {
  const hs = d.axes.find((a) => a.key === 'health')?.score ?? 50
  if (wxState === 'ok' && wx) return `<div class="h3wx"><b>${Math.round(wx.temp)}°</b><span>${esc(wxName(wx.code))} · 최저 ${Math.round(wx.min)}° / 최고 ${Math.round(wx.max)}° · 강수 ${Math.round(wx.rain)}%</span></div>${wxTips.length ? `<p class="h3wtip">${wxTips.map((t) => esc(t)).join('<br>')}</p>` : '<p class="h3wtip">오늘 날씨는 무난한 편 · 건강 흐름: ' + (hs >= 46 ? '무난' : '낮은 편 · 무리하지 않기') + '</p>'}`
  if (wxState === 'loading') return '<p class="h3wtip">날씨 불러오는 중</p>'
  if (wxState === 'denied') return '<p class="h3wtip">위치 권한이 꺼져 있어요. 브라우저 설정에서 권한을 켜면 맞춤 날씨 팁을 볼 수 있어요.</p><button type="button" class="h3btn" id="h3geo">다시 시도하기</button>'
  if (wxState === 'error') return '<p class="h3wtip">날씨를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p><button type="button" class="h3btn" id="h3geo">다시 시도하기</button>'
  return `<p class="h3wtip">현재 날씨와 건강 흐름에 맞는 생활 팁을 알려줘요. 위치는 날씨 확인에만 사용하며, 좌표는 이 기기에만 안전하게 저장해요.</p><button type="button" class="h3btn" id="h3geo">현재 위치의 날씨 보기</button>`
}

export function homeV3Html(d: HomeData, part: 'all' | 'today' | 'rest' = 'all'): string {
  const b = band(d.score)
  const sg = signals(d.axes)
  const pick = sg.best && sg.best.sig === 'go' ? sg.best : sg.worst && sg.worst.sig === 'care' ? sg.worst : sg.best
  const lead = pick ? `${pick.name} 흐름 ${SIG_LABEL[pick.sig]}` : ''
  const secs: string[] = [
    `<section class="h3 h3today ${b}" aria-label="오늘의 카드">
    <p class="h3date">${esc(d.dateLabel)} · ${esc(d.name)}의 하루</p>
    <div class="h3top"><div class="h3sc"><small class="h3q">오늘 나의 운세 점수는?</small><b>${d.score}</b><span>점</span></div>${d.zodiac && zodKey(d.zodiac.name) ? `${zxImg(zodKey(d.zodiac.name), exprByScore(d.score), 'h3char')}` : ''}</div>
    <p class="h3lab">${esc(d.label)}</p>
    <h2 class="h3hl">${esc(d.headline)}</h2>
    ${lead ? `<p class="h3lead">${esc(lead)} · ${esc(pick!.todo)}</p>` : ''}
    <div class="h3sig">${sg.all.map((a) => `<span class="sg-${a.sig}"><i></i>${esc(a.name)} ${SIG_LABEL[a.sig]}</span>`).join('')}</div>
    <div class="h3btns"><button type="button" class="h3btn ghost" data-hero="tomorrow">내일 흐름</button><button type="button" class="h3btn solid" data-hero="today">▶ 오늘의 운세 보기</button></div>
  </section>`,
    `<section class="h3 h3story" aria-label="내 사주 이야기"><div><h3>내 사주 이야기</h3><p class="h3sub">사주 여덟 글자와 오행을 한 장씩 쉽게 풀어드려요</p></div><button type="button" class="h3btn solid" data-story>이야기 듣기</button></section>`,
    `<section class="h3 h3todo" aria-label="오늘 실천할 일"><h3>오늘 실천할 일</h3><p class="h3sub">오늘의 흐름에 맞춘 추천 할 일 · 내 할 일도 추가 가능</p><div id="h3todo">${todoHtml(d)}</div></section>`,
    `<section class="h3 h3cookie-sec" aria-label="오늘의 쿠키"><h3>오늘의 포춘쿠키</h3>
    <details class="h3ck"><summary>${COOKIE}<span>쿠키 눌러서 열기</span></summary><div class="h3slip"><b>${esc(d.caution.title)}</b><p>${esc(d.caution.text)}</p><small>행운의 ${esc(d.lucky[0]?.label.replace('행운의 ', '') ?? '색')}: ${esc(d.lucky[0]?.value ?? '')} · 줄이면 좋은 색: ${esc(d.avoid)}</small></div></details>
  </section>`,
    `${d.zodiac ? `<section class="h3 h3zod" aria-label="오늘의 한마디"><h3>${esc(d.zodiac.name)} 오늘의 한마디</h3><p class="h3say">${esc(d.zodiac.text)}</p></section>` : ''}`,
    `<section class="h3 h3weather" aria-label="날씨와 컨디션"><h3>날씨와 컨디션</h3><div id="h3wx">${wxHtml(d)}</div></section>`
  ]
  // 홈 첫 화면 순서: 내 운세 카드 → (배너는 main에서) → 나머지. 오늘 실천할 일(체크리스트)은 베타라 홈에서는 숨김
  if (part === 'today') return secs[0]
  if (part === 'rest') return [secs[1], secs[3], secs[4], secs[5]].join('\n  ')
  return secs.join('\n  ')
}

export function bindHomeV3(root: HTMLElement, d: HomeData) {
  const refreshTodo = () => { const t = root.querySelector('#h3todo'); if (t) { t.innerHTML = todoHtml(d); bindTodo() } }
  const bindTodo = () => {
    root.querySelectorAll<HTMLInputElement>('#h3list input[data-todo]').forEach((c) => c.addEventListener('change', () => {
      const st = loadTodo(d.dateKey); const id = c.dataset.todo!
      if (c.dataset.mine === '1') { const m = st.mine.find((x) => x.id === id); if (m) m.done = c.checked } else st.done[id] = c.checked
      saveTodo(d.dateKey, st); refreshTodo()
    }))
    root.querySelectorAll<HTMLElement>('#h3list [data-del]').forEach((b) => b.addEventListener('click', () => {
      const st = loadTodo(d.dateKey); const id = b.dataset.del!
      if (b.dataset.mine === '1') st.mine = st.mine.filter((x) => x.id !== id); else (st.hide ??= {})[id] = true
      saveTodo(d.dateKey, st); refreshTodo()
    }))
    root.querySelectorAll<HTMLElement>('#h3list [data-edit]').forEach((b) => b.addEventListener('click', () => {
      const li = b.closest('li'); const t = li?.querySelector('.h3t'); if (!li || !t) return
      const id = b.dataset.edit!; const cur = (t.firstChild?.textContent ?? '').trim()
      li.innerHTML = '<input type="text" class="h3ein" maxlength="40" aria-label="할 일 수정">'
      const inp = li.querySelector<HTMLInputElement>('.h3ein')!; inp.value = cur; inp.focus(); inp.select()
      let done = false
      const save = (ok: boolean) => {
        if (done) return; done = true
        const v = inp.value.trim(); const st = loadTodo(d.dateKey)
        if (ok && v) { if (b.dataset.mine === '1') { const m = st.mine.find((x) => x.id === id); if (m) m.text = v } else (st.edit ??= {})[id] = v; saveTodo(d.dateKey, st) }
        refreshTodo()
      }
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(true); if (e.key === 'Escape') save(false) })
      inp.addEventListener('blur', () => save(true))
    }))
    root.querySelector('#h3ics')?.addEventListener('click', () => {
      const st = loadTodo(d.dateKey); const hid = st.hide ?? {}; const ed = st.edit ?? {}
      const items = [...autoItems(d).filter((a) => !hid[a.id] && !st.done[a.id]).map((a) => ed[a.id] ?? a.text), ...st.mine.filter((m) => !m.done).map((m) => m.text)]
      if (!items.length) return
      const ymd = d.dateKey.replace(/-/g, ''); const nx = new Date(d.dateKey + 'T00:00:00'); nx.setDate(nx.getDate() + 1)
      const end = nx.getFullYear() + String(nx.getMonth() + 1).padStart(2, '0') + String(nx.getDate()).padStart(2, '0')
      const esc2 = (x: string) => x.replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, ' ')
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//yongyong-saju//todo//KO', ...items.flatMap((t, i) => ['BEGIN:VEVENT', `UID:${ymd}-${i}-${Date.now()}@saju.feedbuddi.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;VALUE=DATE:${ymd}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:${esc2(t)}`, 'END:VEVENT']), 'END:VCALENDAR'].join('\r\n')
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `오늘-할-일-${ymd}.ics`; document.body.appendChild(a); a.click(); a.remove()
    })
    root.querySelector('#h3rs')?.addEventListener('click', () => { const st = loadTodo(d.dateKey); st.hide = {}; saveTodo(d.dateKey, st); refreshTodo() })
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
