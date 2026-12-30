/** 이용자가 고른 지금 상황(연애 상태·하는 일). 이 기기에만 저장하고 풀이 문장을 고르는 데 쓴다. */
export type Rel = '' | 'solo' | 'some' | 'date' | 'married' | 'after'
export type Job = '' | 'office' | 'biz' | 'free' | 'study' | 'rest'
export interface NowState { rel: Rel; job: Job }
export const REL_OPT: [Rel, string][] = [['', '선택 안 함'], ['solo', '솔로'], ['some', '썸 타는 중'], ['date', '연애 중'], ['married', '결혼함'], ['after', '이별·이혼 후']]
export const JOB_OPT: [Job, string][] = [['', '선택 안 함'], ['office', '직장인'], ['biz', '사업·자영업'], ['free', '프리랜서'], ['study', '학생·취업 준비'], ['rest', '쉬는 중']]
const KEY = 'yy_now'
export function loadNow(): NowState {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { rel: REL_OPT.some(([k]) => k === v.rel) ? v.rel : '', job: JOB_OPT.some(([k]) => k === v.job) ? v.job : '' }
  } catch { return { rel: '', job: '' } }
}
export function saveNow(p: Partial<NowState>) { try { localStorage.setItem(KEY, JSON.stringify({ ...loadNow(), ...p })) } catch { /* 저장 불가 */ } }
export const relLabel = (r: Rel) => (r ? REL_OPT.find(([k]) => k === r)![1] : '')
export const jobLabel = (j: Job) => (j ? JOB_OPT.find(([k]) => k === j)![1] : '')
/** 선택 칸. which로 필요한 것만 보여 준다. */
export function nowPicker(which: ('rel' | 'job')[]): string {
  const s = loadNow()
  const sel = (id: string, label: string, opts: [string, string][], v: string) => `<label><b>${label}</b><select id="${id}">${opts.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`
  return `<div class="rpnow">${which.includes('rel') ? sel('nowrel', '연애 상태', REL_OPT, s.rel) : ''}${which.includes('job') ? sel('nowjob', '하는 일', JOB_OPT, s.job) : ''}</div>`
}
export function bindNow(onChange?: () => void) {
  const r = document.getElementById('nowrel') as HTMLSelectElement | null, j = document.getElementById('nowjob') as HTMLSelectElement | null
  if (r) r.onchange = () => { saveNow({ rel: r.value as Rel }); onChange?.() }
  if (j) j.onchange = () => { saveNow({ job: j.value as Job }); onChange?.() }
}
