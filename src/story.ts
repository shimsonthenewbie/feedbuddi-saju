/** 내 사주 이야기: 안내 캐릭터가 한 장씩 말해 주는 슬라이드. 계산된 값만 쓰고, 마지막 장에서 상세 풀이로 연결한다.
 *  참고한 흐름: 표지 → 인사 → 여덟 글자 → 오행 → 강약 → 필요한 기운 → 고민 입력 → 더 깊은 풀이 안내. */
import type { SajuResult, Element } from './engine/types'
import type { Analysis } from './myeongri'
import { zxImg, animalOfYear, ZX_ANIMALS, type ZxExpr } from './zx'

const EL_ANIMALS: Record<Element, string[]> = { tree: ['tiger', 'rabbit'], fire: ['horse', 'snake'], earth: ['ox', 'dragon', 'sheep', 'dog'], metal: ['monkey', 'rooster'], water: ['rat', 'pig'] }

export interface StoryInput {
  name: string
  r: SajuResult
  a: Analysis
  onDetail: () => void
  onAsk: () => void
}

const EL_KO: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const EL_HAN: Record<Element, string> = { tree: '목', fire: '화', earth: '토', metal: '금', water: '수' }
const EL_ORDER: Element[] = ['tree', 'fire', 'earth', 'metal', 'water']
const EL_COLOR: Record<Element, string> = { tree: '#7f9a82', fire: '#cf5f46', earth: '#e2bd62', metal: '#cfc8b6', water: '#56728c' }
const EL_TRAIT: Record<Element, string> = {
  tree: '새롭게 시작하고 성장하는 힘',
  fire: '열정적으로 표현하는 힘',
  earth: '중심을 잡고 포용하는 힘',
  metal: '정리하고 결단하는 힘',
  water: '유연하게 생각하는 지혜의 힘',
}
const EL_HABIT: Record<Element, { color: string; habit: string }> = {
  tree: { color: '초록·연두', habit: '식물 곁에서 쉬기, 가볍게 산책하기' },
  fire: { color: '붉은 계열', habit: '햇볕 쬐기, 몸을 따뜻하게 하는 운동하기' },
  earth: { color: '노랑·베이지', habit: '식사·수면 시간을 일정하게 유지하기' },
  metal: { color: '흰색·은회색', habit: '책상과 가방 정리하기, 할 일 줄이기' },
  water: { color: '남색·검정', habit: '물 자주 마시기, 혼자 쉬는 시간 만들기' },
}
const STRENGTH_TEXT: Record<string, string> = {
  극신약: '외부 상황이나 주변 사람의 영향을 크게 느끼기 쉬워요. 도움을 받을 수 있는 사람과 환경을 먼저 챙기는 것이 좋아요.',
  신약: '모든 일을 혼자 감당하면 지치기 쉬워요. 일을 나누고 쉴 시간을 미리 확보하면 꾸준히 힘을 낼 수 있어요.',
  중화: '기운이 한쪽으로 크게 치우치지 않은 편이에요. 상황에 따라 나아갈 때와 물러설 때를 판단하기 좋아요.',
  신강: '밀고 나가는 힘이 충분한 편이에요. 그만큼 고집이 세 보이거나 혼자 결정하기 쉬워요. 다른 사람의 의견을 한 번 더 듣는 습관이 도움이 돼요.',
  극신강: '에너지가 넘치는 편이에요. 힘을 쓸 방향이 없으면 주변과 부딪히기 쉬워요. 에너지를 집중할 목표를 분명히 정해 보세요.',
}
const LEVELS = ['극신약', '신약', '중화', '신강', '극신강']
const REPORT_STEPS = ['지금 상황 진단', '타고난 구조', '평생 총운', '금전운', '직업운', '연애운', '결혼운', '건강운', '인간관계·가족', '10년 단위의 큰 흐름', '올해부터 이어지는 해마다의 흐름', '인생의 위기와 기회 타이밍', '이동수·해외운과 개운법', '현실 조언']
const CONCERN_KEY = 'yy3_concern'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

interface Ch { an: string; pose: ZxExpr; x: number; y: number; w: number }
interface Slide { bg: number; title: string; lines: string[]; chars: Ch[]; over?: string; extra?: string; cta?: 'next' | 'concern' | 'final' }

