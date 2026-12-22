/**
 * 명리 분야별 규칙집 (3단계)
 *
 * 연애·결혼 / 재물 / 직업 / 건강 / 인간관계·가족 각각에 대해
 * 원국에서 읽히는 근거(십신 배치, 궁위, 오행, 신살, 합충)를 규칙으로 뽑고,
 * 그 분야에 해당하는 해(연도) 후보를 찾는다.
 * AI는 이 근거를 문장으로 풀어쓰기만 한다.
 *
 * 건강 항목은 오행과 장부의 전통적 대응에 따른 "경향"이며 진단이 아니다.
 */
import type { Element, SajuResult } from '../engine/types'
import { BRANCH_ELEMENT, STEM_INFO } from '../engine/constants'
import { GROUP_OF, KO, hiddenStems, mainStemOf, roleOf, sipsinOf, type Analysis, type Group, type Sipsin } from './index'
import { yearLuck } from './timing'

export type DomainKey = 'love' | 'wealth' | 'career' | 'health' | 'relation'
export const DOMAIN_TITLE: Record<DomainKey, string> = {
  love: '연애·결혼', wealth: '재물', career: '직업·사회', health: '건강(경향)', relation: '인간관계·가족',
}

export interface DomainFacts {
  key: DomainKey
  title: string
  /** 원국에서 읽히는 근거 */
  facts: string[]
  /** 시기 후보 (연도별 한 줄) */
  years: string[]
}

/* ───────── 공통 ───────── */
interface Place {
  palace: '년주' | '월주' | '일주' | '시주'
  part: '천간' | '지지'
  stem: string
  sip: Sipsin | '일간'
  group: Group | null
}

function places(r: SajuResult): Place[] {
  const P = r.pillars
  const unk = !!r.input.unknownTime
  const day = P[1].pillar.stem
  const defs: { idx: number; palace: Place['palace'] }[] = [
    { idx: 3, palace: '년주' }, { idx: 2, palace: '월주' }, { idx: 1, palace: '일주' }, { idx: 0, palace: '시주' },
  ]
  const out: Place[] = []
  for (const d of defs) {
    if (unk && d.idx === 0) continue
    const { stem, branch } = P[d.idx].pillar
    if (d.idx === 1) out.push({ palace: d.palace, part: '천간', stem, sip: '일간', group: null })
    else {
      const s = sipsinOf(day, stem)
      out.push({ palace: d.palace, part: '천간', stem, sip: s, group: GROUP_OF[s] })
    }
    const ms = mainStemOf(branch)
    const bs = sipsinOf(day, ms)
    out.push({ palace: d.palace, part: '지지', stem: ms, sip: bs, group: GROUP_OF[bs] })
  }
  return out
}

/** 지장간까지 포함해 해당 그룹이 몇 군데 있는지 */
function hiddenCount(r: SajuResult, group: Group): number {
  const unk = !!r.input.unknownTime
  const day = r.pillars[1].pillar.stem
  let n = 0
  r.pillars.forEach((p, i) => {
    if (unk && i === 0) return
    for (const s of hiddenStems(p.pillar.branch)) if (GROUP_OF[sipsinOf(day, s)] === group) n++
  })
  return n
}

/** 주격조사 이/가 포함형 */
const SUBJ: Record<Element, string> = { tree: '목(木)이', fire: '화(火)가', earth: '토(土)가', metal: '금(金)이', water: '수(水)가' }
const fmt = (ps: Place[]) => ps.map((p) => `${p.palace} ${p.part}(${p.stem}${p.sip})`).join(', ')
const pct = (n: number) => `${Math.round(n * 100)}%`

/** 일지(배우자궁)가 다른 기둥과 맺는 지지 관계 */
function dayBranchRelations(r: SajuResult): string[] {
  const out: string[] = []
  const name = ['시지', '일지', '월지', '년지']
  const unk = !!r.input.unknownTime
  r.relations.pairs.forEach((v, key) => {
    const [x, y] = key.split(',').map(Number)
    if (x !== 1 && y !== 1) return
    const other = x === 1 ? y : x
    if (unk && other === 0) return
    for (const b of v.branch) out.push(`일지-${name[other]} ${b.type}`)
  })
  return out
}

