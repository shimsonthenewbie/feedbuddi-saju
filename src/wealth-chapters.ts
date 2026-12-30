/** 재물·직업 풀이: 재성·식상·관성 비율과 도움이 되는 기운(용신), 해·월 지지 관계에서 계산한다. */
import type { SajuResult, Element } from './engine/types'
import type { Analysis } from './myeongri'
import type { Chapter } from './match-chapters'
import { fieldLuck, josa, monthLines, monthList } from './myeongri/fieldLuck'
import { workProfileLines } from './myeongri/domains'

const FIELD: Record<Element, { good: string; list: string[]; bad: string }> = {
  tree: { good: '무언가를 키우고 가르치고 기획하는 일', list: ['교육·강의·콘텐츠', '기획·디자인·패션', '식물·친환경·출판'], bad: '숫자만 반복하는 단순 관리직' },
  fire: { good: '사람 앞에서 드러내고 알리고 표현하는 일', list: ['방송·마케팅·홍보', 'IT·영상·전자', '요식·뷰티·이벤트'], bad: '혼자 오래 묵묵히 하는 정적인 일' },
  earth: { good: '믿음을 쌓고 중간에서 이어 주는 일', list: ['부동산·건설·중개', '농업·유통 관리·보험', '상담·복지·행정'], bad: '변화가 너무 빠르고 불안정한 일' },
  metal: { good: '기준과 원칙으로 판단하고 다듬는 일', list: ['금융·법무·회계', '기계·의료·정밀 기술', '심사·품질·보안'], bad: '규칙 없이 감으로만 흘러가는 일' },
  water: { good: '흐름을 읽고 연결하고 연구하는 일', list: ['유통·무역·물류', '연구·분석·IT 기획', '여행·서비스·해외 관련'], bad: '한 자리에서 같은 일만 오래 하는 일' },
}

