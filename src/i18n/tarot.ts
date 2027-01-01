/** 타로 78장 풀이 글(용용사주가 새로 쓴 문장). 카드 그림은 쓰지 않고 이름·기호로만 보여 준다. */
import { MAJOR_KO, MINOR_KO, type CardKo } from './tarot-ko'
import { MAJOR_EN, RANKS_EN, SUIT_EN } from './tarot-en'
export interface Card { id: number; name: string; en: string; mark: string; key: string; up: string; rev: string; block?: string; act?: string }

const MAJOR_NAMES = ['The Fool', 'The Magician', 'The High Priestess', 'The Empress', 'The Emperor', 'The Hierophant', 'The Lovers', 'The Chariot', 'Strength', 'The Hermit', 'Wheel of Fortune', 'Justice', 'The Hanged Man', 'Death', 'Temperance', 'The Devil', 'The Tower', 'The Star', 'The Moon', 'The Sun', 'Judgement', 'The World']
const ROMAN = ['0', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'ⅩⅠ', 'ⅩⅡ', 'ⅩⅢ', 'ⅩⅣ', 'ⅩⅤ', 'ⅩⅥ', 'ⅩⅦ', 'ⅩⅧ', 'ⅩⅨ', 'ⅩⅩ', 'ⅩⅪ']

const SUITS: Array<[string, string, string, string]> = [
  // 이름, 영문, 기호, 영역
  ['완드', 'Wands', '🜂', '열정과 행동'],
  ['컵', 'Cups', '🜄', '감정과 관계'],
  ['소드', 'Swords', '🜁', '생각과 말, 갈등'],
  ['펜타클', 'Pentacles', '🜃', '돈과 일, 현실'],
]
const koCard = (id: number, en: string, mark: string, [name, key, up, rev, block, act]: CardKo): Card => ({ id, en, mark, name, key, up, rev, block, act })
export const DECK: Card[] = [
  ...MAJOR_KO.map((m, i) => koCard(i, MAJOR_NAMES[i], ROMAN[i], m)),
  ...MINOR_KO.flatMap((suit, si) => suit.map((m, ri) => koCard(22 + si * 14 + ri, `${RANKS_EN[ri][0]} of ${SUITS[si][1]}`, SUITS[si][2], m))),
]

export const DECK_EN: Card[] = []
MAJOR_NAMES.forEach((_, i) => DECK_EN.push({ id: i, name: MAJOR_NAMES[i], en: MAJOR_NAMES[i], mark: ROMAN[i], key: MAJOR_EN[i][0], up: MAJOR_EN[i][1], rev: MAJOR_EN[i][2] }))
SUITS.forEach((s, si) => RANKS_EN.forEach((r, ri) => DECK_EN.push({
  id: 22 + si * 14 + ri, name: `${r[0]} of ${SUIT_EN[si][0]}`, en: `${r[0]} of ${SUIT_EN[si][0]}`, mark: s[2], key: `${SUIT_EN[si][3]} · ${r[1]}`,
  up: r[2].replace('{a}', SUIT_EN[si][1]), rev: r[3].replace('{a}', SUIT_EN[si][1]),
})))
export interface Drawn { card: Card; reversed: boolean }
const rnd = (n: number) => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0] % n }
export function draw(n: number, lang: 'ko' | 'en' = 'ko'): Drawn[] {
  const pool = [...(lang === 'en' ? DECK_EN : DECK)]
  const out: Drawn[] = []
  for (let i = 0; i < n; i++) { const c = pool.splice(rnd(pool.length), 1)[0]; out.push({ card: c, reversed: rnd(3) === 0 }) }
  return out
}
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
export function dailyCard(dateKey: string, seed = '', lang: 'ko' | 'en' = 'ko'): Drawn {
  const h = hash(`${dateKey}|${seed}|tarot`)
  return { card: (lang === 'en' ? DECK_EN : DECK)[h % 78], reversed: (h >>> 8) % 3 === 0 }
}

/** 자리에 맞는 풀이. 0 지금 상황 · 1 걸림돌 · 2 조언 */
export function cardText(d: Drawn, pos = 0): string {
  const c = d.card
  if (pos === 1 && c.block) return d.reversed ? `${c.block} 거꾸로 나왔으니 이 걸림돌은 이미 조금씩 풀리고 있어요.` : c.block
  if (pos === 2 && c.act) return d.reversed ? `${c.act} 거꾸로 나왔으니 서두르지 말고, 마음의 준비가 된 날에 하세요.` : c.act
  return d.reversed ? c.rev : c.up
}

const end = (w: string) => { const n = w.charCodeAt(w.length - 1) - 0xac00; return n >= 0 && n % 28 !== 0 }
const SUIT_LINE = ['행동과 의욕을 뜻하는 완드 카드가 겹쳤어요. 생각은 충분하니 이제 움직일 차례예요.', '마음과 관계를 뜻하는 컵 카드가 겹쳤어요. 무엇이 옳은지보다 내가 어떤 기분인지부터 살펴보세요.', '생각과 말을 뜻하는 소드 카드가 겹쳤어요. 머릿속에서만 굴리지 말고 믿는 사람에게 말로 꺼내 보세요.', '돈과 현실을 뜻하는 펜타클 카드가 겹쳤어요. 기분보다 숫자를 적어 보면 답이 빨리 나와요.']
/** 세 장(지금 상황·걸림돌·조언)을 한 이야기로 잇는다 */
export function threeCards(d: Drawn[]): string[] {
  const [a, b, c] = d.map((x) => x.card.key), rev = d.filter((x) => x.reversed).length
  const suits = d.map((x) => x.card.id).filter((n) => n >= 22).map((n) => Math.floor((n - 22) / 14)), major = d.length - suits.length
  const same = [0, 1, 2, 3].find((k) => suits.filter((x) => x === k).length >= 2)
  return [
    `첫 장은 ‘${a}’${end(a) ? '을' : '를'} 뜻하는 카드예요. ${d[0].reversed ? '거꾸로 나왔으니 지금 이 부분이 마음처럼 풀리지 않고 있다는 뜻이에요.' : '지금 이 부분이 질문의 한가운데에 있어요.'} 방금 머릿속에 떠오른 일이 있다면 그 일을 두고 읽어 보세요.`,
    `둘째 장 ‘${b}’${end(b) ? '은' : '는'} 걸림돌 자리에 나왔어요. 나쁜 카드라는 뜻이 아니라, 이 부분이 지나치거나 모자라서 길을 막는다는 뜻이에요.`,
    `셋째 장이 건네는 답은 ‘${c}’${end(c) ? '이에요' : '예요'}. 걸림돌을 한 번에 치우려 하지 말고, 조언 카드에 적힌 일 하나를 이번 주 안에 해 보세요.`,
    major >= 2 ? '큰 뜻을 가진 카드가 두 장 이상 나왔어요. 며칠 사이에 끝날 일이라기보다 한동안 마음에 남을 중요한 고민이에요.' : same !== undefined ? SUIT_LINE[same] : rev >= 2 ? '거꾸로 나온 카드가 많아요. 나쁜 결과라는 뜻이 아니라 아직 때가 덜 됐다는 뜻이에요. 일주일 뒤에 같은 질문으로 다시 뽑아 보세요.' : '서로 다른 카드가 고르게 나왔어요. 행동, 마음, 생각, 현실 가운데 어느 하나에만 매달리지 않아도 되는 때예요.',
  ]
}