const TIP_STRENGTH: Record<string, string> = {
  극신약: '주변의 영향을 크게 느끼기 쉬워. 도움 받을 수 있는 사람과 환경을 먼저 챙기면 좋아.',
  신약: '혼자 다 감당하면 지치기 쉬워. 일을 나누고 쉴 시간을 미리 정해 두면 꾸준히 힘을 낼 수 있어.',
  중화: '기운이 한쪽으로 크게 치우치지 않았어. 나아갈 때와 물러설 때를 판단하기 좋은 편이야.',
  신강: '밀고 나가는 힘이 충분해. 대신 혼자 결정하기 쉬우니, 다른 사람 의견을 한 번 더 들으면 좋아.',
  극신강: '에너지가 넘치는 편이야. 쓸 방향이 없으면 부딪히기 쉬우니, 집중할 목표를 정해 보자.',
}
const EL_LINE: Record<Element, string> = {
  tree: '새로운 가능성을 발견하고 성장하려는 사람이야.',
  fire: '마음을 열정적으로 표현하고 분위기를 밝히는 사람이야.',
  earth: '중심을 잡고 주변을 넉넉하게 품어 주는 사람이야.',
  metal: '정리하고 결단해서 일을 끝까지 해내는 사람이야.',
  water: '유연하게 생각하고 흐름을 읽는 지혜로운 사람이야.',
}

