# 용용사주 작업 규칙

## 짧게 만들 것과 줄이면 안 되는 것
- 코드는 가장 단순하게 쓴다(포니테일 적용 대상).
- 아래는 상품 내용이므로 "짧게·최소한으로" 규칙을 적용하지 않는다. 분량을 줄이거나 문장을 합치지 않는다.
  - `src/*-chapters.ts`, `src/story.ts`, `src/i18n/**`, `src/myeongri/*Plain.ts`의 풀이 문장
  - `src/report-v2.ts`, `src/report-prompt.ts`, `src/*-prompt.ts`의 AI 지시문
  - `src/legal.ts`의 약관·개인정보 처리방침

## 풀이 글
- 순서: 생기기 쉬운 일 → 비유 → 내 사주에서의 이유 → 시기 → 할 일 → 맞는지 묻기.
- 한자·명리 용어를 앞세우지 않는다. 없는 사실을 지어내지 않는다.
- 좋은 달·조심할 달과 해 판정은 `src/myeongri/fieldLuck.ts`만 쓴다.

## 올리기 전
- `npm run build`, `verify:chapters`, `verify:guard`, `verify:auth`, `verify:analysis`를 모두 통과시킨다.
- main에 올리면 실제 사이트에 반영된다. 화면 문구를 크게 바꿀 때는 별도 브랜치에서 미리보기로 먼저 확인받는다.
