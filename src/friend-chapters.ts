/** 친구 찰떡궁합 · 배신자 사주: 두 사람의 궁합 계산값(matchCalc)으로 쓴 관계 풀이. 재미·참고용이며 사람을 단정하지 않는다. */
import type { Element } from './engine/types'
import type { MatchCalc, RelKind } from './myeongri/match'
import type { Chapter } from './match-chapters'

const EL: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const good = (k: RelKind) => k === 'harmony' || k === 'half'
const lines = (...s: (string | false | undefined)[]) => s.filter(Boolean) as string[]
export interface FIn { calc: MatchCalc; a: string; b: string }
const nm = (s: string) => (s === '나' ? '나' : s + '님')

export function friendChapters({ calc: c, a, b }: FIn): Chapter[] {
  const tier = c.score >= 80 ? '이 정도면 찰떡이에요' : c.score >= 65 ? '잘 맞는 편이에요' : c.score >= 50 ? '노력하면 오래가는 사이예요' : '서로 다른 점이 뚜렷한 사이예요'
  const rel = c.stemRel === 'combine' ? '만나면 말이 잘 통하고 금방 가까워지는 사이예요.' : c.stemRel === 'same' ? '비슷한 점이 많아 설명하지 않아도 통하는 사이예요. 같은 약점도 같이 있어서 둘 다 지칠 땐 서로 챙길 여유가 적어요.' : c.stemRel === 'feed' ? '한쪽이 챙기고 한쪽이 힘을 얻는 사이예요. 고마움을 말로 자주 표현하면 오래가요.' : c.stemRel === 'control' ? '한쪽이 이끌고 한쪽이 맞춰 주는 사이예요. 맞춰 주는 쪽이 쌓아 두지 않게 속마음을 나눠야 해요.' : c.stemRel === 'clash' ? '성격이 정면으로 부딪히는 사이예요. 솔직해서 편한 날과 날 서는 날이 번갈아 와요.' : '큰 끌림도 큰 충돌도 없이 담백한 사이예요. 만날 계기를 만들어야 가까워져요.'
  const fill = c.fills.length ? c.fills.map((f) => `${nm(f.who === 'a' ? a : b)}에게 필요한 ${EL[f.el]}의 기운을 상대가 ${f.level === 'rich' ? '넉넉히' : '어느 정도'} 가지고 있어요`).join('. ') + '. 곁에 있으면 서로 부족한 부분이 채워지기 쉬워요.' : '서로 부족한 기운을 크게 채워 주지는 않지만, 크게 부딪히지도 않는 편이에요.'
  return [
    { no: '01', title: '찰떡궁합 점수', paras: [`${nm(a)}과 ${nm(b)}의 친구 궁합은 ${c.score}점, ${tier}.`, rel] },
    { no: '02', title: '둘이 같이 있으면 좋은 점', paras: lines(fill, c.axes.flow >= 60 ? '대화의 흐름이 자연스러워서 오래 이야기해도 지치지 않아요.' : '대화 속도가 달라서 처음엔 어색해도 익숙해지면 편해져요.', c.axes.together >= 60 ? '같이 있는 시간이 길수록 편안해지는 사이예요. 여행이나 취미를 함께 해 보세요.' : '붙어 있는 시간보다 각자의 시간을 존중할 때 더 좋아져요.') },
    { no: '03', title: '부딪히기 쉬운 순간', paras: lines(c.axes.conflict < 55 ? '농담이 선을 넘거나 약속이 어긋날 때 서운함이 쌓이기 쉬워요. 서운하면 그날 바로 말하세요.' : '큰 다툼은 드문 편이에요. 서운한 말은 미루지 않고 짧게 푸는 습관이면 충분해요.', bad(c.dayBranch) ? '가까이 지낼수록 서로의 생활 방식이 부딪히는 부분이 보여요. 같이 살거나 여행할 땐 규칙을 미리 정해 두세요.' : good(c.dayBranch) ? '생활 리듬이 비슷해서 함께 지내기 편해요.' : undefined) },
    { no: '04', title: '오래 가는 사이가 되려면', paras: ['돈 얘기와 약속은 가볍게 넘기지 말고 짧게라도 확인하세요.', '생일과 힘든 날 한마디가 우정을 오래 가게 해요.', '이 풀이는 전통 명리를 읽기 쉽게 옮긴 재미·참고용이에요. 관계는 두 사람이 만들어 가요.'] },
  ]
}

export function betrayChapters({ calc: c, a, b }: FIn): Chapter[] {
  const risk = 100 - c.score
  const lv = risk >= 55 ? '마음 놓기 전에 확인이 필요한 편' : risk >= 38 ? '평범한 사이, 선만 지키면 괜찮은 편' : '믿고 지내도 되는 편'
  const money = c.aSeesB === '겁재' || c.aSeesB === '편재' || c.bSeesA === '겁재' || c.bSeesA === '편재'
  return [
    { no: '01', title: '이 사람, 믿어도 될까', paras: [`${nm(a)}과 ${nm(b)}은 사주로 보면 ${lv}이에요.`, '배신이 있는지를 맞히는 풀이가 아니라, 관계에서 서운함이나 오해가 생기기 쉬운 지점을 미리 알려 드리는 재미·참고용 풀이예요. 한 사람을 나쁘게 단정하지 않아요.'] },
    { no: '02', title: '틀어지기 쉬운 지점', paras: lines(money ? '돈이 오가는 일에서 마음이 어긋나기 쉬워요. 빌려주거나 같이 투자하는 일은 기록을 남기고 시작하세요.' : '돈보다 말과 약속에서 마음이 상하기 쉬워요.', bad(c.dayBranch) ? '생활 방식과 가치관이 부딪히는 자리가 있어요. 사소한 일이 쌓여 거리가 생기기 쉬워요.' : undefined, bad(c.monthBranch) ? '사회적인 입장이나 일에서 이해관계가 엇갈릴 수 있어요. 경쟁하는 상황은 조심하세요.' : undefined, c.stemRel === 'control' ? '한쪽이 주도하고 한쪽이 눌리는 구조라, 눌린 쪽이 마음에 담아 두다 갑자기 멀어질 수 있어요.' : undefined) },
    { no: '03', title: '믿을 수 있는 신호', paras: ['약속한 시간과 일을 작은 것부터 지키는지 보세요.', '내가 힘들 때 연락이 오는지, 다른 사람 앞에서 내 얘기를 어떻게 하는지가 사주보다 정확한 신호예요.', c.axes.express >= 60 ? '서로 속마음을 표현하는 편이라 오해가 생겨도 풀기 쉬워요.' : '속마음을 잘 말하지 않는 사이라 오해가 길어질 수 있어요. 먼저 물어보세요.'] },
    { no: '04', title: '관계를 지키는 방법', paras: ['돈과 비밀은 감정이 좋을 때 선을 정해 두세요.', '서운함은 그날 말로 풀고, 제3자에게 먼저 털어놓지 마세요.', '이 풀이는 재미·참고용이에요. 실제 사람을 판단하는 근거로 쓰지 마세요.'] },
  ]
}
