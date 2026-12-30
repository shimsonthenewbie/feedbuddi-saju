/** 시험 날 추가 장: 시간대별 집중력(일지와 시간 지지 관계), 실수 줄이기, 마음가짐. */
import type { SajuResult } from './engine/types'
import { EARTH } from './engine/constants'
import { branchKind, type RelKind } from './myeongri/match'
import type { Analysis } from './myeongri'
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

export function examChapters(r: SajuResult, a: Analysis): Chapter[] {
  const dayBr = r.pillars[1].pillar.branch
  const slots = SLOT.filter(([i]) => i >= 3).map(([i, label]) => ({ label, k: branchKind(EARTH[i], dayBr) }))
  const clear = slots.filter((s) => good(s.k)).map((s) => s.label)
  const risky = slots.filter((s) => bad(s.k)).map((s) => s.label)
  const sik = a.groups['식상'], inn = a.groups['인성'], gwan = a.groups['관성'], bi = a.groups['비겁']
  return [
    { no: '01', title: '시간대별 집중력', paras: ['내 사주의 기운과 시간대의 기운이 맞는지로 골랐어요. 시험 시간표나 공부 계획을 짤 때 참고하세요.'], list: [clear.length ? `머리가 맑고 잘 풀리기 쉬운 시간: ${clear.join(', ')}` : '특별히 유리한 시간대는 보이지 않아요. 평소 가장 집중이 잘되던 시간에 맞추세요.', risky.length ? `졸음이나 초조함이 오기 쉬운 시간: ${risky.join(', ')}` : '특별히 조심할 시간대는 보이지 않아요.'] },
    { no: '02', title: '실수 줄이기', paras: [sik >= 0.25 ? '생각이 빨라 답을 서둘러 적다가 실수하기 쉬워요. 마지막 10분은 새 문제를 풀기보다 마킹과 조건 확인에 쓰세요.' : inn >= 0.25 ? '신중한 대신 시간이 모자라기 쉬워요. 막히는 문제는 표시하고 넘어가는 규칙을 미리 정하세요.' : gwan >= 0.25 ? '긴장하면 아는 것도 굳기 쉬워요. 시작 전 숨을 천천히 세 번 쉬고 쉬운 문제부터 손을 푸세요.' : bi >= 0.3 ? '옆 사람이나 주변 분위기에 마음이 흔들리기 쉬워요. 내 문제에만 시선을 두세요.' : '큰 약점은 보이지 않아요. 평소 자주 틀리던 유형 한 가지만 전날 한 번 더 점검하세요.', '시험 전날은 새로운 내용을 늘리지 말고 오답과 요약 노트만 보세요. 당일 아침은 평소와 같은 식사와 이동 방식을 지키는 것이 가장 안전해요.'] },
    { no: '03', title: '마음가짐', paras: ['시험이 끝난 뒤 바로 답을 맞히기보다 하루는 쉬고 확인하세요. 마음이 흔들리면 다음 과목 집중까지 깨져요.', '결과를 기다리는 동안은 결과를 자꾸 예측하지 말고, 내 몸 상태를 돌보는 데 시간을 쓰세요. 사주는 참고일 뿐이고, 준비한 만큼이 결과를 만들어요.'] },
  ]
}