const SPOUSE_PALACE: Record<string, string> = {
  비견: '서로 독립적인 관계를 이루기 쉬운 성향입니다. 각자의 시간을 존중하며 지내는 편이 좋습니다.',
  겁재: '가까운 관계에서 주도권 다툼이 생기기 쉽습니다. 감정과 돈의 역할을 미리 정해 두는 것이 좋습니다.',
  식신: '다정하고 여유로운 성향이 드러나기 쉽습니다. 편안한 분위기를 지켜 가는 것이 좋습니다.',
  상관: '말과 표현이 직설적이라 오해나 마찰이 생길 수 있습니다. 한 번 더 눌러 말하는 것이 좋습니다.',
  편재: '대인관계의 변화가 잦아지기 쉬운 성향입니다. 현실적인 선을 지키며 소통하는 편이 좋습니다.',
  정재: '성실하고 현실적인 흐름이 나타납니다. 안정을 우선으로 삼는 것이 좋습니다.',
  편관: '관계 속에서 책임감과 긴장이 높아지기 쉽습니다. 무리한 부담은 나누어 지는 편이 좋습니다.',
  정관: '원칙과 예의를 중시하고 책임감이 따르기 쉬운 모습입니다.',
  편인: '속마음을 읽기 어려워 가까워지는 데 시간이 걸릴 수 있고 정서적 거리감이 생길 수 있습니다.',
  정인: '돌봄과 이해심이 돋보이며 서로 의지하기 좋은 관계가 만들어지기 쉽습니다.',
}
const UNSEONG_NOTE: Record<string, string> = {
  長生: '새 출발의 활력', 沐浴: '감정 기복이 커질 수 있으며 연애나 이성 인연이 생기기 쉬운 흐름입니다.', 冠帶: '자신을 꾸미고 돋보이게 드러내려는 마음이 강해지기 쉽습니다.',
  建祿: '독립심과 안정적인 힘이 바탕이 되어 중심을 잡기 좋습니다.', 帝旺: '주관이 매우 강함', 衰: '속도를 낮추고 신중하게 판단하려는 흐름이 강해질 수 있습니다.', 病: '작은 변화에도 예민하고 섬세하게 반응하기 쉬운 시기입니다.',
  死: '인간관계를 정리하고 속마음을 혼자 삼키게 될 수 있습니다.', 墓: '마음속 이야기를 안으로만 담아 두고 닫아 두는 경향이 있습니다.', 絶: '기존 관계를 정리하고 새 출발을 하게 될 수 있으니 결정은 신중히 하는 것이 좋습니다.',
  胎: '새로운 가능성과 씨앗이 싹트기 시작하는 흐름입니다.', 養: '주변의 보살핌 속에서 차근차근 성장하기 좋은 흐름입니다.',
}

/* ───────── 연애·결혼 ───────── */
function loveFacts(r: SajuResult, a: Analysis): string[] {
  const F: string[] = []
  const male = r.input.gender === 'M'
  const spouse: Group = male ? '재성' : '관성'
  const pl = places(r)
  const sp = pl.filter((p) => p.group === spouse)
  F.push(`연애와 결혼 인연의 비중은 ${pct(a.groups[spouse])}이며 ${spouse} 흐름(${male ? '남성 기준 재성: 정재=아내/안정적 인연, 편재=활동적·변화 있는 인연' : '여성 기준 관성: 정관=남편/안정적 인연, 편관=강한 인연·긴장 있는 관계'})을 살펴보는 것이 좋습니다.`)
  if (sp.length === 0) F.push(`겉으로 드러난 ${spouse} 인연이 보이지 않아 만남이 늦어질 수 있습니다(숨은 흐름 ${hiddenCount(r, spouse)}곳). 서두르기보다 천천히 지켜보는 것이 좋습니다.`)
  else F.push(`${spouse} 위치: ${fmt(sp)}`)
  if (sp.length >= 3 || a.groups[spouse] >= 0.35) F.push(`${spouse} 흐름이 강해 연애 기회가 많거나 선택 앞에서 고민이 깊어질 수 있습니다. 기준을 분명히 두는 것이 좋습니다.`)
  const names = sp.map((p) => p.sip)
  if (!male && names.includes('편관') && names.includes('정관')) F.push('관살혼잡: 정관·편관이 함께 있어 연애 상대/관계 기준이 흔들리기 쉬움')
  if (male && names.includes('편재') && names.includes('정재')) F.push('다양한 결의 연애·이성 인연이 찾아오기 쉬운 편입니다.')

  const dayBranch = places(r).find((p) => p.palace === '일주' && p.part === '지지')!
  F.push(`배우자궁(일지 ${r.pillars[1].pillar.branch}): ${dayBranch.sip} — ${SPOUSE_PALACE[dayBranch.sip]}`)
  const un = r.pillars[1].unseong
  if (UNSEONG_NOTE[un]) F.push(`일지 12운성 ${un}: ${UNSEONG_NOTE[un]}`)
  const rel = dayBranchRelations(r)
  if (rel.length) F.push(`결혼이나 동반자 관계에서 ${rel.join(', ')} 흐름이 보여 끌림과 변화가 함께 나타날 수 있습니다. 대화를 자주 나누는 것이 좋습니다.`)
  if (r.gongmang.branches.includes(r.pillars[1].pillar.branch)) F.push('연애나 결혼에서 인연이 늦어지거나 기대와 현실의 차이가 생길 수 있습니다. 현실적인 눈높이를 맞추는 것이 좋습니다.')

  const s = r.specialSals
  if (s.dohwa.length) F.push('매력이 돋보여 이성 인연이 생기기 쉬운 편이니 경계를 분명히 하는 것이 좋습니다.')
  if (s.hongyeom) F.push('상대에게 강한 인상을 남기기 쉬운 매력의 흐름이 있습니다.')
  if (a.signals.some((t) => t.startsWith('상관견관'))) F.push('말과 자존심이 연애나 결혼 관계에 영향을 줄 수 있으니 표현을 한 번 더 걸러 말하는 것이 좋습니다.')
  if (a.signals.some((t) => t.startsWith('비겁탈재'))) F.push('연애나 결혼에서 경쟁 구도나 돈 문제로 신경 쓸 일이 생길 수 있으니 미리 선을 그어 두는 것이 좋습니다.')
  return F
}

