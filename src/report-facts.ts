/** 종합 리포트에 넘길 자료. 코드가 결론을 먼저 정하고(앞뒤가 어긋나지 않게) 글쓰기에 필요한 값만 짧게 추린다. */
import { analyze, GROUP_OF, KO, mainStemOf, sipsinOf, type Analysis, type Group, type Sipsin } from './myeongri'
import { domainFacts, workProfileLines, type DomainKey } from './myeongri/domains'
import { calendarMonths, fieldLuck, type Field } from './myeongri/fieldLuck'
import { marryYears } from './love-chapters'
import { branchKind } from './myeongri/match'
import { pastMarkers, themesOf } from './myeongri/now'
import { daewoonOverview, luckAt, yearLuck, type Luck } from './myeongri/timing'
import type { Person } from './prompt'

/** 조언은 빼고 '무슨 일이 생기기 쉬운지'만 남긴다(조언은 글에서 이 사람에 맞게 새로 쓴다) */
const first = (s: string) => strip(s).split(/(?<=다\.)\s/)[0].trim()
const pct = (n: number) => Math.round(n * 100) + '%'
const PLAIN: Record<Group, string> = { 비겁: '나·동료·경쟁', 식상: '표현·재주', 재성: '돈·현실', 관성: '책임·직장', 인성: '배움·문서·보살핌' }
const AREA: Record<string, string> = { love: '가까운 관계', self: '마음과 몸', work: '일·직장', home: '집안·바깥 환경', plan: '앞날 계획', big: '큰 흐름', money: '돈', body: '건강 습관', legal: '계약·문서 다툼', study: '배움·문서', start: '새 시도' }
const KIND: Record<string, string> = { event: '변화가 생기기 쉬움', mind: '마음이 예민해지기 쉬움', work: '일과 책임이 몰리기 쉬움', chance: '기회가 들어오기 쉬움', calm: '차분함' }
const sgn = (n: number) => (n > 0 ? '+' : '') + n
const kindOf = (l: Luck) => (l.score > 0 && l.kind === 'mind' ? '무난한 가운데 잔일이 많음' : KIND[l.kind])
const topic = (l: Luck) => [...new Set([l.stemSipsin, l.branchSipsin].map((x) => PLAIN[GROUP_OF[x as Sipsin]]))].join(' + ')
const gist = (l: Luck) => `${kindOf(l)}${l.areas.length ? `(${l.areas.slice(0, 2).map((x) => AREA[x]).join(', ')})` : ''}`
/** 글자마다의 그림. 풀이 전체를 한 폭의 풍경으로 잇기 위한 재료 */
const STEM_PIC: Record<string, string> = { 甲: '큰 나무', 乙: '여린 나무·덩굴', 丙: '한낮의 해', 丁: '등불·촛불', 戊: '큰 산', 己: '밭의 흙', 庚: '무쇠·바위', 辛: '보석·벼린 칼날', 壬: '큰물(강·바다)', 癸: '빗물·이슬' }
const BR_PIC: Record<string, string> = { 子: '쥐, 한겨울의 물', 丑: '소, 물기 머금은 겨울 흙', 寅: '호랑이, 이른 봄의 큰 나무', 卯: '토끼, 봄날의 풀', 辰: '용, 물기 있는 봄 흙', 巳: '뱀, 초여름의 불', 午: '말, 한여름의 불', 未: '양, 한여름의 마른 흙', 申: '원숭이, 초가을의 쇠', 酉: '닭, 한가을의 맑은 쇠', 戌: '개, 메마른 늦가을 흙', 亥: '돼지, 초겨울의 물' }
const SPOT = ['태어난 시(일의 마무리·앞날)', '태어난 날(가장 가까운 사람·내 생활)', '태어난 달(일터·부모형제)', '태어난 해(바탕·윗사람·어린 시절)']
const REL: Record<string, string> = { harmony: '손을 잡음', half: '가까워짐', clash: '정면으로 부딪힘', punish: '껄끄러움', harm: '은근히 거슬림', break: '틈이 생김', none: '' }
/** 해나 달의 두 글자가 내 여덟 글자와 어떻게 만나는지 */
function meets(r: Person['result'], gz: string): string {
  const [s, b] = [...gz]
  const out = r.pillars.map((q, k) => ({ q: q.pillar, k })).filter(({ k }) => !(k === 0 && r.input.unknownTime)).flatMap(({ q, k }) => {
    const at = SPOT[k].split('(')[0], x: string[] = []
    if (q.stem === s && k !== 1) x.push(`${at} 위 글자와 같음`)
    if (q.branch === b) x.push(`${at} 아래 글자와 같음`)
    else if (REL[branchKind(b, q.branch)]) x.push(`${at} 아래 글자와 ${REL[branchKind(b, q.branch)]}`)
    return x
  })
  return `위 ${STEM_PIC[s]}, 아래 ${BR_PIC[b]}${out.length ? ` → ${out.join(', ')}` : ''}`
}
const strip = (s: string) => s.replace(/\s*\([^)]*[\u4e00-\u9fff][^)]*\)/g, '').replace(/[\u4e00-\u9fff]+/g, '').replace(/(일지-[가-힣]+ ?,? ?)+흐름이 보여/, '배우자 자리에 합과 부딪힘이 함께 있어').replace(/, 시주 지지\)/g, '').replace(/^쪽에 돈을/, '돈을')