function buildSlides(inp: StoryInput, concern: string): Slide[] {
  const { name, r, a } = inp
  const unk = !!r.input.unknownTime
  const elOfStem = (ch: string): Element | null => {
    const m: Record<string, Element> = { 甲: 'tree', 乙: 'tree', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water' }
    return m[ch] ?? null
  }
  const elOfBranch = (ch: string): Element | null => {
    const m: Record<string, Element> = { 寅: 'tree', 卯: 'tree', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal', 亥: 'water', 子: 'water' }
    return m[ch] ?? null
  }
  // 컷3: 나무패 8개 위에 글자 얹기 (위 줄 천간, 아래 줄 지지)
  const TX = [29.5, 43, 56.5, 69.5]
  const tile = (ch: string, e: Element | null, hide: boolean, x: number, y: number, mine: boolean) =>
    `<div class="sctile${mine ? ' me' : ''}" style="left:${x}%;top:${y}%;--c:${e ? EL_COLOR[e] : '#bbb'}">${hide ? '?' : esc(ch)}</div>`
  const tiles = r.pillars.map((p, i) => {
    const hide = unk && i === 0
    return tile(p.pillar.stem, elOfStem(p.pillar.stem), hide, TX[i], 30, i === 1) + tile(p.pillar.branch, elOfBranch(p.pillar.branch), hide, TX[i], 45, false)
  }).join('') + `<div class="sctag" style="left:${TX[1]}%;top:20%">나</div>`

  const total = EL_ORDER.reduce((s, e) => s + (a.elements[e] ?? 0), 0) || 1
  const pct = (e: Element) => Math.round(((a.elements[e] ?? 0) / total) * 100)
  const miss = a.elementStatus.missing.concat(a.elementStatus.lack.filter((e) => !a.elementStatus.missing.includes(e)))
  const exc = a.elementStatus.excess
  const elLine = (list: Element[]) => list.map((e) => EL_KO[e]).join('·')
  const balanceSay = (miss.length ? `${elLine(miss)} 기운은 비어 있거나 적은 편이고` : '비어 있는 기운은 크게 없고') + (exc.length ? `, ${elLine(exc)} 기운은 많은 편이야.` : ', 한쪽으로 크게 쏠린 기운도 없어.')

  const lv = a.strength.label
  const gauge = `<div class="scg5">${LEVELS.map((l) => `<span class="${l === lv ? 'on' : ''}">${l}</span>`).join('')}</div>`

  const y = a.yongsin.primary; const hs = a.yongsin.heesin
  const dayEl = a.dayElement
  const mine = ZX_ANIMALS[Math.max(0, ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'].indexOf(r.pillars[3].pillar.branch))] ?? animalOfYear(r.input.year)
  const dayAn = EL_ANIMALS[dayEl][0]; const needAn = EL_ANIMALS[y][0]; const helpAn = EL_ANIMALS[hs][0]
  const n = esc(name)
  const concernBox = `<div class="stin"><textarea id="stcon" maxlength="400" rows="4" placeholder="예: 이직 준비와 지금 직장 유지 중 무엇을 먼저 할지">${esc(concern)}</textarea><div class="stcnt"><span>본인의 사주를 기준으로만 풀이해요.</span><em id="stcn">${concern.length}/400</em></div></div>`
  const toc = `<ol class="stt">${REPORT_STEPS.map((t) => `<li>${t}</li>`).join('')}</ol>`
  const me = (pose: ZxExpr, x = 50, w = 34): Ch => ({ an: mine, pose, x, y: 98, w })
  const BX = [15, 31.5, 48, 64.5, 83]; const BY = [42, 37, 33, 29, 24]
  const blocks: Ch[] = EL_ORDER.map((e, k) => ({ an: EL_ANIMALS[e][0], pose: 'base' as ZxExpr, x: BX[k], y: BY[k] + 1, w: 15 }))
  const blockPct = EL_ORDER.map((e, k) => `<div class="scpct" style="left:${BX[k]}%;top:${BY[k] + 6}%">${pct(e)}%</div>`).join('')

  const concernEnd = concern ? `적어 준 고민은 ‘내 고민 풀이’에서 이어서 답해 줄게.` : '고민을 적어 두면 거기에 맞춰 더 구체적으로 풀어 줄게.'

  return [
    { bg: 1, title: '세상에 하나뿐인 이야기', lines: [`${n}님의 사주 이야기`, '태어난 순간부터 시작된 너만의 이야기야.'], chars: [me('bright')], cta: 'next' },
    { bg: 2, title: '내가 쉽게 알려줄게!', lines: ['사주가 어렵게 느껴졌지?', '오늘은 내가 쉬운 말로 알려줄게!'], chars: [me('joy')], cta: 'next' },
    { bg: 3, title: '태어난 순간의 여덟 글자', lines: ['태어난 순간은 여덟 글자로 표현할 수 있어.', unk ? '태어난 시간을 몰라도 괜찮아. 여섯 글자부터 살펴보자!' : '‘나’ 아래 두 글자가 너를, 나머지는 주변 기운을 나타내.'], chars: [me('read')], over: tiles, cta: 'next' },
    { bg: 4, title: '나는 어떤 기운을 가진 사람일까?', lines: [`너를 나타내는 건 ‘${EL_KO[dayEl]}’의 기운이야.`, EL_LINE[dayEl]], chars: [{ an: dayAn, pose: 'crystal', x: 50, y: 98, w: 34 }], over: `<div class="scball" style="--c:${EL_COLOR[dayEl]}"><b>${EL_KO[dayEl]}</b></div>`, cta: 'next' },
    { bg: 5, title: '내 안에 사는 다섯 가지 기운', lines: ['네 안에는 다섯 가지 기운이 함께 살고 있어.', balanceSay], chars: [...blocks, me('stars', 50, 26)], over: blockPct, cta: 'next' },
    { bg: 6, title: '내 에너지의 균형은?', lines: [`네 에너지는 ‘${lv}’ 쪽이야.`, TIP_STRENGTH[lv] ?? ''], chars: [me('think')], over: gauge, cta: 'next' },
    { bg: 7, title: '나에게 힘이 되어주는 친구들', lines: [`균형을 잡아 주는 건 ‘${EL_KO[y]}’의 기운, 곁에서 돕는 건 ‘${EL_KO[hs]}’의 기운이야.`, `${EL_HABIT[y].color} 가까이 두기, ${EL_HABIT[y].habit}가 도움이 돼. 참고용으로 가볍게 써 봐.`], chars: [{ an: needAn, pose: 'happy', x: 28, y: 98, w: 30 }, { an: helpAn, pose: 'base', x: 72, y: 98, w: 30 }], over: `<div class="scorb" style="left:28%;top:60%;--c:${EL_COLOR[y]}">${EL_KO[y]}</div><div class="scorb" style="left:72%;top:60%;--c:${EL_COLOR[hs]}">${EL_KO[hs]}</div>`, cta: 'next' },
    { bg: 8, title: '그런데, 지금의 너는 어때?', lines: ['사주는 타고난 지도 같은 거야.', '이제 지금 너의 고민을 별자리처럼 이어 볼까?'], chars: [me('stars', 50, 36)], cta: 'next' },
    { bg: 9, title: '요즘 마음에 걸리는 일이 있어?', lines: ['차 한 잔 하면서 편하게 이야기해 줘.', '건너뛰어도 괜찮아.'], chars: [me('curious', 26, 30)], extra: concernBox, cta: 'concern' },
    { bg: 10, title: '이야기는 이제부터 시작이야', lines: [concernEnd, `구조 전체는 아래 ${REPORT_STEPS.length}가지 순서로 더 깊이 풀어 줄게.`], chars: [me('joy')], extra: toc, cta: 'final' },
  ]
}

export function openStory(inp: StoryInput) {
  if (document.getElementById('story')) return
  let concern = ''
  try { concern = localStorage.getItem(CONCERN_KEY) ?? '' } catch { /* 무시 */ }
  let i = 0
  const wrap = document.createElement('div')
  wrap.id = 'story'; wrap.className = 'story'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '내 사주 이야기')
  document.body.appendChild(wrap)
  const prevOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  const close = () => { document.body.style.overflow = prevOverflow; document.removeEventListener('keydown', onKey); wrap.remove() }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
  document.addEventListener('keydown', onKey)

  const draw = () => {
    const slides = buildSlides(inp, concern)
    const s = slides[i]
    const last = i === slides.length - 1
    const nextBtn = s.cta === 'final'
      ? `<div class="stfin"><button type="button" class="stgo" id="stdet">종합 사주 리포트 보기</button>${concern ? '<button type="button" class="stgo ghost" id="stask">내 고민 풀이 보기</button>' : ''}<button type="button" class="stlink" id="stend">닫기</button></div>`
      : `<button type="button" class="stgo" id="stnext">${s.cta === 'concern' ? '다음' : '다음'}</button>`
    const chs = s.chars.map((c) => zxImg(c.an, c.pose, 'sch', false).replace('<img ', `<img style="left:${c.x}%;top:${c.y}%;width:${c.w}%" `)).join('')
    wrap.innerHTML = `<div class="stbar"><button type="button" class="stx" id="stclose" aria-label="닫기">×</button><div class="stprog" aria-hidden="true"><s style="width:${Math.round(((i + 1) / slides.length) * 100)}%"></s></div><span class="stn2">${i + 1}/${slides.length}</span></div>
    <div class="stpanel sc2" key="${i}"><div class="sc" style="background-image:url(/char/story-${String(s.bg).padStart(2, '0')}.jpg)">${s.over ?? ''}${chs}</div>
    <h3 class="sct">${s.title}</h3>
    <div class="scsay">${s.lines.map((l) => `<p>${l}</p>`).join('')}</div>${s.extra ?? ''}</div>
    <div class="stbtn">${i > 0 && !last ? '<button type="button" class="stgo ghost" id="stprev">이전</button>' : ''}${nextBtn}</div>`
    wrap.querySelector('#stclose')?.addEventListener('click', close)
    wrap.querySelector('#stprev')?.addEventListener('click', () => { i = Math.max(0, i - 1); draw() })
    wrap.querySelector('#stnext')?.addEventListener('click', () => {
      if (s.cta === 'concern') {
        const v = (wrap.querySelector<HTMLTextAreaElement>('#stcon')?.value ?? '').trim()
        concern = v
        try { if (v) localStorage.setItem(CONCERN_KEY, v); else localStorage.removeItem(CONCERN_KEY) } catch { /* 무시 */ }
      }
      i = Math.min(slides.length - 1, i + 1); draw()
    })
    const ta = wrap.querySelector<HTMLTextAreaElement>('#stcon')
    ta?.addEventListener('input', () => { const c = wrap.querySelector('#stcn'); if (c) c.textContent = `${ta.value.length}/400` })
    wrap.querySelector('#stdet')?.addEventListener('click', () => { close(); inp.onDetail() })
    wrap.querySelector('#stask')?.addEventListener('click', () => { close(); inp.onAsk() })
    wrap.querySelector('#stend')?.addEventListener('click', close)
  }
  draw()
}
