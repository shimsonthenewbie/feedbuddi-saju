/**
 * 동물상 + "~할 상" 이름표 (재미용). 얼굴 측정 비율의 z값과 동물별 '닮음 방향'을 견줘 가장 가까운 동물을 고른다.
 * 기준값은 face/read.ts 의 NORM 과 같이 초안이며, 사진을 늘려 가며 다듬는다.
 * 귀·앞니·볼살·목선처럼 지금 측정하지 못하는 특징은 쓰지 않는다.
 */
import type { Metrics } from './measure'
import { NORM } from './read'

type K = keyof typeof NORM
export type AnimalKey = 'dog' | 'cat' | 'dino' | 'snake' | 'fox' | 'rabbit' | 'turtle' | 'deer' | 'bear' | 'tiger' | 'frog' | 'hamster' | 'horse' | 'mouse' | 'fish'
const z = (m: Metrics, k: K) => (m[k] - NORM[k][0]) / NORM[k][1]

const PROTO: Record<AnimalKey, Partial<Record<K, number>>> = {
  dog: { eyeW: 1, eyeTilt: -1.2, eyeOpen: 0.6, lip: 0.4, ratio: -0.3 },
  cat: { eyeTilt: 1.2, eyeGap: -0.5, ratio: 0.3, mouthW: -0.4, jaw: -0.3, noseW: -0.3 },
  dino: { jaw: 1, mouthW: 0.9, mid: 0.6, browArch: -0.5, noseLen: 0.5, noseW: 0.4 },
  snake: { eyeOpen: -1.1, eyeTilt: 0.7, ratio: 0.6, jaw: -0.6, lip: -0.6 },
  fox: { eyeTilt: 1, ratio: 0.6, jaw: -0.9, mouthW: -0.5, noseLen: 0.3, lower: 0.5, eyeW: -0.3 },
  rabbit: { eyeW: 0.8, eyeOpen: 0.6, ratio: -0.4, mouthW: -0.8, jaw: -0.4 },
  turtle: { eyeOpen: 1, mouthW: 1, eyeW: 0.4, lip: 0.3, ratio: -0.3 },
  deer: { eyeW: 1, ratio: 0.8, eyeTilt: -0.4, jaw: -0.7, browArch: 0.4 },
  bear: { ratio: -0.8, jaw: 0.5, eyeW: -0.7, noseW: 0.6, lip: 0.3, eyeTilt: -0.4 },
  tiger: { jaw: 1, eyeTilt: 0.7, browArch: -0.6, mouthW: 0.6, noseW: 0.4 },
  frog: { eyeW: 1, eyeOpen: 0.8, eyeGap: 0.8, mouthW: 0.7 },
  hamster: { ratio: -1, mouthW: -0.6, eyeW: 0.5, eyeOpen: 0.5, jaw: 0.3 },
  horse: { ratio: 1, mid: 0.8, noseLen: 0.7, jaw: 0.4 },
  mouse: { eyeW: -0.45, mouthW: -0.8, noseW: -0.6, eyeGap: -0.6, ratio: 0.2 },
  fish: { eyeOpen: 0.9, eyeGap: 0.8, eyeW: 0.4, mouthW: -0.2, lip: 0.5, ratio: -0.3 },
}
/** 동물마다 '이 특징은 꼭 있어야' 하는 조건. 하나라도 안 맞으면 후보에서 뺀다(기준값이 조금 어긋나도 한 동물로 쏠리지 않게). */
type Gate = [K, '>=' | '<=', number]
const GATE: Record<AnimalKey, Gate[]> = {
  dog: [['eyeTilt', '<=', 0.3], ['eyeW', '>=', -0.2]],
  cat: [['eyeTilt', '>=', 0.5]],
  dino: [['jaw', '>=', 0.4], ['mouthW', '>=', 0.2], ['eyeTilt', '<=', 0.5]],
  snake: [['eyeOpen', '<=', -0.3], ['ratio', '>=', 0]],
  fox: [['eyeTilt', '>=', 0.6], ['mouthW', '<=', 0.3], ['jaw', '<=', 0.2]],
  rabbit: [['eyeW', '>=', 0.2], ['mouthW', '<=', 0.2]],
  turtle: [['eyeOpen', '>=', 0.3], ['mouthW', '>=', 0.3]],
  deer: [['ratio', '>=', 0.2], ['eyeW', '>=', 0.2]],
  bear: [['ratio', '<=', 0.2], ['jaw', '>=', -0.3]],
  tiger: [['jaw', '>=', 0.4], ['eyeTilt', '>=', 0.2]],
  frog: [['eyeW', '>=', 0.3], ['eyeGap', '>=', 0.2]],
  hamster: [['ratio', '<=', -0.3], ['mouthW', '<=', 0.2]],
  horse: [['ratio', '>=', 0.5], ['noseLen', '>=', 0.2]],
  mouse: [['mouthW', '<=', -0.3], ['eyeW', '<=', 0]],
  fish: [['eyeOpen', '>=', 0.3], ['eyeGap', '>=', 0.3]],
}
const EVI = {
  ko: {
    'eyeTilt+': '눈꼬리가 위로 올라가 또렷한 인상을 주기 쉽습니다.', 'eyeTilt-': '눈꼬리가 살짝 내려가 순한 인상을 주기 쉽습니다.', 'ratio+': '얼굴형이 갸름하고 길게 느껴지기 쉽습니다.', 'ratio-': '얼굴형이 둥글고 짧은 편으로 보이기 쉽습니다.',
    'jaw+': '턱선이 단단하고 또렷하게 드러나기 쉽습니다.', 'jaw-': '턱선이 갸름해요', 'eyeW+': '눈이 시원하게 크고 또렷해 보이기 쉽습니다.', 'eyeW-': '눈이 작고 단정한 인상을 주기 쉽습니다.', 'mouthW+': '입이 시원하게 크고 선명해 보이기 쉽습니다.',
    'mouthW-': '입이 작고 단정하게 여며져 보이기 쉽습니다.', 'lip+': '입술이 도톰해요', 'lip-': '입술이 얇아요', 'noseW+': '코가 풍성해요', 'noseW-': '코가 단정해요', 'noseLen+': '코 구간이 길어요',
    'eyeGap-': '두 눈이 가까워요', 'eyeGap+': '두 눈 사이가 넓어 여유로운 인상을 주기 쉽습니다.', 'browArch-': '눈썹이 곧고 평평해 담백한 느낌을 주기 쉽습니다.', 'browArch+': '눈썹이 둥글게 휘어 부드러운 인상을 주기 쉽습니다.', 'eyeOpen+': '눈이 동그랗게 열려 맑은 인상을 주기 쉽습니다.',
    'eyeOpen-': '눈매가 길고 가늘어 차분한 인상을 주기 쉽습니다.', 'browLen+': '길게 뻗은 눈썹 특징', 'browGap+': '눈썹과 눈 사이 여백 특징', 'mid+': '눈썹~코 사이 얼굴 길이 특징',
  } as Record<string, string>,
  en: {
    'eyeTilt+': 'Upturned eye corners', 'eyeTilt-': 'Slightly downturned, gentle eyes', 'ratio+': 'A slim, long face', 'ratio-': 'A round, short face',
    'jaw+': 'A firm, defined jaw', 'jaw-': 'A slender jaw', 'eyeW+': 'Big open eyes', 'eyeW-': 'Small, neat eyes', 'mouthW+': 'A wide mouth',
    'mouthW-': 'A small, tidy mouth', 'lip+': 'Full lips', 'lip-': 'Thin lips', 'noseW+': 'A fuller nose', 'noseW-': 'A neat nose', 'noseLen+': 'A long nose zone',
    'eyeGap-': 'Eyes set close', 'eyeGap+': 'Eyes set wide', 'browArch-': 'Straight, flat brows', 'browArch+': 'Rounded brows', 'eyeOpen+': 'Round, open eyes',
    'eyeOpen-': 'Long, narrow eyes', 'browLen+': 'Long brows', 'browGap+': 'A roomy brow-to-eye gap', 'mid+': 'A long middle zone (brows to nose)',
  } as Record<string, string>,
}
const EMOJI: Record<AnimalKey, string> = { dog: '🐶', cat: '🐱', dino: '🦖', snake: '🐍', fox: '🦊', rabbit: '🐰', turtle: '🐢', deer: '🦌', bear: '🐻', tiger: '🐯', frog: '🐸', hamster: '🐹', horse: '🐴', mouse: '🐭', fish: '🐟' }
/** 서로 잘 어울리는 짝(재미) */
export const MATE: Record<AnimalKey, AnimalKey> = { dog: 'cat', cat: 'dog', fox: 'bear', bear: 'fox', rabbit: 'tiger', tiger: 'rabbit', deer: 'horse', horse: 'deer', snake: 'turtle', turtle: 'snake', dino: 'hamster', hamster: 'dino', frog: 'fish', fish: 'frog', mouse: 'dog' }