function workVerdict(r: Person['result'], a: Analysis): string {
  const w = workProfileLines(r, a).join(' ')
  return w.includes('직장보다 독립') ? '내 판단과 실력으로 버는 독립형(프리랜서·자영업·전문직)이 더 맞음' : w.includes('조직이나 직장, 공적') ? '조직 안에서 역할과 직책을 키우는 쪽이 더 맞음' : '조직과 독립의 중간(전문 기술직·팀장·작은 사업)이 맞음'
}
function moneyVerdict(a: Analysis): string {
  const g = a.groups, weak = a.strength.label.includes('신약')
  if (g.재성 >= 0.25 && weak) return '벌 기회는 많지만 규모를 키우면 책임과 지출도 함께 커짐. 감당할 크기를 먼저 정해야 남음'
  if (g.재성 >= 0.25 && g.비겁 >= 0.3) return '들어오는 돈도 많고 사람 때문에 나가는 돈도 많음'
  if (g.재성 >= 0.25) return '돈을 다루는 감각이 있어 굴리고 싶어 함. 생활비와 굴릴 돈을 나눠야 남음'
  if (g.재성 <= 0.1) return '한 번에 큰돈보다 꾸준히 쌓는 쪽이 맞음'
  return g.식상 >= 0.22 ? '재주와 아이디어가 수입이 되지만 들쭉날쭉하기 쉬움' : '수입은 무난하고, 남는 금액은 지출 습관이 가름'
}

