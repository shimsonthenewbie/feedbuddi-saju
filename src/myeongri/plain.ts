// 내 사주 쉬운 풀이: 어려운 말 없이, 근거(왜 그렇게 봤는지)와 함께.
import type { SajuResult } from '../engine/types'
import { analyze, type Analysis } from './index'
import { yearLuck } from './timing'

type El = 'tree' | 'fire' | 'earth' | 'metal' | 'water'
const EL: Record<string, string> = { tree: '나무(목)', fire: '불(화)', earth: '흙(토)', metal: '쇠(금)', water: '물(수)' }
const ELS: Record<string, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
export const DM: Record<string, string> = {
  甲: '곧게 뻗는 큰 나무', 乙: '여건에 맞춰 유연하게 뻗어 나가는 성향', 丙: '주변을 환하게 비추는 존재감', 丁: '어두운 곳을 은은히 밝혀 주는 힘',
  戊: '든든한 큰 산', 己: '씨앗을 품고 길러 내는 토대', 庚: '단단한 바위와 쇠', 辛: '잘 다듬어진 보석',
  壬: '넓고 깊게 흘러가는 큰 흐름', 癸: '스며들듯 조용히 채워 주는 기운',
}
const HK: Record<string, string> = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계', 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' }
const HELP: Record<string, string> = {
  tree: '새롭게 시작하고 키워 가는 일', fire: '앞에 나서서 알리고 드러내는 일', earth: '차근차근 쌓아 단단히 굳히는 일',
  metal: '정리하고 매듭지어 결과로 내놓는 일', water: '모으고 살피며 사람과 소식을 잇는 일',
}
const STR: Record<string, string> = {
  극신강: '자기 주관이 강하고 추진력이 큰 편입니다. 안으로 쌓인 에너지를 밖으로 풀어 내는 것이 좋습니다.',
  신강: '버티는 힘이 단단한 편입니다. 역량을 발휘할 무대를 잘 고르면 결실이 보이기 쉽습니다.',
  중화: '한쪽에 치우치지 않고 균형을 잡는 편입니다. 흐름에 맞춰 유연하게 움직이는 것이 좋습니다.',
  신약: '혼자 밀어붙이기보다 여린 면이 있는 편입니다. 주변의 도움과 협력을 모을 때 순조롭습니다.',
  극신약: '기반이 섬세한 편입니다. 든든한 사람이나 배움, 안정된 환경을 곁에 두는 것이 좋습니다.',
}
const GK: Record<string, string> = {
  비견격: '스스로 방향을 정할 때 힘이 실리는 독립적인 성향입니다. 주도권을 쥐고 움직여 보는 것이 좋습니다.',
  건록격: '자기 길을 개척해 나가는 힘이 있는 편입니다. 소신을 지키며 차근히 밟아 나가는 것이 좋습니다.',
  월겁격: '승부욕이 살아나며 사람들과 어울릴 때 힘이 커집니다. 경쟁을 동력으로 삼아 보는 것이 좋습니다.',
  양인격: '결단이 빠르고 기세가 살아나는 편입니다. 목표가 분명할 때 강점이 드러나기 쉽습니다.',
  식신격: '꾸준히 만들어 내고 표현하는 감각이 있습니다. 재주를 살려 실속을 챙기는 것이 좋습니다.',
  상관격: '표현력과 분석력이 날카롭게 돋보이는 편입니다. 생각을 꺼내 놓을 자리를 만들어 보는 것이 좋습니다.',
  편재격: '돈과 사람의 움직임을 포착하기 쉬운 성향입니다. 활동 반경을 넓혀 기회를 잡아 보는 것이 좋습니다.',
  정재격: '착실히 모으고 지키는 힘이 있는 편입니다. 단기 성과보다 차곡차곡 쌓아 가는 편이 좋습니다.',
  편관격: '압박감이 있는 상황에서 오히려 집중력이 살아납니다. 맡은 책임을 회피하지 않는 것이 좋습니다.',
  정관격: '원칙과 신뢰를 중시하는 편입니다. 주어진 기준을 지키면 조직에서 인정받기 쉽습니다.',
  편인격: '독특한 시각과 탐구심이 돋보이는 편입니다. 나만의 관점을 살려 해법을 찾아 보는 것이 좋습니다.',
  정인격: '배우고 익히며 성장하는 흐름이 강합니다. 공부나 자격 준비에 힘을 실어 보는 것이 좋습니다.',
}
const gk = (n: string) => GK[n] ?? GK[n.replace(/\(.*\)/, '')] ?? ''