const NAME_KO: Record<AnimalKey, string> = { dog: '강아지', cat: '고양이', dino: '공룡', snake: '뱀', fox: '여우', rabbit: '토끼', turtle: '거북이', deer: '사슴', bear: '곰', tiger: '호랑이', frog: '개구리', hamster: '햄스터', horse: '말', mouse: '생쥐', fish: '물고기' }
const NAME_EN: Record<AnimalKey, string> = { dog: 'Puppy', cat: 'Cat', dino: 'Dinosaur', snake: 'Snake', fox: 'Fox', rabbit: 'Rabbit', turtle: 'Turtle', deer: 'Deer', bear: 'Bear', tiger: 'Tiger', frog: 'Frog', hamster: 'Hamster', horse: 'Horse', mouse: 'Mouse', fish: 'Fish' }
const TAGS_KO: Record<AnimalKey, string[]> = {
  dog: ['다정함', '충직함', '인복'], cat: ['도도함', '눈치', '독립적'], dino: ['카리스마', '개성', '입체적'], snake: ['신비로움', '냉정미', '몽환적'], fox: ['재치', '매력', '센스'],
  rabbit: ['순수', '친화력', '귀염성'], turtle: ['밝음', '상큼함', '긍정'], deer: ['섬세함', '품위', '감성'], bear: ['듬직함', '푸근함', '뚝심'], tiger: ['카리스마', '결단력', '승부욕'],
  frog: ['위트', '표현력', '유쾌함'], hamster: ['귀염성', '보호본능', '발랄함'], horse: ['시원시원', '활동적', '자유로움'], mouse: ['기민함', '꼼꼼함', '재치'], fish: ['개성', '도회적', '독특함'],
}
const TAGS_EN: Record<AnimalKey, string[]> = {
  dog: ['Warm', 'Loyal', 'Well-liked'], cat: ['Cool', 'Perceptive', 'Independent'], dino: ['Charismatic', 'Distinct', 'Striking'], snake: ['Mysterious', 'Cool-toned', 'Dreamy'], fox: ['Witty', 'Charming', 'Sharp'],
  rabbit: ['Pure', 'Friendly', 'Cute'], turtle: ['Bright', 'Fresh', 'Positive'], deer: ['Delicate', 'Graceful', 'Soulful'], bear: ['Steady', 'Cozy', 'Gritty'], tiger: ['Charismatic', 'Decisive', 'Competitive'],
  frog: ['Witty', 'Expressive', 'Fun'], hamster: ['Cute', 'Protective-worthy', 'Lively'], horse: ['Open', 'Active', 'Free'], mouse: ['Quick', 'Meticulous', 'Clever'], fish: ['Individual', 'Urban', 'Unique'],
}
const BODY_KO: Record<AnimalKey, string> = {
  dog: '첫인상에서 마음이 놓이기 쉽고, 가까이 지낼수록 챙기는 정이 깊어지는 경향이 있습니다. 인연을 소중히 대하는 것이 좋습니다.',
  cat: '친해지기까지 시간이 걸릴 수 있지만, 마음을 열면 관계가 깊어지기 쉽습니다. 서두르지 않고 천천히 다가가는 것이 좋습니다.',
  dino: '대인관계에서 존재감이 두드러지기 쉬운 인상입니다. 개성이 뚜렷한 만큼 주변과 호흡을 맞추며 이어 가는 것이 좋습니다.',
  snake: '속마음을 바로 드러내지 않아 신비로운 느낌이 들기 쉽습니다. 시간을 두고 알아가며 신뢰를 쌓는 것이 좋습니다.',
  fox: '분위기를 읽고 재치 있게 풀어가는 힘이 돋보이기 쉽습니다. 주변 사람들과 자연스럽게 어우러지며 장점을 살리는 것이 좋습니다.',
  rabbit: '대인관계에서 순한 인상을 주어 주변의 챙김을 받기 쉬운 편입니다. 상대의 호의를 당연하게 여기지 않는 것이 좋습니다.',
  turtle: '모임이나 일상에서 밝은 기운을 전하기 쉬운 인상입니다. 기분 좋은 에너지를 나누며 관계를 넓히는 것이 좋습니다.',
  deer: '감정이 섬세하게 반응하여 차분하고 품위 있는 분위기가 흐르기 쉽습니다. 마음이 예민해질 때는 잠시 숨을 고르는 것이 좋습니다.',
  bear: '맡은 일이나 약속을 끝까지 밀고 가는 힘이 생기기 쉽습니다. 말이 적어도 행동으로 보여주는 편이니 페이스를 지키는 것이 좋습니다.',
  tiger: '결정을 내리면 추진력이 실리기 쉬운 얼굴입니다. 조급해지기보다 방향을 한 번 더 점검하며 나아가는 것이 좋습니다.',
  frog: '표현력이 살아나면서 분위기를 유쾌하게 이끌기 쉬운 편입니다. 말과 행동에 여유를 두면 매력이 더 살아납니다.',
  hamster: '주변에서 귀엽고 발랄하게 보이기 쉬운 인상입니다. 밝은 매력을 살리되 가벼워 보이지 않게 균형을 맞추는 것이 좋습니다.',
  horse: '활동 반경이 넓어지고 막힘 없이 움직이기 쉬운 기질입니다. 한곳에 묶이기보다 자유롭게 흐름을 타는 것이 좋습니다.',
  mouse: '상황을 빠르게 파악하고 세세하게 챙기는 쪽으로 흐르기 쉽습니다. 작은 것까지 신경 쓰다 지치지 않도록 쉬어 가는 것이 좋습니다.',
  fish: '독특한 분위기로 시선을 끌고 개성이 드러나기 쉬운 타입입니다. 나만의 색깔을 지키되 타인의 시선에 너무 매이지 않는 것이 좋습니다.',
}
const BODY_EN: Record<AnimalKey, string> = {
  dog: 'Gentle, clear eyes put new people at ease. Once someone is in your corner, you stay loyal to the end.',
  cat: 'Upturned eyes and crisp lines. It takes time to get close, but when you open up it runs deep and lasts.',
  dino: 'Defined bone structure and an open mouth line make a face that is hard to forget. Strong individuality and presence.',
  snake: 'Long, cool eyes and smooth lines. You keep yourself to yourself, which reads as mysterious; depth shows as people know you.',
  fox: 'Slim lines and upturned eyes read as wit and flair. You read the room and draw people in.',
  rabbit: 'Bright eyes and a small, neat mouth give a gentle look that naturally makes people want to look out for you.',
  turtle: 'Round eyes and an open mouth line carry bright energy. People feel better around you.',
  deer: 'Long, soft lines with clear eyes. Delicate sensibility and a graceful air.',
  bear: 'A round, solid outline feels warm. You say little, but what you take on you carry through.',
  tiger: 'A defined jaw and upturned eyes show decisiveness. Once you decide, you push it through.',
  frog: 'Big eyes set wide and an open mouth show wit. Expressive, and you make a room more fun.',
  hamster: 'A small round face with clear eyes reads as cute. Lively, and people want to look out for you.',
  horse: 'A long face and nose line, open and easy. Active and free-moving by nature.',
  mouse: 'Small, compact features read as quick. Perceptive and careful with details.',
  fish: 'Round eyes set wide give distinctive proportions. Urban, with a mood of your own.',
}
const LOOK_KO: Record<AnimalKey, string> = {
  dog: '처음 만나는 사람과도 편하게 이어지기 쉬운 인상입니다. 부드러운 태도를 유지하며 좋은 인연을 차근차근 쌓는 것이 좋습니다.',
  cat: '차가워 보일 수 있으나 속은 영리하게 움직이는 경향이 있습니다. 첫인상만으로 오해가 생기지 않게 부드럽게 풀어 가는 것이 좋습니다.',
  dino: '이목구비가 큼직하게 부각되며 강렬한 인상이 남기 쉽습니다. 자기주장이 강해 보일 수 있으니 듣는 자세를 함께 두는 것이 좋습니다.',
  snake: '차분하고 신비로운 기운이 감돌기 쉬운 인상입니다. 혼자만의 시간을 가지며 마음을 정리하는 것이 좋습니다.',
  fox: '상황 판단이 빠르고 날렵한 인상을 주기 쉬운 편입니다. 성급하게 결론 내리기보다 한 템포 늦춰 보는 것이 좋습니다.',
  rabbit: '순하고 단정한 느낌을 주어 편안하게 다가가기 쉬운 얼굴입니다. 다정한 분위기를 살려 관계를 이어 가는 것이 좋습니다.',
  turtle: '웃는 모습이 먼저 떠오르며 호감을 얻기 쉬운 인상입니다. 밝은 표정을 유지하며 주변과 잘 어울리는 것이 좋습니다.',
  deer: '단아하고 부드러운 분위기가 자연스럽게 묻어나기 쉽습니다. 차분한 흐름을 지키며 무리하지 않는 것이 좋습니다.',
  bear: '듬직하고 푸근한 인상을 주어 기댈 수 있는 느낌이 들기 쉽습니다. 묵직한 태도를 유지하며 믿음을 쌓는 것이 좋습니다.',
  tiger: '단단하고 또렷한 인상으로 힘이 실리기 쉬운 얼굴입니다. 고집이 세게 비치지 않도록 유연함을 더하는 것이 좋습니다.',
  frog: '재치 있는 표정으로 주변 분위기를 띄우기 쉬운 편입니다. 유쾌함을 살리되 말실수가 없도록 살펴보는 것이 좋습니다.',
  hamster: '귀엽고 생기 있는 인상으로 활기가 돌기 쉬운 편입니다. 밝은 기운을 이어 가며 즐겁게 소통하는 것이 좋습니다.',
  horse: '시원시원하고 큼직한 인상이 뚜렷하게 남기 쉽습니다. 넓게 보는 시선을 살려 답답함을 줄이는 것이 좋습니다.',
  mouse: '단정하고 또렷한 동안 인상이 이어지기 쉬운 편입니다. 차분하게 기본기를 다지며 나아가는 것이 좋습니다.',
  fish: '개성 있고 세련된 느낌이 돋보이기 쉬운 인상입니다. 나만의 기준을 세우되 주변과 조화를 이루는 것이 좋습니다.',
}
const LOOK_EN: Record<AnimalKey, string> = {
  dog: 'Soft round outline, clear eyes and gentle corners. An impression that puts new people at ease.',
  cat: 'Upturned eyes and crisp face lines. Cool and clever around the eyes.',
  dino: 'Strong jaw and cheek structure with a long middle line. The open mouth makes the features read big.',
  snake: 'Long, narrow eyes and a smoothly slender face line. Cool and mysterious.',
  fox: 'A slim face with upturned eyes and a small mouth. Sleek and clever-looking.',
  rabbit: 'Big clear eyes and a small tidy mouth. Gentle and cute.',
  turtle: 'Round eyes and a wide mouth line. A look that brings a bright smile to mind.',
  deer: 'A long face with soft lines and big eyes. Clear and graceful.',
  bear: 'A round, solid face with small eyes and a fuller nose. Warm and dependable.',
  tiger: 'A firm jaw and upturned eyes. Sharp and strong.',
  frog: 'Big eyes set wide and an open mouth. Expressive and witty-looking.',
  hamster: 'A small round face and a small mouth. Clear eyes make it cute and lively.',
  horse: 'A long face with a long middle and nose line. Open, generous features.',
  mouse: 'Small features packed close together. Quick and neat with a youthful look.',
  fish: 'Round eyes set wide. Distinctive proportions that read individual and urban.',
}

