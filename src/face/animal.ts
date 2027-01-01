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
    'eyeTilt+': '위로 올라간 눈꼬리', 'eyeTilt-': '살짝 내려간 순한 눈꼬리', 'ratio+': '갸름하고 긴 얼굴형', 'ratio-': '둥글고 짧은 얼굴형',
    'jaw+': '단단하고 또렷한 턱선', 'jaw-': '갸름한 턱선', 'eyeW+': '시원하게 큰 눈', 'eyeW-': '작고 단정한 눈', 'mouthW+': '시원하게 큰 입',
    'mouthW-': '작고 단정한 입', 'lip+': '도톰한 입술', 'lip-': '얇은 입술', 'noseW+': '풍성한 콧방울', 'noseW-': '단정한 콧방울', 'noseLen+': '긴 코 구간',
    'eyeGap-': '가까운 두 눈 사이', 'eyeGap+': '넓은 두 눈 사이', 'browArch-': '곧고 평평한 눈썹', 'browArch+': '둥글게 굽은 눈썹', 'eyeOpen+': '동그랗게 열린 눈',
    'eyeOpen-': '길고 가는 눈매', 'browLen+': '길게 뻗은 눈썹', 'browGap+': '눈썹과 눈 사이의 넉넉한 여백', 'mid+': '긴 얼굴 가운데 구간(눈썹~코)',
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
  dog: '처음 만난 사람도 금방 말을 놓게 되는 얼굴이에요. 한번 내 사람이라고 여기면 끝까지 챙겨요. 대신 상대가 그만큼 돌려주지 않으면 속으로 많이 서운해해요. 서운한 날에는 꾹 참지 말고 “나 오늘 좀 서운했어”라고 말해 보세요.',
  cat: '가만히 있으면 도도해 보이지만 친해지면 장난도 치고 기대기도 해요. 누가 억지로 다가오면 한 발 물러나고, 기다려 주면 먼저 다가가요. 마음에 드는 사람에게는 먼저 짧은 연락 한 번을 해 보세요. 그 한 번의 힘이 커요.',
  dino: '한 번 보면 잊기 어려운 얼굴이에요. 조용히 있어도 자리를 채우는 힘이 있어서 중요한 자리에서 믿음을 줘요. 가만히 있으면 화난 줄 아는 사람도 있으니, 첫인사 때만 조금 더 웃어 보세요.',
  snake: '속을 쉽게 보여 주지 않아 더 궁금해지는 얼굴이에요. 말을 아끼는 대신 한마디가 정확해요. 다만 너무 말이 없으면 관심이 없다고 오해받아요. 고개를 끄덕여 주는 것만으로도 사이가 가까워져요.',
  fox: '분위기를 금방 읽고 재치 있게 받아치는 얼굴이에요. 어색한 자리도 부드럽게 풀어요. 눈치가 빠른 만큼 남의 기분까지 신경 쓰다 지치기 쉬워요. 모임 다음 날은 혼자 쉬는 날로 비워 두세요.',
  rabbit: '순하고 맑아 보여서 사람들이 먼저 챙겨 주고 싶어 하는 얼굴이에요. 그런데 속에는 제 고집이 분명히 있어요. 싫은 부탁을 웃으며 받아 주다 보면 나중에 힘들어요. 한 번은 “그건 어렵겠어요”라고 말해 보세요.',
  turtle: '웃으면 주변까지 환해지는 얼굴이에요. 힘든 일도 툭툭 털고 일어나는 밝은 힘이 있어요. 늘 밝아서 아무도 내 고민을 모를 때가 있어요. 가까운 사람 한 명에게는 힘든 이야기도 나눠 보세요.',
  deer: '맑고 차분해서 말을 걸기 전에 한 번 더 바라보게 되는 얼굴이에요. 작은 말투 변화도 잘 알아차려요. 그만큼 남의 한마디가 오래 남아요. 마음에 걸린 말은 그날 안에 글로 적어 털어 내세요.',
  bear: '곁에 있으면 든든하고 푸근한 얼굴이에요. 말은 많지 않아도 맡은 일을 끝까지 해내서 믿음을 얻어요. 표현이 적어 고마운 마음이 전해지지 않을 때가 있어요. 짧아도 좋으니 말로 해 주세요.',
  tiger: '눈빛에 힘이 있어 결정을 맡기고 싶은 얼굴이에요. 마음먹으면 망설이지 않고 밀고 나가요. 답답하면 목소리가 먼저 커질 수 있어요. 중요한 말일수록 한 박자 쉬고 낮은 목소리로 해 보세요.',
  frog: '표정이 살아 있어 이야기를 재미있게 만드는 얼굴이에요. 처음 가는 모임에서도 금방 웃음을 끌어내요. 농담이 앞서 진심이 가려질 때가 있어요. 중요한 이야기를 할 때는 웃음을 잠깐 내려놓으세요.',
  hamster: '보고 있으면 기분이 좋아지는 귀여운 얼굴이에요. 나이보다 어리게 보는 사람이 많아요. 가볍게 보고 일을 떠넘기는 사람이 있다면, 기한과 할 일을 또박또박 말해 주세요. 그러면 대하는 태도가 달라져요.',
  horse: '시원시원하고 거침없어 보이는 얼굴이에요. 한곳에 묶여 있으면 답답해하고, 움직일수록 표정이 살아나요. 벌여 놓고 마무리를 잊기 쉬워요. 새 일을 시작하기 전에 하던 일 하나를 끝내세요.',
  mouse: '작은 것도 놓치지 않는 야무진 얼굴이에요. 남이 지나친 실수를 먼저 찾아내서 곁에 두면 든든해요. 일어나지 않은 일까지 챙기느라 쉬지 못할 때가 있어요. 걱정은 저녁 한때에만 하기로 정해 보세요.',
  fish: '어디에도 없는 분위기를 가진 얼굴이에요. 유행을 따라가기보다 내게 어울리는 것을 알아요. 생각이 남달라 설명이 필요할 때가 있어요. 결론만 말하지 말고 왜 그렇게 생각했는지 한 줄 덧붙여 보세요.',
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
  dog: '동그란 윤곽과 맑은 눈, 순하게 내려간 눈꼬리가 마음을 놓게 해요.',
  cat: '살짝 올라간 눈꼬리와 또렷한 선 때문에 새침하고 영리해 보여요.',
  dino: '턱과 광대가 뚜렷하고 이목구비가 시원하게 커서 강한 인상이 남아요.',
  snake: '길고 가는 눈매와 매끈한 얼굴선이 서늘하고 신비로워 보여요.',
  fox: '갸름한 얼굴에 올라간 눈꼬리가 더해져 날렵하고 재치 있어 보여요.',
  rabbit: '크고 맑은 눈과 작은 입이 순하고 귀여운 느낌을 줘요.',
  turtle: '동그란 눈과 시원한 입매 덕분에 웃는 얼굴이 먼저 떠올라요.',
  deer: '긴 얼굴선과 큰 눈이 어우러져 맑고 단아해 보여요.',
  bear: '둥글고 단단한 윤곽에 작은 눈이 더해져 푸근하고 듬직해 보여요.',
  tiger: '단단한 턱과 올라간 눈꼬리가 힘 있고 또렷한 인상을 만들어요.',
  frog: '넓게 자리한 큰 눈과 시원한 입이 표정을 풍부하게 만들어요.',
  hamster: '작고 동그란 얼굴과 작은 입이 생기 있고 귀여워 보여요.',
  horse: '얼굴과 코가 길게 뻗어 시원시원하고 막힘없어 보여요.',
  mouse: '이목구비가 작고 가운데로 모여 있어 야무지고 어려 보여요.',
  fish: '둥근 눈이 넓게 자리해 세련되고 개성 있어 보여요.',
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
    similar: '닮은 점 살펴보기', mixed: (a: string) => `${a} 느낌도 살짝 섞여 있어요.`,
    fortune: { lead: '왕이 될 상', care: '대기만성 상', friend: '사랑받는 상', art: '감성 부자 상', wealth: '재물이 모이는 상', noble: '귀인을 부르는 상' },
    fortuneBody: {
      lead: '사람들이 막막할 때 나를 쳐다봐요. 옛 관상에서는 눈매와 턱에 힘이 있으면 무리를 이끈다고 보았어요. 맡을 자리가 생기면 빼지 말고 한번 해 보세요. 다만 혼자 다 하지 말고 나눠 맡기는 것이 진짜 실력이에요.',
      care: '젊을 때보다 갈수록 빛나는 얼굴이에요. 서두르지 않고 쌓은 것이 나중에 한꺼번에 드러나요. 남보다 늦어 보여 조바심 나는 날에는, 일 년 전의 나와 비교해 보세요.',
      friend: '어디를 가도 사람이 모이는 얼굴이에요. 어려울 때 도와주는 사람이 꼭 한 명은 나타나요. 받은 도움은 잊지 말고 바로 고맙다고 전하세요. 그 인사가 다음 인연을 데려와요.',
      art: '남들이 지나치는 분위기와 마음을 먼저 느끼는 얼굴이에요. 음악, 글, 사람 마음을 다루는 일에서 빛나요. 느끼는 것이 많아 쉽게 지치니 조용히 쉬는 시간을 꼭 챙기세요.',
      wealth: '옛 관상에서 코는 재물 창고로 보았고, 콧방울이 넉넉하면 모은 것을 잘 지킨다고 했어요. 들어온 돈이 머무를 자리가 있는 얼굴이에요. 월급이나 용돈이 들어온 날 먼저 떼어 모으면 이 복을 살릴 수 있어요.',
      noble: '옛 관상에서 긴 눈썹은 사람 복을 뜻했어요. 어른이나 선배가 나를 좋게 보고 길을 열어 주기 쉬워요. 명절이나 생일에 짧은 안부 한 통만 보내도 그 인연이 오래가요.',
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