export interface PlainCard { title: string; rows: [string, string][]; note: string; learn: [string, string][] }
const LEARN: [string, string][] = [
  ['용신(用神)이란', '사주의 균형을 맞춰 주는 가장 중요한 기운이에요. 이 기운을 가까이 하면 문제가 풀리고 가진 힘이 잘 나와요.'],
  ['희신(喜神)', '용신을 도와주는 보조 기운이에요.'],
  ['기신(忌神)', '균형을 더 무너뜨려서 답답함이나 어려움을 키우는 기운이에요.'],
  ['억부용신', '내 기운이 너무 세면 눌러 주고, 너무 약하면 북돋아 주는 방식이에요.'],
  ['조후용신', '태어난 계절의 날씨(춥다·덥다·마르다·축축하다)를 맞춰 주는 방식이에요. 한겨울생에게 따뜻한 불이 필요한 경우가 그 예예요.'],
  ['통관용신', '서로 부딪히는 두 기운 사이에서 다리 역할을 해 주는 방식이에요.'],
  ['병약용신', '사주에 문제를 일으키는 기운(병)을 없애 주는 글자(약)를 찾는 방식이에요.'],
  ['격국용신', '태어난 달을 중심으로 사회에서 어떤 쓰임새를 가진 사주인지 보고 정하는 방식이에요.'],
]

export function plainRead(r: SajuResult, a: Analysis = analyze(r)): PlainCard {
  const dm = a.dayStem
  const y = a.yongsin
  const rows: [string, string][] = []
  rows.push(['나는 어떤 사람', `나를 뜻하는 글자는 ${dm}(${HK[dm] ?? ''})이고, ${DM[dm] ?? ''} 같은 기운이에요.`])
  const st = a.strength
  const why = [st.deukryeong && '태어난 달', st.deukji && '앉은 자리', st.deukse && '주변 기운'].filter(Boolean).join('·') + (st.deukryeong || st.deukji || st.deukse ? '이 모두 나를 받쳐 줘요' : '의 도움이 적어요')
  rows.push(['내 기운의 세기', `${a.strength.label}. ${STR[a.strength.label] ?? ''} (근거: ${why})`])
  const g = gk(a.gyeokguk.name)
  if (g) rows.push(['타고난 틀', `${a.gyeokguk.name} — ${g}${a.gyeokguk.outcome ? ' ' + a.gyeokguk.outcome.summary : ''}`])
  rows.push(['내게 필요한 기운', `${EL[y.primary]}이에요. ${HELP[y.primary] ?? ''}에서 힘이 풀려요. 보조로는 ${EL[y.heesin]}이 도와줘요.`])
  rows.push(['조심할 기운', `${EL[y.gisin]} 기운이 너무 많아지면 답답해지기 쉬워요.`])
  const now = r.daewoon.filter((d) => new Date(d.startDate).getTime() <= Date.now()).pop()
  if (now) {
    const E: Record<string, string> = { 甲: 'tree', 乙: 'tree', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water', 子: 'water', 亥: 'water', 寅: 'tree', 卯: 'tree', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal' }
    const has = E[now.ganzi[0]] === y.primary || E[now.ganzi[1]] === y.primary
    rows.push(['지금 10년 흐름', `${now.age}세부터 ${now.ganzi}(${[...now.ganzi].map((c) => HK[c] ?? c).join('')}) 흐름이에요. ${has ? `필요한 ${ELS[y.primary]} 기운이 들어 있어서, 가진 것을 밖으로 꺼내 쓰기 좋은 때예요.` : `필요한 ${ELS[y.primary]} 기운은 이 흐름에 직접 들어 있지 않아요. 해마다·달마다 들어오는 때를 노려 보세요.`}`])
  }
  void yearLuck
  rows.splice(4, 0, ['용신을 찾은 방식', `${y.basis}용신 방식으로 찾았어요. ${y.basis === '억부' ? '내 기운이 센지 약한지를 먼저 보고 정했어요.' : '태어난 계절의 날씨를 맞추는 쪽으로 정했어요.'}`])
  return { title: '내 사주 쉬운 풀이', learn: LEARN, rows, note: '사주는 참고용이에요. 고전(자평진전·적천수·궁통보감)의 기준으로 계산했어요.' }
}
export { ELS }