const T = {
  ko: {
    name: NAME_KO, tags: TAGS_KO, body: BODY_KO, look: LOOK_KO,
    similar: '닮은 점 살펴보기', mixed: (a: string) => `${a} 기운도 살짝 섞여 있을 수 있습니다.`,
    fortune: { lead: '왕이 될 상', care: '대기만성 상', friend: '사랑받는 상', art: '감성 부자 상', wealth: '재물이 모이는 상', noble: '귀인을 부르는 상' },
    fortuneBody: {
      lead: '사람들 앞에서 중심을 잡고 이끌 기회가 생기기 쉽습니다. 나서야 할 때 주도적으로 움직이는 것이 좋습니다.',
      care: '시간이 흐를수록 평가나 결과가 따라오기 쉬운 편입니다. 조급해하지 않고 차분히 쌓아 가는 것이 좋습니다.',
      friend: '주변에 사람이 모이고 도움의 손길이 닿기 쉬운 흐름입니다. 평소 관계를 잘 챙기며 고마움을 표현하는 것이 좋습니다.',
      art: '분위기나 감정의 변화를 먼저 눈치채기 쉬운 편입니다. 섬세한 감각을 잘 살리되 과민해지지 않게 조절하는 것이 좋습니다.',
      wealth: '재물이나 기회가 모이는 흐름에 신경 쓰기 쉬운 자리입니다. 들어오고 나가는 돈을 꼼꼼히 살피는 것이 좋습니다.',
      noble: '사람 인연, 특히 어른이나 윗사람의 도움이 닿기 쉬운 부분입니다. 주변 어른들과의 인연을 소중히 여기는 것이 좋습니다.',
    },
    mate: '잘 어울리는 짝',
    title: (y: number, f: string) => `${y}년의 나는 ${f}`,
    share: (a: string, f: string) => `나는 ${a}상, ${f}! 너는 무슨 관상이야?`,
  },
  en: {
    name: NAME_EN, tags: TAGS_EN, body: BODY_EN, look: LOOK_EN,
    similar: 'What matches', mixed: (a: string) => `A touch of ${a} is mixed in.`,
    fortune: { lead: 'Born to lead', care: 'A late bloomer', friend: 'Loved by many', art: 'Rich in feeling', wealth: 'A wealth-gathering face', noble: 'A magnet for mentors' },
    fortuneBody: {
      lead: 'Drive stands out, and you shine when people look to you.',
      care: 'Caution stands out. You do not rush, and you grow brighter with time.',
      friend: 'Sociability stands out. People gather and help follows you.',
      art: 'Sensitivity stands out. You notice through feel before logic.',
      wealth: 'A fuller nose is, in traditional reading, a place where money and chances gather.',
      noble: 'Long brows are read as ties to people, especially helpful elders.',
    },
    mate: 'Best match',
    title: (y: number, f: string) => `${y}: ${f}`,
    share: (a: string, f: string) => `I got the ${a} face — ${f}! What is yours?`,
  },
} as const