/* ───────── 재물 ───────── */
function wealthFacts(r: SajuResult, a: Analysis): string[] {
  const F: string[] = []
  const pl = places(r)
  const jae = pl.filter((p) => p.group === '재성')
  F.push(`재물 흐름 ${pct(a.groups.재성)}, 표현·활동 ${pct(a.groups.식상)}, 경쟁·동료 ${pct(a.groups.비겁)}, 기운 세기 ${a.strength.label}로 나타납니다.`)
  F.push(jae.length ? `재성 위치: ${fmt(jae)}` : `겉으로 드러난 재물 흐름이 약해(숨은 흐름 ${hiddenCount(r, '재성')}곳) 수입이 늦게 체감될 수 있습니다. 꾸준히 기반을 쌓는 것이 좋습니다.`)
  const jeong = jae.filter((p) => p.sip === '정재').length
  const pyeon = jae.filter((p) => p.sip === '편재').length
  if (jeong > pyeon) F.push('꾸준한 수입과 저축, 안정적인 자금 운용에 힘이 실리기 쉬운 흐름입니다.')
  else if (pyeon > jeong) F.push('사업이나 투자, 영업처럼 큰돈을 다루는 일에 기회가 열릴 수 있으나 변동 폭도 크니 무리하지 않는 것이 좋습니다.')
  else if (jeong && pyeon) F.push('고정 수입과 사업·프리랜서 수익을 함께 만들어 갈 여지가 있습니다.')
  const strongSide = a.strength.label === '신강' || a.strength.label === '극신강'
  if (strongSide && a.groups.재성 < 0.15) F.push('역량은 있으나 돈으로 이어지는 길목이 약할 수 있습니다. 나만의 재능이나 실력을 수익으로 연결할 방법을 만드는 것이 좋습니다.')
  if (!strongSide && a.groups.재성 >= 0.3) F.push('돈과 기회는 많아 보이지만 감당할 체력이나 기반이 부족할 수 있습니다. 확장보다 내실을 다지는 것이 좋습니다.')
  if (a.signals.some((t) => t.startsWith('식상생재'))) F.push('재능과 표현, 기술이 수입으로 이어지기 쉬운 순조로운 흐름입니다.')
  if (a.signals.some((t) => t.startsWith('비겁탈재'))) F.push('동업이나 보증, 지인과의 돈 거래로 자금이 새기 쉬우니 조심하는 것이 좋습니다.')
  // 재고: 辰戌丑未 지지의 지장간에 재성 오행이 있는지
  const day = r.pillars[1].pillar.stem
  const vault = r.pillars
    .map((p, i) => ({ b: p.pillar.branch, i }))
    .filter(({ b, i }) => '辰戌丑未'.includes(b) && !(r.input.unknownTime && i === 0))
    .filter(({ b }) => hiddenStems(b).some((s) => GROUP_OF[sipsinOf(day, s)] === '재성'))
  if (vault.length) F.push(`${vault.map((v) => v.b).join(', ')} 쪽에 돈을 모으는 힘이 있으나 큰 변화가 오면 움직임이 커질 수 있습니다. 지출 계획을 세워 두는 것이 좋습니다.`)
  const gi = KO[a.yongsin.gisin]
  F.push(`재물 흐름에 부담을 주는 ${gi} 기운이 강해지는 때에는 지출과 사업 확장을 보수적으로 가져가는 것이 좋습니다.`)
  return F
}


