/** 우리 무리 지도 화면. main.ts 의 저장소·계산 함수를 받아서 쓴다(친구는 이 기기에만 저장). */
import type { SajuResult } from './engine/types'
import { ELEMENTS } from './myeongri'
import {
  analyzeRoom, bestFill, fillTitle, personOf, roleName, isMaleRoom, stageOf, STAGES,
  EL_KO, EL_EMOJI, EL_DOES, EL_MISSING, ROLES, LV_NAME, LV_NOTE, type CrewPerson,
} from './crew'

export interface CrewProfile { y: number; m: number; d: number; hh: number; mm: number; gender: 'M' | 'F'; unk: boolean; name?: string; lat: number; lon: number; place: string }
export interface CrewFriend { id: string; name: string; p: CrewProfile; rel?: string }
export interface CrewDeps {
  out: HTMLElement
  me: CrewProfile
  friends: () => CrewFriend[]
  save: (f: CrewFriend[]) => void
  resultOf: (p: CrewProfile) => SajuResult
  esc: (s: string) => string
  lat: number
  lon: number
  go: (mode: string) => void
}

const MAX = 12
const ANIMAL: Record<string, string> = { 子: 'rat', 丑: 'ox', 寅: 'tiger', 卯: 'rabbit', 辰: 'dragon', 巳: 'snake', 午: 'horse', 未: 'sheep', 申: 'monkey', 酉: 'rooster', 戌: 'dog', 亥: 'pig' }
/** 띠 동물 그림(없는 띠면 빈 문자열) */
const pic = (p: CrewPerson) => { const k = ANIMAL[p.r.pillars[3].pillar.branch]; return k ? `/char/${k}-base.png` : '' }
const av = (p: CrewPerson) => (pic(p) ? `<img class="crav" src="${pic(p)}" alt="" width="44" height="44" loading="lazy">` : '')
const ELCLR: Record<string, string> = { tree: '#5f8f4e', fire: '#d4553a', earth: '#b88a3e', metal: '#8a93a0', water: '#3f6fb0' }

const ROOM_KEY = 'fb-crew-room'
interface Room { slug: string; key: string }
const loadRoom = (): Room | null => { try { const r = JSON.parse(localStorage.getItem(ROOM_KEY) || 'null'); return r && r.slug && r.key ? r : null } catch { return null } }
async function api<T = any>(body: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const r = await fetch('/api/crew', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    return { ok: r.ok, status: r.status, data: (await r.json().catch(() => ({}))) as T }
  } catch { return { ok: false, status: 0, data: {} as T } }
}

