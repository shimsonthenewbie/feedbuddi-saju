/**
 * 현재 시점 진단 + 과거 연도 검증 마커 (점집식 풀이용)
 *
 * 점집에서 "현재 겪기 쉬운 일 살펴보기", "그해에 눈에 띄었던 일 확인"라고 짚는 방식을
 * 규칙으로 만든다. 대운·세운·월운이 원국과 부딪히는 자리(궁위)와 십신 유입에서
 * "생기기 쉬운 일의 흐름 짚어 보기"를 뽑는다.
 *
 * 이 결과는 사건을 확정하는 것이 아니라 "관심이 쏠리기 쉬운 주제"다. AI는 반드시
 * 가능성 어조로 쓰고, 사용자가 맞는지 확인할 수 있게 질문 형태로 제시해야 한다.
 */
import type { SajuResult } from '../engine/types'
import { GROUP_OF, type Analysis, type Group, type Sipsin } from './index'
import { daewoonOverview, luckAt, yearLuck, type Hit, type Luck } from './timing'
import { workProfileLines } from './domains'

export interface Theme {
  key: string
  domain: 'love' | 'wealth' | 'career' | 'health' | 'relation' | 'all'
  text: string
  weight: number
  basis: string
}

const hitPairs = (hh: Hit[]) => Array.from(new Set(hh.map((h) => `${h.pair} ${h.kind}`))).join(', ')

