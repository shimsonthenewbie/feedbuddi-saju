/** 초대 링크(?crew=방코드)로 들어온 친구가 보는 화면: 이름·생일만 넣으면 바로 내 결과가 나오고, 마지막에 '나도 만들기'로 이어진다. */
import type { SajuResult } from './engine/types'
import { personOf, roleScores, ROLES, MALE_ROLES, FEMALE_ROLES, EL_EMOJI, EL_KO, EL_DOES, type RoleKey } from './crew'
import type { CrewProfile } from './crew-ui'

export interface JoinDeps {
  root: HTMLElement
  resultOf: (p: CrewProfile) => SajuResult
  esc: (s: string) => string
  lat: number
  lon: number
  home: () => void
}
const ANIMAL: Record<string, string> = { 子: 'rat', 丑: 'ox', 寅: 'tiger', 卯: 'rabbit', 辰: 'dragon', 巳: 'snake', 午: 'horse', 未: 'sheep', 申: 'monkey', 酉: 'rooster', 戌: 'dog', 亥: 'pig' }

async function api<T = any>(body: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: T }> {
  try {
    const r = await fetch('/api/crew', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    return { ok: r.ok, status: r.status, data: (await r.json().catch(() => ({}))) as T }
  } catch { return { ok: false, status: 0, data: {} as T } }
}

export async function showCrewJoin(slug: string, d: JoinDeps) {
  const { root, esc } = d
  root.innerHTML = `<main class="crjoin"><p class="note">초대장 확인 중…</p></main>`
  const info = await api<{ title: string; count: number; max: number; error?: string }>({ op: 'info', slug })
  if (!info.ok) {
    root.innerHTML = `<main class="crjoin"><h1>초대장을 찾을 수 없어요</h1><p class="note">${info.status === 404 ? '링크가 잘못됐거나 지워진 무리예요.' : '잠시 뒤에 다시 시도해 주세요.'}</p><button class="go" id="crhome">용용사주 구경하기</button></main>`
    document.getElementById('crhome')?.addEventListener('click', d.home)
    return
  }
  const full = info.data.count >= info.data.max
  root.innerHTML = `<main class="crjoin">
    <p class="crsub">우리 무리 지도 초대</p>
    <h1>${esc(info.data.title)}에 초대받았어요</h1>
    <p class="dbody">지금 ${info.data.count}명이 모였어요. 이름과 생일만 넣으면 <b>이 무리에서 내가 어떤 사람인지</b> 바로 알려드려요.</p>
    ${full ? '<p class="note">이 무리는 이미 가득 찼어요(최대 12명).</p>' : `
    <div class="row"><label class="lbl" for="jn">이름 또는 별명</label><input id="jn" maxlength="10" placeholder="예: 민수"></div>
    <div class="row"><label class="lbl" for="jb">생년월일 8자리 (양력)</label><input id="jb" inputmode="numeric" maxlength="8" placeholder="예: 19960315"></div>
    <div class="row"><label class="lbl" for="jt">태어난 시 (모르면 비워두기)</label><input id="jt" inputmode="numeric" maxlength="4" placeholder="예: 0930"></div>
    <div class="row"><label class="lbl" for="jg">성별</label><select id="jg"><option value="M">남</option><option value="F">여</option></select></div>
    <label class="crconsent"><input type="checkbox" id="jc"> 만 14세 이상이고, 내 이름(별명)·생년월일시·성별을 서버에 저장해 이 무리 지도를 만드는 데 쓰는 것에 동의해요. 지도 계산을 위해 이 정보가 방장의 기기로 전달돼요. 90일 동안 새로 들어온 친구가 없으면 자동으로 지워지고, 그 전에도 방장에게 빼달라고 할 수 있어요.</label>
    <p class="note" id="jerr" role="alert"></p>
    <button class="go" id="jgo" type="button">무리에 들어가기</button>`}
  </main>`
  document.getElementById('jgo')?.addEventListener('click', async () => {
    const err = document.getElementById('jerr')!
    const gv = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement).value.trim()
    const b = gv('jb'), t = gv('jt')
    if (!(document.getElementById('jc') as HTMLInputElement).checked) { err.textContent = '동의에 체크해 주세요.'; return }
    if (!/^\d{8}$/.test(b)) { err.textContent = '생년월일을 숫자 8자리로 넣어주세요. 예: 19960315'; return }
    const y = +b.slice(0, 4), m = +b.slice(4, 6), dd = +b.slice(6, 8)
    const dt = new Date(y, m - 1, dd)
    if (y < 1920 || y > new Date().getFullYear() || dt.getMonth() !== m - 1 || dt.getDate() !== dd) { err.textContent = '없는 날짜예요. 다시 확인해 주세요.'; return }
    let hh = 12, mm = 0, unk = true
    if (t) { if (!/^\d{4}$/.test(t) || +t.slice(0, 2) > 23 || +t.slice(2) > 59) { err.textContent = '시간은 24시간제 4자리로 넣어주세요. 예: 0930'; return }; hh = +t.slice(0, 2); mm = +t.slice(2); unk = false }
    const gender = gv('jg') as 'M' | 'F'
    const name = gv('jn') || '친구'
    const btn = document.getElementById('jgo') as HTMLButtonElement
    btn.disabled = true; err.textContent = ''
    const r = await api({ op: 'join', slug, name, y, m, d: dd, hh, mm, unk, gender, consent: true })
    if (!r.ok) { btn.disabled = false; err.textContent = r.status === 409 ? '이 무리는 이미 가득 찼어요.' : '잠시 뒤에 다시 시도해 주세요.'; return }
    const prof: CrewProfile = { y, m, d: dd, hh, mm, gender, unk, lat: d.lat, lon: d.lon, place: '' }
    done(name, prof, info.data.title)
  })

  function done(name: string, prof: CrewProfile, title: string) {
    const p = personOf('me', name, prof.gender, d.resultOf(prof))
    const scores = roleScores(p.a, prof.gender === 'M') as Partial<Record<RoleKey, number>>
    const keys = (Object.keys(scores) as RoleKey[]).sort((x, y) => scores[y]! - scores[x]!)
    const def = ROLES[keys[0]]
    const own = (prof.gender === 'M' ? MALE_ROLES : FEMALE_ROLES).length
    const animal = ANIMAL[p.r.pillars[3].pillar.branch]
    const need = p.a.yongsin.primary
    root.innerHTML = `<main class="crjoin">
      <p class="crsub">${esc(title)}에 들어왔어요</p>
      <h1>${esc(name)}님은 무리 안에서<br>${def.emoji} ${esc(def.name)}</h1>
      ${animal ? `<img class="crbig" src="/char/${animal}-base.png" alt="" width="160" height="160">` : ''}
      <p class="lead">${esc(def.line)}</p>
      <p class="crtrap">${esc(def.trap)}</p>
      <p class="note">${EL_EMOJI[need]} ${esc(name)}님에게 가장 필요한 건 ${EL_KO[need]} 기운이에요. ${EL_DOES[need]} 친구가 곁에 있으면 힘이 나요. (역할 ${own}가지 중 하나로 보면, 방 안의 다른 사람과 겹치지 않게 방장 화면에서 최종 배정돼요.)</p>
      <p class="dbody">방장이 지도를 열면 ${esc(name)}님이 이 무리에서 누구와 잘 맞는지도 나와요.</p>
      <button class="go" id="jmine" type="button">나도 우리 무리 지도 만들기</button>
      <button class="go ghost" id="jhome" type="button">용용사주 둘러보기</button>
    </main>`
    document.getElementById('jmine')?.addEventListener('click', () => { history.replaceState(null, '', location.pathname + '?go=crew'); location.reload() })
    document.getElementById('jhome')?.addEventListener('click', d.home)
  }
}
