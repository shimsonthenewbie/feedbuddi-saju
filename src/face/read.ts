/** 측정값 → 우리 문장. 비율을 '보통 얼굴'과 견줘 낮음/보통/높음으로 나눈다. 기준값(NORM)은 초안이며 테스트하며 다듬는다. */
import type { Metrics } from './measure'

export type Lang = 'ko' | 'en'
type Lv = 0 | 1 | 2 // 낮음·보통·높음

/** [평균, 표준편차]. 실제 얼굴로 테스트하며 조정할 값 */
export const NORM: Record<keyof Omit<Metrics, 'yaw' | 'roll' | 'yawDeg' | 'pitchDeg'>, [number, number]> = {
  ratio: [1.15, 0.07], jaw: [0.77, 0.03], upper: [0.24, 0.02], mid: [0.47, 0.025], lower: [0.29, 0.025],
  eyeW: [0.215, 0.012], eyeOpen: [0.26, 0.07], eyeTilt: [6, 3], eyeGap: [1.25, 0.12],
  browLen: [1.45, 0.1], browGap: [0.75, 0.15], browArch: [0.12, 0.03],
  noseW: [1.12, 0.08], noseLen: [0.47, 0.03], mouthW: [0.38, 0.035], lip: [0.32, 0.06],
}
const z = (m: Metrics, k: keyof typeof NORM) => (m[k] - NORM[k][0]) / NORM[k][1]
const lv = (v: number, cut = 0.6): Lv => (v < -cut ? 0 : v > cut ? 2 : 1)

export type Shape = 'round' | 'oval' | 'long' | 'square'
export function shapeOf(m: Metrics): Shape {
  const zr = z(m, 'ratio'), zj = z(m, 'jaw')
  if (zj > 0.8 && zr < 0.8) return 'square'
  if (zr > 0.8) return 'long'
  if (zr < -0.8) return 'round'
  return 'oval'
}

