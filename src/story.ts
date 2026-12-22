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

interface Slide { visual: string; say: string; cta?: 'next' | 'concern' | 'final'; who: string; pose: ZxExpr }

function buildSlides(inp: StoryInput, concern: string): Slide[] {
  const { name, r, a } = inp
  const unk = !!r.input.unknownTime
  const labels = ['시', '일', '월', '년']
  const elOfStem = (ch: string): Element | null => {
    const m: Record<string, Element> = { 甲: 'tree', 乙: 'tree', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water' }
    return m[ch] ?? null
  }
  const elOfBranch = (ch: string): Element | null => {
    const m: Record<string, Element> = { 寅: 'tree', 卯: 'tree', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal', 亥: 'water', 子: 'water' }
    return m[ch] ?? null
  }
  const cell = (ch: string, e: Element | null, hide: boolean) => `<div class="stc" style="--c:${e ? EL_COLOR[e] : '#ddd'}">${hide ? '?' : esc(ch)}</div>`
  const pillars = `<div class="stp">${r.pillars.map((p, i) => {
    const hide = unk && i === 0
    return `<div class="stcol ${i === 1 ? 'me' : ''}"><i>${labels[i]}</i>${cell(p.pillar.stem, elOfStem(p.pillar.stem), hide)}${cell(p.pillar.branch, elOfBranch(p.pillar.branch), hide)}${i === 1 ? '<b>나</b>' : ''}</div>`
  }).join('')}</div>`

  const total = EL_ORDER.reduce((s, e) => s + (a.elements[e] ?? 0), 0) || 1
  const pct = (e: Element) => Math.round(((a.elements[e] ?? 0) / total) * 100)
  const bars = `<div class="stb">${EL_ORDER.map((e) => `<div class="stbr"><span>${EL_KO[e]}<small>${EL_HAN[e]}</small></span><div><s style="width:${pct(e)}%;background:${EL_COLOR[e]}"></s></div><em>${pct(e)}%</em></div>`).join('')}</div>`

  const miss = a.elementStatus.missing.concat(a.elementStatus.lack.filter((e) => !a.elementStatus.missing.includes(e)))
  const exc = a.elementStatus.excess
  const elLine = (list: Element[]) => list.map((e) => EL_KO[e]).join('·')
  const balanceSay = (miss.length ? `${elLine(miss)} 기운은 비어 있거나 적은 편이고` : '비어 있는 기운은 크게 없고') + (exc.length ? `, ${elLine(exc)} 기운은 많은 편입니다.` : ', 한쪽으로 크게 쏠린 기운도 없는 편입니다.')

  const lv = a.strength.label
  const gauge = `<div class="stg5">${LEVELS.map((l) => `<span class="${l === lv ? 'on' : ''}">${l}</span>`).join('')}</div>`

  const y = a.yongsin.primary; const hs = a.yongsin.heesin
  const need = `<div class="stn"><div class="stnb" style="--c:${EL_COLOR[y]}"><small>가장 필요한 기운</small><b>${EL_KO[y]}</b><i>${EL_HAN[y]}</i></div><div class="stnb" style="--c:${EL_COLOR[hs]}"><small>곁에서 돕는 기운</small><b>${EL_KO[hs]}</b><i>${EL_HAN[hs]}</i></div></div>`

  const dayEl = a.dayElement
  const mine = ZX_ANIMALS[Math.max(0, ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'].indexOf(r.pillars[3].pillar.branch))] ?? animalOfYear(r.input.year)
  const WHO = { me: mine, day: EL_ANIMALS[dayEl][0], need: EL_ANIMALS[y][0], str: mine }
  const n = esc(name)
  const concernBox = `<div class="stin"><textarea id="stcon" maxlength="400" rows="5" placeholder="예: 이직 준비와 지금 직장 유지 중 무엇을 먼저 할지">${esc(concern)}</textarea><div class="stcnt"><span>본인의 사주를 기준으로만 풀이해요.</span><em id="stcn">${concern.length}/400</em></div></div>`
  const toc = `<ol class="stt">${REPORT_STEPS.map((t) => `<li>${t}</li>`).join('')}</ol>`

  return [
    { visual: `<div class="stcover"><p>${n}님의</p><h2>사주 이야기</h2><span>내 사주를 한 장씩 쉽게 풀어드려요</span></div>`, say: '', cta: 'next' , who: WHO.me, pose: 'excited' },
    { visual: '', say: `${n}님, 반갑습니다. 지금부터 ${n}님의 사주를 한 장씩 보여 드립니다. 어려운 말은 쉬운 말로 바꿔서 말씀드릴게요.`, cta: 'next' , who: WHO.me, pose: 'happy' },
    { visual: pillars, say: `여덟 글자 가운데 ‘일’ 칸이 ${n}님 자신입니다. 나머지는 가족·환경·사회에서 오는 기운으로 봅니다.${unk ? ' 태어난 시간을 알 수 없어 ‘시’ 칸은 비워 뒀어요.' : ''}`, cta: 'next' , who: WHO.me, pose: 'curious' },
    { visual: `<div class="stme" style="--c:${EL_COLOR[dayEl]}"><b>${EL_KO[dayEl]}</b><i>${EL_HAN[dayEl]}</i></div>`, say: `${n}님 자신을 뜻하는 글자는 ‘${EL_KO[dayEl]}’의 기운입니다. ${EL_TRAIT[dayEl]}이 바탕이 됩니다.`, cta: 'next' , who: WHO.day, pose: 'base' },
    { visual: bars, say: `${balanceSay} 같은 글자라도 태어난 계절에 따라 힘이 달라서, 이 비율은 계절까지 반영해 계산한 값입니다.`, cta: 'next' , who: WHO.me, pose: 'stars' },
    { visual: gauge, say: `${n}님의 에너지는 ‘${lv}’ 쪽입니다. ${STRENGTH_TEXT[lv] ?? ''}`, cta: 'next' , who: WHO.str, pose: 'think' },
    { visual: need, say: `사주의 균형을 잡는 데 가장 필요한 기운은 ‘${EL_KO[y]}’입니다. 일상에서는 ${EL_HABIT[y].color} 계열을 가까이 두기, ${EL_HABIT[y].habit}가 도움이 됩니다. 참고용으로 가볍게 써 보세요.`, cta: 'next' , who: WHO.need, pose: 'crystal' },
    { visual: '', say: `여기까지가 내 사주의 타고난 구조예요. 사주를 지금의 상황과 연결하면 더 구체적인 풀이를 볼 수 있어요. 요즘 마음에 걸리는 일을 알려주면 그 고민에 맞춰 이어서 풀어드려요.`, cta: 'next' , who: WHO.me, pose: 'read' },
    { visual: concernBox, say: '요즘 마음에 걸리는 일을 편하게 적어 주세요. 건너뛰어도 괜찮아요.', cta: 'concern' , who: WHO.me, pose: 'curious' },
    { visual: toc, say: concern ? `적어 주신 고민은 상담 풀이에서 이어서 답해 드릴 수 있습니다. 구조 전체는 아래 ${REPORT_STEPS.length}가지 순서로 더 깊이 풀어 드립니다.` : `구조 전체는 아래 ${REPORT_STEPS.length}가지 순서로 더 깊이 풀어 드립니다.`, cta: 'final' , who: WHO.me, pose: 'happy' },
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
    wrap.innerHTML = `<div class="stbar"><button type="button" class="stx" id="stclose" aria-label="닫기">×</button><div class="stprog" aria-hidden="true"><s style="width:${Math.round(((i + 1) / slides.length) * 100)}%"></s></div><span class="stn2">${i + 1}/${slides.length}</span></div>
    <div class="stpanel" key="${i}"><div class="stvis">${s.visual}${i === 0 ? `<div class="stcast">${ZX_ANIMALS.map((an, k2) => zxImg(an, 'base', 'stca', false).replace('<img ', `<img style="--k:${k2}" `)).join('')}</div>` : ''}</div>
    ${s.say ? `<div class="stsay"><span class="stav" aria-hidden="true">${zxImg(s.who, s.pose, 'stzx')}</span><p>${esc(s.say)}</p></div>` : `<div class="stsay"><span class="stav" aria-hidden="true">${zxImg(s.who, s.pose, 'stzx')}</span></div>`}</div>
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
