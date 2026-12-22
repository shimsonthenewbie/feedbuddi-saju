# 만세력 교차 검증
엔진(lunar-javascript 기반)의 년·월·일주를 독립 천문 라이브러리 sxtwl과 비교한다.
1. `pip install sxtwl`
2. `npx tsx tools/verify/gen-random.ts > /tmp/eng.json`
3. 각 [y,m,d,[년,월,일]]을 `sxtwl.fromSolar(y,m,d)`의 getYearGZ/getMonthGZ/getDayGZ와 비교
결과(2026-12-22): 무작위 20,000일(1900~2049, 한국 정오) 일주 불일치 0건, 년·월주 불일치 394건은 전부
절입일이며 절입 시각이 정오 이후인 날(우리 엔진은 분 단위, sxtwl은 날짜 단위라 생기는 정상 차이).
절입 전후 ±15분 492개 절기: 엔진은 시각 기준으로 정확히 전환(차이 24건은 자정 걸친 절기의 비교 방식 문제).
