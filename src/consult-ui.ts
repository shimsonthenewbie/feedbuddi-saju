import { CRISIS_TEXT, isCrisis } from './i18n/consult/worry'
import type { SajuResult } from './engine/types'
import { analyze, analysisText } from './myeongri'
import { art, catArt } from './art'
import { ASK_CATS, consultCalc, type AskCat } from './myeongri/consult'
import { composeConsult, consultPool } from './i18n/consult'
import { aiConsentHtml, aiConsentOk, looksSensitive, showSensitive } from './ai-consent'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const ICON: Record<string, string> = { now: '今', answer: '✦', why: '據', you: '我', timeline: '時', event: '日', do: '行', care: '慎', close: '語' }

const ticket = () => { try { return localStorage.getItem('fb-saju-ticket') || '' } catch { return '' } }

export function mountAsk(box: HTMLElement, lang: string, r: SajuResult) {
  const t = consultPool(lang)
  let cat: AskCat | null = null
  let q = ''
  let date = ''
  let aiOk = false

  const form = () => {
    box.innerHTML = `
    <section class="card ask">
      <h2>${esc(t.ui.title)}</h2>
      <p class="meta">${esc(t.ui.sub)}</p>
      <h3>${esc(t.ui.catTitle)}</h3>
      <div class="chips" role="radiogroup" aria-label="${esc(t.ui.catTitle)}">${ASK_CATS.map((k) => `<button type="button" class="chip${cat === k ? ' on' : ''}" data-k="${k}" role="radio" aria-checked="${cat === k}">${esc(t.cats[k])}</button>`).join('')}</div>
      <h3>${esc(t.ui.qTitle)}</h3>
      <textarea id="q" maxlength="300" rows="4" placeholder="${esc(t.ui.qPh)}">${esc(q)}</textarea>
      <div class="cnt"><span id="cnt">${q.length}</span>/300</div>
      <label for="d">${esc(t.ui.dTitle)}</label>
      <input type="date" id="d" value="${esc(date)}">
      <p class="note">${esc(t.ui.dHint)}</p>
      ${ticket() ? aiConsentHtml(lang, true) : ''}
      <button class="go" id="go" type="button">${esc(t.ui.go)}</button>
    </section>`
    const go = box.querySelector<HTMLButtonElement>('#go')!
    const sync = () => {
      const bad = !!ticket() && aiConsentOk(box) && looksSensitive(q)
      showSensitive(box, bad)
      go.disabled = !(cat && q.trim().length >= 2) || bad
    }
    sync()
    box.querySelectorAll<HTMLButtonElement>('.chip').forEach((b) => (b.onclick = () => {
      cat = b.dataset.k as AskCat
      box.querySelectorAll('.chip').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)) })
      sync()
    }))
    const ta = box.querySelector<HTMLTextAreaElement>('#q')!
    ta.oninput = () => { q = ta.value; box.querySelector('#cnt')!.textContent = String(q.length); sync() }
    box.querySelectorAll<HTMLInputElement>('.aiconsent input').forEach((i) => (i.onchange = () => { aiOk = aiConsentOk(box); sync() }))
    box.querySelector<HTMLInputElement>('#d')!.onchange = (e) => { date = (e.target as HTMLInputElement).value }
    go.onclick = loading
  }

  const loading = () => {
    if (lang === 'ko' && isCrisis(q)) {
      box.innerHTML = `<section class="card"><h2>먼저 드리고 싶은 말</h2>${CRISIS_TEXT.map((p) => `<p class="dbody">${esc(p)}</p>`).join('')}<a class="go" href="tel:109">109에 전화하기</a><button class="go ghost" id="again" type="button">${esc(t.ui.again)}</button></section>`
      box.querySelector<HTMLButtonElement>('#again')!.onclick = () => { cat = null; q = ''; date = ''; form() }
      return
    }
    let i = 0
    const tip = () => `<p class="tip"><b>${esc(t.tips.title)}</b><br>${esc(t.tips.items[i % t.tips.items.length])}</p>`
    box.innerHTML = `<section class="card wait" aria-live="polite"><div class="ring" aria-hidden="true"><img src="${art('dragon-think')}" alt="" width="84" height="84"></div><h2>${esc(t.ui.loading)}</h2><p class="meta">${esc(t.ui.loadingSub)}</p><div id="tip">${tip()}</div></section>`
    const timer = setInterval(() => { i++; const el = box.querySelector('#tip'); if (el) el.innerHTML = tip() }, 1800)
    const t0 = Date.now()
    fetchCards().then((cards) => {
      const wait = Math.max(0, 3600 - (Date.now() - t0))
      setTimeout(() => { clearInterval(timer); result(cards) }, wait)
    })
  }

  type Card = ReturnType<typeof composeConsult>[number]
  /** 엔진이 만든 초안 카드 → 서버(AI)가 다시 쓰기. 실패하면 초안 그대로. */
  const fetchCards = async (): Promise<Card[]> => {
    const a = analyze(r)
    const ev = date ? new Date(date + 'T12:00:00') : null
    const calc = consultCalc(r, a, cat!, new Date(), 12, ev)
    let seed = 0
    for (const ch of q + date + cat) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
    const draft = composeConsult(calc, a, lang, seed, r, q)
    // 질문권이 없거나 확인란에 체크하지 않으면 서버로 아무것도 보내지 않고 기본 풀이만 보여 준다.
    if (!ticket() || !aiOk || looksSensitive(q)) return draft
    try {
      const res = await fetch('/api/ask', {
        method: 'POST', headers: { 'content-type': 'application/json', ...(ticket() ? { authorization: `Bearer ${ticket()}` } : {}) },
        body: JSON.stringify({ lang, cat, question: q, date, facts: analysisText(a).slice(0, 7000), cards: draft }),
      })
      if (!res.ok) return draft
      const data = await res.json()
      if (data.mode === 'ai') { try { localStorage.removeItem('fb-saju-ticket') } catch { /* 사용한 질문권은 지운다 */ } }
      return Array.isArray(data.cards) ? (data.cards as Card[]) : draft
    } catch {
      return draft
    }
  }

  const result = (cards: Card[]) => {
    box.innerHTML = `
    <img class="cbanner" src="${catArt(cat!)}" alt="" width="520" height="260">
    <div class="bubble me"><small>${esc(t.ui.mine)} · ${esc(t.cats[cat!])}</small>${esc(q)}</div>
    ${cards.map((c, idx) => `<article class="rcard ${c.kind}${idx === 0 ? ' lead' : ''}"><h3><span class="ri">${ICON[c.kind]}</span>${esc(c.title)}</h3>${c.paras.map((p) => `<p>${esc(p)}</p>`).join('')}${c.list ? `<ul>${c.list.map((l) => (l.startsWith('#') ? `<li class="lh">${esc(l.slice(1))}</li>` : `<li>${esc(l)}</li>`)).join('')}</ul>` : ''}</article>`).join('')}
    <article class="card fit"><h3>${esc(t.ui.fit)}</h3><div class="row"><button class="chip" data-f="y" type="button">${esc(t.ui.fitYes)}</button><button class="chip" data-f="n" type="button">${esc(t.ui.fitNo)}</button></div><p class="ok" id="thx" role="status"></p></article>
    <p class="note demo">${esc(t.ui.demo)}</p>
    ${cat === 'money' ? `<p class="note warn"><b>${esc(t.ui.moneyWarn)}</b></p>` : ''}
    <p class="note">${esc(t.ui.disclaimer)} ${esc(t.ui.school)}</p>
    <button class="go ghost" id="again" type="button">${esc(t.ui.again)}</button>`
    box.querySelectorAll<HTMLButtonElement>('[data-f]').forEach((b) => (b.onclick = () => { box.querySelector('#thx')!.textContent = t.ui.thanks }))
    box.querySelector<HTMLButtonElement>('#again')!.onclick = () => { cat = null; q = ''; date = ''; form() }
    box.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  form()
}
