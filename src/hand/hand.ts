/** 손 모양 관상(재미용). 손 특징점은 브라우저 안에서만 찾고, 사진은 어디로도 보내지 않는다. */
import type { Pt } from '../face/mesh'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type HS = any
let hp: Promise<HS> | null = null
const root = () => (globalThis as { __MP_ROOT?: string }).__MP_ROOT ?? import.meta.env.BASE_URL

function getHands(): Promise<HS> {
  if (hp) return hp
  hp = (async () => {
    const { HandLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
    const fileset = await FilesetResolver.forVisionTasks(root() + 'mediapipe/tasks')
    // 폰 GPU마다 결과가 달라서 CPU로 돌린다
    return HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: root() + 'models/hand_landmarker.task', delegate: 'CPU' },
      runningMode: 'IMAGE', numHands: 2, minHandDetectionConfidence: 0.3, minHandPresenceConfidence: 0.3,
    })
  })().catch((e) => { hp = null; throw e })
  return hp
}

export type HandFound = { pts: Pt[]; w: number; h: number }
const handSane = (p: Pt[]) => p.length === 21 && p.every((q) => Number.isFinite(q.x) && Number.isFinite(q.y) && q.x > -0.3 && q.x < 1.3 && q.y > -0.3 && q.y < 1.3) && Math.hypot(p[9].x - p[0].x, p[9].y - p[0].y) > 1e-3
function shrink(src: HTMLCanvasElement, max: number): HTMLCanvasElement {
  const k = Math.min(1, max / Math.max(src.width, src.height))
  if (k >= 1) return src
  const c = document.createElement('canvas')
  c.width = Math.round(src.width * k); c.height = Math.round(src.height * k)
  c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height)
  return c
}
export async function findHand(src: HTMLCanvasElement): Promise<HandFound | 'none' | 'many'> {
  let many = false
  for (const size of [960, 512, 320]) {
    try {
      const h = await getHands()
      const r = h.detect(shrink(src, size)) as { landmarks?: Pt[][] }
      const hs = (r.landmarks ?? []).filter(handSane)
      if (hs.length > 1) { many = true; continue }
      if (hs.length === 1) return { pts: hs[0], w: src.width, h: src.height }
    } catch { hp = null }
  }
  return many ? 'many' : 'none'
}

export interface HandM { mid: number; aspect: number; idxRing: number; thumb: number; pinky: number; slender: number }
export function measureHand(f: HandFound): HandM {
  const P = f.pts.map((p) => ({ x: p.x * f.w, y: p.y * f.h }))
  const d = (i: number, j: number) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y)
  const palmL = d(0, 9), palmW = d(5, 17)
  return { mid: d(9, 12) / palmL, aspect: palmW / palmL, idxRing: d(5, 8) / d(13, 16), thumb: d(2, 4) / palmL, pinky: d(17, 20) / d(13, 16), slender: d(9, 12) / palmW }
}

/** [평균, 표준편차] — 어림잡은 초안 값. 실제 손으로 맞춰 가야 한다. */
const NORM: Record<keyof HandM, [number, number]> = { mid: [0.88, 0.08], aspect: [0.82, 0.07], idxRing: [0.95, 0.05], thumb: [0.62, 0.07], pinky: [0.78, 0.06], slender: [1.08, 0.12] }
const z = (m: HandM, k: keyof HandM) => (m[k] - NORM[k][0]) / NORM[k][1]
const lv = (v: number): 0 | 1 | 2 => (v < -0.5 ? 0 : v > 0.5 ? 2 : 1)

type Lang = 'ko' | 'en'
export type HandEl = 'tree' | 'fire' | 'earth' | 'metal' | 'water'
export interface HandOut { el: HandEl; elName: string; head: string; body: string; mix: { name: string; pct: number }[]; cards: { title: string; body: string }[]; chips: string[] }