/* ───────── 업종·일하는 형태 가설 ───────── */
const WORK_DETAIL: Record<Element, string> = {
  tree: '목재·가구·인테리어·원예·교육·출판·기획·콘텐츠·섬유 분야',
  fire: '미디어·IT·마케팅·조명·에너지·뷰티·불을 쓰는 요식 분야',
  earth: '부동산·건설·중개·농업·상담·보험·창고·유통 관리 분야',
  metal: '금융·법·기계·금속·자동차·의료기기·정밀 기술 분야',
  water: '유통·무역·물류·음료·수산·연구·서비스·여행 분야',
}
/**
 * "지금 하고 있을 법한 일" 가설.
 * 업종은 용신이 아니라 천간에 드러난 식상·재성의 오행(= 실제로 손에 쥐고 쓰는 재주와 돈의 통로)에서 뽑는다.
 * 일하는 형태(독립·조직·책임자)는 십신 구성에서 뽑는다. 모두 경향이며 확정이 아니다.
 */
export function workProfileLines(r: SajuResult, a: Analysis): string[] {
  const L: string[] = []
  const unk = !!r.input.unknownTime
  const day = r.pillars[1].pillar.stem
  const P = r.pillars
  const stemIdx = [3, 2, ...(unk ? [] : [0])]
  const stems = stemIdx.map((i) => ({ i, s: P[i].pillar.stem, sip: sipsinOf(day, P[i].pillar.stem) }))
  const weightOf = (i: number) => (i === 2 ? 1.3 : 1)
  const elScore: Partial<Record<Element, number>> = {}
  const addEl = (e: Element, w: number) => { elScore[e] = (elScore[e] ?? 0) + w }
  for (const x of stems) {
    const g = GROUP_OF[x.sip]
    if (g === '식상') addEl(STEM_INFO[x.s].element, 3 * weightOf(x.i))
    else if (g === '재성') addEl(STEM_INFO[x.s].element, 2.5 * weightOf(x.i))
  }
  const branchDefs = [{ i: 2, w: 2 }, { i: 3, w: 1 }, { i: 1, w: 1 }, ...(unk ? [] : [{ i: 0, w: 1 }])]
  for (const b of branchDefs) {
    const ms = mainStemOf(P[b.i].pillar.branch)
    const g = GROUP_OF[sipsinOf(day, ms)]
    if (g === '식상' || g === '재성') addEl(STEM_INFO[ms].element, b.w)
  }
  const ranked = (Object.entries(elScore) as [Element, number][]).sort((x, y) => y[1] - x[1])
  if (ranked.length) {
    const top = ranked.slice(0, 2)
    L.push(`업종 후보(재주·돈의 통로가 드러난 오행 기준): ${top.map(([e]) => `${KO[e]} 방향 — ${WORK_DETAIL[e]}`).join(' / ')}`)
  } else {
    const e = STEM_INFO[mainStemOf(P[2].pillar.branch)].element
    L.push(`표면적인 직업 신호가 약한 편이니 그해·그달의 기운(${KO[e]})과 ${WORK_DETAIL[e]} 방향을 함께 참고하는 것이 좋습니다.`)
  }

  const sipOf = (sip: Sipsin) => stems.filter((x) => x.sip === sip).length
  const hasGroupStem = (g: Group) => stems.some((x) => GROUP_OF[x.sip] === g)
  const hidJae = hiddenCount(r, '재성') > 0
  const sikSin = sipOf('식신') > 0
  const pyeonGwan = sipOf('편관') > 0
  const indep =
    (hasGroupStem('식상') ? 1 : 0) + (hasGroupStem('비겁') ? 1 : 0) + (sipOf('편재') > 0 ? 1 : 0) +
    (sikSin && (hasGroupStem('재성') || hidJae) ? 0.5 : 0) +
    (r.relations.pairs.size > 0 && dayBranchRelationsMonthClash(r) ? 0.5 : 0)
  const org = (sipOf('정관') > 0 ? 1.5 : 0) + (sipOf('정인') > 0 ? 1 : 0) + (pyeonGwan ? 0.7 : 0)
  if (indep >= org + 1) L.push('직장보다 독립·자영업·프리랜서처럼 내 판단과 실력으로 일하는 형태가 맞기 쉽습니다. 계약과 일정 관리를 꼼꼼히 하는 것이 좋습니다.')
  else if (org >= indep + 1) L.push('조직이나 직장, 공적 기관 안에서 역할을 맡아 나아가기 좋은 흐름입니다.')
  else L.push('조직과 독립의 중간인 전문기술직이나 팀장, 소규모 사업 형태와 잘 맞을 수 있습니다.')
  if (sikSin && pyeonGwan) L.push('책임과 압박을 손재주나 기술, 현장 실력으로 풀어내는 자리에서 힘이 실리기 쉽습니다. 주도적으로 맡아 보는 것이 좋습니다.')
  if (sikSin && (hasGroupStem('재성') || hidJae)) L.push('제작이나 콘텐츠, 기술처럼 직접 만드는 일이 수입으로 이어지기 쉬운 구조입니다.')
  if (!hasGroupStem('비겁')) L.push('여럿이 함께하기보다 혼자 결정하고 책임지는 방식이 편할 수 있습니다. 무리한 협업은 피하는 것이 좋습니다.')
  else L.push('동료나 팀, 함께 일하는 사람들과 호흡을 맞추는 일이 자연스럽게 늘어날 수 있습니다. 소통을 자주 하는 것이 좋습니다.')
  if (a.groups.관성 >= 0.35) L.push('책임과 부담이 큰 자리나 전문 직책을 맡게 되기 쉽습니다. 체력 안배를 하며 감당할 범위를 조절하는 것이 좋습니다.')
  return L
}