/** 한 시점(대운/세운/월운)의 Luck에서 일어나기 쉬운 주제를 뽑는다 */
export function themesOf(r: SajuResult, a: Analysis, lk: Luck): Theme[] {
  const T: Theme[] = []
  const male = r.input.gender === 'M'
  const spouse: Group = male ? '재성' : '관성'
  const unk = !!r.input.unknownTime
  const sel = (targets: string[], re: RegExp) => lk.hits.filter((h) => targets.includes(h.target) && re.test(h.kind))
  const good = [lk.stemRole, lk.branchRole].filter((x) => x === '용신' || x === '희신').length
  const bad = [lk.stemRole, lk.branchRole].filter((x) => x === '기신' || x === '구신').length
  const g1 = GROUP_OF[lk.stemSipsin as Sipsin]
  const g2 = GROUP_OF[lk.branchSipsin as Sipsin]
  const groups = new Set<Group>([g1, g2])
  const both = (g: Group) => (g1 === g && g2 === g ? 1.3 : 1)
  const tone = good > bad ? '+' : bad > good ? '-' : '0'

  const add = (key: string, domain: Theme['domain'], text: string, weight: number, basis: string) =>
    T.push({ key, domain, text, weight, basis })

  const dayClash = sel(['일지', '일간'], /충|형/)
  if (dayClash.length)
    add('dayClash', 'love', '가까운 사람 관계·거처·생활 리듬에 변화가 생기기 쉽습니다. 무리한 이동이나 다툼을 피하는 것이 좋습니다.', 3, hitPairs(dayClash))
  const monthClash = sel(['월지', '월간'], /충|형/)
  if (monthClash.length)
    add('monthClash', 'career', '부모·형제나 직장·진로에서 신경 쓸 일이 늘기 쉽습니다. 섣부른 퇴사나 충돌은 조심하는 것이 좋습니다.', 3, hitPairs(monthClash))
  const yearClash = sel(['년지', '년간'], /충|형/)
  if (yearClash.length)
    add('yearClash', 'relation', '집안 분위기나 바깥 환경이 달라질 수 있습니다. 이동과 일정 변화를 여유 있게 조율하는 것이 좋습니다.', 2, hitPairs(yearClash))
  const hourClash = unk ? [] : sel(['시지', '시간'], /충|형/)
  if (hourClash.length) add('hourClash', 'relation', '앞날 계획·자녀·후배 관련 변동 살펴보기', 1.5, hitPairs(hourClash))
  const dayHap = sel(['일지', '일간'], /^합/)
  if (dayHap.length) add('dayHap', 'love', '새 인연이나 계약·약속처럼 맺어지는 일이 생기기 쉽습니다. 조건을 꼼꼼히 살피는 것이 좋습니다.', 2, hitPairs(dayHap))
  const monthHap = sel(['월지', '월간'], /^합/)
  if (monthHap.length) add('monthHap', 'career', '새 소속·제안·협업 기회가 열릴 수 있습니다. 역할과 범위를 미리 확인해 보는 것이 좋습니다.', 1.5, hitPairs(monthHap))
  const big = lk.hits.filter((h) => h.kind.startsWith('천극지충'))
  if (big.length) add('big', 'all', '생활 터전이나 일, 관계 중 한 곳이 크게 바뀔 수 있습니다. 급한 결정은 한 박자 늦춰 보는 것이 좋습니다.', 3, hitPairs(big))
  const rep = lk.hits.filter((h) => h.kind.startsWith('복음'))
  if (rep.length) add('repeat', 'all', '이전에 겪었던 비슷한 선택이나 과제가 다시 찾아오기 쉽습니다. 전과 다른 대응을 해 보는 것이 좋습니다.', 1.5, hitPairs(rep))

  const basisOf = `${lk.ganzi} 천간 ${lk.stemSipsin}·${lk.stemRole} / 지지 ${lk.branchSipsin}·${lk.branchRole}`
  if (groups.has(spouse))
    add(tone === '-' ? 'spouse-' : 'spouse+', 'love', tone === '-' ? '연인이나 배우자 문제로 마음이 복잡해질 수 있습니다. 감정 표현을 차분히 조절해 보는 것이 좋습니다.' : '연애나 결혼, 만남 관련 이야기가 활발해지기 쉽습니다. 서두르지 않고 흐름을 지켜보는 것이 좋습니다.', 2 * both(spouse), basisOf)
  if (groups.has('관성') && spouse !== '관성') {
    const w = (a.groups.관성 >= 0.35 ? 2.5 : 2) * both('관성')
    add(tone === '-' ? 'gwan-' : 'gwan+', 'career', tone === '-' ? '업무 압박이나 평가로 부담이 커질 수 있습니다. 우선순위를 정해 차근히 처리해 보는 것이 좋습니다.' : '직책·시험·평가에서 좋은 소식이 기대됩니다. 준비한 기준을 끝까지 지켜 나가는 것이 좋습니다.', w, basisOf)
  }
  if (groups.has('인성'))
    add(tone === '-' ? 'in-' : 'in+', 'career', tone === '-' ? '고민이 길어져 결정을 미루거나 계약·서류에서 신경 쓸 일이 생길 수 있습니다. 꼼꼼히 확인하는 것이 좋습니다.' : '학업·자격·계약 일이 풀리고 조력자의 도움이 따르기 쉽습니다. 기회를 잘 살려 보는 것이 좋습니다.', 2 * both('인성'), basisOf)
  if (groups.has('식상'))
    add(tone === '-' ? 'sik-' : 'sik+', 'career', tone === '-' ? '말실수나 구설, 일의 분산에 주의가 필요합니다. 벌인 일을 추스르며 말을 아껴 보는 것이 좋습니다.' : '새 시도·창작·직무 전환 욕구가 커질 수 있습니다. 작은 것부터 시험 삼아 시작해 보는 것이 좋습니다.', 2 * both('식상'), basisOf)
  if (groups.has('재성') && spouse !== '재성')
    add(tone === '-' ? 'jae-' : 'jae+', 'wealth', tone === '-' ? '지출이나 금전 책임으로 부담이 늘 수 있습니다. 예산과 상환 계획을 먼저 세워 보는 것이 좋습니다.' : '수입과 거래 기회가 열리기 쉽습니다.', 2 * both('재성'), basisOf)
  if (groups.has('재성') && spouse === '재성' && tone !== '-')
    add('jae+', 'wealth', '수입과 거래 기회가 열리기 쉽습니다.', 1.5, basisOf)
  if (groups.has('비겁'))
    add('bi', 'relation', '지인·동료·형제 관련 일로 돈이 나갈 수 있습니다. 금전 거래는 선을 분명히 해 두는 것이 좋습니다.', 1.5 * both('비겁'), basisOf)

  if (lk.notes.some((n) => n.includes('공망'))) add('void', 'all', '기대한 만큼 결과가 늦거나 허전하게 느껴지는 일', 1, '공망')
  return T
}

/** 과거 연도 중 사건 가능성이 큰 해를 골라 "검증 가능한 문장"으로 만든다 */
export interface PastMarker {
  year: number
  age: number
  ganzi: string
  weight: number
  themes: Theme[]
  turning: boolean
}
export function pastMarkers(r: SajuResult, a: Analysis, now = new Date(), maxCount = 8): PastMarker[] {
  const by = r.input.year
  const cur = now.getFullYear()
  const all: PastMarker[] = []
  for (let y = by + 14; y <= cur; y++) {
    const lk = yearLuck(r, a, y, false)
    const themes = themesOf(r, a, lk)
    const turning = !!lk.daewoon && lk.daewoon.startYear === y
    let w = themes.reduce((s, t) => s + t.weight, 0)
    if (turning) w += 2.5
    all.push({ year: y, age: y - by, ganzi: lk.ganzi, weight: Math.round(w * 10) / 10, themes, turning })
  }
  // 가장 신호가 강한 해 + 최근 3년은 반드시 포함
  const recent = all.filter((m) => m.year >= cur - 2)
  const top = [...all].filter((m) => m.year < cur - 2).sort((p, q) => q.weight - p.weight).slice(0, maxCount)
  const set = new Map<number, PastMarker>()
  // 대운이 바뀐 해는 가장 잘 짚이는 시기라 항상 넣는다
  for (const m of [...top, ...recent, ...all.filter((x) => x.turning)]) set.set(m.year, m)
  return Array.from(set.values()).sort((p, q) => p.year - q.year)
}