const EL: Record<Lang, Record<HandEl, [string, string, string]>> = {
  ko: {
    tree: ['목형 손', '길고 가는 손가락의 손', '손가락이 길고 가늘어요. 남들이 괜찮다고 한 것도 한 번 더 손보는 섬세한 사람으로 봐요. 글, 그림, 요리, 설계처럼 다듬을수록 좋아지는 일에서 빛나요. 끝없이 고치다 늦어지기 쉬우니 마치는 시각을 먼저 정하세요.'],
    fire: ['화형 손', '끝이 또렷하고 활동적인 손', '손가락이 시원하게 뻗어 활기차 보여요. 하고 싶은 일이 생기면 일단 움직이고, 말과 손짓으로 사람을 끌어당겨요. 금방 달아오른 만큼 금방 식기도 해요. 시작한 날에 다음 할 일을 하나 적어 두면 오래가요.'],
    earth: ['토형 손', '두툼하고 안정감 있는 손', '손바닥이 넓고 든든해요. 말보다 행동으로 보여 주고, 맡은 일을 묵묵히 해내는 사람으로 봐요. 그래서 일이 자꾸 나에게 몰려요. 이미 맡은 것이 있다면 새 부탁은 하루 생각해 보고 답하세요.'],
    metal: ['금형 손', '단단하고 반듯한 손', '손바닥이 넓고 손가락이 짧고 반듯해요. 길게 고민하기보다 필요한 것만 골라 빨리 정하는 사람으로 봐요. 돈과 시간을 허투루 쓰지 않아요. 결론부터 말해 서운해하는 사람이 있으니, 이유를 한마디만 덧붙이세요.'],
    water: ['수형 손', '부드럽고 갸름한 손', '손바닥이 갸름하고 부드러워요. 상대가 말하기 전에 기분을 알아채고 자연스럽게 맞춰 줘요. 낯선 곳에도 빨리 적응해요. 맞춰 주기만 하면 속이 지치니, 일주일에 하루는 내가 하고 싶은 대로 보내세요.'],
  },
  en: {
    tree: ['Wood hand', 'Long, slender fingers', 'Long slim fingers: fine-tuned and good with detail work and refining ideas.'],
    fire: ['Fire hand', 'Defined, active hand', 'Defined fingertips and length: expressive and driven. You move first and refine later.'],
    earth: ['Earth hand', 'Broad, steady hand', 'A broad, solid palm: dependable, building things steadily.'],
    metal: ['Metal hand', 'Firm, squared hand', 'Wide palm, short neat fingers: principled, quick to decide, practical.'],
    water: ['Water hand', 'Soft, narrow hand', 'A narrower, softer palm: perceptive and flexible with people and situations.'],
  },
}
const TXT: Record<Lang, { mid: string[]; ir: string[]; pa: string[]; th: string[]; tm: string; ti: string; tp: string; tt: string; note: string; mixT: string }> = {
  ko: {
    mid: ['손가락이 짧은 편이에요. 길게 따지기보다 느낌으로 핵심을 먼저 짚어요. 급한 일이 생겼을 때 가장 든든한 사람이에요. 작은 글씨로 적힌 조건만 한 번 더 읽으세요.', '손가락 길이가 알맞아요. 꼼꼼히 볼 때와 빨리 끝낼 때를 잘 가려요. 어느 자리에 두어도 제 몫을 해내는 손이에요.', '손가락이 긴 편이에요. 작은 차이를 잘 알아보고 한 가지를 오래 다듬어요. 생각이 많아 시작이 늦을 때는 연습이라고 여기고 가볍게 첫 줄부터 써 보세요.'],
    ir: ['검지가 약지보다 짧은 편이에요. 겨루는 일에서 힘이 나고, 해 보지 않은 일에도 선뜻 손을 들어요. 이기고 지는 것이 걸리면 돈을 크게 쓸 수 있으니 한도를 정해 두세요.', '검지와 약지 길이가 비슷해요. 지킬 때는 지키고 나설 때는 나서는 사람으로 봐요. 둘 사이에서 망설여질 때는 잃어도 괜찮은 만큼만 걸어 보세요.', '검지가 긴 편이에요. 계획을 세우고 사람을 이끄는 일이 잘 맞아요. 모임에서도 어느새 챙기는 역할을 하고 있을 거예요. 가끔은 남이 짠 계획에 몸을 맡겨 보세요.'],
    pa: ['손바닥이 갸름해요. 몸을 쓰는 일보다 감각과 머리를 쓰는 일에서 덜 지쳐요. 체력이 떨어지면 마음도 같이 가라앉으니 잠을 먼저 챙기세요.', '손바닥 비율이 알맞아요. 밖에서 하는 일과 집에서 쉬는 일을 고르게 잘해요. 생활 리듬만 지키면 크게 흔들리지 않아요.', '손바닥이 넓어요. 마음먹은 일을 꾸준히 밀고 가는 힘이 있어요. 버티는 데 익숙해서 그만둘 때를 놓치기도 해요. 힘든 일에는 끝내는 날을 정해 두세요.'],
    th: ['엄지가 짧은 편이에요. 나서서 주장하기보다 상대 뜻을 먼저 들어 줘요. 그러다 내 뜻이 묻힐 수 있으니, 원하는 것 하나는 꼭 먼저 말하세요.', '엄지 길이가 알맞아요. 내 뜻을 지키면서도 물러설 줄 알아요. 다투는 사람들 사이에서 중간 역할을 잘해요.', '엄지가 긴 편이에요. 하겠다고 마음먹으면 누가 말려도 해내요. 고집으로 보이지 않게, 정하기 전에 가까운 사람의 생각을 한 번 물어보세요.'],
    tm: '손가락', ti: '검지와 약지', tp: '손바닥', tt: '엄지', note: '손 모양으로 보는 관상은 재미로 보는 경향 풀이예요. 손금(선)은 읽지 않아요. 사진은 저장되지 않아요.', mixT: '손의 다섯 기운 비율',
  },
  en: {
    mid: ['Shorter fingers: intuitive, decisive, goes for the core.', 'Balanced finger length: detail and action in proportion.', 'Longer fingers: refined and thoughtful; good at polishing one thing.'],
    ir: ['Index shorter than ring: leans toward challenge and competition.', 'Index and ring similar: switches between caution and daring.', 'Longer index: values planning and responsibility; leads well.'],
    pa: ['Narrower palm: flexible and sensory.', 'Average palm: steady, adapts widely.', 'Wide palm: steady drive once decided.'],
    th: ['Shorter thumb: reserved and careful.', 'Average thumb: will balanced with flexibility.', 'Longer thumb: strong will, gets things done.'],
    tm: 'Fingers', ti: 'Index vs ring', tp: 'Palm', tt: 'Thumb', note: 'Hand-shape reading is for fun. Palm lines are not read. Photos are not saved.', mixT: 'Five-element mix of your hand',
  },
}

