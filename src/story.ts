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
const REPORT_STEPS = ['지금 나의 상황', '타고난 나의 모습', '평생 흐름', '돈 운', '일·직업 운', '연애 운', '결혼 운', '건강 운', '사람·가족 운', '10년 단위 큰 흐름', '올해부터 해마다 흐름', '인생의 고비와 기회', '이동·해외운과 운 키우기', '현실 조언']
const CONCERN_KEY = 'yy3_concern'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

interface Ch { an: string; pose: ZxExpr; x: number; y: number; w: number }
interface Slide { mid?: string; bg: number; title: string; lines: string[]; chars: Ch[]; over?: string; extra?: string; cta?: 'next' | 'concern' | 'final' }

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
const EL_CAUTION: Record<Element, string> = {
  tree: '앞서 나가다 지치기 쉬우니, 쉬는 날도 계획에 넣어 봐.',
  fire: '감정이 빨리 달아오르고 식기도 쉬우니, 중요한 말은 하루 뒤에 해 봐.',
  earth: '걱정을 혼자 오래 품기 쉬우니, 믿는 사람에게 털어놓아 봐.',
  metal: '기준이 높아 스스로나 남에게 엄격해지기 쉬우니, 70점도 합격으로 쳐 줘.',
  water: '생각이 많아져 결정이 늦어지기 쉬우니, 기한을 먼저 정해 봐.',
}
const EL_MEAN: Record<Element, string> = { tree: '시작하고 성장하는 힘', fire: '표현하고 드러내는 힘', earth: '버티고 품어 주는 힘', metal: '정리하고 끊어내는 힘', water: '생각하고 흘러가는 힘' }
const ANIMAL_KO: Record<string, string> = { rat: '쥐', ox: '소', tiger: '호랑이', rabbit: '토끼', dragon: '용', snake: '뱀', horse: '말', sheep: '양', monkey: '원숭이', rooster: '닭', dog: '개', pig: '돼지' }
const STEM_EL: Record<string, Element> = { 甲: 'tree', 乙: 'tree', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water' }
const seasonOf = (b: string) => ('寅卯辰'.includes(b) ? '봄' : '巳午未'.includes(b) ? '여름' : '申酉戌'.includes(b) ? '가을' : '겨울')

function buildSlides(inp: StoryInput, concern: string): Slide[] {
  const { name, r, a } = inp
  const unk = !!r.input.unknownTime
  const elOfStem = (ch: string): Element | null => STEM_EL[ch] ?? null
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
  const ranked = [...EL_ORDER].sort((x, z) => pct(z) - pct(x))
  const topE = ranked[0]; const lowE = ranked[ranked.length - 1]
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
  const me = (pose: ZxExpr, x = 50, w = 34): Ch => ({ an: mine, pose, x, y: 94, w })
  const BX = [15, 31.5, 48, 64.5, 83]; const BY = [42, 37, 33, 29, 24]
  const blocks: Ch[] = EL_ORDER.map((e, k) => ({ an: EL_ANIMALS[e][0], pose: 'base' as ZxExpr, x: BX[k], y: BY[k] + 1, w: 15 }))
  const topK = EL_ORDER.indexOf(topE)
  const bars = `<div class="scbars">${ranked.map((e) => `<div class="scbr${e === topE ? ' top' : ''}"><span>${EL_KO[e]}</span><div><s style="width:${Math.max(3, pct(e))}%;background:${EL_COLOR[e]}"></s></div><em>${pct(e)}%</em></div>`).join('')}</div>`

  const concernEnd = concern ? `적어 준 고민은 ‘내 고민 풀이’에서 이어서 답해 줄게.` : '고민을 적어 두면 거기에 맞춰 더 구체적으로 풀어 줄게.'
  const g = a.gungtong
  const gtName = (ch: string) => EL_KO[STEM_EL[ch]]
  const gtLine = g.need.length
    ? `옛 책(궁통보감)은 ${seasonOf(a.monthBranch)}에 태어난 너에게 ‘${[...new Set(g.need.slice(0, 2).map(gtName))].join('·')}’ 기운을 먼저 꼽아. ${g.present.length ? `네 사주에 이미 드러나 있는 게 있어서 든든해.` : g.hidden.length ? '겉으로는 안 보이지만 속에 숨어 있어.' : '네 사주에는 거의 없어서, 생활에서 채워 주면 좋아.'}`
    : ''

  return [
    { bg: 1, title: '세상에 하나뿐인 이야기', lines: [`동물|${r.input.year}년, ${ANIMAL_KO[mine]}띠로 태어난 ${n}.`, '동물|세상에 하나뿐인 네 이야기를 들려줄게.', '동물|네가 미처 몰랐던 모습까지 말이야.'], chars: [me('bright')], cta: 'next' },
    { bg: 2, title: '나를 알아가는 여행', lines: ['산신령|같은 일을 겪어도 사람마다 마음은 다르지.', '무당|왜 그런지 궁금했던 적 있지?', '무당|오늘은 그 이유를 함께 찾아보자.'], chars: [{ an: 'sansin', pose: 'explain', x: 24, y: 94, w: 30 }, me('joy', 50, 26), { an: 'mudang', pose: 'smile', x: 78, y: 94, w: 30 }], cta: 'next' },
    { bg: 3, title: '내가 태어난 순간', lines: ['산신령|네가 태어난 순간은 여덟 글자로 남아 있어.', '산신령|그중 태어난 날의 윗글자가 너를 나타내지.', `산신령|네가 태어난 계절은 ${seasonOf(a.monthBranch)}이야.`, '산신령|계절에 따라 같은 기운도 다르게 자라난단다.', ...(unk ? ['산신령|태어난 시간을 몰라도 괜찮아. 여섯 글자부터 보면 돼.'] : [])], chars: [me('read', 32, 32), { an: 'sansin', pose: 'explain', x: 76, y: 94, w: 30 }], over: tiles, cta: 'next' },
    { bg: 4, title: '내가 가진 본래의 모습', lines: [`산신령|${EL_LINE[dayEl]}`, `산신령|이게 바로 네가 타고난 ${EL_KO[dayEl]}의 힘이야.`, '산신령|다만, 좋은 성향도 지나치면 힘들어지지.', `산신령|${EL_CAUTION[dayEl]}`], chars: [{ an: dayAn, pose: 'crystal', x: 30, y: 94, w: 30 }, { an: 'sansin', pose: 'explain', x: 76, y: 94, w: 30 }], over: `<div class="scball" style="--c:${EL_COLOR[dayEl]}"><b>${EL_KO[dayEl]}</b></div>`, cta: 'next' },
    { bg: 5, title: '내 안의 다섯 가지 힘', lines: ['누구에게나 다섯 가지 기운이 있어.', `가장 많은 건 ${EL_KO[topE]}(${pct(topE)}%), 가장 적은 건 ${EL_KO[lowE]}(${pct(lowE)}%)야.`, '적다고 나쁜 것도, 많다고 좋은 것도 아니야.'], chars: [...blocks], over: bars, cta: 'next' },
    { bg: 6, title: '나만의 에너지 사용법', lines: ['무당|힘을 쓰는 방법도 사람마다 달라.', `무당|${TIP_STRENGTH[lv] ?? ''}`, '무당|네게 맞는 속도를 찾는 게 중요해.'], chars: [me('think', 30, 30), { an: 'mudang', pose: 'explain', x: 74, y: 96, w: 28 }], over: gauge, cta: 'next' },
    { bg: 7, title: '나를 돕는 작은 습관', lines: ['무당|일상 속 작은 변화부터 시작해 봐.', `무당|${EL_HABIT[y].color}을 가까이 두는 것도 좋고,`, `무당|${EL_HABIT[y].habit}도 해 봐.`, `무당|네 균형을 돕는 건 ${EL_KO[y]}과 ${EL_KO[hs]}의 기운이야.`].filter(Boolean), chars: [{ an: needAn, pose: 'base', x: 20, y: 94, w: 26 }, { an: 'mudang', pose: 'smile', x: 50, y: 98, w: 26 }, { an: helpAn, pose: 'base', x: 80, y: 94, w: 26 }], over: `<div class="scorb" style="left:28%;top:58%;--c:${EL_COLOR[y]}">${EL_KO[y]}</div><div class="scorb" style="left:72%;top:58%;--c:${EL_COLOR[hs]}">${EL_KO[hs]}</div>`, cta: 'next' },
    { bg: 8, title: '지금 내 마음이 향하는 곳', lines: ['동물|잘하고 싶은 일, 잘되고 싶은 관계.', '동물|이루고 싶은 꿈도 하나쯤 있잖아.', '동물|요즘 네 마음은 어디에 가장 많이 머물러?'], chars: [me('stars', 50, 36)], cta: 'next' },
    { bg: 9, title: '마음속 이야기', lines: ['산신령|언제나 고민은 있기 마련이지.', '산신령|그걸 어떻게 풀지는 너에게 달려 있잖아?', '산신령|지피지기면 백전백승이라지.', '산신령|네 고민이 뭔지 알면, 대처할 길도 보이는 법이야.', '산신령|결혼, 연애, 직장… 어떤 고민이든 적어 봐.'], chars: [me('curious', 24, 30), { an: 'sansin', pose: 'base', x: 76, y: 94, w: 32 }], extra: concernBox, cta: 'concern' },
    { bg: 10, title: '앞으로 펼쳐질 이야기', lines: ['산신령|어때? 네 사주에 대해 조금은 알 것 같아?', '산신령|앞으로의 이야기는 네가 만들어 가는 거야.', '무당|네가 가진 가능성을 조금 더 살펴볼까?', '무당|아직 들려줄 이야기가 많이 남아 있거든.'], chars: [me('joy', 30, 32), { an: 'mudang', pose: 'smile', x: 74, y: 94, w: 32 }], extra: toc, cta: 'final' },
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
    ${s.mid ?? ''}<h3 class="sct">${s.title}</h3>
    <div class="scsay">${s.lines.map((l) => { const m = l.match(/^(산신령|무당|동물)\|(.*)$/); const an = ANIMAL_KO[s.chars.find((c) => c.an !== 'sansin' && c.an !== 'mudang')?.an ?? ''] ?? '동물'; const br = (t: string) => (t.length > 30 ? t.replace(/([,，…]) ?/, '$1<br>') : t); return m ? `<p><i class="scwho">${m[1] === '동물' ? an : m[1]}</i>${br(m[2])}</p>` : `<p>${br(l)}</p>` }).join('')}</div>${s.extra ?? ''}</div>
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