export interface AnimalOut {
  key: AnimalKey; emoji: string; name: string; tags: string[]; body: string; look: string; similarT: string; evidence: string[]; mixed: string | null
  mix: { emoji: string; name: string; pct: number }[]
  fortune: string; fortuneBody: string; title: string; mate: { emoji: string; name: string; label: string }; shareText: string
}

export function animalOf(m: Metrics, axes: { value: number }[], lang: 'ko' | 'en', year = new Date().getFullYear()): AnimalOut {
  const L = T[lang]
  const keys = Object.keys(PROTO) as AnimalKey[]
  const score = (k: AnimalKey) => {
    const w = PROTO[k], ks = Object.keys(w) as K[]
    const norm = Math.sqrt(ks.reduce((q, c) => q + (w[c] as number) ** 2, 0))
    return ks.reduce((q, c) => q + (w[c] as number) * z(m, c), 0) / norm
  }
  const passes = (k: AnimalKey) => GATE[k].every(([c, op, v]) => (op === '>=' ? z(m, c) >= v : z(m, c) <= v))
  const ranked = keys.map((k) => ({ k, s: score(k), ok: passes(k) })).sort((p, q) => q.s - p.s)
  const okList = ranked.filter((r) => r.ok)
  const pool = okList.length ? okList : ranked
  const best = pool[0].k
  const second = pool[1] && pool[1].s >= pool[0].s * 0.75 ? pool[1].k : null
  // 근거: 이 동물의 특징 중 이 얼굴에서 실제로 두드러진 것
  const ev = (Object.keys(PROTO[best]) as K[])
    .map((c) => ({ c, v: (PROTO[best][c] as number) * z(m, c), dir: (PROTO[best][c] as number) > 0 ? '+' : '-' }))
    .filter((e) => e.v >= 0.4 && (L === T.ko ? EVI.ko : EVI.en)[`${e.c}${e.dir}`])
    .sort((p, q) => q.v - p.v).slice(0, 3)
    .map((e) => (L === T.ko ? EVI.ko : EVI.en)[`${e.c}${e.dir}`])
  // 이름표: 재물(코) > 귀인(긴 눈썹) > 가장 높은 축
  const [drive, sense, social, care] = axes.map((a) => a.value)
  let f: keyof typeof L.fortune
  if (z(m, 'noseW') > 1) f = 'wealth'
  else if (z(m, 'browLen') > 1) f = 'noble'
  else {
    const top = Math.max(drive, sense, social, care)
    f = top === drive ? 'lead' : top === social ? 'friend' : top === sense ? 'art' : 'care'
  }
  // 닮은 정도: 상위 셋을 점수 차이에 따라 100%로 나눈다
  const top3 = pool.slice(0, 3), ex = top3.map((r) => Math.exp((r.s - top3[0].s) / 0.6)), sum = ex.reduce((a, b) => a + b, 0)
  let pcts = ex.map((e) => Math.round((e / sum) * 100)); pcts[0] += 100 - pcts.reduce((a, b) => a + b, 0)
  const mix = top3.map((r, i) => ({ emoji: EMOJI[r.k], name: L.name[r.k], pct: pcts[i] }))
  const mk = MATE[best]
  return {
    key: best, emoji: EMOJI[best], name: L.name[best], tags: [...L.tags[best]], body: L.body[best], look: L.look[best], similarT: L.similar, evidence: ev, mix, mixed: second ? L.mixed(L.name[second]) : null,
    fortune: L.fortune[f], fortuneBody: L.fortuneBody[f], title: L.title(year, L.fortune[f]),
    mate: { emoji: EMOJI[mk], name: L.name[mk], label: L.mate }, shareText: L.share(L.name[best], L.fortune[f]),
  }
}