export function showCrew(d: CrewDeps) {
  const { out, esc } = d
  let remote: CrewFriend[] = []
  let remoteSig = ''
  let inviteMsg = ''
  const all = () => [...d.friends(), ...remote].slice(0, MAX)
  const link = (r: Room) => `${location.origin}/?crew=${r.slug}`
  /** 초대받아 들어온 친구들을 서버에서 가져온다(방장 열쇠가 있을 때만) */
  const sync = async () => {
    const r = loadRoom(); if (!r) return
    const res = await api<{ members: { id: string; name: string; gender: 'M' | 'F'; y: number; m: number; d: number; hh: number; mm: number; unk: boolean }[] }>({ op: 'list', slug: r.slug, key: r.key })
    if (!res.ok) { if (res.status === 404 || res.status === 403) inviteMsg = '이 초대 링크는 더 이상 쓸 수 없어요. 새로 만들어 주세요.'; return }
    const next: CrewFriend[] = res.data.members.map((m) => ({ id: 'r_' + m.id, name: m.name, rel: '초대', p: { y: m.y, m: m.m, d: m.d, hh: m.hh, mm: m.mm, gender: m.gender, unk: m.unk, lat: d.lat, lon: d.lon, place: '' } }))
    const sig = JSON.stringify(next.map((x) => x.id))
    if (sig !== remoteSig) { remote = next; remoteSig = sig; draw() }
  }
  const draw = () => {
    const fr = all()
    const people: CrewPerson[] = [personOf('me', d.me.name || '나', d.me.gender, d.resultOf(d.me)), ...fr.map((f) => personOf(f.id, f.name, f.p.gender, d.resultOf(f.p)))]
    const n = fr.length
    const room = analyzeRoom(people)
    const st = stageOf(n)
    const male = isMaleRoom(people)
    const me = people[0]

    const dots = `<div class="crbar" aria-label="무리 지도 단계">${STAGES.map((s) => `<span class="crdot${n >= s.at ? ' on' : ''}"><b>${s.at}</b><i>${esc(s.name)}</i></span>`).join('')}</div>`
    const head = `<article class="card yr crhead"><p class="crsub">우리 무리 지도</p><h2>${esc(st.title)}</h2>
      <p class="dbody">${n === 0 ? '친구를 넣으면 내 사주에 모자란 기운을 누가 채워주는지, 무리에서 각자 무슨 역할인지 알려드려요.' : `지금 ${n}명${st.next ? ` · ${st.next.at - n}명 더 모이면 “${esc(st.next.name)}”` : ' · 최고 단계예요'}`}</p>${dots}</article>`

    const room0 = loadRoom()
    const inviteHtml = `<article class="card yr" id="crinv"><h3>친구에게 링크 보내기</h3>
      <p class="note">링크를 받은 친구가 이름과 생일만 넣으면 이 지도에 바로 올라와요. 친구 화면에는 “이 무리에서 나는 어떤 사람”이 먼저 나와서, 친구들끼리 퍼지기 쉬워요.</p>
      ${room0 ? `<div class="crlinkbox"><input readonly value="${esc(link(room0))}" aria-label="초대 링크" id="crlink"></div>
      <div class="row"><button class="go" type="button" id="crsend">링크 보내기</button></div>
      <div class="row"><button class="go ghost" type="button" id="crrefresh">들어온 친구 불러오기</button></div>` : `<button class="go" type="button" id="crmk">초대 링크 만들기</button>`}
      <p class="note" id="crinvmsg" role="status">${esc(inviteMsg)}</p></article>`

    // 1) 내게 채워주는 친구
    const fills = fr.map((f, i) => ({ f, p: people[i + 1], fill: bestFill(me, people[i + 1]) })).sort((x, y) => y.fill.score - x.fill.score)
    const fillHtml = n >= 1 ? `<article class="card yr"><h3>내게 모자란 기운, 누가 채워줄까</h3>
      <p class="note">${esc(me.name)}님은 ${EL_EMOJI[me.a.yongsin.primary]} ${EL_KO[me.a.yongsin.primary]} 기운이 가장 필요해요. ${me.a.elementStatus.missing.length ? `사주에 ${me.a.elementStatus.missing.map((e) => EL_KO[e]).join('·')} 기운이 아예 없어요.` : ''}</p>
      <ul class="crlist">${fills.map(({ f, p, fill }) => `<li class="crrow">${av(p)}<div class="crwho"><b>${esc(f.name)}</b><i>${esc(f.rel || '친구')}</i></div>
        <div class="crtitle">${fillTitle(fill)}</div><div class="crlv lv${fill.lv}">${LV_NAME[fill.lv]}</div><p>${esc(LV_NOTE[fill.lv])}</p>
        <button type="button" class="shdel" data-del="${esc(f.id)}" aria-label="${esc(f.name)} 지우기">지우기</button></li>`).join('')}</ul></article>` : ''

    // 2) 무리 한줄평 (2명부터)
    const oneLine = n >= 2 ? `<article class="card yr"><h3>우리 무리 한줄평</h3><p class="lead">${esc(room.verdict)}</p>
      <div class="crmix">${ELEMENTS.map((e) => `<div class="crmx"><span style="height:${Math.max(6, Math.round(room.mix[e] * 160))}px;background:${ELCLR[e]}"></span><i>${EL_EMOJI[e]}</i><small>${Math.round(room.mix[e] * 100)}%</small></div>`).join('')}</div></article>` : `<article class="card yr crlock"><h3>🔒 우리 무리 한줄평</h3><p class="note">친구 ${Math.max(0, 2 - n)}명만 더 넣으면 열려요.</p></article>`

    // 3) 역할 (3명부터)
    const roleHtml = n >= 3 ? `<article class="card yr"><h3>${male ? '남자' : '여자'} 무리 속 각자의 역할</h3>
      <ul class="crlist">${room.roles.map((r) => {
        const def = ROLES[r.role]
        return `<li class="crrow">${av(r.person)}<div class="crwho"><b>${esc(r.person.name)}</b>${r.person === me ? '<i>나</i>' : ''}</div>
        <div class="crtitle">${def.emoji} ${esc(roleName(r.role))}${r.dup ? ' <em>· 겹침</em>' : ''}</div><p>${esc(def.line)}</p><p class="crtrap">${esc(def.trap)}</p></li>`
      }).join('')}</ul></article>` : `<article class="card yr crlock"><h3>🔒 무리 속 나의 역할</h3><p class="note">친구 ${Math.max(0, 3 - n)}명만 더 넣으면 “리더·광대·탱커…” 중 내 자리가 나와요.</p></article>`

    // 4) 방 분석 (5명부터)
    let roomHtml = ''
    if (n >= 5) {
      const gl = room.glue
      const lines: string[] = []
      if (room.missing.length) lines.push(...room.missing.slice(0, 2).map((e) => `${EL_EMOJI[e]} ${EL_KO[e]} 기운 없음 → ${EL_MISSING[e]}`))
      if (room.missingRoles.length) lines.push(`비어 있는 자리: ${room.missingRoles.map((k) => roleName(k)).join(', ')}. 이 역할을 누가 하는지 정해두지 않으면 매번 같은 한 명이 떠안아요.`)
      const dupR = room.roles.filter((r) => r.dup)
      if (dupR.length) lines.push(`${dupR.map((r) => `${r.person.name}(${roleName(r.role)})`).join(', ')}은(는) 자리가 겹쳐요. 같은 역할이 둘이면 주도권 싸움이 나기 쉬워요.`)
      room.clashes.slice(0, 3).forEach((c) => lines.push(`${c.a.name} ↔ ${c.b.name}: 가까운 자리가 서로 부딪히는 조합이에요. 둘이서만 오래 있으면 말이 날카로워지니 가운데에 완충 한 명을 두세요.`))
      room.harmonies.slice(0, 2).forEach((c) => lines.push(`${c.a.name} ↔ ${c.b.name}: 말 안 해도 통하는 조합이에요. 대신 둘만 붙어 있으면 다른 친구가 소외감을 느껴요.`))
      roomHtml = `<article class="card yr"><h3>한 방 분석</h3>${gl ? `<p class="lead">${esc(gl.name)}님이 무리의 접착제예요. 이 사람이 빠지면 무리가 둘로 갈라지기 쉬워요.</p>` : ''}<ul class="crplain">${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></article>`
    } else roomHtml = `<article class="card yr crlock"><h3>🔒 한 방 분석</h3><p class="note">친구 ${Math.max(0, 5 - n)}명만 더 넣으면 “누가 빠지면 무리가 깨지는지, 누구와 누가 부딪히는지”가 나와요.</p></article>`

    const add = fr.length < MAX ? `<article class="card yr" id="cradd"><h3>친구 넣기</h3>
      <div class="row"><label class="lbl" for="crn">이름 또는 별명</label><input id="crn" maxlength="10" placeholder="예: 민수"></div>
      <div class="row"><label class="lbl" for="crb">생년월일 8자리 (양력)</label><input id="crb" inputmode="numeric" maxlength="8" placeholder="예: 19960315"></div>
      <div class="row"><label class="lbl" for="crt">태어난 시 (모르면 비워두기)</label><input id="crt" inputmode="numeric" maxlength="4" placeholder="예: 0930"></div>
      <div class="row"><label class="lbl" for="crg">성별</label><select id="crg"><option value="M">남</option><option value="F">여</option></select></div>
      <label class="crconsent"><input type="checkbox" id="crc"> 다른 사람의 정보를 내가 책임지고 올려요. 이 기기에만 저장돼요.</label>
      <p class="note" id="crerr" role="alert"></p>
      <button class="go" type="button" id="crgo">무리에 넣기</button></article>` : '<p class="note">최대 12명까지 넣을 수 있어요.</p>'

    const day = Math.floor(Date.now() / 86400000)
    const top3 = fills.slice(0, 3)
    const pick = top3.length ? top3[day % top3.length] : null
    const todayHtml = pick ? `<article class="card yr crtoday"><p class="crsub">오늘 다시 볼 인연</p><div class="crtd">${av(pick.p)}<div><b>${esc(pick.f.name)}</b><span class="crlv lv${pick.fill.lv}">${LV_NAME[pick.fill.lv]}</span><p>${EL_EMOJI[pick.fill.el]} 오늘은 ${esc(EL_DOES[pick.fill.el])} 기운이 필요한 날이에요. 짧게라도 안부를 건네 보세요.</p></div></div></article>` : ''
    const cta = n >= 1 ? `<article class="card yr"><h3>더 자세히 알고 싶다면</h3><div class="crcta">
      <button type="button" class="go ghost" data-go="fight">싸운 친구 왜 그럴까</button>
      <button type="button" class="go ghost" data-go="makeup">화해하려면</button>
      <button type="button" class="go ghost" data-go="bf">내 남자친구는 왜 그럴까</button>
      <button type="button" class="go ghost" data-go="gf">내 여자친구는 왜 그럴까</button></div></article>` : ''
    const share = n >= 1 ? `<article class="card yr"><h3>무리 지도 공유하기</h3><p class="note">친구들에게 “너는 우리 무리에서 뭐야?” 하고 보내보세요.</p>
      <div class="row"><button class="go" type="button" id="crshare">이미지로 공유하기</button></div><div class="row"><button class="go ghost" type="button" id="crcopy">글로 복사하기</button></div></article>` : ''

    out.innerHTML = head + inviteHtml + todayHtml + fillHtml + oneLine + roleHtml + roomHtml + cta + share + add

    const gv = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement).value.trim()
    document.getElementById('crgo')?.addEventListener('click', () => {
      const err = document.getElementById('crerr')!
      const name = gv('crn'), b = gv('crb'), t = gv('crt')
      if (!(document.getElementById('crc') as HTMLInputElement).checked) { err.textContent = '동의에 체크해 주세요.'; return }
      if (!/^\d{8}$/.test(b)) { err.textContent = '생년월일을 숫자 8자리로 넣어주세요. 예: 19960315'; return }
      const y = +b.slice(0, 4), m = +b.slice(4, 6), dd = +b.slice(6, 8)
      const dt = new Date(y, m - 1, dd)
      if (y < 1920 || y > new Date().getFullYear() || dt.getMonth() !== m - 1 || dt.getDate() !== dd) { err.textContent = '없는 날짜예요. 다시 확인해 주세요.'; return }
      let hh = 12, mm = 0, unk = true
      if (t) { if (!/^\d{4}$/.test(t) || +t.slice(0, 2) > 23 || +t.slice(2) > 59) { err.textContent = '시간은 24시간제 4자리로 넣어주세요. 예: 0930'; return }; hh = +t.slice(0, 2); mm = +t.slice(2); unk = false }
      const gender = gv('crg') as 'M' | 'F'
      const list = d.friends().slice()
      list.push({ id: Date.now().toString(36), name: name || `친구 ${list.length + 1}`, rel: '친구', p: { y, m, d: dd, hh, mm, gender, unk, lat: d.lat, lon: d.lon, place: '' } })
      d.save(list.slice(-MAX))
      draw()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
    document.getElementById('crmk')?.addEventListener('click', async () => {
      const msg = document.getElementById('crinvmsg')!; msg.textContent = '링크 만드는 중…'
      const res = await api<Room & { error?: string }>({ op: 'create', title: `${d.me.name || '나'}님의 무리` })
      if (!res.ok) { msg.textContent = '지금은 링크를 만들 수 없어요. 잠시 뒤에 다시 시도해 주세요.'; return }
      try { localStorage.setItem(ROOM_KEY, JSON.stringify({ slug: res.data.slug, key: res.data.key })) } catch { /* 저장 못 하면 이 화면에서만 */ }
      inviteMsg = ''; draw(); void sync()
    })
    document.getElementById('crsend')?.addEventListener('click', async () => {
      const r = loadRoom(); if (!r) return
      const msg = document.getElementById('crinvmsg')!
      const text = `${d.me.name || '나'}님이 우리 무리 지도에 초대했어요. 이름이랑 생일만 넣으면 “이 무리에서 나는 뭐야?”가 바로 나와요 👇`
      if (navigator.share) { try { await navigator.share({ title: '우리 무리 지도', text, url: link(r) }); return } catch { /* 취소 */ } }
      try { await navigator.clipboard.writeText(text + '\n' + link(r)); msg.textContent = '링크를 복사했어요. 단톡방에 붙여넣어 보세요.' } catch { (document.getElementById('crlink') as HTMLInputElement)?.select(); msg.textContent = '링크를 길게 눌러 복사해 주세요.' }
    })
    document.getElementById('crrefresh')?.addEventListener('click', async () => { remoteSig = ''; document.getElementById('crinvmsg')!.textContent = '불러오는 중…'; await sync(); const m = document.getElementById('crinvmsg'); if (m) m.textContent = `초대로 들어온 친구 ${remote.length}명` })
    out.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => d.go(b.dataset.go!)))
    out.querySelectorAll<HTMLElement>('[data-del]').forEach((b) => b.addEventListener('click', () => {
      const f = all().find((q) => q.id === b.dataset.del)
      if (!f || !confirm(`${f.name}님을 무리에서 지울까요?`)) return
      if (f.id.startsWith('r_')) {
        const r = loadRoom(); if (r) void api({ op: 'remove', slug: r.slug, key: r.key, id: f.id.slice(2) }).then(() => { remote = remote.filter((q) => q.id !== f.id); remoteSig = ''; draw() })
        return
      }
      d.save(d.friends().filter((q) => q.id !== b.dataset.del)); draw()
    }))

    const summary = () => {
      const L = [`🗺️ ${me.name}님의 무리 지도 · ${st.title}`, '']
      room.roles.forEach((r) => L.push(`${ROLES[r.role].emoji} ${r.person.name} — ${roleName(r.role)}`))
      L.push('', room.verdict, '', '너는 우리 무리에서 뭐야? 👉 saju.feedbuddi.com')
      return L.join('\n')
    }
    document.getElementById('crcopy')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(summary()); alert('복사했어요. 단톡방에 붙여넣어 보세요.') } catch { prompt('아래 글을 복사하세요', summary()) }
    })
    document.getElementById('crshare')?.addEventListener('click', async () => {
      const blob = await makeCrewCard(room, me.name, st.title)
      const file = new File([blob], 'muri-map.png', { type: 'image/png' })
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
      if (nav.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: '너는 우리 무리에서 뭐야? saju.feedbuddi.com' }); return } catch { /* 취소 */ } }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'muri-map.png'; a.click()
    })
  }
  draw()
  void sync()
}