function dayBranchRelationsMonthClash(r: SajuResult): boolean {
  return dayBranchRelations(r).some((t) => /월지 沖|월지 刑/.test(t))
}

/* ───────── 직업 ───────── */
const WORK_BY_ELEMENT: Record<Element, string> = {
  tree: '교육·출판·기획·콘텐츠·환경·섬유',
  fire: '미디어·IT·마케팅·에너지·방송·조명',
  earth: '부동산·건설·중개·농업·상담·보험',
  metal: '금융·법·기계·의료기기·정밀 기술·군경',
  water: '유통·무역·물류·연구·음료·서비스',
}
const WORK_BY_GROUP: Record<Group, string> = {
  관성: '조직이나 공직에서 책임을 맡기 쉬운 일입니다. 규칙을 지키는 것이 좋습니다.',
  식상: '창작이나 기술·강의처럼 혼자 일하기 좋습니다.',
  재성: '영업이나 사업처럼 성과가 드러나기 쉽습니다.',
  인성: '교육이나 연구·자격 분야가 맞을 수 있습니다.',
  비겁: '독립 사업이나 팀을 이끄는 일이 어울립니다.',
}
function careerFacts(r: SajuResult, a: Analysis): string[] {
  const F: string[] = []
  const g = Object.entries(a.groups).sort((x, y) => y[1] - x[1]) as [Group, number][]
  F.push(`십신 구성 상위: ${g.slice(0, 3).map(([k, v]) => `${k} ${pct(v)}`).join(', ')}`)
  F.push(`격국 후보 ${a.gyeokguk.name} (${a.gyeokguk.basis})`)
  if (a.gyeokguk.outcome) F.push(`격국 성패: ${a.gyeokguk.outcome.verdict} — ${a.gyeokguk.outcome.summary}`)
  F.push(`강한 쪽 성향: ${g[0][0]} → ${WORK_BY_GROUP[g[0][0]]}`)
  if (g[1][1] >= 0.18) F.push(`보조 성향: ${g[1][0]} → ${WORK_BY_GROUP[g[1][0]]}`)
  F.push(`${KO[a.yongsin.primary]} 흐름의 일(${WORK_BY_ELEMENT[a.yongsin.primary]})에서 힘이 실리기 쉽습니다. 무리하지 않고 흐름을 타는 것이 좋습니다.`)
  if (a.yongsin.secondary) F.push(`보조 후보 ${KO[a.yongsin.secondary.element]} 방향: ${WORK_BY_ELEMENT[a.yongsin.secondary.element]}`)
  const month = places(r).filter((p) => p.palace === '월주')
  F.push(`직업궁(월주): ${fmt(month)}`)
  for (const w of workProfileLines(r, a)) F.push(w)
  const pl = places(r)
  const gwan = pl.filter((p) => p.group === '관성')
  if (gwan.length) F.push(`직장이나 책임이 따르는 자리(${fmt(gwan)})와 이어지기 쉽습니다.`)
  else F.push('직장 틀에 맞추기보다 자율과 전문성을 살리는 길이 맞을 수 있습니다.')
  if (a.signals.some((t) => t.startsWith('상관견관'))) F.push('직장에서 윗사람과 마찰이 생기기 쉽습니다. 말을 부드럽게 하는 것이 좋습니다.')
  if (a.signals.some((t) => t.startsWith('식상생재'))) F.push('내 재능이나 기술로 수익을 내기 쉬운 흐름입니다. 장점을 살려 보는 것이 좋습니다.')
  if (a.signals.some((t) => t.startsWith('살인상생'))) F.push('부담과 압박을 공부나 자격으로 풀어가기 쉬운 흐름입니다. 차근차근 쌓는 것이 좋습니다.')
  const sals: string[] = []
  const s = r.specialSals
  if (s.munchang.length) sals.push('공부나 글쓰기에서 힘이 실립니다.')
  if (s.cheonul.length) sals.push('도움을 주는 사람을 만나기 쉽습니다.')
  if (s.baekho) sals.push('추진력이 크지만 과열되기 쉬우니 속도를 조절하는 것이 좋습니다.')
  if (s.goegang) sals.push('주도적으로 이끌기 쉬운 편입니다.')
  if (sals.length) F.push('관련 신살: ' + sals.join(', '))
  return F
}

