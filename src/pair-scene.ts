/** 두 사람의 풍경: 나를 나타내는 글자끼리 만났을 때의 그림. 궁합·친구·애인 풀이가 함께 쓴다. */
import type { Element } from './engine/types'
import { STEM_INFO } from './engine/constants'
import type { MatchCalc } from './myeongri/match'
import { josa } from './myeongri/fieldLuck'
import { STEM_PIC } from './scene'

export const nm = (s: string) => (s === '나' ? '나' : s + '님')
/** 이름에 조사 붙이기. '나'는 '내가'로 바꾼다 */
export const J = (s: string, p: '을/를' | '과/와' | '은/는' | '이/가') => (s === '나' && p === '이/가' ? '내가' : josa(nm(s), p))
const el = (s: string) => STEM_INFO[s].element as Element

const FEED: Record<Element, string> = { tree: '나무가 제 몸을 태워 불을 키우는', fire: '불이 재를 남겨 흙을 살찌우는', earth: '흙이 속에서 쇠를 길러 내는', metal: '쇠에 맺힌 물방울이 물줄기가 되는', water: '물이 뿌리를 적셔 나무를 키우는' }
const PRESS: Record<Element, string> = { tree: '나무뿌리가 흙을 움켜쥐는', fire: '불이 쇠를 달구어 모양을 바꾸는', earth: '흙이 둑이 되어 물길을 잡는', metal: '쇠가 나무를 다듬는', water: '물이 불길을 가라앉히는' }
const SAME: Record<Element, string> = { tree: '한 숲에 나란히 선 두 나무', fire: '한 방에 켜진 두 불빛', earth: '이웃한 두 땅', metal: '맞부딪치면 소리가 나는 두 쇠', water: '만나면 섞이는 두 물줄기' }
/** 두 사람이 만나면 어떤 그림이 되는지 */
export function pairLine(c: MatchCalc, a: string, b: string): string {
  const A = c.dayStemA, B = c.dayStemB
  const head = `${J(a, '은/는')} ${STEM_PIC[A]}, ${J(b, '은/는')} ${josa(STEM_PIC[B], '이에요/예요')}.`
  const who = (d: 'a' | 'b') => (d === 'a' ? A : B)
  const g = c.stemRel === 'combine' ? '서로 다른데 만나면 하나처럼 붙는 짝이에요. 옛사람들은 이런 만남을 부부의 인연이라고 불렀어요.'
    : c.stemRel === 'clash' ? '정면으로 마주 선 짝이에요. 눈에 확 띄는 만큼 부딪히는 소리도 커요.'
    : c.stemRel === 'same' ? `${josa(SAME[el(A)], '이에요/예요')}. 닮아서 편하고, 닮아서 양보가 없어요.`
    : c.stemRel === 'feed' ? `${FEED[el(who(c.direction ?? 'a'))]} 사이예요. 한쪽은 주면서 기쁘고, 한쪽은 받으면서 자라요.`
    : c.stemRel === 'control' ? `${PRESS[el(who(c.direction ?? 'a'))]} 사이예요. 잘 맞으면 서로 쓸모 있는 모양이 되고, 지나치면 한쪽이 아파요.`
    : '가까이 있어도 서로를 크게 흔들지 않는 짝이에요. 천천히 정이 들어요.'
  return `${head} ${g}`
}