function markerLine(m: PastMarker): string {
  const t = [...m.themes].sort((p, q) => q.weight - p.weight).slice(0, 3)
  const body = t.map((x) => `${x.text} [근거 ${x.basis}]`).join(' / ')
  const turn = m.turning ? '10년 단위의 큰 흐름이 바뀌는 해입니다.' : ''
  return `${m.year}년 ${m.ganzi} (만 ${m.age}세 전후): ${turn}${body || '뚜렷한 충돌 신호는 약함'}`
}

/** 현재 시점 진단 텍스트 */
export function nowText(r: SajuResult, a: Analysis, now = new Date()): string {
  const at = luckAt(r, a, now)
  const L: string[] = []
  L.push(`[코드가 계산한 현재 시점 진단 — 기준일 ${at.date}]`)
  const agg = new Map<string, { t: Theme; w: number; from: string[] }>()
  const feed = (lk: Luck | null, scale: number, label: string) => {
    if (!lk) return
    for (const t of themesOf(r, a, lk)) {
      const cur = agg.get(t.key)
      if (cur) { cur.w += t.weight * scale; if (!cur.from.includes(label)) cur.from.push(label) }
      else agg.set(t.key, { t, w: t.weight * scale, from: [label] })
    }
  }
  if (at.daewoon) {
    const dw = daewoonOverview(r, a).find((d) => d.ganzi === at.daewoon!.ganzi)
    L.push(`현재 대운: ${at.daewoon.ganzi} (${at.daewoon.ageFrom}세~, ${at.daewoon.startYear}년 시작, ${at.daewoon.nth}년차${at.daewoon.yearsLeft !== null ? `, 다음 대운까지 약 ${at.daewoon.yearsLeft}년` : ''})`)
    if (dw) {
      L.push(`대운 성격: 천간 ${dw.stemSipsin}·${dw.stemRole} / 지지 ${dw.branchSipsin}·${dw.branchRole}, 원국과의 관계 점수 ${dw.score > 0 ? '+' : ''}${dw.score} (${dw.tone})`)
      feed(dw, 0.6, '대운')
    }
  }
  L.push(`올해 세운: ${at.year.ganzi} 천간 ${at.year.stemSipsin}·${at.year.stemRole} / 지지 ${at.year.branchSipsin}·${at.year.branchRole}, 점수 ${at.year.score > 0 ? '+' : ''}${at.year.score} (${at.year.tone})`)
  feed(at.year, 1, '올해 세운')
  L.push(`이번 달 월운: ${at.month.ganzi} 천간 ${at.month.stemSipsin}·${at.month.stemRole} / 지지 ${at.month.branchSipsin}·${at.month.branchRole}, 점수 ${at.month.score > 0 ? '+' : ''}${at.month.score} (${at.month.tone})`)
  feed(at.month, 0.7, '이번 달 월운')
  // 작년의 여파도 일부 반영
  const prev = yearLuck(r, a, now.getFullYear() - 1, false)
  feed(prev, 0.5, '작년 세운의 여파')

  const ranked = Array.from(agg.values()).sort((p, q) => q.w - p.w).slice(0, 6)
  L.push('지금 겪고 있을 가능성이 큰 상황 가설 (근거 강도순, 확정 아님):')
  ranked.forEach((h, i) => L.push(`${i + 1}. ${h.t.text} — 시점: ${h.from.join('+')}, 근거: ${h.t.basis}, 강도 ${Math.round(h.w * 10) / 10}`))
  if (!ranked.length) L.push('- 뚜렷한 충돌·합 신호가 약해 비교적 평탄한 시기')

  L.push('일·직업 형태 가설 (원국의 타고난 경향, 지금 하는 일을 짚을 때 참고):')
  for (const w of workProfileLines(r, a)) L.push('- ' + w)
  const marks = pastMarkers(r, a, now)
  L.push('과거 연도 검증 마커 (사용자가 직접 맞는지 확인할 수 있는 해):')
  for (const m of marks) L.push('- ' + markerLine(m))
  L.push('※ 위 가설과 마커는 대운·세운·월운이 원국과 부딪히는 자리에서 뽑은 "가능성 높은 주제"이며 사건을 확정하지 않는다. 풀이에서는 "~했을 가능성이 높습니다" 어조로 쓰고, 마지막에 맞는지 확인을 요청할 것.')
  return L.join('\n')
}
