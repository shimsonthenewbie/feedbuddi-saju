/** 시험 날 추가 장: 시간대별 집중력(일지와 시간 지지 관계), 실수 줄이기, 마음가짐. */
import type { SajuResult } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind, type RelKind } from './myeongri/match'
import type { Analysis, Group } from './myeongri'
import { fieldLuck, josa, topMonth } from './myeongri/fieldLuck'
import { BR_ANI, BR_PIC, NATURE, monthWhy } from './scene'
import type { Chapter } from './match-chapters'

const good = (k: RelKind) => k === 'harmony' || k === 'half'
const bad = (k: RelKind) => k === 'clash' || k === 'punish' || k === 'harm' || k === 'break'
// 지지별 시간대(자시는 23:30~01:29이므로 낮 시간만 다룬다)
const SLOT: [number, string][] = [[1, '새벽 1:30~3:30'], [2, '새벽 3:30~5:30'], [3, '오전 5:30~7:30'], [4, '오전 7:30~9:30'], [5, '오전 9:30~11:30'], [6, '낮 11:30~1:30'], [7, '오후 1:30~3:30'], [8, '오후 3:30~5:30'], [9, '저녁 5:30~7:30'], [10, '저녁 7:30~9:30']]

/** 집중이 잘 되는 시간대(깨어 있는 시간만). 공부 관련 풀이가 모두 이 판정을 쓴다. */
export function focusSlots(r: SajuResult): string {
  const dayBr = r.pillars[1].pillar.branch
  return SLOT.filter(([i]) => i >= 3 && good(branchKind(EARTH[i], dayBr))).map(([, l]) => l).join(', ')
}

