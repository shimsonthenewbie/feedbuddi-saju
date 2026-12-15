import type { Analysis } from '../../myeongri'
import type { SajuResult } from '../../engine/types'
import { getBranchRelation, getStemRelation } from '../../engine/pillars'
import { extraSals } from '../../myeongri/sal'
import { SINSAL_KO, STAGE_KO } from './sinsalKo'
import { consultPool } from '../consult'

type L = 'ko' | 'en'
interface FreeText {
  stem: Record<string, [string, string]> // 일간 → [이름, 기질]
  excess: string; missing: string; even: string
  el: Record<string, string>
  group: Record<string, string>
  rel: Record<string, string>
  year: Record<string, string>
  t: Record<string, string>
  stages: Record<string, [string, string]>
  palace: Record<string, string>
  flowIntro: string
  pairIntro: string
  pairNone: string
  rel2: Record<string, string>
  starName: Record<string, [string, string]>
  starNone: string
  starNote: string
}
const ko: FreeText = {
  stem: {
    甲: ['큰 나무(갑목)', '곧게 뻗는 큰 나무처럼 시작하는 힘과 자존심이 강합니다. 한 번 정하면 밀고 나가는 편입니다.'],
    乙: ['풀과 덩굴(을목)', '유연한 풀과 덩굴처럼 적응력과 섬세함이 좋습니다. 부드럽게 길을 찾아가는 편입니다.'],
    丙: ['태양(병화)', '태양처럼 밝고 열정적입니다. 사람을 끌어당기는 힘이 있고 시원하게 표현하는 편입니다.'],
    丁: ['촛불(정화)', '촛불처럼 따뜻하고 섬세합니다. 한 가지에 깊이 집중하고 마음 씀씀이가 고운 편입니다.'],
    戊: ['큰 산(무토)', '큰 산처럼 믿음직하고 묵직한 사람이에요. 쉽게 흔들리지 않고 주변을 품어 줘요.'],
    己: ['논밭의 흙(기토)', '논밭의 흙처럼 포용력과 실속이 있습니다. 뒤에서 차분히 키우고 가꾸는 힘이 있습니다.'],
    庚: ['바위와 쇠(경금)', '바위와 쇠처럼 결단력과 의리가 있습니다. 맺고 끊음이 분명한 편입니다.'],
    辛: ['보석(신금)', '보석처럼 예리하고 깔끔합니다. 감각이 섬세하고 완성도를 중시하는 편입니다.'],
    壬: ['큰 강과 바다(임수)', '큰 강처럼 자유롭고 지혜롭습니다. 시야가 넓고 흐름을 읽는 눈이 있는 편입니다.'],
    癸: ['비와 이슬(계수)', '비와 이슬처럼 감수성과 직감이 좋습니다. 조용히 스며들어 마음을 움직이는 편입니다.'],
  },
  excess: '{el} 기운이 많은 편입니다. 강점이 될 수 있으니 한쪽으로 쏠리지 않게 조절하는 것이 좋습니다.',
  missing: '{el} 기운이 보이지 않습니다. 부족하다기보다 그 부분을 의식적으로 채우면 균형이 좋아집니다.',
  even: '여러 기운이 비교적 고르게 자리 잡았습니다. 상황에 맞게 여러 면을 활용해 보는 것이 좋습니다.',
  el: { tree: '나무(목)', fire: '불(화)', earth: '흙(토)', metal: '쇠(금)', water: '물(수)' },
  group: {
    비겁: '주관이 뚜렷하고 독립적인 편입니다. 내 방식대로 해낼 때 힘이 나기 쉽습니다.',
    식상: '표현력과 재능이 돋보입니다. 말과 글, 창작처럼 밖으로 꺼낼 때 빛나기 쉽습니다.',
    재성: '현실감과 실행력이 좋습니다. 돈과 결과에 민감하니 계획을 세워 챙기는 것이 좋습니다.',
    관성: '책임감과 규칙 감각이 좋습니다. 조직 안에서 역할을 맡을 때 안정되기 쉽습니다.',
    인성: '배움과 생각의 힘이 좋습니다. 이해받고 지지받을 때 가장 크게 힘을 내기 쉽습니다.',
  },
  rel: {
    비겁: '가까운 사이에서도 대등한 관계를 선호합니다. 서로의 영역을 존중할 때 편해집니다.',
    식상: '대화와 즐거움이 통하는 관계를 좋아합니다. 마음을 주고받을 때 관계가 열리기 쉽습니다.',
    재성: '현실적이고 적극적으로 관계를 이끕니다. 챙겨 주는 만큼 마음도 표현해 보는 것이 좋습니다.',
    관성: '안정과 책임이 있는 관계를 중시합니다. 믿음이 쌓인 사람에게 마음을 주는 편입니다.',
    인성: '정서적 안정과 돌봄이 있는 관계를 원합니다. 이해받는다고 느낄 때 깊어지기 쉽습니다.',
  },
  year: {
    '좋은 흐름': '올해는 흐름이 순조로운 편입니다. 미뤄 둔 일에 힘을 실어 움직여 보는 것이 좋습니다.',
    '무난·약간 좋음': '올해는 무난하고 비교적 좋은 흐름입니다. 꾸준히 쌓으면 결실이 보이기 쉽습니다.',
    '평탄·혼재': '올해는 평탄하지만 편한 달과 부담스러운 달이 섞여 있습니다. 시기를 가려 움직이는 것이 좋습니다.',
    '다소 부담': '올해는 다소 부담이 따를 수 있으니 무리하지 않는 것이 좋습니다. 유리한 달을 골라 움직여 보는 것이 좋습니다.',
    '부담 큼': '올해는 변화가 크게 생기기 쉽습니다. 큰 결정은 신중히 하고 좋은 시기를 맞춰 움직이는 것이 좋습니다.',
  },
  t: { stem: '타고난 성격 (일주)', el: '다섯 기운의 균형 보기', power: '내 기운의 세기', group: '타고난 강점', rel: '가까운 사람 앞에서의 나', year: '올해 한 줄', flow: '인생 에너지의 흐름 보기', pair: '끌림과 변화의 흐름 보기', stars: '나를 돋보이게 하는 특징 보기', next: '더 알아보기', askCta: '고민 상담하기', todayCta: '오늘의 운세 보기', free: '간단히 살펴보는 무료 풀이입니다. 자세한 내용은 상세 풀이나 상담에서 확인하는 것이 좋습니다.' },
  stages: {
    長生: ['장생', '새로 돋아나는 기운입니다. 시작과 성장의 힘이 실리기 쉬운 흐름입니다.'], 沐浴: ['목욕', '감수성이 풍부하고 변화가 많은 기운입니다.'], 冠帶: ['관대', '자신감이 붙고 밖으로 나설 준비가 된 흐름입니다.'],
    建祿: ['건록', '스스로 일어서는 실력과 자립심이 자라는 흐름입니다.'], 帝旺: ['제왕', '에너지가 가장 높아지는 정점의 흐름입니다.'], 衰: ['쇠', '힘을 빼고 차분히 기반을 다지는 흐름입니다.'],
    病: ['병', '섬세하고 예민해서 마음 씀씀이가 깊어지기 쉬운 흐름입니다.'], 死: ['사', '겉으로 드러내기보다 안으로 집중하게 되는 흐름입니다.'], 墓: ['묘', '속에 간직하고 차곡차곡 모아 두는 흐름입니다.'],
    絶: ['절', '정리하고 새로 시작하게 되는 전환의 흐름입니다.'], 胎: ['태', '아직 싹트기 전이지만 가능성이 크게 열리는 흐름입니다.'], 養: ['양', '도움을 받으며 천천히 자라나는 흐름입니다.'],
  },
  palace: { 3: '어린 시절과 집안 환경', 2: '일·사회생활', 1: '나·가까운 사람', 0: '미래 계획·말년' },
  flowIntro: '삶의 시기마다 내 기운이 어떤 상태인지 보여 줍니다.',
  pairIntro: '타고난 기질의 글자끼리 서로 끌리거나 부딪히며 흐름이 달라질 수 있습니다.',
  pairNone: '타고난 기질 안에 눈에 띄는 부딪힘이 적어 차분히 이어지는 편입니다.',
  rel2: {
    합: '서로 끌려서 잘 맞물리며 한쪽이 다른 쪽을 돕는 흐름입니다.',
    충: '서로 부딪혀 변화와 긴장이 생기기 쉽지만, 움직이게 만드는 힘도 됩니다.',
    형: '서로 마찰이 생겨 마음이 불편해지기 쉬우니 말과 태도를 다듬는 것이 좋습니다.',
    해: '서로 엇갈리기 쉬우니 사소한 서운함이 쌓이지 않게 푸는 것이 좋습니다.',
    파: '살짝 어긋나 계획이 틀어질 수 있으니 한 번 더 확인하는 것이 좋습니다.',
  },
  starName: {
    cheonul: ['도와주는 사람이 따르는 성향', '어려울 때 도와주는 사람이 나타나기 쉬운 성향입니다.'],
    cheonduk: ['어려움을 감싸 주는 보호 성향', '어려운 일도 누그러뜨려 주는 보호의 성향입니다.'],
    wolduk: ['위기를 누그러뜨리는 보호 성향', '어려운 일도 누그러뜨려 주는 보호의 성향입니다.'],
    munchang: ['글과 공부에 강점이 생기는 성향', '공부와 글, 표현에 재능이 나타나기 쉬운 성향입니다.'],
    geumyeo: ['품위의 별 (금여록)', '품위 있고 안정된 인연을 끌어당기기 쉬운 성향입니다.'],
    dohwa: ['매력의 별 (도화살)', '사람을 끄는 매력과 인기가 돋보이기 쉬운 성향입니다.'],
    hongyeom: ['끌림의 별 (홍염살)', '호감을 주는 분위기가 살아나기 쉬운 성향입니다.'],
    yangin: ['강한 승부욕과 추진력 성향', '추진력과 승부욕이 강해 날카로워지지 않게 조절하면 큰 힘이 됩니다.'],
    baekho: ['결단의 별 (백호살)', '결단력과 강한 힘이 돋보이니 급한 마음만 다스리는 것이 좋습니다.'],
    goegang: ['뚜렷한 카리스마와 자기 기준', '카리스마와 고집이 강하고 자기 기준이 분명한 편입니다.'],
    hakdang: ['배우고 익히는 데 유리한 성향','배우고 익히는 데 힘이 실려 공부와 기술을 쌓기에 좋습니다.'],
    amrok: ['드러나지 않는 도움과 먹을 복','드러나지 않게 도움과 먹을 복이 따르기 쉬운 성향입니다.'],
    hyeonchim: ['날카로운 시선과 말솜씨 성향','예리한 눈과 말솜씨가 있으니 말을 한 번 다듬으면 큰 강점이 됩니다.'],
    cheonra: ['일이 복잡하게 얽히기 쉬운 흐름','일이 얽힌 느낌이 들 수 있으니 서두르지 않고 돌아가는 것이 좋습니다.'],
    wonjin: ['밀당의 별 (원진살)','가까운 사람과 괜히 서운해지기 쉬우니 마음을 말로 전하는 것이 좋습니다.'],
    gwimun: ['감각과 직관이 예민해지는 성향','생각이 깊고 직관이 예민해지니 쉬는 시간을 꼭 챙기는 것이 좋습니다.'],
  },
  starNone: '특별한 부가 성향이 두드러지지 않아도 타고난 바탕이 중요하니 걱정하지 않아도 됩니다.',
  starNote: '부가적인 성향은 보조로만 참고하고 한 가지만으로 판단하지 않는 것이 좋습니다.',
}
const en: FreeText = {
  stem: {
    甲: ['Big tree (Jia Wood)', 'You are like a tall, straight tree. You start things with strength and pride, and push on once decided.'],
    乙: ['Grass and vines (Yi Wood)', 'You are like flexible grass and vines. You adapt well, are delicate, and find your way gently.'],
    丙: ['The sun (Bing Fire)', 'You are bright and passionate like the sun. You draw people in and express yourself openly.'],
    丁: ['Candlelight (Ding Fire)', 'You are warm and delicate like candlelight. You focus deeply and care for others.'],
    戊: ['Great mountain (Wu Earth)', 'You are dependable and steady like a mountain. You are not easily shaken and you shelter others.'],
    己: ['Farmland (Ji Earth)', 'You are accepting and practical like farmland. You grow and tend things quietly behind the scenes.'],
    庚: ['Rock and iron (Geng Metal)', 'You are decisive and loyal like rock and iron. You are clear about what to keep and cut.'],
    辛: ['Jewel (Xin Metal)', 'You are sharp and neat like a jewel. You have fine senses and care about finish.'],
    壬: ['Great river (Ren Water)', 'You are free and wise like a great river. You think big and read the flow of things.'],
    癸: ['Rain and dew (Gui Water)', 'You are sensitive and intuitive like rain and dew. You move people quietly.'],
  },
  excess: 'You have a lot of {el}. That strength is an asset; just keep it from tipping to one side.',
  missing: 'Your chart has no {el}. It is not a flaw; consciously filling that area improves your balance.',
  even: 'Your elements are fairly even, so you can draw on different sides as the situation needs.',
  el: { tree: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal', water: 'Water' },
  group: {
    비겁: 'You are independent and clear-minded. You gain strength doing things your way.',
    식상: 'You have talent and expression. You shine when you speak, write or make things.',
    재성: 'You are practical and action-oriented. You are alert to money and results.',
    관성: 'You have a sense of duty and rules. You feel steady when holding a role in a group.',
    인성: 'You are strong at learning and thinking. You give most when you feel protected and understood.',
  },
  rel: {
    비겁: 'You like an equal partner, even when close. You are at ease when each side has its own space.',
    식상: 'You like talk and fun in a relationship. Your heart opens when expression flows both ways.',
    재성: 'You are practical and take the lead in relationships. You express as much as you care.',
    관성: 'You value stability and responsibility. You give your heart to someone dependable.',
    인성: 'You want emotional safety and care. A relationship deepens when you feel understood.',
  },
  year: {
    '좋은 흐름': 'This year the flow is good for your chart. Get that postponed thing moving.',
    '무난·약간 좋음': 'This year is steady and slightly good. Building steadily shows results.',
    '평탄·혼재': 'This year is even, with good and heavy months mixed. Choosing your timing pays off.',
    '다소 부담': 'This year carries some weight, so avoid overreaching. Find the good months and use them.',
    '부담 큼': 'This year brings big changes. Decide big things carefully and move in good months.',
  },
  t: { stem: 'Your core nature (day pillar)', el: 'Balance of the five energies', power: 'How strong your energy is', group: 'Natural strengths', rel: 'You with someone close', year: 'This year in a line', flow: 'Life energy flow (12 stages)', pair: 'Pull and friction inside your chart', stars: 'Stars that help or mark you (Sinsal)', next: 'Go further', askCta: 'Ask about a worry', todayCta: "See today's fortune", free: 'This is a free taste. Fuller readings are in Ask and the reports.' },
  stages: {
    長生: ['Birth', 'Energy that is just growing. It has the power of beginnings.'], 沐浴: ['Bathing', 'Sensitive, changeable energy.'], 冠帶: ['Coming of age', 'Confidence is rising and you are ready to step out.'],
    建祿: ['Standing tall', 'The energy of self-reliance and real ability.'], 帝旺: ['Peak', 'Energy at its strongest.'], 衰: ['Easing', 'Energy that relaxes and consolidates calmly.'],
    病: ['Delicate', 'Fine and sensitive, with deep care for others.'], 死: ['Stillness', 'Energy that focuses inward instead of showing outward.'], 墓: ['Storing', 'Energy that keeps and gathers inside.'],
    絶: ['Reset', 'Energy of cutting off and starting anew.'], 胎: ['Seed', 'Full of potential before sprouting.'], 養: ['Nurturing', 'Energy that grows slowly under protection.'],
  },
  palace: { 3: 'Childhood & home', 2: 'Work & social life', 1: 'You & people close to you', 0: 'Future plans & later life' },
  flowIntro: 'This shows what state your energy is in at each stage of life.',
  pairIntro: 'When characters in your chart attract each other it is called a combination, and when they collide, a clash.',
  pairNone: 'No notable friction inside your chart. It is a calm, continuous structure.',
  rel2: {
    합: 'They pull together and fit well (combination). One side supports the other.',
    충: 'They collide (clash). Change and tension come easily, but it is also a force that moves you.',
    형: 'There is friction (punishment). Polishing your words and attitude helps.',
    해: 'They cross each other (harm). Clear small hurts before they pile up.',
    파: 'A slight mismatch (break). Plans may bend a little, so double-check.',
  },
  starName: {
    cheonul: ['Helper star (Tian Yi)', 'People who help you tend to appear when things get hard.'],
    cheonduk: ['Protection star (Heavenly Virtue)', 'A protective star that softens difficulties.'],
    wolduk: ['Protection star (Monthly Virtue)', 'A protective star that softens difficulties.'],
    munchang: ['Study and writing star', 'A star of talent for study, writing and expression.'],
    geumyeo: ['Grace star', 'Brings graceful, stable relationships.'],
    dohwa: ['Charm star (Peach Blossom)', 'A star of charm and popularity.'],
    hongyeom: ['Attraction star', 'Gives an air that attracts others.'],
    yangin: ['Drive star (Goat Blade)', 'Strong drive and competitiveness. Tempered, it becomes real power.'],
    baekho: ['Decision star (White Tiger)', 'Decisiveness and strong energy. Just calm the rush.'],
    goegang: ['Charisma star (Kuigang)', 'Strong charisma and stubbornness. You have clear standards.'],
    hakdang: ['Learning star (Hakdang)','Luck in study and skills.'],
    amrok: ['Hidden help (Amrok)','Quiet support follows you.'],
    hyeonchim: ['Sharp star (Hyeonchim)','Sharp eye and tongue; polish your words.'],
    cheonra: ['Tangle star (Cheonra-jimang)','Things feel tangled; go around, do not rush.'],
    wonjin: ['Push-pull star (Wonjin)','Easily hurt feelings with close people; say what you feel.'],
    gwimun: ['Sensitive star (Gwimun)','Deep, intuitive mind; protect your rest.'],
  },
  starNone: 'No notable stars here. The base of your chart matters more, so do not worry.',
  starNote: 'Treat stars only as a side reference. They are never judged alone.',
}
const P: Record<L, FreeText> = { ko, en }
export const freePool = (lang: string) => P[(lang === 'ko' ? 'ko' : 'en') as L]

export interface FreeCard { title: string; head?: string; body: string[] }
const MAIN_KINDS = ['沖', '合', '刑', '害', '破'] as const
const KIND_KEY: Record<string, string> = { 沖: '충', 合: '합', 刑: '형', 害: '해', 破: '파' }
function uniq(a: { type: string }[], b: { type: string }[]) { return Array.from(new Set([...a, ...b].map((x) => x.type))) }
export function natalPairs(r: SajuResult): { a: number; b: number; kind: string }[] {
  const out: { a: number; b: number; kind: string }[] = []
  const idx = [3, 2, 1, 0].filter((i) => !(r.input.unknownTime && i === 0))
  for (let x = 0; x < idx.length; x++) for (let y = x + 1; y < idx.length; y++) {
    const A = r.pillars[idx[x]].pillar, B = r.pillars[idx[y]].pillar
    const kinds = new Set<string>()
    for (const t of uniq(getBranchRelation(A.branch, B.branch), getBranchRelation(B.branch, A.branch))) if ((MAIN_KINDS as readonly string[]).includes(t)) kinds.add(t)
    for (const t of uniq(getStemRelation(A.stem, B.stem), getStemRelation(B.stem, A.stem))) if (t === '合' || t === '沖') kinds.add(t)
    // 충이 있으면 해·파는 생략(같은 부딪힘 중복 방지)
    if (kinds.has('沖')) { kinds.delete('害'); kinds.delete('破') }
    for (const k of kinds) out.push({ a: idx[x], b: idx[y], kind: KIND_KEY[k] })
  }
  const order: Record<string, number> = { 충: 0, 합: 1, 형: 2, 해: 3, 파: 4 }
  return out.sort((p, q) => order[p.kind] - order[q.kind]).slice(0, 5)
}
export function freeCards(r: SajuResult, a: Analysis, lang: string, dayBranchGroup: string, yearTone: string): FreeCard[] {
  const t = freePool(lang)
  const c = consultPool(lang)
  const [name, trait] = t.stem[a.dayStem]
  const els = Object.entries(a.elements) as [string, number][]
  const elBody: string[] = []
  const ex = a.elementStatus.excess
  const ms = a.elementStatus.missing
  if (ex.length) elBody.push(t.excess.replace('{el}', ex.map((e) => t.el[e]).join('·')))
  if (ms.length) elBody.push(t.missing.replace('{el}', ms.map((e) => t.el[e]).join('·')))
  if (!ex.length && !ms.length) elBody.push(t.even)
  void els
  const st = a.strength.label
  const power = st === '신강' || st === '극신강' ? c.you.strong : st === '신약' || st === '극신약' ? c.you.weak : c.you.mid
  const pairs = natalPairs(r)
  const ss = r.specialSals
  const keys: [string, boolean][] = [
    ['cheonul', ss.cheonul.length > 0], ['cheonduk', ss.cheonduk.length > 0], ['wolduk', ss.wolduk.length > 0], ['munchang', ss.munchang.length > 0], ['geumyeo', ss.geumyeo.length > 0],
    ['dohwa', ss.dohwa.length > 0], ['hongyeom', ss.hongyeom], ['yangin', ss.yangin.length > 0], ['baekho', ss.baekho], ['goegang', ss.goegang],
    ...(extraSals(r) as string[]).map((k) => [k, true] as [string, boolean]),
  ]
  const starLines = keys.filter(([, on]) => on).map(([k]) => `${t.starName[k][0]} — ${t.starName[k][1]}`)
  const topGroup = (Object.entries(a.groups) as [string, number][]).sort((p, q) => q[1] - p[1])[0][0]
  return [
    { title: t.t.stem, head: name, body: [trait] },
    { title: t.t.el, body: elBody },
    { title: t.t.power, body: [power, c.you.yongsin.replace(/\{el\}/g, c.you.el[a.yongsin.primary])] },
    { title: t.t.group, body: [t.group[topGroup]] },
    { title: t.t.rel, body: [t.rel[dayBranchGroup] ?? t.rel['비겁']] },
    { title: t.t.flow, body: [t.flowIntro, ...[3, 2, 1, 0].filter((i) => !(r.input.unknownTime && i === 0)).map((i) => {
      const st = t.stages[r.pillars[i].unseong] ?? t.stages[Object.keys(t.stages).find((k) => t.stages[k][0] === r.pillars[i].unseong) ?? '']
      return st ? `${t.palace[i]} — ${st[0]}: ${st[1]}` : ''
    }).filter(Boolean)] },
    ...(lang === 'ko' ? [{ title: '인생 시기별 살과 생활 처방', body: ['태어난 해의 띠를 기준으로 네 기둥에 붙는 열두 신살이에요. 좋고 나쁨을 가르는 판정이 아니라 그 시기에 두드러지는 분위기로 읽어 주세요.', ...[3, 2, 1, 0].filter((i) => !(r.input.unknownTime && i === 0)).map((i) => { const s = SINSAL_KO[r.pillars[i].sinsal]; return s ? `${STAGE_KO[i]} — ${s[0]}: ${s[1]} 처방: ${s[2]}` : '' }).filter(Boolean)] }] : []),
    { title: t.t.pair, body: [t.pairIntro, ...(pairs.length ? pairs.map((p) => `${t.palace[p.a]} · ${t.palace[p.b]} — ${t.rel2[p.kind]}`) : [t.pairNone])] },
    { title: t.t.stars, body: [...(starLines.length ? starLines : [t.starNone]), t.starNote] },
    { title: t.t.year, body: [t.year[yearTone] ?? t.year['평탄·혼재']] },
  ]
}