/** 공유 이미지: 방 한줄평과 각자의 역할을 한 장에 */
async function makeCrewCard(room: ReturnType<typeof analyzeRoom>, who: string, title: string): Promise<Blob> {
  const W = 1080, rows = room.roles.length
  const H = Math.min(1920, 520 + rows * 120 + 260)
  const imgs = await Promise.all(room.roles.map((r) => new Promise<HTMLImageElement | null>((res) => { const u = pic(r.person); if (!u) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = u })))
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d')!
  x.fillStyle = '#f8f4ea'; x.fillRect(0, 0, W, H)
  x.fillStyle = '#7a6f5d'; x.font = '600 34px sans-serif'; x.fillText('우리 무리 지도', 80, 110)
  x.fillStyle = '#26221b'; x.font = '800 66px sans-serif'; x.fillText(`${who}님 무리 · ${title}`.slice(0, 20), 80, 200)
  x.font = '500 34px sans-serif'; x.fillStyle = '#4d4639'
  const wrap = (t: string, y: number, w: number, lh: number) => { let line = ''; let yy = y; for (const ch of t) { line += ch; if (x.measureText(line).width > w) { x.fillText(line, 80, yy); line = ''; yy += lh } } if (line) { x.fillText(line, 80, yy); yy += lh } return yy }
  let y = wrap(room.verdict, 270, W - 160, 50) + 30
  x.strokeStyle = '#cfc6b2'; x.lineWidth = 2; x.beginPath(); x.moveTo(80, y); x.lineTo(W - 80, y); x.stroke(); y += 60
  room.roles.forEach((r, i) => {
    const im = imgs[i]; if (im) x.drawImage(im, 80, y - 62, 90, 90)
    x.font = '700 44px sans-serif'; x.fillStyle = '#26221b'; x.fillText(`${ROLES[r.role].emoji} ${r.person.name}`.slice(0, 12), 190, y)
    x.font = '500 38px sans-serif'; x.fillStyle = '#8a4b2d'; x.fillText(roleName(r.role).slice(0, 14), 620, y)
    y += 100
  })
  x.font = '600 32px sans-serif'; x.fillStyle = '#7a6f5d'; x.fillText('너는 우리 무리에서 뭐야?  saju.feedbuddi.com', 80, H - 70)
  return await new Promise((res) => c.toBlob((b) => res(b!), 'image/png'))
}
void EL_DOES