const T = {
  ko: {
    shape: {
      round: ['둥글둥글, 곁에 있으면 편한 인상', '대인관계에서 경계를 낮추고 호감을 얻기 쉬운 편입니다. 편한 분위기를 살려 좋은 인연을 이어 가는 것이 좋습니다.'],
      oval: ['균형이 잘 잡힌 인상', '상황에 맞춰 태도를 조절하는 유연함이 발휘되기 쉽습니다. 한쪽에 치우치지 않고 균형을 잡는 것이 좋습니다.'],
      long: ['차분하고 깊이 있는 인상', '깊이 고민한 뒤 움직이는 신중한 태도가 나타나기 쉽습니다. 충분히 생각하되 결정할 때는 미루지 않는 것이 좋습니다.'],
      square: ['단단하고 믿음직한 인상', '책임감을 갖고 약속이나 일을 끝맺기 쉬운 경향입니다. 스스로에게 과한 부담을 주지 않도록 조절하는 것이 좋습니다.'],
    },
    three: {
      title: '이마·코·턱, 세 구간의 균형',
      intro: '삶의 흐름을 앞부분, 한창때, 뒷부분으로 나누어 살펴보는 관점입니다. 각 시기에 맞는 호흡을 잡는 것이 좋습니다.',
      upper: '초반 시기나 배움·윗사람 관련 일에서 힘이 실리기 쉬운 흐름입니다. 계획을 세우고 조언을 잘 활용하는 것이 좋습니다.',
      mid: '한창 일하는 시기에 추진력이 강하게 살아나기 쉬운 흐름입니다. 목표를 정해 집중하되 무리하지 않는 것이 좋습니다.',
      lower: '시간이 갈수록 주변 사람과의 정이 깊어지고 안정이 찾아오기 쉬운 흐름입니다. 오랜 인연을 차근히 다지는 것이 좋습니다.',
      even: '특정 시기에 치우치지 않고 흐름이 고르게 이어지기 쉬운 편입니다. 급하게 서두르지 않고 꾸준히 나아가는 것이 좋습니다.',
    },
    eye: {
      title: '눈 — 마음이 드러나는 창',
      size: ['핵심에 집중하며 속내를 아끼는 태도가 나타나기 쉽습니다. 필요한 일에 힘을 모으되 소통도 놓치지 않는 것이 좋습니다.', '주변 상황을 차분히 받아들이고 침착함을 지키기 쉬운 편입니다. 마음이 급해지기 쉬운 순간에도 한 걸음 물러나 보는 것이 좋습니다.', '감정 표현이 솔직해지면서 사람을 끌어당기기 쉬운 편입니다. 진심을 전하되 말의 수위를 조절하는 것이 좋습니다.'],
      tilt: ['상대 입장을 먼저 헤아리며 다정하게 대하기 쉬운 편입니다. 따뜻함을 지키되 내 마음도 함께 챙기는 것이 좋습니다.', '감정이나 태도의 균형을 맞추기 쉬운 편입니다.', '목표가 생기면 곧바로 향하려는 힘이 생기기 쉬운 편입니다. 방향이 맞는지 살피며 힘차게 나아가는 것이 좋습니다.'],
      gap: ['한 가지 일에 깊이 몰입하며 집중력이 높아지기 쉬운 경향입니다. 과열되지 않도록 중간중간 쉬어 가는 것이 좋습니다.', '두 눈 사이가 알맞은 편입니다.', '두 눈 사이가 넓어 느긋한 편입니다. 큰 그림을 보는 경향이 있으니 급하게 서두르지 않는 것이 좋습니다.'],
    },
    brow: {
      title: '눈썹 — 사람 사이의 인연',
      len: ['눈썹이 짧고 간결해 혼자 일을 매듭짓기 쉽습니다. 깔끔한 관계를 유지하는 편이 좋습니다.', '눈썹 길이가 균형 잡힌 편입니다.', '눈썹이 길게 뻗어 주변 사람을 챙기는 일이 생기기 쉽습니다. 소중한 인연을 꾸준히 이어 가기 좋습니다.'],
      arch: ['눈썹이 곧고 평평해 원칙을 세우기 쉬운 편입니다. 유연함도 함께 챙기는 것이 좋습니다.', '눈썹 곡선이 자연스러운 편입니다.', '눈썹이 둥글어 주변 분위기를 빠르게 읽기 쉽습니다. 마음이 불안해질 때는 한 템포 쉬어 가기 좋습니다.'],
      gap: ['눈썹과 눈이 가까워 빠르게 결단하기 쉽습니다. 놓치는 점은 없는지 한 번 더 살펴보기 좋습니다.', '눈썹과 눈 사이가 알맞습니다.', '눈썹과 눈 사이가 넉넉해 사람이 편하게 다가오기 쉽습니다. 여유를 잃지 않으면서 경계도 지키는 것이 좋습니다.'],
    },
    nose: {
      title: '코 — 자기 힘과 재물을 보는 자리',
      w: ['콧방울이 단정해 지출을 꼼꼼히 관리하기 쉽습니다. 지나치게 인색해지지 않도록 균형을 맞추기 좋습니다.', '코 폭이 균형 있어 벌고 쓰는 흐름이 안정적입니다. 지금의 리듬을 무리 없이 이어 가기 좋습니다.', '콧방울이 풍성해 베푼 만큼 재물 흐름이 열릴 수 있습니다. 아낌없이 나누되 지출 한도는 정해 두기 좋습니다.'],
      len: ['코 구간이 짧아 일을 빠르게 결정하기 쉽습니다. 중요한 선택 앞에서는 조금 더 시간을 두는 편이 좋습니다.', '코 구간 길이가 알맞은 편입니다.', '코 구간이 길어 맡은 일을 끝까지 책임지기 쉽습니다. 혼자 짊어지기보다 주변의 도움을 받아도 좋습니다.'],
    },
    mouth: {
      title: '입 — 말과 복이 드나드는 문',
      w: ['입이 작고 야무져 말실수를 줄이고 신뢰를 쌓기 쉽습니다. 필요한 말은 제때 전하는 것이 좋습니다.', '입 크기가 알맞은 모습입니다.', '입이 시원하게 커 대인관계에서 존재감이 드러나기 쉽습니다. 말의 온도를 부드럽게 맞추면 더욱 좋습니다.'],
      lip: ['입술이 얇아 의사소통을 분명하게 하기 쉽습니다. 상대의 속도도 함께 고려해 말하는 편이 좋습니다.', '입술 두께가 균형 잡혔습니다.', '입술이 도톰해 정을 나누며 가까워지기 쉽습니다. 감정에 치우치지 않게 선을 지키는 것이 좋습니다.'],
    },
    jaw: {
      title: '턱선 — 의지와 말년의 힘',
      v: ['턱선이 갸름해 변화를 빨리 알아채기 쉽습니다. 체력을 챙기면서 무리하지 않는 것이 좋습니다.', '턱선이 알맞게 받쳐 주어 중심을 잡기 쉬운 편입니다. 차분한 태도를 유지해 나가는 것이 좋습니다.', '턱이 넓고 단단해 장기적인 일을 꾸준히 쌓아 가기 쉽습니다. 고집을 조금만 내려놓으면 길이 더 열립니다.'],
    },
    axes: ['추진력', '섬세함', '친화력', '신중함'],
    sum: { title: '정리해서 보면', body: (k: string[]) => `${k.join(', ')} — 이런 특징이 두드러지기 쉽습니다.` },
    note: '얼굴 생김새로 성향을 살펴보는 전통 방식입니다. 가볍게 참고만 하시고, 표정이나 조명·각도에 따라 달라질 수 있으니 여유롭게 받아들이는 것이 좋습니다.',
  },
  en: {
    shape: {
      round: ['A round, easygoing presence', 'Soft, rounded lines. Traditional face reading sees this as a warm shape that puts people at ease and softens first meetings.'],
      oval: ['A well-balanced presence', 'Length and width sit evenly together. Nothing leans too far — a flexible nature that adapts to the moment.'],
      long: ['A calm, thoughtful presence', 'A long, slender face. Often read as quiet but deep — someone who thinks things through before moving.'],
      square: ['A solid, dependable presence', 'A defined jawline suggests strong will. Read as someone who follows through and keeps their word.'],
    },
    three: {
      title: 'Forehead, nose, chin — three zones',
      intro: 'Traditional face reading splits the face into upper, middle and lower thirds, linked to early, middle and later life.',
      upper: 'The upper zone stands out: a planner who thinks ahead. Learning and help from elders tend to come early.',
      mid: 'The middle zone stands out: drive and self-reliance. Energy peaks in your working prime.',
      lower: 'The lower zone stands out: warmth and staying power. Stability tends to grow with age.',
      even: 'All three zones are even. Energy tends to stay steady through life rather than peak in one season.',
    },
    eye: {
      title: 'Eyes — the window to your mood',
      size: ['Small, neat eyes: you keep things inside and focus on what matters.', 'Even, steady eyes: you take things in calmly.', 'Big, open eyes: expressive and honest, easy to warm to.'],
      tilt: ['Slightly downturned corners: a gentle, considerate air.', 'Level corners: well balanced.', 'Upturned corners: sharp and goal-driven once you decide.'],
      gap: ['Eyes set close: strong focus, deep dives.', 'Eyes evenly spaced.', 'Eyes set wide: easygoing, sees the big picture.'],
    },
    brow: {
      title: 'Brows — your people ties',
      len: ['Short, clean brows: you like to solve things alone and keep ties tidy.', 'Brows of balanced length.', 'Long brows: loyal, looks after people for a long time.'],
      arch: ['Straight brows: principled and direct.', 'A natural brow curve.', 'Rounded brows: sensitive, reads the room well.'],
      gap: ['Brows close to the eyes: quick to decide, sharp in action.', 'A balanced brow-to-eye gap.', 'A roomy brow-to-eye gap: relaxed and approachable.'],
    },
    nose: {
      title: 'Nose — self-reliance and money',
      w: ['A neat nose tip: careful with money and work.', 'A balanced nose width: earn and spend in balance.', 'A fuller nose tip: traditionally the shape that holds wealth — what you give comes back.'],
      len: ['A short nose zone: quick work, early decisions.', 'A balanced nose length.', 'A long nose zone: proud, sees things through.'],
    },
    mouth: {
      title: 'Mouth — where words and luck pass',
      w: ['A small, tidy mouth: sparing with words, builds trust.', 'A balanced mouth.', 'A wide mouth: expressive, shines in company.'],
      lip: ['Thin lips: precise and clear.', 'Balanced lips.', 'Full lips: warm and generous.'],
    },
    jaw: {
      title: 'Jawline — willpower and later life',
      v: ['A slender jaw: fine sense, notices change quickly.', 'A jaw that supports the face evenly.', 'A broad, firm jaw: staying power, steady build-up.'],
    },
    axes: ['Drive', 'Sensitivity', 'Sociability', 'Caution'],
    sum: { title: 'In short', body: (k: string[]) => `${k.join(', ')} — these stand out.` },
    note: 'Face reading is a traditional way of reading character from features. Take it for fun. Expression, angle and lighting in your photo can change the result.',
  },
} as const