export function readHand(m: HandM, lang: Lang): HandOut {
  const raw: Record<HandEl, number> = {
    tree: 0.9 * z(m, 'slender') - 0.5 * z(m, 'aspect'),
    fire: 0.6 * z(m, 'mid') + 0.5 * (-z(m, 'idxRing')) + 0.3 * z(m, 'pinky'),
    earth: 0.8 * z(m, 'aspect') - 0.4 * z(m, 'mid') + 0.2 * z(m, 'thumb'),
    metal: 0.6 * z(m, 'aspect') - 0.7 * z(m, 'slender') + 0.2 * z(m, 'idxRing'),
    water: -0.8 * z(m, 'aspect') - 0.2 * z(m, 'thumb') + 0.2 * z(m, 'slender'),
  }
  const els = Object.keys(raw) as HandEl[]
  const ex = els.map((e) => Math.exp(raw[e] * 0.9)), sum = ex.reduce((a, b) => a + b, 0)
  const pcts = ex.map((v) => Math.round((v / sum) * 100))
  const order = els.map((el, i) => ({ el, pct: pcts[i] })).sort((a, b) => b.pct - a.pct)
  const el = order[0].el, T = TXT[lang], E = EL[lang]
  const cards = [{ title: T.tm, body: T.mid[lv(z(m, 'mid'))] }, { title: T.ti, body: T.ir[lv(z(m, 'idxRing'))] }, { title: T.tp, body: T.pa[lv(z(m, 'aspect'))] }, { title: T.tt, body: T.th[lv(z(m, 'thumb'))] }]
  return { el, elName: E[el][0], head: E[el][1], body: E[el][2], mix: order.map((o) => ({ name: E[o.el][0], pct: o.pct })), cards, chips: [E[el][0]] }
}
export const handNote = (lang: Lang) => TXT[lang].note
export const handMixTitle = (lang: Lang) => TXT[lang].mixT