type T5 = Record<Group, string>
const MISTAKE: T5 = {
  비겁: '승부욕이 실수를 불러요. 안 풀리는 문제를 붙들고 “이건 내가 풀고 만다” 하다가 뒤의 쉬운 문제 세 개를 놓쳐요. 이 분이 지나면 별표를 치고 넘어가세요.',
  식상: '빨라서 틀려요. 문제를 끝까지 안 읽고 답부터 떠올라요. “옳지 않은 것”을 고르는 문제에는 “않은”에 꼭 동그라미를 치세요.',
  재성: '계산에서 틀려요. 푸는 길은 맞았는데 마지막 숫자를 잘못 옮겨요. 답을 적기 전에 단위와 숫자만 한 번 더 보세요.',
  관성: '긴장해서 틀려요. 첫 문제에서 막히면 뒤까지 굳어요. 1번부터 풀지 마세요. 제일 자신 있는 문제로 손을 풀고 돌아오세요.',
  인성: '생각이 많아서 틀려요. 처음 고른 답이 맞았는데 고쳐서 틀려요. 확실한 이유가 떠오르지 않으면 답을 바꾸지 마세요.',
}
const CALM: T5 = {
  비겁: '옆 사람 책장 넘기는 소리가 크게 들릴 거예요. 그 사람은 내 경쟁자가 아니라 배경이에요. 내 시험지 안에서만 이기면 돼요.',
  식상: '가만히 기다리는 시간이 제일 힘들어요. 시작 전 십 분에는 아는 것을 속으로 설명해 보세요. 입이 아니라 머리가 풀려요.',
  재성: '점수를 미리 계산하게 돼요. 한 과목이 끝나면 그 과목은 이미 지나간 돈이에요. 다음 과목만 보세요.',
  관성: '기대하는 얼굴들이 떠오를 거예요. 오늘은 그 사람들을 시험장 밖에 두고 들어가세요. 안에는 나와 문제뿐이에요.',
  인성: '하필 안 본 부분이 생각날 거예요. 누구나 안 본 부분이 있어요. 본 것에서 다 맞히면 충분해요.',
}
const STUCK: T5 = {
  비겁: '별표를 크게 치고 소리 없이 “다음”이라고 말한 뒤 넘기세요. 이 문제를 버리는 게 아니라 잠깐 세워 두는 거예요.',
  식상: '문제를 내 말로 한 줄 바꿔 써 보세요. 묻는 게 뭔지 분명해지면 절반은 풀려요.',
  재성: '구해야 하는 것에 밑줄을 긋고 주어진 숫자를 한 줄로 모으세요. 흩어진 것을 모으면 길이 보여요.',
  관성: '연필을 내려놓고 손을 한 번 털고 다시 잡으세요. 막힌 게 아니라 굳은 거예요.',
  인성: '확실히 아닌 보기부터 지우세요. 맞는 것을 찾으려 하면 생각이 끝없이 길어져요.',
}
export function examChapters(r: SajuResult, a: Analysis, now = new Date()): Chapter[] {
  const y = now.getFullYear() + (now.getMonth() >= 10 ? 1 : 0), L = fieldLuck(r, a, y, 'study'), up = topMonth(L.good), dn = topMonth(L.bad, -1)
  const dayBr = r.pillars[1].pillar.branch
  const slots = SLOT.filter(([i]) => i >= 4).map(([i, label]) => ({ label, k: branchKind(EARTH[i], dayBr) }))
  const clear = slots.filter((s) => good(s.k)).map((s) => s.label), risky = slots.filter((s) => bad(s.k)).map((s) => s.label)
  const g = a.groups, top = (Object.keys(g) as Group[]).sort((p, q) => g[q] - g[p])[0]
  const st = a.strength.label, weak = st === '신약' || st === '극신약', strong = st === '신강' || st === '극신강'
  return [
    { no: '01', title: '시간대별 집중력', paras: [`태어난 날의 아래 글자는 ${BR_PIC[dayBr]}, ${josa(BR_ANI[dayBr], '이에요/예요')}. 시험을 볼 때는 이 글자부터 봐요.`, '하루의 시간에도 글자가 하나씩 있어요. 태어난 날의 글자와 손을 잡는 시간에는 머리가 맑고, 부딪히는 시간에는 졸음이나 조바심이 먼저 와요.', risky.length ? '조심할 시간에 시험이 있다면 시작하기 삼십 분 전에 물을 마시고 복도를 조금 걸으세요. 몸이 깨어 있으면 이 시간도 그냥 지나가요.' : '크게 처지는 시간이 없는 사주예요. 어느 시간에 시험을 봐도 손해가 없어요.'], list: [clear.length ? `맑은 시간: ${clear.join(', ')}` : '유난히 맑은 시간은 없어요. 평소 가장 잘되던 시간을 믿으세요.', risky.length ? `조심할 시간: ${risky.join(', ')}` : '유난히 조심할 시간은 없어요.'] },
    { no: '02', title: '점수를 깎아 먹는 버릇', paras: [`여덟 글자에서 ${josa(NATURE[top], '이/가')} 가장 두드러져요. 장점이 시험장에서는 이런 실수로 바뀌어요.`, MISTAKE[top], '실력이 모자라서가 아니라 긴장하면 나오는 버릇이에요. 그래서 이것만 고쳐도 바로 점수가 돼요.'] },
    { no: '03', title: `${y}년 시험 준비의 때`, paras: [up ? `공부가 가장 잘 붙는 달은 ${up.m}월이에요. ${monthWhy(r, a, y, up.m, 'good')} 제일 약한 과목을 이때 끝내세요.` : '공부가 유난히 붙는 달은 없어요. 매일 같은 양을 하는 사람이 이기는 해예요.', dn ? `흐름이 끊기기 쉬운 달은 ${dn.m}월이에요. ${monthWhy(r, a, y, dn.m, 'bad')} 이달에 시험이 있다면 두 주 전에 준비를 끝내고, 남은 날은 복습만 하세요.` : '크게 끊기는 달은 보이지 않아요.'] },
    { no: '04', title: '막혔을 때 일 분', paras: [STUCK[top], '그래도 안 되면 다음 문제로 가세요. 돌아왔을 때 보이는 문제가 생각보다 많아요. 머리는 다른 문제를 푸는 동안에도 뒤에서 일하고 있거든요.'] },
    { no: '05', title: '전날과 당일 아침', paras: [weak ? '전날은 절반만 하세요. 힘을 아껴 두는 것도 공부예요. 밤에 불안해서 책을 펴면 내일 쓸 힘을 오늘 써 버려요.' : strong ? '전날에도 평소처럼 하세요. 갑자기 쉬면 오히려 몸이 이상해해요. 다만 밤 열 시에는 책을 덮으세요.' : '전날은 새로운 것을 펴지 말고 틀렸던 문제만 넘겨 보세요. 아는 것을 확인하고 자는 게 제일 좋은 잠이에요.', '아침은 늘 먹던 것을 드세요. 좋은 음식보다 익숙한 음식이 배를 편하게 해요.'], list: ['가는 길을 미리 한 번 가 보기', '시계, 신분증, 필기구를 전날 밤 가방에 넣기', '쉬는 시간에는 친구와 답을 맞히지 않기'] },
    { no: '06', title: '시험장에서 붙들 한마디', paras: [CALM[top], '숨이 가빠지면 넷을 세며 들이쉬고 여섯을 세며 내쉬세요. 세 번이면 손끝이 돌아와요.', '사주는 시험을 대신 봐 주지 않아요. 여기까지 준비한 만큼이 결과예요. 그 준비가 새지 않게 막는 데만 이 글을 쓰세요.'] },
  ]
}
