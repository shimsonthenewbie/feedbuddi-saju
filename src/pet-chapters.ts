/** 반려동물 사주: 내 사주의 용신·부족 오행과 동물의 기운, 동물의 띠(생년을 알 때)로 보는 궁합. 재미·참고용. */
import type { Element, SajuResult } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind } from './myeongri/match'
import { GEN, CTRL, type Analysis } from './myeongri'
import type { Chapter } from './match-chapters'

export const PETS: { k: string; el: Element; trait: string; care: string }[] = [
  { k: '강아지', el: 'fire', trait: '반응이 빠르고 마음을 바로 표현하는 아이', care: '매일 산책과 놀이 시간을 정해 두기' },
  { k: '고양이', el: 'metal', trait: '예민하고 독립적이며 마음을 열면 오래가는 아이', care: '숨을 곳과 혼자 쉬는 자리 마련하기' },
  { k: '토끼', el: 'earth', trait: '조용하고 안정을 좋아하는 아이', care: '일정한 식사 시간과 조용한 환경 지키기' },
  { k: '햄스터', el: 'fire', trait: '작지만 활동적인 아이', care: '운동 바퀴와 은신처 챙기기' },
  { k: '고슴도치', el: 'fire', trait: '낯을 가리지만 익숙해지면 따르는 아이', care: '온도 관리와 천천히 친해지기' },
  { k: '앵무새', el: 'tree', trait: '소리와 교감으로 자라는 아이', care: '매일 말 걸어 주고 놀아 주기' },
  { k: '도마뱀·파충류', el: 'tree', trait: '느리게 마음을 열고 관찰이 즐거운 아이', care: '사육 환경과 온도·습도 꾸준히 맞추기' },
  { k: '거북이', el: 'water', trait: '느긋하고 오래 곁을 지키는 아이', care: '물 관리와 햇볕 쬐는 시간 챙기기' },
  { k: '물고기', el: 'water', trait: '고요하게 마음을 안정시켜 주는 아이', care: '수질과 먹이 시간 일정하게 관리하기' },
  { k: '페럿', el: 'metal', trait: '호기심 많고 장난기 있는 아이', care: '풀어 놓고 노는 시간 확보하기' },
  { k: '기니피그', el: 'earth', trait: '순하고 사람을 반기는 아이', care: '건초와 채소를 매일 챙기기' },
]
const EL: Record<Element, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const brOf = (y: number) => EARTH[(((y - 4) % 12) + 12) % 12]
const ANI: Record<string, string> = { 子: '쥐', 丑: '소', 寅: '호랑이', 卯: '토끼', 辰: '용', 巳: '뱀', 午: '말', 未: '양', 申: '원숭이', 酉: '닭', 戌: '개', 亥: '돼지' }

export function petScore(r: SajuResult, a: Analysis, petKey: string, petYear?: number) {
  const pet = PETS.find((p) => p.k === petKey) ?? PETS[0]
  const dayBr = r.pillars[1].pillar.branch
  let s = 62
  const why: string[] = []
  const yong = a.yongsin.primary
  if (pet.el === yong) { s += 18; why.push(`${pet.k}의 ${EL[pet.el]} 기운이 내 사주가 필요로 하는 기운과 같아요.`) }
  else if (GEN[pet.el] === yong) { s += 9; why.push(`${pet.k}의 기운이 내게 필요한 ${EL[yong]}의 기운을 북돋아 줘요.`) }
  if (a.elementStatus.lack.includes(pet.el) || a.elementStatus.missing.includes(pet.el)) { s += 8; why.push(`내 사주에 적은 ${EL[pet.el]}의 기운을 ${pet.k}가 채워 줘요.`) }
  if (CTRL[pet.el] === a.dayElement) { s -= 10; why.push(`${pet.k}의 기운이 내 중심 기운을 누르는 모양이라, 돌봄에 힘이 들 때가 있어요.`) }
  if (a.elementStatus.excess.includes(pet.el)) { s -= 5; why.push(`내 사주에 이미 많은 ${EL[pet.el]} 기운이라 새로움은 덜할 수 있어요.`) }
  let zodiac = ''
  if (petYear && petYear > 1980) {
    const pb = brOf(petYear), k = branchKind(pb, dayBr)
    const d = k === 'harmony' ? 10 : k === 'half' ? 5 : k === 'clash' ? -12 : k === 'punish' ? -6 : k === 'harm' ? -4 : k === 'break' ? -3 : 0
    s += d
    zodiac = d >= 5 ? `태어난 해의 띠(${ANI[pb]})가 내 일지와 서로 끌어당기는 사이예요.` : d <= -4 ? `태어난 해의 띠(${ANI[pb]})가 내 일지와 부딪히는 사이라, 서로 길들이는 데 시간이 걸려요.` : `태어난 해의 띠(${ANI[pb]})와 내 일지는 크게 부딪히지도 끌리지도 않아요.`
  }
  return { pet, score: Math.max(40, Math.min(98, Math.round(s))), why, zodiac }
}

export function petChapters(r: SajuResult, a: Analysis, petKey: string, petName: string, petYear?: number): Chapter[] {
  const { pet, score, why, zodiac } = petScore(r, a, petKey, petYear)
  const nm = petName || pet.k
  const yong = a.yongsin.primary
  const best = PETS.filter((p) => p.el === yong).map((p) => p.k)
  const next = PETS.filter((p) => GEN[p.el] === yong).map((p) => p.k)
  const tier = score >= 85 ? '찰떡궁합' : score >= 72 ? '잘 맞는 사이' : score >= 60 ? '무난한 사이' : '맞춰 가는 사이'
  return [
    { no: '01', title: `나와 ${nm}의 찰떡궁합 점수`, paras: [`${score}점, ${tier}이에요.`, ...why, zodiac].filter(Boolean) },
    { no: '02', title: `${nm}는 어떤 아이`, paras: [`${pet.k}는 ${pet.trait}예요.`, `${nm}와 지내면 ${EL[pet.el]}의 기운이 곁에 있는 셈이에요. 내가 지칠 땐 ${nm}의 리듬을 따라 쉬어 보세요.`] },
    { no: '03', title: '서로에게 힘이 되는 점', paras: [score >= 72 ? `${nm}는 내 마음을 풀어 주는 존재가 되기 쉬워요.` : `처음엔 서로 맞추는 시간이 필요하지만, 익숙해지면 편해져요.`, `나는 ${nm}에게 ${pet.care}로 마음을 표현하면 좋아요.`] },
    { no: '04', title: '내 사주와 어울리는 반려동물', paras: [best.length ? `내게 필요한 ${EL[yong]}의 기운과 같은 동물은 ${best.join(', ')}예요.` : `내게 필요한 ${EL[yong]}의 기운을 북돋아 주는 동물은 ${next.join(', ')}예요.`, next.length && best.length ? `다음으로는 ${next.join(', ')}도 잘 맞아요.` : '', '반려동물은 사주보다 돌볼 시간과 환경이 먼저예요.'].filter(Boolean) },
    { no: '05', title: '함께 지낼 때 알아 둘 점', paras: ['동물의 기운 분류는 전통 오행 관념을 읽기 쉽게 옮긴 재미·참고용이에요.', '아프거나 행동이 달라지면 풀이가 아니라 동물병원에 먼저 가세요.'] },
  ]
}