/* ───────── 건강(경향) ───────── */
const ORGAN: Record<Element, string> = {
  tree: '눈이나 근육·신경 피로가 쌓이기 쉽습니다.',
  fire: '혈액순환이나 열감 관리가 필요한 편입니다.',
  earth: '소화나 체중 변화에 신경 쓰기 좋습니다.',
  metal: '호흡기나 피부 관리에 신경 쓰는 것이 좋습니다.',
  water: '몸이 차가워지거나 순환이 느려지기 쉽습니다.',
}
function healthFacts(r: SajuResult, a: Analysis): string[] {
  const F: string[] = []
  F.push('전통 풀이에 따른 경향이며 의학적 진단은 아닙니다. 불편하면 병원을 찾는 것이 좋습니다.')
  const st = a.elementStatus
  for (const e of st.excess) F.push(`${KO[e]} 기운(${pct(a.elements[e])})이 커서 ${ORGAN[e]} 쪽에 무리가 가기 쉽습니다. 쉬어 가는 것이 좋습니다.`)
  for (const e of st.lack) F.push(`${KO[e]} 기운(${pct(a.elements[e])})이 약해 ${ORGAN[e]} 관리가 필요할 수 있습니다. 컨디션을 챙기는 것이 좋습니다.`)
  for (const e of st.missing) F.push(`${KO[e]} 기운이 덜 드러나 ${ORGAN[e]} 쪽을 살피기 좋습니다. 생활 습관을 챙기는 것이 좋습니다.`)
  if (a.gungtong.need.length) F.push(`궁통보감(옛 조후 책): ${a.dayStem}일간이 ${a.monthBranch}월생이면 ${a.gungtong.need.join('·')} 기운이 필요 — 원국에 ${a.gungtong.present.join('') || (a.gungtong.hidden.join('') ? '드러난 것은 없고 지지 속에 ' + a.gungtong.hidden.join('') : '맞는 글자가 없음')}`)
  F.push(`${a.climate.note} (지수 ${a.climate.heat}) 흐름이라 몸 상태에 신경 쓰기 좋습니다. ${a.climate.need === 'fire' ? '→ 몸을 차게 두지 않는 생활' : a.climate.need === 'water' ? '→ 열을 식히고 수분·휴식 관리' : ''}을 이어 가는 것이 좋습니다.`.trim())
  const gi = a.yongsin.gisin
  F.push(`${SUBJ[gi]} 기운이 커지는 시기에는 ${ORGAN[gi]} 컨디션이 떨어질 수 있습니다. 무리하지 않는 것이 좋습니다.`)
  const rel = dayBranchRelations(r).filter((t) => /충|형/.test(t))
  if (rel.length) F.push(`생활 리듬이나 컨디션(${rel.join(', ')})에 변화가 오기 쉽습니다. 피로를 미루지 말고 푸는 것이 좋습니다.`)
  if (a.strength.label === '극신강' || a.strength.label === '극신약') F.push(`에너지가 한쪽으로 쏠리기 쉬운 흐름(${a.strength.label})입니다. 과로하지 않도록 조절하는 것이 좋습니다.`)
  return F
}

