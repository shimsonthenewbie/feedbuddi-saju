import type { YearStory } from './year-story'
import { ZX_ANIMALS, animalOfYear, zxImg } from './zx'
import { zodiacOf } from './myeongri/taegil'
import { toNext } from './scene'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const pic = (b: string, e: 'joy' | 'think') => `<figure>${zxImg(ZX_ANIMALS['子丑寅卯辰巳午未申酉戌亥'.indexOf(b)], e, 'yspic')}<figcaption>${zodiacOf(b)}띠</figcaption></figure>`
const head = (n: number, t: string, sub = '') => `<header class="yshd"><i>${n}</i><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div></header>`

export function storyHtml(s: YearStory, who: string, birthYear: number): string {
  let n = 0
  const name = who && who !== '나' ? `${esc(who)}님의 ` : '나의 '
  const html = `<div class="ys">
  <section class="yscover">${zxImg(animalOfYear(birthYear), 'joy', 'yschr')}<p class="ysw">${name}${s.year}년은</p><h1>${esc(s.name)}</h1><p class="yskeys">${s.keys.map((k) => `<span>${esc(k)}</span>`).join('')}</p><p class="ysline">${esc(s.line)}</p></section>
  ${s.last ? `<section class="yssec">${head(++n, '지난해 운세 맞춰 보기', `${s.last.year}년, 이런 일 있지 않으셨어요?`)}<p>${esc(s.last.text)}</p><div class="ysyn" role="group" aria-label="지난해 풀이가 맞았나요"><button type="button" data-yn="y">맞아요</button><button type="button" data-yn="n">달랐어요</button></div><p class="ysans" role="status"></p></section>` : ''}
  <section class="yssec">${head(++n, '올해 내게 들어오는 운')}<ol class="ysev">${s.events.map((e) => `<li class="e-${e.mood}"><span class="yswhen">${esc(e.when)}</span><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></li>`).join('')}</ol></section>
  <section class="yssec">${head(++n, '열두 달 운의 흐름', '궁금한 달 누르기')}
    ${s.peak || s.dip ? `<p class="yspk">${s.peak ? `<button type="button" data-m="${s.peak}">운이 트이는 달 <b>${s.peak}월</b></button>` : ''}${s.dip ? `<button type="button" data-m="${s.dip}" class="d">몸을 낮출 달 <b>${s.dip}월</b></button>` : ''}</p>` : ''}
    <div class="ysbars">${s.months.map((m) => `<button type="button" data-m="${m.m}" class="b-${m.mood}" aria-label="${m.m}월 ${m.label}"><span style="height:${(m.h * 1.4).toFixed(0)}px"></span><em>${m.m}</em></button>`).join('')}</div>
    <p class="yslg"><span class="b-good">좋은 달</span><span class="b-mid">무난한 달</span><span class="b-bad">조심할 달</span></p>
    <div class="ysmon" role="status"></div>
    <details class="ysall"><summary>열두 달 한꺼번에 읽기</summary>${s.months.map((m) => `<p><b>${m.m}월 · ${m.label}</b><br>${esc(m.text)}</p>`).join('')}</details></section>
  <section class="yssec">${head(++n, '올해의 귀인과 멀리할 사람')}
    <div class="ysppl"><div class="a"><small>올해의 귀인</small><h3>${esc(s.ally[0])}</h3><p>${esc(s.ally[1])}</p><div class="yszs">${s.allyZ.map((b) => pic(b, 'joy')).join('')}</div><p class="ysn">내 띠와 잘 맞는 띠</p></div>
    <div class="w"><small>멀리할 사람</small><h3>${esc(s.watch[0])}</h3><p>${esc(s.watch[1])}</p><div class="yszs">${pic(s.watchZ, 'think')}</div><p class="ysn">내 띠와 부딪히기 쉬운 띠</p></div></div>
    <p class="ysn">띠는 재미로 보세요. 이 띠인 사람이 모두 그렇다는 뜻은 아니에요.</p></section>
  <section class="yssec">${head(++n, '궁금한 일 물어보기', '질문을 누르면 답이 열려요')}
    ${s.asks.map((q) => `<details class="ysq"><summary><span>${esc(q.q)}</span><em class="t-${q.tone}">${esc(q.a)}</em></summary>${q.paras.map((p, i) => `<p${i ? '' : ' class="l"'}>${esc(p)}</p>`).join('')}</details>`).join('')}
    <button type="button" class="ysopen">모두 펼치기</button></section>
  <section class="yssec">${head(++n, '복을 부르는 개운법 세 가지', '해낸 것에 표시하기')}<ul class="ystask">${s.tasks.map((t, i) => `<li><label><input type="checkbox" data-t="${i}"><span>${esc(t)}</span></label></li>`).join('')}</ul></section>
  <section class="yssec">${head(++n, '꼭 새겨들을 한마디')}${s.closing.map((p) => `<p>${esc(p)}</p>`).join('')}<button type="button" class="go ysshare">가족에게 보내기</button><p class="ysans ysok" role="status"></p></section></div>`
  return s.next ? toNext(html) : html
}