export function reportData(p: Person, now = new Date()): string {
  const r = p.result, a = analyze(r), i = r.input
  const y = now.getFullYear(), Y = now.getMonth() >= 10 ? y + 1 : y
  const L: string[] = []
  const h = (t: string) => L.push('', `[${t}]`)
  L.push(`[기준] 지금 ${y}년 ${now.getMonth() + 1}월. 중심으로 다룰 해: ${Y}년.${Y !== y ? ` ${y}년은 지나온 해로만 짧게 다룬다.` : ''}`)
  L.push(`[사람] ${i.year}년 ${i.month}월 ${i.day}일 ${i.unknownTime ? '태어난 시각 모름' : `${i.hour}시 ${i.minute}분`} 출생(양력), ${i.gender === 'M' ? '남성' : '여성'}, ${p.placeName}. ${Y}년에 만 ${Y - i.year}세가 됨.`)

  h('타고난 구조')
  L.push(`네 기둥(년·월·일·시): ${r.pillars.slice().reverse().map((q, k) => (k === 3 && i.unknownTime ? '모름' : q.pillar.ganzi)).join(' ')}`)
  L.push(`나를 나타내는 글자: ${a.dayStem}(${KO[a.dayElement]})`)
  L.push(`다섯 기운: ${(Object.keys(a.elements) as (keyof typeof KO)[]).map((e) => `${KO[e]} ${pct(a.elements[e])}`).join(', ')}`)
  L.push(`역할 비중: ${(Object.keys(a.groups) as Group[]).map((g) => `${PLAIN[g]}(${g}) ${pct(a.groups[g])}`).join(', ')}`)
  L.push(`나를 받치는 힘: ${a.strength.label}. 도움이 되는 기운(용신): ${KO[a.yongsin.primary]}, 그다음(희신): ${KO[a.yongsin.heesin]}. 부담이 되는 기운(기신): ${KO[a.yongsin.gisin]}`)
  L.push(`구조 이름(격국): ${a.gyeokguk.name}. 계절 균형: ${strip(a.climate.note)}`)

  h('여덟 글자의 풍경 — 비유와 근거는 여기서만 꺼낸다')
  r.pillars.forEach((q, k) => {
    if (k === 0 && i.unknownTime) return
    const st = q.pillar.stem, br = q.pillar.branch, role = (c: string) => PLAIN[GROUP_OF[sipsinOf(a.dayStem, c)]]
    L.push(`${SPOT[k]}: 위 ${STEM_PIC[st]}${k === 1 ? '(나)' : `(나에게 ${role(st)})`}, 아래 ${BR_PIC[br]}(나에게 ${role(mainStemOf(br))})`)
  })
  const same = r.pillars.filter((_, k) => !(k === 0 && i.unknownTime)).map((q) => q.pillar.branch).filter((b, k, all) => all.indexOf(b) !== k)
  if (same.length) L.push(`아래 글자 가운데 되풀이되는 것: ${[...new Set(same)].map((b) => BR_PIC[b]).join(' / ')}`)
  L.push('해마다 들어오는 글자:')
  for (const v of [Y - 1, Y, Y + 1, Y + 2, Y + 3, Y + 4]) L.push(`- ${v}년: ${meets(r, yearLuck(r, a, v, false).ganzi)}`)

  h('정해진 결론 — 모든 장에서 이대로 지키고 뒤집지 말 것')
  L.push(`일하는 방식: ${workVerdict(r, a)}`)
  L.push(`돈: ${moneyVerdict(a)}`)
  const ys = [0, 1, 2, 3, 4].map((k) => yearLuck(r, a, Y + k, false))
  const word = (s: number) => (s >= 1 ? '기회를 잡아 움직여도 좋은 해' : s <= -1 ? '속도를 줄일 해' : '평소대로 가는 해')
  L.push(`해마다: ${ys.map((v) => `${v.year}년 ${word(v.score)}(${sgn(v.score)}, ${gist(v)})`).join(' / ')}`)
  const wk = fieldLuck(r, a, Y, 'work'), up = ys.slice(1).find((v) => v.score >= 1)
  const gm = wk.good.map((x) => x.m + '월').join('·'), bm = wk.bad.map((x) => x.m + '월').join('·')
  L.push(`자리 옮기기(이직·독립·새 시작): ${ys[0].score <= -1 ? `${Y}년은 먼저 나서서 옮기는 해가 아님.${gm ? ` ${gm}에 들어온 제안이 조건에 맞을 때만 받아들임.` : ''}${up ? ` 맞는 제안이 없으면 ${up.year}년에 옮김.` : ' 없으면 지금 자리에서 준비를 이어 감.'}` : `${Y}년에 옮겨도 됨.${gm ? ` 가장 나은 때는 ${gm}.` : ''}`}${bm ? ` ${bm}에는 옮기지 않음.` : ''} 어느 장에서든 이 답과 다르게 말하지 않는다.`)
  const my = marryYears(r, a, Y)
  L.push(`결혼 이야기가 나오기 쉬운 해: ${my.length ? my.map((v) => v + '년').join(', ') : '유난히 튀는 해 없음'}`)
  const F: [Field, string][] = [['money', '돈'], ['work', '일'], ['love', '연애·결혼'], ['people', '사람'], ['body', '몸']]
  for (const [f, n] of F) {
    const l = fieldLuck(r, a, Y, f)
    L.push(`${Y}년 ${n}: 좋은 달 ${l.good.map((x) => `${x.m}월(${x.why})`).join(', ') || '유난히 튀는 달 없음'} / 조심할 달 ${l.bad.map((x) => `${x.m}월(${x.why})`).join(', ') || '크게 흔들리는 달 없음'}`)
  }

  h('지금 놓인 자리')
  const at = luckAt(r, a, now), dws = daewoonOverview(r, a), di = dws.findIndex((d) => at.daewoon && d.startYear === at.daewoon.startYear)
  for (const [d, n] of [[dws[di], '지금의 10년'], [dws[di + 1], '다음 10년']] as const) if (d) L.push(`${n}: ${d.startYear}~${d.startYear + 9}년, 흐름 ${sgn(d.score)}, ${gist(d)}, 중심 주제 ${[...new Set(d.domains.map((x) => strip(x.split(': ')[1])))].join(' / ')}`)
  const agg = new Map<string, { t: string; w: number }>()
  const feed = (l: Luck | undefined, k: number) => l && themesOf(r, a, l).forEach((t) => { const c = agg.get(t.key); if (c) c.w += t.weight * k; else agg.set(t.key, { t: t.text, w: t.weight * k }) })
  feed(dws[di], 0.6); feed(at.year, 1); feed(at.month, 0.7)
  L.push('요즘 마음 쓰이기 쉬운 일(가능성 순): ' + [...agg.values()].sort((m, n) => n.w - m.w).slice(0, 3).map((x, k) => `${k + 1}) ${first(x.t)}`).join(' '))
  // 신호가 강한 해부터 고르되, 같은 이야기를 하는 해는 하나만 남긴다
  const seen = new Set<string>(), mk: { year: number; age: number; turning: boolean; t: string }[] = []
  for (const m of pastMarkers(r, a, now, 40).filter((m) => m.year < y && m.year >= y - 14).sort((m, n) => n.weight - m.weight)) {
    const t = [...m.themes].sort((p1, p2) => p2.weight - p1.weight).map((x) => first(x.text)).find((x) => !seen.has(x))
    if (t && mk.length < 3) { seen.add(t); mk.push({ year: m.year, age: m.age, turning: m.turning, t }) }
  }
  L.push('지나온 해 맞춰 보기: ' + mk.sort((m, n) => m.year - n.year).map((m) => `${m.year}년(만 ${m.age}세)${m.turning ? ' 10년 흐름이 바뀐 해.' : ''} ${m.t} (${meets(r, yearLuck(r, a, m.year, false).ganzi)})`).join(' / '))

  const fl = F.map(([f, n]) => ({ n, l: fieldLuck(r, a, Y, f) }))
  const tag = (m: number) => { const g = fl.filter((x) => x.l.good.some((p1) => p1.m === m)).map((x) => x.n), b = fl.filter((x) => x.l.bad.some((p1) => p1.m === m)).map((x) => x.n); return (g.length ? `. 좋은 분야: ${g.join('·')}` : '') + (b.length ? `. 조심할 분야: ${b.join('·')}` : '') }
  h(`${Y}년 1~12월`)
  for (const { m, luck } of calendarMonths(r, a, Y)) L.push(`${m}월(${Number(luck.from!.slice(8))}일 무렵부터): ${sgn(luck.score)}, ${gist(luck)}. 주제: ${topic(luck)}${tag(m)}. 들어오는 글자: ${meets(r, luck.ganzi)}`)

  h('분야별 단서')
  const pick: [DomainKey, string, number][] = [['love', '연애·결혼', 6], ['wealth', '돈', 5], ['career', '일', 8], ['relation', '사람·가족', 5]]
  for (const [k, n, c] of pick) L.push(`${n}: ` + domainFacts(r, a, k, Y, 1).facts.filter((f) => !/직장보다 독립|조직이나 직장, 공적|조직과 독립의|강한 쪽 성향|보조 성향|격국|위치:|궁(\([^)]*\))?:|12운성|비중은|구성 상위|기운 세기|직업궁|부모궁|신살|흐름\(|보조 후보/.test(f)).slice(0, c).map(first).filter((f) => f.length > 8).join(' '))
  return L.join('\n').replace(/ {2,}/g, ' ')
}