export function wealthChapters(r: SajuResult, a: Analysis, now: Date): Chapter[] {
  const y = now.getFullYear() + (now.getMonth() >= 10 ? 1 : 0)
  const L = fieldLuck(r, a, y, 'money')
  const wp = workProfileLines(r, a).join(' ')
  const solo = wp.includes('직장보다 독립'), org = wp.includes('조직이나 직장, 공적')
  const weak = a.strength.label.includes('신약')
  const jae = a.groups['재성'], sik = a.groups['식상'], bi = a.groups['비겁'], inn = a.groups['인성']
  const f = FIELD[a.yongsin.primary]
  const C: Chapter[] = []
  C.push({ no: '01', title: '타고난 돈복, 붙는 사주인가 새는 사주인가', paras: [
    jae >= 0.25 && weak ? '돈을 벌 기회는 많은데, 규모를 키우면 책임과 지출도 함께 불어나기 쉬워요. 기회의 수보다 감당할 크기를 먼저 정하세요.' : jae >= 0.25 && bi < 0.3 ? '돈이 들어오는 기회가 많고 모은 돈을 지키기도 좋아요. 수입이 생길 때마다 일정 금액을 먼저 저축해 두세요.' : jae >= 0.25 ? '돈이 들어와도 지출이 커져 모으기 어려워요. 저축은 자동이체로 먼저 빼 두고 충동적인 지출을 줄여 보세요.' : jae <= 0.1 ? '큰돈이 한 번에 들어오기보다 꾸준히 모아 안정적으로 쌓기 좋아요. 본업 수입을 중심으로 매달 저축 계획을 세워 보세요.' : '돈의 흐름은 무난하지만 소비 습관에 따라 모이는 금액이 달라져요. 지출 내역을 살펴 불필요한 소비부터 줄여 보세요.',
    bi >= 0.3 ? '주변 사람에게 쓰는 돈, 경쟁으로 나가는 돈이 많아지기 쉬워요. 보증·동업·빌려주기는 특히 조심하세요.' : '돈이 사람 때문에 새는 일은 적은 편이에요. 대신 충동구매와 구독료 같은 작은 지출을 점검하세요.'] })
  C.push({ no: '02', title: '맞는 일과 틀린 일', paras: [`나에게 맞는 일은 ${f.good}이에요.`, `예를 들어 ${f.list.join(', ')} 같은 분야가 잘 맞아요.`, `반대로 "${f.bad}"은 힘을 빼앗겨요. 해야 한다면 기간을 정해 두세요.`, org ? '조직 안에서 인정받아 올라가는 길이 잘 맞아요.' : solo ? '내 이름이나 기술로 버는 프리랜서·독립형 일이 잘 맞아요.' : '전문 기술직이나 작은 팀을 이끄는 자리처럼, 조직과 독립의 중간이 잘 맞아요.'] })
  C.push({ no: '03', title: '직장·사업·투자 중 유리한 길', paras: [org ? '직장에서 승진이나 평가를 통해 수입이 늘기 쉬워요. 맡은 업무를 꼼꼼히 마무리하고 성과를 기록해 두세요.' : solo ? '내 판단과 실력으로 버는 일이 유리해요. 시작은 고정 수입을 남겨 둔 채 작게 하고, 계약과 일정은 글로 남기세요.' : sik >= 0.22 && jae >= 0.15 ? '재능으로 돈을 만드는 사업이나 부업이 유리해요.' : jae >= 0.3 ? '장사나 거래처럼 돈이 오가는 일에 감각이 있어요. 다만 규모는 천천히 키우세요.' : '직장을 중심으로 하고 소액으로 부업이나 투자를 시험하는 길이 안전해요.', inn >= 0.3 ? '투자는 공부한 만큼만 해야 해요. 충분히 이해한 뒤에 소액부터 하세요.' : '투자는 한꺼번에 큰 금액을 넣지 말고 나누어서 하세요.', '이 풀이는 참고용이며 투자 수익을 보장하지 않아요.'] })
  C.push({ no: '04', title: `${y}년 돈의 흐름, 들어오는 달과 깨지는 달`, paras: [L.year === 'up' ? `${y}년은 돈 흐름이 받쳐 주는 해예요.` : L.year === 'down' ? `${y}년은 돈이 새거나 계획이 틀어지기 쉬운 해라, 큰 지출은 한 번 더 확인하세요.` : `${y}년은 평년 수준의 흐름이에요.`, L.good.length ? `돈이 붙기 좋은 달은 ${monthList(L.good)}이에요.` : '유난히 돈이 붙는 달은 없으니, 큰 수입보다 지출 관리로 남기는 해로 잡으세요.', L.bad.length ? `큰 지출·투자·계약은 ${monthList(L.bad)}에 서두르지 마세요.` : '크게 흔들리는 달은 보이지 않아요.'], list: [...monthLines(L.good), ...monthLines(L.bad)] })
  C.push({ no: '05', title: '돈 그릇을 키우는 법', paras: [bi >= 0.3 ? '사람을 만나면 돈이 나가기 쉬운 사주예요. 모임비와 빌려주는 돈의 한 달 상한을 먼저 정하세요.' : sik >= 0.25 ? '재주로 버는 대신 들쭉날쭉하기 쉬워요. 많이 번 달의 일부를 적게 버는 달 몫으로 떼어 두세요.' : jae >= 0.25 ? '손에 돈이 있으면 굴리고 싶어지는 사주예요. 생활비와 굴릴 돈의 통장을 처음부터 나누세요.' : inn >= 0.3 ? '알아보다가 때를 놓치기 쉬워요. 결정 기한을 정해 두고 작은 금액부터 시작하세요.' : '한 번에 불리기보다 쌓아 갈 때 강해요. 수입이 들어오는 날 저축이 먼저 빠지게 해 두세요.', `나를 돕는 기운(${a.yongsin.primary === 'tree' ? '나무' : a.yongsin.primary === 'fire' ? '불' : a.yongsin.primary === 'earth' ? '흙' : a.yongsin.primary === 'metal' ? '쇠' : '물'})을 일상에 가까이 두면 마음이 안정되고 돈 관리도 쉬워져요.`] })
  return C
}