export function bindStory(root: HTMLElement, s: YearStory, key: string) {
  const mon = root.querySelector('.ysmon')!
  const show = (m: number) => {
    const t = s.months[m - 1]
    root.querySelectorAll<HTMLElement>('.ysbars button').forEach((b) => { const on = +b.dataset.m! === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)) })
    mon.innerHTML = `<h3>${m}월 <i class="gl-${t.mood}">${t.label}</i></h3><p>${esc(s.next ? toNext(t.text) : t.text)}</p>${t.why ? `<p class="ysn">${esc(t.why)}</p>` : ''}`
  }
  root.querySelectorAll<HTMLElement>('[data-m]').forEach((b) => (b.onclick = () => show(+b.dataset.m!)))
  show(s.peak ?? 1)
  root.querySelectorAll<HTMLElement>('[data-yn]').forEach((b) => (b.onclick = () => {
    root.querySelectorAll('[data-yn]').forEach((x) => x.classList.toggle('on', x === b))
    root.querySelector('.ysyn + .ysans')!.textContent = b.dataset.yn === 'y' ? '지난해에는 그 운이 그런 모습으로 찾아왔군요. 그럼 올해는 어떤 운이 들어오는지 이어서 짚어 드릴게요.' : '짚은 대목이 실제로 겪으신 일과는 달랐군요. 태어난 시간이 다르면 풀이도 달라지니 생시부터 한번 확인해 보세요. 생시가 맞다면 올해 풀이도 가볍게 참고만 하세요.'
  }))
  const op = root.querySelector<HTMLElement>('.ysopen')!
  op.onclick = () => { const ds = [...root.querySelectorAll<HTMLDetailsElement>('.ysq')], open = ds.some((d) => !d.open); ds.forEach((d) => (d.open = open)); op.textContent = open ? '모두 접기' : '모두 펼치기' }
  let done: number[] = []
  try { done = JSON.parse(localStorage.getItem(key) ?? '[]') } catch { /* 저장소를 못 쓰면 표시만 한다 */ }
  root.querySelectorAll<HTMLInputElement>('[data-t]').forEach((c) => {
    const i = +c.dataset.t!; c.checked = done.includes(i)
    c.onchange = () => { done = c.checked ? [...done, i] : done.filter((x) => x !== i); try { localStorage.setItem(key, JSON.stringify(done)) } catch { /* 무시 */ } }
  })
  root.querySelector<HTMLElement>('.ysshare')!.onclick = async () => {
    const text = `나의 ${s.year}년은 ‘${s.name}’\n${s.keys.map((k) => '#' + k.replace(/ /g, '')).join(' ')}\n너의 ${s.year}년은 어떤 해야?`, url = 'https://saju.feedbuddi.com/#newyear'
    if (navigator.share) { try { await navigator.share({ text, url }) } catch { /* 취소 */ } return }
    const ok = root.querySelector('.ysok')!
    try { await navigator.clipboard.writeText(`${text}\n${url}`); ok.textContent = '복사했어요. 대화방에 붙여 넣으세요.' } catch { ok.textContent = '이 브라우저에서는 복사할 수 없어요.' }
  }
}