/* ───────── 인간관계·가족 ───────── */
function relationFacts(r: SajuResult, a: Analysis): string[] {
  const F: string[] = []
  const male = r.input.gender === 'M'
  const pl = places(r)
  const g = (k: Group) => pl.filter((p) => p.group === k)
  F.push(`동료나 주변 관계(${pct(a.groups.비겁)})에서 ${a.groups.비겁 >= 0.35 ? '자기 주관·의리가 강하고 경쟁/동료 이슈가 잦은 편' : a.groups.비겁 <= 0.1 ? '혼자 해결하려는 경향, 곁의 동료가 적게 느껴질 수 있음' : '동료·친구와 균형 있는 편'}입니다. 거리를 잘 맞추는 것이 좋습니다.`)
  if (a.groups.인성 >= 0.3) F.push('생각이 많아져 관계 결정이 늦어질 수 있습니다. 혼자 고민만 키우지 않는 것이 좋습니다.')
  if (a.groups.식상 >= 0.3) F.push('말과 표현이 늘어나며 오해가 생길 수 있습니다. 한 박자 쉬고 말하는 것이 좋습니다.')
  const mother = g('인성').filter((p) => p.sip === '정인')
  const father = g('재성').filter((p) => p.sip === '편재')
  F.push(`부모궁(월주): ${fmt(pl.filter((p) => p.palace === '월주'))}. 전통적으로 인성=어머니, 편재=아버지 별${mother.length || father.length ? ` (정인 ${mother.length}, 편재 ${father.length} 위치 확인)` : ' (겉으로 뚜렷하지 않음)'}`)
  const kid: Group = male ? '관성' : '식상'
  const kids = g(kid)
  const hour = pl.filter((p) => p.palace === '시주')
  F.push(`앞날 계획이나 자녀·후배 관련 흐름(${hour.length ? fmt(hour) : '시간 미상으로 판단 불가'}, ${kid}: ${kids.length ? fmt(kids) : '드러난 위치 없음'})이 보입니다. 여유를 두는 것이 좋습니다.`)
  const sibling = g('비겁')
  F.push(`형제나 동료·친구 관련 흐름(${sibling.length ? fmt(sibling) : '드러난 위치 없음'})에 신경 쓰일 수 있습니다. 소통을 이어 가는 것이 좋습니다.`)
  const s = r.specialSals
  if (s.cheonul.length) F.push('어려울 때 도움을 주는 사람을 만나기 쉽습니다. 주변과 마음을 나누는 것이 좋습니다.')
  const rels = a.signals.filter((t) => /관살혼잡|상관견관/.test(t))
  if (rels.length) F.push('관계 마찰 신호: ' + rels.join(' | '))
  return F
}

