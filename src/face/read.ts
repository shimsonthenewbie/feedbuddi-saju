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
      round: ['둥글둥글, 곁에 있으면 편한 인상', '처음 만난 사람도 금방 마음을 놓아요. 길을 묻거나 고민을 털어놓는 사람이 유난히 많았을 거예요. 편하게 보인다고 부탁을 다 들어줄 필요는 없으니, 어려운 것은 웃으며 거절해 보세요.'],
      oval: ['균형이 잘 잡힌 인상', '어느 한 곳이 튀지 않아 어디에 가도 자연스럽게 어울려요. 만나는 사람에 따라 다른 매력이 보여요. 두루 맞춰 주다 보면 내 취향을 잊기 쉬우니, 가끔은 내가 먼저 메뉴를 고르세요.'],
      long: ['차분하고 깊이 있는 인상', '말수가 적어도 생각이 깊어 보여요. 그래서 중요한 일을 물어보러 오는 사람이 있어요. 오래 생각하다 때를 놓치기도 하니, 결정할 날짜를 먼저 정해 두세요.'],
      square: ['단단하고 믿음직한 인상', '한번 한 약속은 지킬 사람으로 보여요. 실제로도 맡은 일을 중간에 놓기 싫어하는 편이에요. 힘들 때도 괜찮아 보여서 아무도 모를 수 있으니, 도움이 필요하면 말로 알리세요.'],
    },
    three: {
      title: '이마·코·턱, 세 구간의 균형',
      intro: '옛 관상에서는 얼굴을 셋으로 나눠 봐요. 이마는 젊은 시절과 배움, 눈썹부터 코까지는 한창 일하는 때, 턱은 나이 든 뒤의 생활을 뜻해요.',
      upper: '세 구간 가운데 이마가 가장 돋보여요. 배우는 것이 빠르고, 어른이나 선배의 도움을 일찍 받는 얼굴이에요. 모르는 것이 생기면 혼자 끙끙대지 말고 먼저 겪어 본 사람에게 물어보세요.',
      mid: '눈썹부터 코까지가 가장 돋보여요. 한창 일하는 나이에 제힘으로 자리를 잡는 얼굴이에요. 일이 잘될수록 쉬는 날을 미루기 쉬우니, 쉬는 날을 달력에 먼저 적으세요.',
      lower: '턱 쪽이 가장 돋보여요. 나이가 들수록 생활이 편안해지고 사람이 곁에 남는 얼굴이에요. 지금 가까이 지내는 사람을 잘 챙기는 것이 가장 좋은 노후 준비예요.',
      even: '세 구간의 길이가 고르게 나뉘어 있어요. 한때 반짝하기보다 평생 큰 굴곡 없이 이어지는 얼굴로 봐요. 남의 빠른 걸음에 흔들리지 말고 내 속도를 지키세요.',
    },
    eye: {
      title: '눈 — 마음이 드러나는 창',
      size: ['눈이 작고 단정해요. 속마음을 쉽게 보이지 않고, 할 일에 조용히 집중하는 사람으로 봐요. 가까운 사람은 내 마음을 몰라 답답할 수 있으니 좋다는 말은 아끼지 마세요.', '눈 크기가 알맞아요. 놀랄 일이 생겨도 침착하게 상황부터 보는 사람으로 봐요.', '눈이 크고 시원해요. 좋고 싫은 것이 눈에 다 드러나 솔직하다는 말을 들어요. 그래서 사람들이 쉽게 마음을 열지만, 서운한 것도 금방 들켜요.'],
      tilt: ['눈꼬리가 살짝 내려가 순해 보여요. 상대 처지를 먼저 생각하는 다정한 사람으로 봐요. 내 차례를 자꾸 양보하지는 않았는지 가끔 돌아보세요.', '눈꼬리가 수평에 가까워요. 감정이 한쪽으로 쏠리지 않아 편안해 보여요.', '눈꼬리가 올라가 또렷해 보여요. 하고 싶은 것이 생기면 바로 움직이는 사람으로 봐요. 무표정일 때 차가워 보일 수 있으니 눈이 마주치면 먼저 웃어 주세요.'],
      gap: ['두 눈이 가까운 편이에요. 한 가지에 깊이 빠져드는 힘이 있어요. 몰두하다 끼니를 거르기 쉬우니 중간에 꼭 쉬세요.', '두 눈 사이가 알맞아요. 집중할 때와 쉴 때를 잘 나누는 모습이에요.', '두 눈 사이가 넓은 편이에요. 작은 일에 조바심 내지 않고 크게 보는 사람으로 봐요. 느긋하다 마감에 쫓기지 않게 알림을 맞춰 두세요.'],
    },
    brow: {
      title: '눈썹 — 사람 사이의 인연',
      len: ['눈썹이 짧고 깔끔해요. 여럿이 몰려다니기보다 혼자서도 일을 잘 마무리하는 사람으로 봐요. 아는 사람은 적어도 깊게 사귀어요.', '눈썹 길이가 알맞아요. 가까운 사람과 모르는 사람 사이의 거리를 잘 지켜요.', '눈썹이 길게 뻗었어요. 옛 관상에서는 형제와 친구 복이 있는 눈썹으로 보았어요. 한번 맺은 인연을 오래 이어 가요.'],
      arch: ['눈썹이 곧고 평평해요. 돌려 말하지 않고 약속을 중요하게 여기는 사람으로 봐요. 딱딱하게 들리지 않게 말끝만 조금 부드럽게 해 보세요.', '눈썹이 자연스럽게 휘어 편안한 느낌을 줘요.', '눈썹이 둥글게 휘어 부드러워 보여요. 말하지 않아도 분위기를 먼저 알아채요. 남의 기분까지 내 탓으로 여기지는 마세요.'],
      gap: ['눈썹과 눈이 가까워요. 생각한 것을 바로 행동으로 옮기는 사람으로 봐요. 큰돈이 드는 일만 하루 더 생각하세요.', '눈썹과 눈 사이가 알맞아 차분해 보여요.', '눈썹과 눈 사이가 넉넉해요. 마음이 너그러워 누구나 편하게 다가와요. 너무 편하게 대하는 사람에게는 선을 알려 주세요.'],
    },
    nose: {
      title: '코 — 자기 힘과 재물을 보는 자리',
      w: ['콧방울이 단정해요. 쓸 곳과 안 쓸 곳을 가려 돈을 알뜰하게 쓰는 사람으로 봐요. 나를 위한 돈까지 너무 아끼지는 마세요.', '코 폭이 알맞아요. 버는 만큼 쓰고, 쓰는 만큼 채우는 안정된 모습으로 봐요.', '콧방울이 넉넉해요. 옛 관상에서는 재물이 머무는 코라고 했어요. 베푸는 것도 좋아하니, 남에게 쓸 돈의 한도만 정해 두면 잘 모여요.'],
      len: ['얼굴 가운데가 짧은 편이에요. 일을 빨리 정하고 빨리 시작해요. 이른 나이에 제 일을 찾기도 해요.', '얼굴 가운데 길이가 알맞아요. 나설 때와 기다릴 때를 잘 가려요.', '얼굴 가운데가 긴 편이에요. 자존심이 있고 맡은 일은 끝을 봐요. 혼자 짊어지지 말고 한 가지는 남에게 부탁하세요.'],
    },
    mouth: {
      title: '입 — 말과 복이 드나드는 문',
      w: ['입이 작고 야무져요. 말을 아껴 믿음을 얻는 사람으로 봐요. 꼭 필요한 부탁이나 고마움까지 삼키지는 마세요.', '입 크기가 알맞아요. 말할 때와 들을 때를 잘 가리는 모습이에요.', '입이 시원하게 커요. 여럿이 모인 자리에서 빛나고 말에 힘이 있어요. 흥이 나면 비밀까지 나올 수 있으니 그것만 조심하세요.'],
      lip: ['입술이 얇은 편이에요. 할 말을 짧고 분명하게 해요. 차갑게 들릴 수 있으니 고맙다는 말을 먼저 붙여 보세요.', '입술 두께가 알맞아 말이 부드럽게 들려요.', '입술이 도톰해요. 정이 많고 맛있는 것을 나누는 기쁨을 아는 사람으로 봐요. 정 때문에 빌려준 돈은 없는지 살펴보세요.'],
    },
    jaw: {
      title: '턱선 — 의지와 말년의 힘',
      v: ['턱선이 갸름해요. 변화에 빠르고 감각이 좋은 사람으로 봐요. 체력보다 마음이 먼저 달려가기 쉬우니 잠을 아끼지 마세요.', '턱이 얼굴을 알맞게 받쳐 줘요. 급할 때도 중심을 잘 잡는 모습이에요.', '턱이 넓고 단단해요. 한번 시작한 일을 오래 버티며 해내는 사람으로 봐요. 옛 관상에서는 나이 들어 집과 사람이 든든한 얼굴로 보았어요.'],
    },
    axes: ['추진력', '섬세함', '친화력', '신중함'],
    sum: { title: '정리해서 보면', body: (k: string[]) => `${k.join(', ')} — 이런 특징이 두드러지기 쉬워요.` },
    note: '얼굴 생김새로 성향을 살펴보는 전통 방식이에요. 가볍게 참고만 하시고, 표정이나 조명·각도에 따라 달라질 수 있으니 여유롭게 받아들이세요.',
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
