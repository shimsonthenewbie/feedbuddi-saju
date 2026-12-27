/** 앱 껍데기: 시작 로딩 화면 · 진입 공지 · 검색. (점신·포스텔러식 첫 진입 흐름) */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/* ───────── 시작 로딩 화면: 한 세션에 한 번, 짧게 ───────── */
export function showSplash() {
  try { if (sessionStorage.getItem('yy_splash')) return; sessionStorage.setItem('yy_splash', '1') } catch { /* 저장 불가면 그냥 보여 줌 */ }
  const el = document.createElement('div')
  el.className = 'splash'; el.setAttribute('aria-hidden', 'true')
  /* 배달앱식 시작 화면: 혜택 한 줄 → 큰 이름 → 이번 캠페인 → 큰 그림과 배지. 캠페인은 여기 한 곳만 바꾸면 된다 */
  el.innerHTML = `<div class="spin"><p class="sptag">로그인 없이 · 무료로 먼저 보기</p><b>용용사주</b>
    <div class="spcamp"><strong>2027 신년운세</strong><em>새해 흐름 미리보기</em></div>
    <div class="spart"><img src="/art/dragon-hello.webp" alt="" width="349" height="420" decoding="async"><i class="spseal"><span>1분이면</span><b>내 한 해</b></i></div></div>`
  el.addEventListener('click', () => { out() })
  document.body.appendChild(el)
  const out = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350) }
  const t = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 500 : 1800
  setTimeout(out, t)
}

/* ───────── 진입 공지: 실제 업데이트 소식만. id를 바꾸면 다시 뜬다 ───────── */
export interface Notice { id: string; tag: string; title: string; body: string; go?: string; goLabel?: string }
export const NOTICES: Notice[] = [
  { id: 'n-story-1220', tag: '새 기능', title: '내 사주 이야기', body: '사주 여덟 글자와 오행을 한 장씩 쉽게 풀어드려요.', go: 'story', goLabel: '이야기 듣기' },
  { id: 'n-todo-1220', tag: '새 기능', title: '오늘 할 일 달력에 추가하기', body: '내 할 일을 직접 수정하고 달력 앱에 한 번에 추가할 수 있어요.' },
]
export function maybeNotice(onGo: (go: string) => void) {
  const today = new Date().toISOString().slice(0, 10)
  let hidden = ''
  try { hidden = localStorage.getItem('yy_notice_hide') || '' } catch { /* 무시 */ }
  const [hid, hday] = hidden.split('|')
  const cur = NOTICES.map((n) => n.id).join(',')
  if (hid === cur && hday === today) return
  if (document.getElementById('noticebg')) return
  const bg = document.createElement('div')
  bg.className = 'sheetbg'; bg.id = 'noticebg'
  bg.innerHTML = `<div class="sheet notice" role="dialog" aria-modal="true" aria-label="새 소식"><b class="nth">새 소식</b>
    <ul>${NOTICES.map((n) => `<li><i>${esc(n.tag)}</i><b>${esc(n.title)}</b><p>${esc(n.body)}</p>${n.go ? `<button type="button" class="nlink" data-ngo="${esc(n.go)}">${esc(n.goLabel || '보러 가기')}</button>` : ''}</li>`).join('')}</ul>
    <div class="nbar"><button type="button" id="nhide">오늘 하루 다시 보지 않기</button><button type="button" id="nclose">닫기</button></div></div>`
  document.body.appendChild(bg)
  const close = () => bg.remove()
  bg.onclick = (e) => { if (e.target === bg) close() }
  bg.querySelector<HTMLElement>('#nclose')!.onclick = close
  bg.querySelector<HTMLElement>('#nhide')!.onclick = () => { try { localStorage.setItem('yy_notice_hide', cur + '|' + today) } catch { /* 무시 */ } close() }
  bg.querySelectorAll<HTMLElement>('[data-ngo]').forEach((b) => (b.onclick = () => { close(); onGo(b.dataset.ngo!) }))
}

/* ───────── 검색: 서비스 이름·설명으로 찾기 ───────── */
export interface SearchItem { go: string; name: string; desc: string; price?: string }
export function openSearch(items: SearchItem[], popular: string[], onPick: (go: string) => void) {
  if (document.getElementById('srch')) return
  const el = document.createElement('div')
  el.className = 'srch'; el.id = 'srch'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '검색')
  el.innerHTML = `<div class="srchbar"><input id="srchin" type="search" placeholder="운세·메뉴 검색" autocomplete="off" enterkeyhint="search"><button type="button" id="srchx">닫기</button></div>
    <div class="srchbody" id="srchbody"></div>`
  document.body.appendChild(el)
  const input = el.querySelector<HTMLInputElement>('#srchin')!
  const body = el.querySelector<HTMLElement>('#srchbody')!
  const byGo = new Map(items.map((i) => [i.go, i]))
  const draw = () => {
    const q = input.value.trim().toLowerCase()
    if (!q) {
      const pops = popular.map((g) => byGo.get(g)).filter(Boolean) as SearchItem[]
      body.innerHTML = `<p class="srchh">자주 찾는 메뉴</p><div class="srchchips">${pops.map((i) => `<button type="button" data-g="${esc(i.go)}">${esc(i.name)}</button>`).join('')}</div>`
    } else {
      const hit = items.filter((i) => (i.name + ' ' + i.desc).toLowerCase().includes(q))
      body.innerHTML = hit.length
        ? `<ul class="srchlist">${hit.map((i) => `<li><button type="button" data-g="${esc(i.go)}"><b>${esc(i.name)}</b><span>${esc(i.desc)}</span></button></li>`).join('')}</ul>`
        : `<p class="srchempty">‘${esc(input.value.trim())}’에 맞는 메뉴가 없습니다.<br>다른 검색어로 찾아보세요. 예: 오늘, 궁합, 연애, 재물</p>`
    }
    body.querySelectorAll<HTMLElement>('[data-g]').forEach((b) => (b.onclick = () => { el.remove(); onPick(b.dataset.g!) }))
  }
  input.addEventListener('input', draw)
  el.querySelector<HTMLElement>('#srchx')!.onclick = () => el.remove()
  draw(); input.focus()
}
