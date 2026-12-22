/** 신년운세 분야별 장: 재물·직장·인간관계·건강·이동. 해의 지지와 월별 지지가 내 일지·월지와 만나는 관계로 달을 고른다. */
import type { SajuResult } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind, type RelKind } from './myeongri/match'
import type { Analysis } from './myeongri'
import type { Chapter } from './match-chapters'

const good = (k: RelKind) => k === 'harmony' || k === 'half'
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const ml = (a: number[]) => (a.length ? a.map((m) => m + '월').join(', ') : '뚜렷하게 보이는 달이 없어요')

export function yearChapters(r: SajuResult, a: Analysis, y: number): Chapter[] {
  const dayBr = r.pillars[1].pillar.branch, monBr = r.pillars[2].pillar.branch
  const yb = EARTH[(((y - 4) % 12) + 12) % 12]
  const yd = branchKind(yb, dayBr), ym = branchKind(yb, monBr)
  const M = Array.from({ length: 12 }, (_, i) => ({ m: i + 1, d: branchKind(EARTH[(i + 1) % 12], dayBr), n: branchKind(EARTH[(i + 1) % 12], monBr) }))
  const up = M.filter((x) => good(x.d) || good(x.n)).map((x) => x.m)
  const down = M.filter((x) => bad(x.d) || bad(x.n)).map((x) => x.m)
  const jae = a.groups['재성'], gwan = a.groups['관성'], sik = a.groups['식상'], bi = a.groups['비겁'], inn = a.groups['인성']
  const C: Chapter[] = []
  C.push({ no: '01', title: `${y}년 당신 인생의 결정적 시기`, paras: [good(yd) || good(ym) ? `${y}년은 내 생활 자리와 해의 기운이 맞는 해예요. 미뤄 둔 일을 시작하거나 방향을 바꾸기에 흐름이 받쳐 줘요.` : bad(yd) || bad(ym) ? `${y}년은 내 생활 자리와 해의 기운이 부딪히는 해예요. 환경이 바뀌거나 계획이 틀어지는 일이 생기기 쉬워서, 큰 결정은 한 번 더 확인하고 하는 게 좋아요.` : `${y}년은 큰 부딪힘 없이 흘러가는 해예요. 움직인 만큼 결과가 나오는 해라서 계획을 세우고 꾸준히 가는 사람이 이겨요.`, `흐름이 받쳐 주는 달은 ${ml(up)}, 속도를 늦춰야 하는 달은 ${ml(down)}이에요.`] })
  C.push({ no: '02', title: `${y}년 재물운`, paras: [jae >= 0.25 ? '돈이 들어오는 기회가 많지만 지출도 커지기 쉬워요. 고정 지출부터 정리하고 수입이 생길 때마다 일정 금액을 저축해 두세요.' : jae <= 0.1 ? '월급이나 고정 수입 외에 큰돈이 들어오기보다 꾸준히 모으기 쉬워요. 무리한 투자보다 매달 저축할 금액을 정해 실천해 보세요.' : '돈의 흐름은 무난한 편이에요. 새는 곳만 막아도 눈에 띄게 모여요.', sik >= 0.22 ? '재능이나 말솜씨로 버는 돈이 늘 수 있어요. 부업이나 프리랜서 수입을 시도해 볼 만해요.' : '월급과 본업 중심으로 돈이 움직여요. 투자는 큰 금액보다 소액으로 경험을 쌓는 쪽이 안전해요.', `돈이 모이기 좋은 달은 ${ml(up)}이에요. 큰 지출·투자·계약은 ${ml(down)}에 서두르지 마세요.`, '절대 하지 말아야 할 실수는 주변 말만 듣고 큰돈을 보증·대출로 움직이는 거예요.'] })
  C.push({ no: '03', title: `${y}년 직장·사업·시험운`, paras: [gwan >= 0.25 ? '평가와 책임이 같이 늘어나는 해예요. 인정받을 기회가 오지만 일이 몰리는 시기도 같이 와요.' : gwan <= 0.1 ? '조직의 틀보다 내 방식으로 일할 때 성과가 나는 해예요. 독립이나 프리랜서 같은 변화를 고민해 볼 만해요.' : '직장 흐름은 안정적이에요. 눈에 띄는 변화보다 실력을 쌓는 데 유리한 해예요.', bi >= 0.3 ? '동료와 경쟁하거나 의견이 부딪히기 쉬워요. 협업보다 맡은 일을 분명히 나누는 쪽이 좋아요.' : '상사·동료와의 관계는 무난해요. 먼저 도움을 청하면 일이 빨라져요.', `이직·승진·계약 같은 움직임은 ${ml(up)} 중에 하는 게 유리해요.`, inn >= 0.25 ? '공부하고 자격을 따기에 좋은 해예요. 시험운도 평년보다 좋아요.' : '시험은 벼락치기보다 꾸준히 준비한 사람에게 유리해요.'] })
  C.push({ no: '04', title: `${y}년 인간관계·귀인운`, paras: [good(yd) ? '도움이 되는 사람이 곁에 나타나기 쉬운 해예요. 먼저 연락하고 모임에 나가세요.' : '새로운 사람보다 이미 알고 있는 사람 중에 도움이 되는 사람이 있어요. 오래된 인연에게 연락해 보세요.', `인간관계에서 말이 엇갈리기 쉬운 달은 ${ml(down)}이에요. 오해가 생기면 바로 풀어야 오래 안 가요.`, '피해야 할 사람은 이야기를 부풀리거나 약속을 자주 바꾸는 사람이에요.'] })
  C.push({ no: '05', title: `${y}년 건강운·사고 조심`, paras: [a.elementStatus.excess.length ? `기운이 한쪽으로 쏠린 사주라 피로가 한쪽 몸에 몰리기 쉬워요. 무리하면 쉽게 지치는 편이니 수면과 식사 시간을 일정하게 지키세요.` : '체력은 무난하지만 피로가 쌓이기 쉬워요. 무리한 일정을 줄이고 잠깐씩 쉬며 컨디션을 관리해 보세요.', `몸을 특히 조심할 달은 ${ml(down)}이에요. 이 달에는 운전·운동·여행에서 평소보다 한 번 더 확인하세요.`, '건강은 정기 검진이 가장 좋은 개운법이에요.'] })
  C.push({ no: '06', title: `${y}년 이동·변화운`, paras: [bad(yd) ? '이사·이직·출장 같은 이동이 생기기 쉬운 해예요. 피할 수 없다면 준비를 끝낸 뒤에 움직이세요.' : good(yd) ? '움직이면 운이 따르는 해예요. 환경을 바꾸고 싶었다면 올해가 좋은 때예요.' : '큰 이동 없이 지금 자리에서 힘을 모으는 해예요.', `이동하기 좋은 달은 ${ml(up)}, 가만히 있는 편이 좋은 달은 ${ml(down)}이에요.`] })
  return C
}