const CHIP = {
  ko: { eyeW: ['작고 단정한 눈', '', '시원하게 큰 눈'], eyeTilt: ['순한 눈꼬리', '', '올라간 눈꼬리'], browLen: ['짧은 눈썹', '', '긴 눈썹'], noseW: ['단정한 코', '', '풍성한 코'], mouthW: ['작고 야무진 입', '', '시원한 입'], jaw: ['갸름한 턱선', '', '단단한 턱'] },
  en: { eyeW: ['Small neat eyes', '', 'Big open eyes'], eyeTilt: ['Gentle eye corners', '', 'Upturned eyes'], browLen: ['Short brows', '', 'Long brows'], noseW: ['Neat nose', '', 'Full nose'], mouthW: ['Small tidy mouth', '', 'Wide mouth'], jaw: ['Slender jaw', '', 'Firm jaw'] },
} as const

export interface FaceCard { title: string; paras: string[] }
export interface FaceOut {
  headline: string
  cards: FaceCard[]
  axes: { label: string; value: number }[]
  chips: string[]
  note: string
  debug: { k: string; v: string; z: string }[]
}

const clamp = (n: number) => Math.max(30, Math.min(95, Math.round(n)))

export function readFace(m: Metrics, lang: Lang): FaceOut {
  const L = T[lang]
  const sh = shapeOf(m)
  const Z = (k: keyof typeof NORM) => z(m, k)
  const lvl = (k: keyof typeof NORM) => lv(Z(k))

  const zs = { upper: Z('upper'), mid: Z('mid'), lower: Z('lower') }
  const top = (Object.keys(zs) as (keyof typeof zs)[]).sort((a, b) => zs[b] - zs[a])[0]
  const three = zs[top] > 0.7 ? L.three[top] : L.three.even

  const eyeP = [L.eye.size[lvl('eyeW')], L.eye.tilt[lvl('eyeTilt')], L.eye.gap[lvl('eyeGap')]]
  const browP = [L.brow.len[lvl('browLen')], L.brow.arch[lvl('browArch')], L.brow.gap[lvl('browGap')]]
  const noseP = [L.nose.w[lvl('noseW')], L.nose.len[lv(Z('mid'))]]
  const mouthP = [L.mouth.w[lvl('mouthW')], L.mouth.lip[lvl('lip')]]

  const sum = (...a: [number, number][]) => a.reduce((s, [w, v]) => s + w * v, 0)
  const ax = [
    sum([1, Z('eyeTilt')], [1, Z('jaw')], [1, Z('browLen')]),
    sum([1, Z('browArch')], [-1, Z('noseW')], [-1, Z('jaw')]),
    sum([1, Z('mouthW')], [1, Z('lip')], [-1, Z('ratio')], [1, Z('eyeOpen')]),
    sum([1, Z('ratio')], [1, Z('upper')], [-1, Z('mouthW')], [-1, Z('eyeOpen')]),
  ].map((v) => clamp(60 + 9 * v))

  // 눈에 띄는 특징 3가지(기준에서 가장 멀리 있는 것)
  const cks = ['eyeW', 'eyeTilt', 'browLen', 'noseW', 'mouthW', 'jaw'] as const
  const chips = cks.filter((k) => Math.abs(Z(k)) > 0.6).sort((a, b) => Math.abs(Z(b)) - Math.abs(Z(a))).slice(0, 3).map((k) => CHIP[lang][k][lvl(k)])

  const keys = Object.keys(NORM) as (keyof typeof NORM)[]
  return {
    headline: L.shape[sh][0],
    cards: [
      { title: L.shape[sh][0], paras: [L.shape[sh][1]] },
      { title: L.three.title, paras: [L.three.intro, three] },
      { title: L.eye.title, paras: eyeP },
      { title: L.brow.title, paras: browP },
      { title: L.nose.title, paras: noseP },
      { title: L.mouth.title, paras: mouthP },
      { title: L.jaw.title, paras: [L.jaw.v[lvl('jaw')]] },
    ],
    axes: L.axes.map((label, i) => ({ label, value: ax[i] })),
    chips,
    note: L.note,
    debug: keys.map((k) => ({ k, v: m[k].toFixed(3), z: Z(k).toFixed(2) })),
  }
}
