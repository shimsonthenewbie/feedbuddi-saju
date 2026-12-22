/** 표정·포즈 시트에서 잘라낸 캐릭터 (public/char/{동물}-{표정|포즈}.png) */
export const ZX_ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig'] as const
export type ZxExpr = 'base' | 'curious' | 'happy' | 'surprise' | 'excited' | 'think' | 'proud' | 'sleepy' | 'read' | 'stars' | 'crystal' | 'rest' | 'joy' | 'bright' | 'gloom' | 'sad' | 'smile' | 'explain'
export const GUIDES = ['sansin', 'mudang']
export const zxSrc = (animal: string, expr: ZxExpr) => (GUIDES.includes(animal) ? `/char/guide-${animal}-${expr}.png` : `/char/${animal}-${expr}.png`)
export const zxImg = (animal: string, expr: ZxExpr, cls = 'zx', fallback = true) =>
  `<img class="${cls} zm-${expr}" src="${zxSrc(animal, expr)}" alt="" loading="lazy" onerror="${fallback ? `this.onerror=function(){this.remove()};this.src='/char/zodiac-${animal}.png'` : 'this.remove()'}">`
/** 태어난 해 → 띠 */
export const animalOfYear = (y: number) => ZX_ANIMALS[(((y - 4) % 12) + 12) % 12]
/** 점수 → 표정 */
export const exprByScore = (s: number): ZxExpr => (s >= 80 ? 'joy' : s >= 62 ? 'bright' : s >= 46 ? 'base' : s >= 30 ? 'gloom' : 'sad')
/** 서비스 → 포즈 */
export const POSE: Record<string, ZxExpr> = { today: 'stars', tomorrow: 'stars', newyear: 'happy', year: 'stars', tojeong: 'crystal', tarot: 'crystal', match: 'excited', pick: 'happy', exam: 'read', ask: 'curious', wealth: 'excited', dream: 'rest', face: 'curious', hand: 'curious', solo: 'stars', report: 'read', name: 'read', koname: 'read', shop: 'happy', taegil: 'stars', mbti: 'think', past: 'think', iching: 'crystal', gusung: 'stars', astro: 'stars' }
