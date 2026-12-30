/** 반려동물 사주: 내 사주의 용신·부족 오행과 동물의 기운, 동물의 띠(생년을 알 때)로 보는 궁합. 재미·참고용. */
import type { Element, SajuResult } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind } from './myeongri/match'
import { GEN, CTRL, type Analysis, type Group } from './myeongri'
import { josa } from './myeongri/fieldLuck'
import { EL, groupOfEl, sceneLine } from './scene'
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
  if (a.elementStatus.lack.includes(pet.el) || a.elementStatus.missing.includes(pet.el)) { s += 8; why.push(`내 사주에 적은 ${EL[pet.el]}의 기운을 ${josa(pet.k, '이/가')} 채워 줘요.`) }
  if (CTRL[pet.el] === a.dayElement) { s -= 10; why.push(`${pet.k}의 기운이 내 중심 기운을 누르는 모양이라, 돌봄에 힘이 들 때가 있어요.`) }
  if (a.elementStatus.excess.includes(pet.el)) { s -= 5; why.push(`내 사주에 이미 많은 ${EL[pet.el]} 기운이라 새로움은 덜할 수 있어요.`) }
  let zodiac = ''
  if (petYear && petYear > 1980) {
    const pb = brOf(petYear), k = branchKind(pb, dayBr)
    const d = k === 'harmony' ? 10 : k === 'half' ? 5 : k === 'clash' ? -12 : k === 'punish' ? -6 : k === 'harm' ? -4 : k === 'break' ? -3 : 0
    s += d
    zodiac = d >= 5 ? `아이의 띠인 ${josa(ANI[pb], '이/가')} 내 태어난 날의 글자와 서로 끌어당기는 사이예요.` : d <= -4 ? `아이의 띠인 ${josa(ANI[pb], '이/가')} 내 태어난 날의 글자와 부딪히는 사이라, 서로 길들이는 데 시간이 걸려요.` : `아이의 띠인 ${josa(ANI[pb], '과/와')} 내 태어난 날의 글자는 크게 부딪히지도 끌리지도 않아요.`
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
  const g = groupOfEl(a, pet.el), top = (Object.keys(a.groups) as Group[]).sort((p, q) => a.groups[q] - a.groups[p])[0]
  return [
    { no: '01', title: `나와 ${nm}의 찰떡궁합 점수`, paras: [`${score}점, ${josa(tier, '이에요/예요')}.`, `${sceneLine(r, a)} 그 옆에 ${EL[pet.el]}의 기운을 가진 ${josa(nm, '이/가')} 앉아 있는 그림이에요.`, ...why, zodiac].filter(Boolean) },
    { no: '02', title: `${josa(nm, '은/는')} 나에게 어떤 존재일까`, paras: [`${josa(pet.k, '은/는')} ${pet.trait}예요.`, PET_ROLE[g]] },
    { no: '03', title: '서로에게 힘이 되는 법', paras: [PET_ME[top], `${nm}에게 마음을 전하는 제일 좋은 방법은 ${josa(pet.care, '이에요/예요')}. 거창한 간식보다 매일 같은 시간에 해 주는 게 더 큰 사랑이에요.`, `${PET_SAY[pet.el]}`] },
    { no: '04', title: '내 사주와 어울리는 반려동물', paras: [`내 사주가 가장 반기는 것은 ${josa(EL[yong], '이에요/예요')}.`, best.length ? `${josa(best.join(', '), '이/가')} 같은 기운이에요.${next.length ? ` ${josa(next.join(', '), '은/는')} 그 기운을 북돋아 줘요.` : ''}` : `${josa(next.join(', '), '이/가')} 그 기운을 북돋아 줘요.`, '새 식구를 들이기 전에 사주보다 먼저 볼 것이 있어요. 하루에 한 시간을 내줄 수 있는지, 아플 때 병원비를 낼 수 있는지예요.'] },
    { no: '05', title: '함께 지낼 때 알아 둘 점', paras: ['동물은 말을 못 하니 달라진 행동이 말이에요. 밥을 남기거나, 숨거나, 갑자기 자주 울면 풀이가 아니라 동물병원에 먼저 가세요.', '재미로 보는 참고예요. 점수가 낮아도 오늘 저녁에 반겨 주는 건 똑같아요.'] },
  ]
}
const PET_ROLE: Record<Group, string> = {
  비겁: '나와 같은 기운이라 친구예요. 말없이 나란히 누워 있어도 편해요. 둘 다 고집이 있어서 자는 자리나 노는 시간을 두고 가끔 기싸움을 해요.',
  식상: '내가 자꾸 주고 싶어지는 존재예요. 간식도, 장난감도, 사진도 늘어나요. 이 아이 앞에서는 평소에 안 쓰던 말투가 나와요.',
  재성: '내 생활을 바꾸는 존재예요. 집에 들어가는 시간이 빨라지고, 가구가 바뀌고, 돈 쓰는 곳이 달라져요. 귀찮은데 이상하게 힘이 나요.',
  관성: '나를 부지런하게 만드는 존재예요. 자고 싶어도 이 아이 때문에 일어나요. 책임이 무거운 날도 있지만, 덕분에 하루가 무너지지 않아요.',
  인성: '나를 돌봐 주는 존재예요. 내가 키우는 줄 알았는데, 힘든 날 옆에 와서 앉는 건 이쪽이에요.',
}
const PET_ME: Record<Group, string> = {
  비겁: '힘든 티를 안 내는 사람에게는 말없이 곁에 있어 주는 식구가 필요해요. 오늘 있었던 일을 이 아이에게는 말해도 돼요. 아무한테도 안 옮겨요.',
  식상: '말이 많은 날도 끝까지 들어 줘요. 말을 하다 보면 내 마음이 정리돼요.',
  재성: '늘 바쁜 사람에게 멈추는 시간을 만들어 줘요. 하루 십 분은 휴대폰 없이 같이 있어 보세요.',
  관성: '잘하지 않아도 반겨 주는 유일한 존재예요. 실수한 날 집에 가는 길이 조금 가벼워져요.',
  인성: '생각이 많은 밤에 지금으로 데려와 줘요. 숨소리를 듣고 있으면 걱정이 작아져요.',
}
const PET_SAY: Record<Element, string> = {
  tree: '새로운 소리와 물건을 조금씩 보여 주세요. 호기심이 이 아이의 밥이에요.',
  fire: '집에 들어왔을 때 처음 일 분을 온전히 주세요. 하루 종일 그 일 분을 기다렸어요.',
  earth: '집 안의 물건 자리를 자주 바꾸지 마세요. 늘 있던 자리가 안심이에요.',
  metal: '먼저 다가올 때까지 기다려 주세요. 기다려 준 사람에게만 배를 보여 줘요.',
  water: '큰 소리를 줄이고 천천히 움직여 주세요. 조용한 사람을 제일 좋아해요.',
}