/* ───────── 시기 후보 ───────── */
function yearCandidates(r: SajuResult, a: Analysis, key: DomainKey, from: number, count: number): string[] {
  const out: string[] = []
  const male = r.input.gender === 'M'
  const spouse: Group = male ? '재성' : '관성'
  for (let y = from; y < from + count; y++) {
    const lk = yearLuck(r, a, y, false)
    const gs = new Set([lk.stemSipsin, lk.branchSipsin].map((s) => GROUP_OF[s as Sipsin]))
    const stemEl = STEM_INFO[lk.ganzi[0]].element
    const branchEl = BRANCH_ELEMENT[lk.ganzi[1]]
    const goodEl = [roleOf(a, stemEl), roleOf(a, branchEl)].filter((x) => x === '용신' || x === '희신').length
    const badEl = [roleOf(a, stemEl), roleOf(a, branchEl)].filter((x) => x === '기신' || x === '구신').length
    const dayHits = lk.hits.filter((h) => h.target === '일지' || h.target === '일간')
    const monthHits = lk.hits.filter((h) => h.target === '월지' || h.target === '월간')
    const dayClash = dayHits.some((h) => /충|형/.test(h.kind))
    const dayHap = dayHits.some((h) => h.kind.startsWith('합'))
    const monthClash = monthHits.some((h) => /충|형/.test(h.kind))
    const tag: string[] = []
    if (key === 'love') {
      if (gs.has(spouse)) tag.push(`인연이나 관계(${spouse})에 눈길이 가기 쉽습니다.`)
      if (dayHap) tag.push('가까운 사람과 끌리거나 이어지기 쉽습니다.')
      if (dayClash) tag.push('가까운 관계나 사는 곳에 변화가 생기기 쉽습니다.')
    } else if (key === 'wealth') {
      if (gs.has('재성') && goodEl) tag.push('수입이나 재물 기회가 열리기 쉽습니다.')
      else if (gs.has('재성') && badEl) tag.push('수입과 지출 변동이 커지기 쉽습니다. 무리하게 넓히지 않는 것이 좋습니다.')
      if (gs.has('비겁') && a.groups.재성 < 0.15) tag.push('경쟁이나 지출로 돈이 새기 쉽습니다. 지갑을 점검하는 것이 좋습니다.')
      if (gs.has('식상') && goodEl) tag.push('재능이나 기술이 수입으로 이어질 수 있습니다. 역량을 키워 보는 것이 좋습니다.')
    } else if (key === 'career') {
      if (gs.has('관성') && goodEl) tag.push('직장에서 인정받거나 자리가 오를 수 있습니다.')
      if (gs.has('식상') && goodEl) tag.push('새로운 시도나 이직·사업에 힘이 실릴 수 있습니다.')
      if (gs.has('인성') && goodEl) tag.push('공부나 자격·문서 일에 힘이 실리기 쉽습니다.')
      if (monthClash) tag.push('직장이나 맡은 일에 변화가 오기 쉽습니다. 신중히 움직이는 것이 좋습니다.')
    } else if (key === 'health') {
      if (dayClash) tag.push('생활 리듬이 바뀌며 피로가 쌓이기 쉽습니다.')
      if (badEl === 2) tag.push(`${ORGAN[branchEl]} 쪽 컨디션에 신경 쓰기 좋습니다. 휴식을 챙기는 것이 좋습니다.`)
      if (lk.score <= -2.5) tag.push('전반적인 흐름이 무거울 수 있습니다. 일정을 줄이는 것이 좋습니다.')
    } else {
      if (gs.has('비겁')) tag.push('동료나 친구·형제와 관련된 일이 늘어나기 쉽습니다.')
      if (monthClash) tag.push('집안 어른이나 직장과 관계 변화가 오기 쉽습니다.')
      if (dayClash) tag.push('가까운 사람과 거리를 조절하기 쉬운 때입니다.')
    }
    if (tag.length) out.push(`${y}년 ${lk.ganzi}: ${tag.join(' / ')} (전체 ${lk.score > 0 ? '+' : ''}${lk.score}, ${lk.tone})`)
  }
  return out
}

/* ───────── 공개 API ───────── */
export function domainFacts(r: SajuResult, a: Analysis, key: DomainKey, from = new Date().getFullYear(), count = 8): DomainFacts {
  const facts =
    key === 'love' ? loveFacts(r, a) : key === 'wealth' ? wealthFacts(r, a) : key === 'career' ? careerFacts(r, a)
      : key === 'health' ? healthFacts(r, a) : relationFacts(r, a)
  return { key, title: DOMAIN_TITLE[key], facts, years: yearCandidates(r, a, key, from, count) }
}

export function domainsText(r: SajuResult, a: Analysis, keys: DomainKey[], from = new Date().getFullYear(), count = 8): string {
  const L: string[] = []
  for (const k of keys) {
    const d = domainFacts(r, a, k, from, count)
    L.push(`${d.title} 분야의 흐름을 정리해 보는 것이 좋습니다.`)
    for (const f of d.facts) L.push('- ' + f)
    L.push(d.years.length ? `시기 후보(${from}~${from + count - 1}):` : `${from}년부터 ${from + count - 1}년 사이에는 뚜렷한 신호가 적습니다. 차분히 준비하는 것이 좋습니다.`)
    for (const y of d.years) L.push('- ' + y)
  }
  return L.join('\n')
}
