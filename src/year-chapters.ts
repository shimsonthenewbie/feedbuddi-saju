/** 신년운세 분야별 장: 재물·직장·인간관계·건강·이동. 해의 지지와 월별 지지가 내 일지·월지와 만나는 관계로 달을 고른다. */
import type { SajuResult } from './engine/types'
import type { Analysis } from './myeongri'
import type { Chapter } from './match-chapters'
import { fieldLuck, monthList, type Field } from './myeongri/fieldLuck'
import { workProfileLines } from './myeongri/domains'
const ups = (s: string, none: string) => (s ? s : none)


export function yearChapters(r: SajuResult, a: Analysis, y: number): Chapter[] {
  const F = (f: Field) => { const l = fieldLuck(r, a, y, f); return { up: monthList(l.good), down: monthList(l.bad), g: l.good, b: l.bad } }
  const solo = workProfileLines(r, a).some((l) => l.startsWith('직장보다 독립'))
  const tone = fieldLuck(r, a, y, 'all').year
  const all = F('all'), money = F('money'), work = F('work'), people = F('people'), body = F('body'), move = F('move')
  const jae = a.groups['재성'], gwan = a.groups['관성'], sik = a.groups['식상'], bi = a.groups['비겁'], inn = a.groups['인성']
  const C: Chapter[] = []
  C.push({ no: '01', title: `${y}년 당신 인생의 결정적 시기`, paras: [tone === 'up' ? `${y}년은 전체 흐름이 받쳐 주는 해예요. 미뤄 둔 일을 시작하거나 방향을 바꾸기에 흐름이 받쳐 줘요.` : tone === 'down' ? `${y}년은 부담이 커지기 쉬운 해예요. 환경이 바뀌거나 계획이 틀어지는 일이 생기기 쉬워서, 큰 결정은 한 번 더 확인하고 하는 게 좋아요.` : `${y}년은 큰 부딪힘 없이 흘러가는 해예요. 움직인 만큼 결과가 나오는 해라서 계획을 세우고 꾸준히 가는 사람이 이겨요.`, all.up ? `흐름이 받쳐 주는 달은 ${all.up}이에요.` : '유난히 튀는 달은 없어서 꾸준함이 힘이 되는 해예요.', all.down ? `속도를 늦춰야 하는 달은 ${all.down}이에요.` : '크게 흔들리는 달은 보이지 않아요.'] })
  C.push({ no: '02', title: `${y}년 재물운`, paras: [jae >= 0.25 ? '돈이 들어오는 기회가 많지만 지출도 커지기 쉬워요. 고정 지출부터 정리하고 수입이 생길 때마다 일정 금액을 저축해 두세요.' : jae <= 0.1 ? '월급이나 고정 수입 외에 큰돈이 들어오기보다 꾸준히 모으기 쉬워요. 무리한 투자보다 매달 저축할 금액을 정해 실천해 보세요.' : '돈의 흐름은 무난한 편이에요. 새는 곳만 막아도 눈에 띄게 모여요.', solo || sik >= 0.22 ? '재능이나 말솜씨로 버는 돈이 늘 수 있어요. 부업이나 프리랜서 수입을 시도해 볼 만해요.' : '월급과 본업 중심으로 돈이 움직여요. 투자는 큰 금액보다 소액으로 경험을 쌓는 쪽이 안전해요.', `${ups(money.up && `돈이 모이기 좋은 달은 ${money.up}이에요.`, '돈이 유난히 붙는 달은 없으니 지출 관리에 힘을 두세요.')} ${money.down ? `큰 지출·투자·계약은 ${money.down}에 서두르지 마세요.` : ''}`.trim(), '절대 하지 말아야 할 실수는 주변 말만 듣고 큰돈을 보증·대출로 움직이는 거예요.'] })
  C.push({ no: '03', title: `${y}년 직장·사업·시험운`, paras: [gwan >= 0.25 ? '평가와 책임이 같이 늘어나는 해예요. 인정받을 기회가 오지만 일이 몰리는 시기도 같이 와요.' : gwan <= 0.1 ? '조직의 틀보다 내 방식으로 일할 때 성과가 나는 해예요. 독립이나 프리랜서 같은 변화를 고민해 볼 만해요.' : '직장 흐름은 안정적이에요. 눈에 띄는 변화보다 실력을 쌓는 데 유리한 해예요.', bi >= 0.3 ? '동료와 경쟁하거나 의견이 부딪히기 쉬워요. 협업보다 맡은 일을 분명히 나누는 쪽이 좋아요.' : '상사·동료와의 관계는 무난해요. 먼저 도움을 청하면 일이 빨라져요.', work.up ? `이직·승진·계약 같은 움직임은 ${work.up} 중에 하는 게 유리해요.` : '이직이나 큰 계약은 서두르기보다 조건을 비교하는 해로 잡으세요.', inn >= 0.25 ? '공부하고 자격을 따기에 좋은 해예요. 시험운도 평년보다 좋아요.' : '시험은 벼락치기보다 꾸준히 준비한 사람에게 유리해요.'] })
  C.push({ no: '04', title: `${y}년 인간관계·귀인운`, paras: [tone === 'up' ? '도움이 되는 사람이 곁에 나타나기 쉬운 해예요. 먼저 연락하고 모임에 나가세요.' : '새로운 사람보다 이미 알고 있는 사람 중에 도움이 되는 사람이 있어요. 오래된 인연에게 연락해 보세요.', people.b.length ? `특히 ${people.down}에는 ${people.b[0].why.replace(/기 쉬움$/, '기 쉬워요')}. 오해가 생기면 바로 풀어야 오래 안 가요.` : '크게 부딪히는 달은 보이지 않아요. 고마운 마음을 자주 표현하세요.', '피해야 할 사람은 이야기를 부풀리거나 약속을 자주 바꾸는 사람이에요.'] })
  C.push({ no: '05', title: `${y}년 건강운·사고 조심`, paras: [a.elementStatus.excess.length ? `한 가지 기운이 유독 강한 사주라 무리하면 쉽게 지치기 쉬워요. 수면과 식사 시간을 일정하게 지키세요.` : '체력은 무난하지만 피로가 쌓이기 쉬워요. 무리한 일정을 줄이고 잠깐씩 쉬며 컨디션을 관리해 보세요.', body.down ? `몸을 특히 챙길 달은 ${body.down}이에요. 이 달에는 운전·운동·여행에서 평소보다 한 번 더 확인하세요.` : '유난히 무거운 달은 없어요. 지금의 생활 리듬을 지키세요.', '건강은 정기 검진이 가장 좋은 개운법이에요.'] })
  C.push({ no: '06', title: `${y}년 이동·변화운`, paras: [tone === 'down' ? '이사·이직·출장 같은 이동이 생기기 쉬운 해예요. 피할 수 없다면 준비를 끝낸 뒤에 움직이세요.' : tone === 'up' ? '움직이면 운이 따르는 해예요. 환경을 바꾸고 싶었다면 올해가 좋은 때예요.' : '큰 이동 없이 지금 자리에서 힘을 모으는 해예요.', move.up ? `이동하기 좋은 달은 ${move.up}이에요.` : '이동하기에 유난히 좋은 달은 없으니 준비 상태를 기준으로 정하세요.', move.down ? `가만히 있는 편이 나은 달은 ${move.down}이에요.` : ''] })
  return C.map((c) => ({ ...c, paras: c.paras.filter(Boolean) }))
}
