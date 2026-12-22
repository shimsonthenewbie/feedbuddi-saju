/** 재물·직업 풀이: 재성·식상·관성 비율과 도움이 되는 기운(용신), 해·월 지지 관계에서 계산한다. */
import type { SajuResult, Element } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind, type RelKind } from './myeongri/match'
import type { Analysis } from './myeongri'
import type { Chapter } from './match-chapters'

const good = (k: RelKind) => k === 'harmony' || k === 'half'
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
const ml = (a: number[]) => (a.length ? a.map((m) => m + '월').join(', ') : '뚜렷하게 보이는 달이 없어요')
const FIELD: Record<Element, { good: string; list: string[]; bad: string }> = {
  tree: { good: '무언가를 키우고 가르치고 기획하는 일', list: ['교육·강의·콘텐츠', '기획·디자인·패션', '식물·친환경·출판'], bad: '숫자만 반복하는 단순 관리직' },
  fire: { good: '사람 앞에서 드러내고 알리고 표현하는 일', list: ['방송·마케팅·홍보', 'IT·영상·전자', '요식·뷰티·이벤트'], bad: '혼자 오래 묵묵히 하는 정적인 일' },
  earth: { good: '믿음을 쌓고 중간에서 이어 주는 일', list: ['부동산·건설·중개', '농업·유통 관리·보험', '상담·복지·행정'], bad: '변화가 너무 빠르고 불안정한 일' },
  metal: { good: '기준과 원칙으로 판단하고 다듬는 일', list: ['금융·법무·회계', '기계·의료·정밀 기술', '심사·품질·보안'], bad: '규칙 없이 감으로만 흘러가는 일' },
  water: { good: '흐름을 읽고 연결하고 연구하는 일', list: ['유통·무역·물류', '연구·분석·IT 기획', '여행·서비스·해외 관련'], bad: '한 자리에서 같은 일만 오래 하는 일' },
}

export function wealthChapters(r: SajuResult, a: Analysis, now: Date): Chapter[] {
  const dayBr = r.pillars[1].pillar.branch
  const y = now.getFullYear() + (now.getMonth() >= 10 ? 1 : 0)
  const M = Array.from({ length: 12 }, (_, i) => ({ m: i + 1, k: branchKind(EARTH[(i + 1) % 12], dayBr) }))
  const up = M.filter((x) => good(x.k)).map((x) => x.m), down = M.filter((x) => bad(x.k)).map((x) => x.m)
  const jae = a.groups['재성'], sik = a.groups['식상'], gwan = a.groups['관성'], bi = a.groups['비겁'], inn = a.groups['인성']
  const f = FIELD[a.yongsin.primary]
  const yk = branchKind(EARTH[(((y - 4) % 12) + 12) % 12], dayBr)
  const C: Chapter[] = []
  C.push({ no: '01', title: '타고난 돈복, 붙는 사주인가 새는 사주인가', paras: [
    jae >= 0.25 && bi < 0.3 ? '돈이 들어오는 기회가 많고 모은 돈을 지키기도 좋아요. 수입이 생길 때마다 일정 금액을 먼저 저축해 두세요.' : jae >= 0.25 ? '돈이 들어와도 지출이 커져 모으기 어려워요. 저축은 자동이체로 먼저 빼 두고 충동적인 지출을 줄여 보세요.' : jae <= 0.1 ? '큰돈이 한 번에 들어오기보다 꾸준히 모아 안정적으로 쌓기 좋아요. 본업 수입을 중심으로 매달 저축 계획을 세워 보세요.' : '돈의 흐름은 무난하지만 소비 습관에 따라 모이는 금액이 달라져요. 지출 내역을 살펴 불필요한 소비부터 줄여 보세요.',
    bi >= 0.3 ? '주변 사람에게 쓰는 돈, 경쟁으로 나가는 돈이 많아지기 쉬워요. 보증·동업·빌려주기는 특히 조심하세요.' : '돈이 사람 때문에 새는 일은 적은 편이에요. 대신 충동구매와 구독료 같은 작은 지출을 점검하세요.'] })
  C.push({ no: '02', title: '맞는 일과 틀린 일', paras: [`나에게 맞는 일은 ${f.good}이에요.`, `예를 들어 ${f.list.join(', ')} 같은 분야가 잘 맞아요.`, `반대로 "${f.bad}"은 힘을 빼앗겨요. 해야 한다면 기간을 정해 두세요.`, gwan >= 0.25 ? '조직 안에서 인정받아 올라가는 길이 잘 맞아요.' : sik >= 0.22 ? '내 이름이나 기술로 버는 프리랜서·독립형 일이 잘 맞아요.' : '안정적인 본업에 부수입을 더하는 방식이 맞아요.'] })
  C.push({ no: '03', title: '직장·사업·투자 중 유리한 길', paras: [gwan >= 0.25 ? '직장에서 승진이나 평가를 통해 수입이 늘기 쉬워요. 맡은 업무를 꼼꼼히 마무리하고 성과를 기록해 두세요.' : sik >= 0.22 && jae >= 0.15 ? '재능으로 돈을 만드는 사업이나 부업이 유리해요.' : jae >= 0.3 ? '장사나 거래처럼 돈이 오가는 일에 감각이 있어요. 다만 규모는 천천히 키우세요.' : '직장을 중심으로 하고 소액으로 부업이나 투자를 시험하는 길이 안전해요.', inn >= 0.3 ? '투자는 공부한 만큼만 해야 해요. 충분히 이해한 뒤에 소액부터 하세요.' : '투자는 한꺼번에 큰 금액을 넣지 말고 나누어서 하세요.', '이 풀이는 참고용이며 투자 수익을 보장하지 않아요.'] })
  C.push({ no: '04', title: `${y}년 돈의 흐름, 들어오는 달과 깨지는 달`, paras: [good(yk) ? `${y}년은 돈 흐름이 받쳐 주는 해예요.` : bad(yk) ? `${y}년은 돈이 새거나 계획이 틀어지기 쉬운 해라, 큰 지출은 한 번 더 확인하세요.` : `${y}년은 평년 수준의 흐름이에요.`, `돈이 붙기 좋은 달은 ${ml(up)}이에요.`, `큰 지출·투자·계약은 ${ml(down)}에 서두르지 마세요.`] })
  C.push({ no: '05', title: '돈 그릇을 키우는 법', paras: ['월급이 들어오면 저축부터 자동이체로 빼 두세요. 남는 돈을 모으는 방식은 이 사주에 잘 안 맞아요.', '지출은 고정비·변동비·기분 소비로 나눠 적어 보세요. 새는 곳이 눈에 보이면 절반은 해결돼요.', `나를 돕는 기운(${a.yongsin.primary === 'tree' ? '나무' : a.yongsin.primary === 'fire' ? '불' : a.yongsin.primary === 'earth' ? '흙' : a.yongsin.primary === 'metal' ? '쇠' : '물'})을 일상에 가까이 두면 마음이 안정되고 돈 관리도 쉬워져요.`] })
  return C
}
