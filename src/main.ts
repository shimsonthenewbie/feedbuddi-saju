import { aiConsentHtml, aiConsentOk, looksSensitive, showSensitive } from './ai-consent'
import { ticketBanner } from './ticket-banner'
import { acct, acctHtml, initAccount, pushData, consentSave, logout as acctLogout, deleteAccount } from './account'
import './style.css'
import './theme-paper.css'
import './theme-clean.css'
import './theme-app.css'
import { calculateSaju } from './engine/saju'
import { SEOUL, filterCities, formatCityName, type City } from './engine/cities'
import { BRANCH_ELEMENT, STEM_INFO, EARTH } from './engine/constants'
import { Lunar } from 'lunar-javascript'
import { DM } from './myeongri/plain'
import type { SajuResult } from './engine/types'
import tzlookup from '@photostructure/tz-lookup'
import { buildPrompt, chartText, type Lang, type Person } from './prompt'
import { readDreamFree } from './i18n/dreamfree'
import { pastMarkers } from './myeongri/now'
import { ichingMore } from './i18n/iching-more'
import { selfChapters } from './self-chapters'
import { pastScene, pastYearRead, usualMonths } from './myeongri/pastPlain'
import { analyze, analysisText, GROUP_OF, mainStemOf, sipsinOf } from './myeongri'
import { luckAt } from './myeongri/timing'
import { freeCards, freePool } from './i18n/free'
import { dailyFortune } from './myeongri/daily'
import { composeDaily } from './i18n/daily'
import { access, CATALOG } from './pay/catalog'
import { composeTodayKo } from './i18n/daily/todayKo'
import { homeV3Html, bindHomeV3, type HomeData } from './home-v3'
import { openStory } from './story'
import { showSplash, maybeNotice, openSearch } from './shell'
import { zodiacToday } from './i18n/daily/todayKo2'
import { todayData } from './myeongri/today'
import { todayHtml, bindToday, loadingHtml, shouldLoad, pairStory, pairStoryHtml } from './today-ui'
import { getYearGanzi } from './engine/pillars'
import { mountAsk } from './consult-ui'
import { art } from './art'
// 별자리(천문 계산) 코드는 첫 화면이 뜬 뒤에 따로 불러온다
let AS: typeof import('./astro/all') | null = null
let astroLoading: Promise<unknown> | null = null
const loadAstro = () => (astroLoading ??= import('./astro/all').then((m) => { AS = m }))
type NatalIn = Parameters<typeof import('./astro/all')['natal']>[0]
// 관상·손금 코드는 필요할 때만 불러온다
let F!: typeof import('./face/all')
const loadFace = async () => (F ??= await import('./face/all'))
import type { Side } from './face/pair'
import { reportData, buildReportRequest, type Part, type Tone } from './report-prompt'
import { yearLuck } from './myeongri/timing'
import { composePage } from './i18n/year'
import { legalDoc, type LegalDoc } from './legal'
import { composeExam, examText, EXAM_DATE } from './i18n/exam'
import { tojeongOf } from './myeongri/tojeong'
import { readDreamEn, FEELS_EN } from './i18n/dreamfree-en'
import { friendChapters, betrayChapters } from './friend-chapters'
import { relChapters } from './relation-chapters'
import { petChapters, PETS } from './pet-chapters'
import { TOPICS, topicChapters, isTopic, type TopicKey } from './topic-chapters'
import { reasonKo, noteKo, CAT_TIP } from './i18n/taegil-ko'
import { CAT_EN, ZODIAC_EN, GRADE_EN, reasonEn, noteEn, lunarEn } from './i18n/taegil-en'
import { mbtiOf, myTypeRead, pairRead, TYPE_LIST, TYPES } from './myeongri/mbti'
import { gungtongCard } from './myeongri/gungtong'
import { composeTojeong } from './i18n/tojeong'
import { dailyHexagram } from './i18n/iching'
import { draw, dailyCard, threeCards, cardText, type Drawn } from './i18n/tarot'
import { TOC } from './svc-toc'
import { matchChapters } from './match-chapters'
import { loveChapters } from './love-chapters'
import { bindNow, jobLabel, loadNow, nowPicker, relLabel } from './now-state'
import { yearGlance, yearOpening } from './year-chapters'
import { yearStory } from './year-story'
import { storyHtml, bindStory } from './year-story-ui'
import { wealthChapters } from './wealth-chapters'
import { examChapters } from './exam-chapters'
import { matchCalc } from './myeongri/match'
import { showCrew } from './crew-ui'
import { showCrewJoin } from './crew-join'
import { plainRead } from './myeongri/plain'
import { makeKoName, type Gender } from './i18n/koname'
import { readName, WX_KO, type Wx } from './myeongri/name'
import type { TaegilCand } from './taegil-prompt'
import { gusungOf, STARS, STAR_TEXT, type DirRead } from './myeongri/gusung'
import { DIR_EN, VERDICT_EN, EL_EN, STAR_NAME_EN, WHY_EN, STAR_TEXT_EN } from './i18n/gusung-en'
import { CATS, pickDays, yearBranch, zodiacOf, type CatKey, type DayPick } from './myeongri/taegil'
import { pickCalc } from './myeongri/pick'
import { composePick } from './i18n/pick'
import { makeInviteUrl, readInvite, makeCard, makeFaceCard, type Invite } from './share'
import { matchReading, matchPool } from './i18n/match'

type Mode = 'home' | 'wealth' | 'koname' | 'dream' | 'tarot' | 'astro' | 'name' | 'gusung' | 'mbti' | 'tojeong' | 'iching' | 'taegil' | 'exam' | 'legal' | 'pick' | 'report' | 'year' | 'newyear' | 'face' | 'hand' | 'invite' | 'star' | 'free' | 'today' | 'ask' | 'solo' | 'match' | 'shop' | 'detail' | 'menu' | 'past' | 'pregday' | 'friend' | 'betray' | 'pet' | 'crew' | 'bf' | 'gf' | 'fight' | 'makeup' | TopicKey
const EL = ['tree', 'fire', 'earth', 'metal', 'water'] as const
type El = (typeof EL)[number]
const EL_CLASS: Record<El, string> = { tree: 'wood', fire: 'fire', earth: 'earth', metal: 'metal', water: 'water' }
const SIP_KO: Record<string, string> = { 比肩: '비견', 劫財: '겁재', 食神: '식신', 傷官: '상관', 偏財: '편재', 正財: '정재', 偏官: '편관', 正官: '정관', 偏印: '편인', 正印: '정인', 本元: '나' }
const UN_KO: Record<string, string> = { 長生: '장생', 沐浴: '목욕', 冠帶: '관대', 建祿: '건록', 帝旺: '제왕', 衰: '쇠', 病: '병', 死: '사', 墓: '묘', 絶: '절', 胎: '태', 養: '양' }
const EL_EMOJI: Record<El, string> = { tree: '木', fire: '火', earth: '土', metal: '金', water: '水' }

const T = {
  ko: {
    title: '용용사주',
    sub: '용하디 용한 사주, 용용이가 봐드려요\n생년월일만 입력하면 오늘의 운세부터 고민 상담까지',
    today: '오늘',
    home: '홈',
    freeTitle: '무료 사주 맛보기',
    faceName: '관상 (사진으로 보기)', faceT: '얼굴로 보는 관상', faceD: '정면 사진 한 장이면 돼요. 사진은 내 기기 안에서만 분석하고 서버로 보내지 않아요.',
    faceTips: ['밝은 곳에서 정면으로', '머리카락은 이마가 보이게 넘기기', '안경·마스크·모자는 벗기', '편안한 무표정으로 찍기'],
    scan1: '얼굴의 주요 특징을 찾는 중', scan2: '눈 사이의 거리를 재는 중', scan3: '다섯 가지 기운을 살펴보는 중', guideLabels: ['이마 상단', '눈썹 사이', '코 아래', '턱끝'],
    wuTitle: '오행 얼굴형', wuMix: (e: string) => `${e}의 성향이 함께 섞여 있어요. 한 가지 색으로만 설명되지 않는 얼굴이에요.`,
    faceShare: '내 관상 카드 공유하기', faceShared: '카드를 저장했어요. 친구에게 공유해 보세요.',
    faceConsentT: '사진을 올리기 전에 확인해 주세요', faceAll: '아래 내용에 모두 동의해요', faceSlow: '분석이 지연되고 있어요. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.', faceC1: '사진은 이 기기 안에서만 분석하며, 서버로 전송하거나 저장하지 않는다는 점을 확인했어요.', faceC2: '내 사진이거나 사진 속 사람의 허락을 받은 사진이에요. (만 14세 미만은 보호자 동의가 필요해요)', faceC3: '관상은 재미로 보는 경향 풀이이며, 성격·능력을 단정하지 않는다는 점을 이해했어요.', faceOk: '동의하고 사진 고르기', faceNo: '취소', legalPrivacy: '개인정보 처리방침', legalTerms: '이용약관', legalBack: '돌아가기',
    faceCam: '카메라로 찍기', faceAlbum: '앨범에서 고르기', faceBusy: '용용이가 얼굴을 살펴보는 중…',
    faceNone: '얼굴을 찾지 못했어요. 밝은 곳에서 정면으로 찍어 주세요.', faceMany: '여러 얼굴이 보여요. 한 사람만 나오게 찍어 주세요.',
    faceSide: '얼굴이 옆으로 돌아가 있어요. 정면으로 다시 찍어 주세요.', faceTilt: '고개가 기울어져 있어요. 바르게 세우고 다시 찍어 주세요.', faceAngle: (yw: number, pt: number, rl: number) => `정면을 바라보는 사진을 올려 주세요. (얼굴이 좌우 ${yw}°, 상하 ${pt}°, 기울기 ${rl}° 만큼 벗어나 있어요)`, ringCaps: ['얼굴을 분석하는 중…', '인상의 특징을 살펴보는 중…', '타고난 성향을 읽는 중…', '리포트를 만드는 중…'], faceFail: '분석을 마치지 못했어요. 잠시 후 다시 시도해 주세요.',
    faceAgain: '다른 사진으로 다시 보기', faceToSaju: '사주도 함께 보기', faceKept: '사진은 저장되지 않아요. 이 화면을 닫으면 사라져요.',
    rpT: '종합 사주 리포트', rpD: '타고난 성향부터 평생 흐름, 돈·직업, 연애·결혼, 건강·관계, 대운·세운, 월별 흐름, 3개월 실천 계획까지 한 권으로 정리해 드려요.',
    rpList: ['한 장 결론', '고민 답변', '지금 서 있는 자리', '타고난 나', '돈', '일', '사랑과 결혼', '사람과 몸', '열두 달 흐름', '앞으로 5년과 10년', '석 달 계획'],
    rpTone: '말투', rpPro: '냉정한 전문가', rpWarm: '따뜻한 상담가', rpMake: '내 평생 사주 리포트 받기', rpNoTicket: '리포트를 받으려면 질문권이 필요해요. 결제 기능은 준비 중이에요.',
    rpBusy: (n: number) => `${n}/3 파트를 쓰는 중이에요. 파트마다 1분쯤 걸려요. 화면을 닫지 마세요.`, rpFail: '일부 내용을 완성하지 못해 질문권을 돌려드렸어요. 완성된 내용은 아래에서 볼 수 있고, 잠시 후 다시 받을 수 있어요.', rpFailAll: '풀이를 불러오지 못했어요. 질문권은 그대로예요. 잠시 후 다시 시도해 주세요.',
    rpFreeT: '내 AI(제미나이·챗GPT)에서 무료로 받기', rpFreeD: '사주 데이터가 담긴 요청문을 복사해 제미나이나 챗GPT에 붙여 넣어 주세요. 1/3부터 순서대로 같은 대화창에 보내면 돼요.', rpCopy: (n: number) => `${n}/3 복사`, rpCopied: '복사했어요.',
    rpNote: '리포트는 사주 구조를 바탕으로 계산한 경향이에요. 건강·사건을 확정하지 않으며, 재미와 참고용으로 봐 주세요. 중요한 결정은 스스로 판단해 주세요.',
    yThis: '올해', yNext: '내년',
    selY: '연도', selM: '월', selD: '일', selH: '시', selMi: '분',
    shT: '친구에게 공유하기', again: '다른 사람과 궁합 보기', shSend: '친구에게 궁합 보내기', shCard: '결과 카드 저장하기', shPriv: '링크에는 내 생년월일이 들어 있어요. 믿는 사람에게만 보내세요.', shCopied: '링크를 복사했어요. 친구에게 보내 보세요.', shSaved: '카드를 저장했어요.', shText: (sc: number, hl: string) => `용용이가 본 우리 궁합은 ${sc}점, "${hl}"! 너랑도 궁합 볼래?`,
    invT: (n: string) => (n ? `${n}님이 궁합을 보내왔어요` : '친구가 궁합을 보내왔어요'), invD: '내 생년월일만 입력하면 바로 궁합을 볼 수 있어요. 가입할 필요 없어요.', invGo: '우리 궁합 보기',
    starTag: '해외 인기 운세', starT: '해외에서 즐겨 보는 운세', starD: '서양 별자리로 내 성격을 알아봐요. 생일만 입력하면 태양·달·상승 별자리를 풀어드려요.', starCta: '별자리 맛보기',
    starPageT: '별자리 맛보기', starPageD: '생일만 넣으면 돼요. 해외에서 가장 많이 보는 방식이에요.', starGo: '별자리 보기', starMore: '내 사주도 보기',
    introT: '', introD: '', introL: [] as string[], introCta: '',
    freeSub: '이름도 가입도 필요 없어요. 생년월일만 알려주면 용용이가 사주를 봐드려요!',
    freeGo: '무료 사주 보기',
    freeBack: '다시 입력하기',
    todayLockT: '오늘의 운세',
    todayLockD: '로그인하고 매일 운세 보기',
    todayLockB: '베타 체험 시작하기',
    svcTitle: '모든 운세 보기',
    homeBannerT: '용용이에게 물어보기',
    homeBannerD: '고민에 맞는 좋은 시기 찾기',
    homeBannerB: '질문하기',
    homeBeta: '베타 기간 무료',
    pickName: '나와 잘 맞는 사주', examName: '시험 날 사주 (수능)',
    quick: [['today', '運', '오늘의 운세'], ['solo', '命', '내 사주'], ['ask', '問', '고민 상담'], ['match', '緣', '궁합'], ['shop', '籤', '풀이 목록']],
    newTitle: '새로 나온 운세',
    newItems: [['NEW', '토정비결', '전통 방식으로 보는 올해 총운·12개월', '베타 무료', 'tojeong'], ['NEW', '관상', '사진 한 장으로 얼굴 읽기', '베타 무료', 'face'], ['NEW', '2027 신년운세', '정미년의 월별 운세', '베타 무료', 'newyear'], ['NEW', '두 사람의 궁합', '서로 끌리는 이유와 부딪히는 부분', '베타 무료', 'match']],
    hotTitle: '지금 많이 보는 운세',
    hotItems: [['시험 당일 운세', '베타 무료', 'exam'], ['오늘의 운세', '무료', 'today'], ['무료 사주 풀이', '무료', 'solo'], ['고민 상담 (좋은 시기 찾기)', '베타 무료', 'ask'], ['사주 궁합', '베타 무료', 'match'], ['올해 흐름 (월별)', '베타 무료', 'year'], ['재물·직업 풀이', '베타 무료', 'wealth'], ['종합 풀이 리포트', '준비 중', 'report']],
    pieceTitle: '사주 한 조각',
    pieces: ['오행은 목·화·토·금·수예요. 특정 기운이 많거나 없다고 나쁜 건 아니에요. 그 기운을 어떻게 쓰느냐에 따라 성향이 달라져요.', '일간은 태어난 날의 하늘 글자로, 사주에서 "나"를 뜻해요.', '대운은 약 10년 단위로 바뀌는 큰 흐름이에요.'],
    ask: '상담',
    shop: '풀이',
    solo: '내 사주',
    match: '궁합',
    me: '나',
    fav: '상대',
    date: '생년월일',
    time: '태어난 시각',
    unknownTime: '태어난 시간 모름',
    gender: '성별',
    male: '남',
    female: '여',
    place: '태어난 곳',
    placeHint: '도시 이름 검색 (예: 서울, 도쿄, 뉴욕)',
    nm: '이름 또는 별명 (선택)', nmHint: '결과에 이 이름으로 불러 드려요. 서버에 저장하지 않아요.',
    acc: '풀이 정확도', accDate: '생년월일', accTime: '태어난 시간', accPlace: '태어난 곳',
    accTimeTip: '태어난 시간을 알면 정확도가 +25% 높아져요. 모른다면 가족에게 물어보거나 출생증명서·생활기록부를 찾아보세요.',
    accPlaceTip: '서울에서 태어나지 않았다면 도시를 바꿔 주세요(+10%). 지역마다 해 뜨는 시각이 달라요. 태어난 도시를 선택하면 계산이 더 정확해져요.',
    accFull: '풀이에 필요한 정보를 모두 입력했어요.',
    go: '사주 보기',
    todayGo: '오늘의 운세 보기',
    goMatch: '궁합 보기',
    pillars: ['시', '일', '월', '년'],
    dayMaster: '나를 나타내는 글자 (일간)',
    elements: ['목', '화', '토', '금', '수'],
    elTitle: '다섯 기운의 분포 (오행)',
    luck: '10년마다 바뀌는 큰 흐름 (대운)',
    age: '세',
    aiTitle: 'AI에게 풀이받기',
    aiDesc: '아래 요청문을 복사해 AI에 붙여 넣으면 내 사주 차트를 바탕으로 풀이해 줘요.',
    copy: '요청문 복사하기',
    copied: '복사했어요! AI 대화창에 붙여 넣어 주세요',
    open: '복사하고 열기',
    preview: '요청문 미리보기',
    privacy: '계산은 이 브라우저 안에서만 이루어져요. 입력한 생년월일은 이 기기에만 저장돼요. 단, AI에 붙여 넣으면 해당 서비스로 전송돼요.',
    fun: '재미와 참고용이에요. 중요한 결정은 스스로 판단해 주세요. 모든 풀이는 명리학 이론 중 자평명리를 기준으로 계산해요.',
    errDate: '생년월일을 입력해 주세요.',
    errTime: '태어난 시각을 입력하거나 "태어난 시간 모름"를 체크해 주세요.',
    errPlace: '태어난 곳을 찾지 못했어요. 도시 이름을 다시 검색해 주세요.',
    errCalc: '사주를 계산하지 못했어요. 날짜와 출생지를 확인해 주세요.',
    reading: '풀이 언어',
    footer: '사주는 용용사주 자체 엔진으로 계산해요(절기 계산: lunar-javascript, MIT). 조후 풀이는 고전 궁통보감의 표(위키문헌, CC BY-SA 4.0)를 바탕으로 해요.',
    source: '소스 코드 보기',
    who: '의 사주',
    dToday: '오늘', dYest: '어제', dTom: '내일', change: '내 정보 수정하기',
    shopTitle: '준비 중인 풀이',
    shopNote: '가격과 구성은 준비 중 · 지금은 미리보기만 가능해요.',
    shopItems: [
      ['運', '오늘의 운세', '매일 살펴보는 하루의 흐름', '무료'],
      ['歲', '올해 흐름', '월별로 알아보는 기회와 쉬어갈 시기', '베타 무료'],
      ['緣', '연애·궁합', '나의 연애 성향과 인연의 시기', '베타 무료'],
      ['財', '재물·직업', '어울리는 일과 돈의 흐름', '베타 무료'],
      ['健', '건강·컨디션', '타고난 체질 경향과 생활 습관', '베타 무료'],
      ['書', '종합 풀이 리포트', '12단계 평생 사주', '준비 중'],
    ],
    shared: '궁합',
  },
  en: {
    title: 'Yongyong Saju',
    sub: 'Saju so sharp it is uncanny\nEnter your birth date for today\'s fortune and advice',
    today: 'Today',
    home: 'Home',
    freeTitle: 'Free Saju taste',
    faceName: 'Face reading (photo)', faceT: 'Face reading', faceD: 'One front-facing photo is enough. It is analysed on your device only and never uploaded.',
    faceTips: ['Bright light, facing the camera', 'Push hair off the forehead', 'No glasses, mask or hat', 'A neutral expression'],
    scan1: 'Finding points on your face one by one', scan2: 'Measuring between the eyes to set the baseline', scan3: 'Reading the balance of five elements', guideLabels: ['Top of forehead', 'Between brows', 'Under nose', 'Chin tip'],
    wuTitle: 'Five-element face type', wuMix: (e: string) => `Traits of ${e} are mixed in. Not a face one colour can explain.`,
    faceShare: 'Share my face card', faceShared: 'Card image saved. Send it to a friend.',
    faceConsentT: 'Please confirm before uploading', faceAll: 'I agree to all of the below', faceSlow: 'Analysis is taking too long. Check your connection and try again.', faceC1: 'I understand the photo is analysed only on this device and is never uploaded or stored.', faceC2: 'It is my own photo, or the person in it has allowed me to use it. (Under 14 needs a guardian\'s consent.)', faceC3: 'I know face reading is a for-fun tendency reading and does not judge character or ability.', faceOk: 'Agree and choose photo', faceNo: 'Cancel', legalPrivacy: 'Privacy policy', legalTerms: 'Terms of use', legalBack: 'Back',
    faceCam: 'Take a photo', faceAlbum: 'Choose from album', faceBusy: 'Yeoui is looking at your face…',
    faceNone: "Couldn't find a face. Try a front-facing photo in bright light.", faceMany: 'More than one face found. Please use a photo of one person.',
    faceSide: 'Your face is turned. Please face the camera.', faceTilt: 'Your head is tilted. Please hold it upright.', faceAngle: (yw: number, pt: number, rl: number) => `Please upload a front-facing photo. (Your face is off by ${yw}° left-right, ${pt}° up-down, ${rl}° tilt)`, ringCaps: ['Analyzing your face…', 'Reading your features…', 'Interpreting your traits…', 'Writing your report…'], faceFail: 'Analysis failed. Please try again shortly.',
    faceAgain: 'Try another photo', faceToSaju: 'Also read my chart', faceKept: 'Your photo is not saved. It disappears when you leave this screen.',
    rpT: 'Full Saju report', rpD: 'A 12-stage deep reading of your chart: structure, life flow, money, career, love, marriage, health, family, luck cycles and key years.',
    rpList: ['Current situation', 'Core structure', 'Life overview', 'Money', 'Career', 'Love & marriage', 'Health & family', 'Luck cycles & key years', 'Practical advice'],
    rpTone: 'Tone', rpPro: 'Cool expert', rpWarm: 'Warm counselor', rpMake: 'Create AI report', rpNoTicket: 'The AI report needs a ticket. Payment is coming soon. You can get it free right now with the option below.',
    rpBusy: (n: number) => `Writing part ${n}/3. Each part takes about a minute. Keep this screen open.`, rpFail: 'Some parts could not be made, so your ticket was returned. You can read what is ready and try again shortly.', rpFailAll: 'The AI did not respond, so your ticket was not used. Please try again shortly.',
    rpFreeT: 'Get it free in your own AI (Gemini / ChatGPT)', rpFreeD: 'Copy the instructions with your computed data and paste them into Gemini or ChatGPT. Go from 1/4 in order, in the same chat.', rpCopy: (n: number) => `Copy ${n}/4`, rpCopied: 'Copied. Paste it into your AI.',
    rpNote: 'The report is a tendency calculated from your chart structure. Health and events are not certain. Take it for fun and reference, and make important decisions yourself.',
    yThis: 'This year', yNext: 'Next year',
    selY: 'Year', selM: 'Month', selD: 'Day', selH: 'Hour', selMi: 'Min',
    shT: 'Share with a friend', again: 'Check my match with someone else', shSend: 'Send match to a friend', shCard: 'Save result card', shPriv: 'The link contains your birth info. Send it only to people you trust.', shCopied: 'Link copied. Paste it to your friend.', shSaved: 'Card saved.', shText: (sc: number, hl: string) => `Yeoui read our match at ${sc}/100 — "${hl}". Check yours with me!`,
    invT: (n: string) => (n ? `${n} sent you a match` : 'A friend sent you a match'), invD: 'Enter your birth date and see your match right away. No sign-up needed.', invGo: 'See our match',
    starTag: 'WORLD', starT: 'How the world reads itself', starD: 'Your personality by Western star signs — Sun, Moon and Rising in plain words.', starCta: 'Try star signs',
    starPageT: 'Star sign taste', starPageD: 'Just your birthday. The most popular way to read a chart worldwide.', starGo: 'See my star signs', starMore: 'See my Saju too',
    introT: 'Korea’s way to know yourself: Saju', introD: 'Koreans check their “Four Pillars” around New Year and before big life choices. Your birth date and time become a chart — explained in plain words.',
    introL: ['Four Pillars from your birth date and time', 'Plain-language results, no jargon', 'Free taste — no sign-up needed'], introCta: 'Try my free Saju',
    freeSub: 'No name, no sign-up. Tell Yeoui your birthday for a quick peek!',
    freeGo: 'See my free reading',
    freeBack: 'Enter again',
    todayLockT: "Today's fortune",
    todayLockD: 'Opens every day when you log in',
    todayLockB: 'Open as beta trial',
    svcTitle: 'All readings',
    homeBannerT: 'Ask Yeoui',
    homeBannerD: 'Write your worry and get the timing pointed out',
    homeBannerB: 'Ask now',
    homeBeta: 'Free during beta',
    pickName: 'Who suits me', examName: 'Exam-day reading',
    quick: [['today', '運', "Today's fortune"], ['solo', '命', 'My chart'], ['ask', '問', 'Ask'], ['match', '緣', 'Match'], ['shop', '籤', 'Readings']],
    newTitle: 'New readings',
    newItems: [['NEW', 'Face reading', 'Read your face from one photo', 'Free beta', 'face'], ['NEW', '2027 New Year reading', 'The Ding-Wei year, month by month', 'Free beta', 'newyear'], ['NEW', 'Compatibility', 'Why you click — and where you clash', 'Free beta', 'match']],
    hotTitle: 'Popular now',
    hotItems: [['Exam-day reading (CSAT)', 'Free beta', 'exam'], ["Today's fortune", 'Free', 'today'], ['Free chart reading', 'Free', 'solo'], ['Ask about your worry', 'Free beta', 'ask'], ['Compatibility', 'Free beta', 'match'], ['This year, month by month', 'Free beta', 'year'], ['Money & career', 'Free beta', 'wealth'], ['Full life report', 'Coming soon', 'report']],
    pieceTitle: 'A piece of Saju',
    pieces: ['The five elements are Wood, Fire, Earth, Metal and Water. Having a lot or none is not bad; how you use it shapes you.', 'The Day Master is the heaven character of your birth day. It stands for "you".', 'Luck cycles change about every ten years.'],
    ask: 'Ask',
    shop: 'Shop',
    solo: 'My chart',
    match: 'Match',
    me: 'Me',
    fav: 'Them',
    date: 'Birth date',
    time: 'Birth time',
    unknownTime: "I don't know the time",
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    place: 'Birthplace',
    placeHint: 'Search a city (e.g. Seoul, Tokyo, New York)',
    nm: 'Name or nickname (optional)', nmHint: 'We use this name in your result. It is not stored on a server.',
    acc: 'Reading accuracy', accDate: 'Birth date', accTime: 'Birth time', accPlace: 'Birthplace',
    accTimeTip: 'Knowing your birth time adds +25%. Ask family, or check your birth certificate.',
    accPlaceTip: 'If you were not born in Seoul, change the city (+10%) — sunrise differs by place. If Seoul is right, leave it.',
    accFull: 'Great! This gives the most accurate reading.',
    go: 'Show my chart',
    todayGo: "See today's fortune",
    goMatch: 'Check compatibility',
    pillars: ['Hour', 'Day', 'Month', 'Year'],
    dayMaster: 'Day Master',
    elements: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'],
    elTitle: 'Five elements',
    luck: 'Luck cycles',
    age: '',
    aiTitle: 'Get your reading from AI',
    aiDesc: 'Copy the prompt below and paste it into any AI. It will read this exact chart.',
    copy: 'Copy prompt',
    copied: 'Copied! Paste it into the AI',
    open: 'Copy & open',
    preview: 'Prompt preview',
    privacy: 'Everything is calculated in your browser. Your birth details are saved on this device only. Note: when you paste into an AI, the text goes to that service.',
    fun: 'For fun and reference only. Please make big decisions yourself. All readings are calculated from traditional Korean saju (Ziping) theory.',
    errDate: 'Please enter the birth date.',
    errTime: 'Enter the birth time or check "I don\'t know the time".',
    errPlace: 'Birthplace not found. Please search the city name again.',
    errCalc: 'Calculation failed. Please check the date and birthplace.',
    reading: 'Reading language',
    footer: 'Chart calculation uses an in-house engine (solar terms: lunar-javascript, MIT). Seasonal-balance notes draw on the classical Qiongtong Baojian table (Wikisource, CC BY-SA 4.0).',
    source: 'View source code',
    who: "'s chart",
    dToday: 'Today', dYest: 'Yesterday', dTom: 'Tomorrow', change: 'Change details',
    shopTitle: 'Coming soon',
    shopNote: 'Prices and contents are not final. For now you can only browse.',
    shopItems: [
      ['運', "Today's fortune", 'Your daily flow, every day', 'Free'],
      ['歲', 'This year', 'Month-by-month openings and rest periods', 'Free beta'],
      ['緣', 'Love & compatibility', 'Your relationship style and timing', '₩990'],
      ['財', 'Money & career', 'Work styles that fit you and money flow', '₩990'],
      ['健', 'Health & energy', 'Natural tendencies and lifestyle tips', '₩990'],
      ['書', 'Full report', 'A 12-stage life reading', 'Coming soon'],
    ],
    shared: 'Compatibility',
  },
} as const


/* ───────── 저장된 프로필 (이 기기에만) ───────── */
interface Profile { y: number; m: number; d: number; hh: number; mm: number; gender: 'M' | 'F'; unk: boolean; lat: number; lon: number; place: string; yj?: boolean; name?: string }
const PKEY = 'fb-saju-profile'
interface Friend { id: string; name: string; p: Profile; rel?: string }
const FKEY = 'fb-saju-friends'
let memFriends: Friend[] | null = null
function loadFriends(): Friend[] {
  if (memFriends) return memFriends
  try { const raw = localStorage.getItem(FKEY); memFriends = raw ? (JSON.parse(raw) as Friend[]) : [] } catch { memFriends = [] }
  return memFriends
}
function storeFriends(f: Friend[]) { memFriends = f; try { localStorage.setItem(FKEY, JSON.stringify(f)) } catch { /* 저장 불가 환경 */ }; void pushData({ friends: f }) }
/** 대표 사주: 앱을 열면 이 사람 기준으로 시작한다(기본은 '나'). 이 기기에만 저장. */
const MKEY = 'fb-saju-main'
function mainId(): string { try { return localStorage.getItem(MKEY) || 'me' } catch { return 'me' } }
function setMain(id: string) { try { if (id === 'me') localStorage.removeItem(MKEY); else localStorage.setItem(MKEY, id) } catch { /* 무시 */ } }
const sameProfile = (a: Profile, b: Profile) => a.y === b.y && a.m === b.m && a.d === b.d && a.hh === b.hh && a.mm === b.mm && a.gender === b.gender && a.unk === b.unk
/** 친구로 본 사람은 이 기기에만 저장해 두었다가 다음에 한 번에 고르게 한다(최대 8명). */
function rememberFriend(label: string, v: Profile, rel = '친구') {
  const list = loadFriends().slice()
  const typed = !!label && label !== t().me
  const i = list.findIndex((f) => sameProfile(f.p, v))
  if (i >= 0) { list[i] = { ...list[i], ...(typed ? { name: label } : {}), rel }; storeFriends(list); return }
  list.push({ id: Date.now().toString(36), name: typed ? label : (lang === 'ko' ? `친구 ${list.length + 1}` : `Friend ${list.length + 1}`), p: v, rel })
  storeFriends(list.slice(-8))
}
function saveProfile(p: Person) {
  const i = p.result.input
  const v: Profile = { y: i.year, m: i.month, d: i.day, hh: i.hour, mm: i.minute, gender: i.gender, unk: !!i.unknownTime, lat: i.latitude ?? SEOUL.lat, lon: i.longitude ?? SEOUL.lon, place: p.placeName, yj: i.jasiMethod === 'yajasi', ...(p.label && p.label !== t().me ? { name: p.label } : {}) }
  if (guestAsk && editFriendId) {
    const list = loadFriends().slice(); const k = list.findIndex((f) => f.id === editFriendId)
    const typed = !!p.label && p.label !== t().me
    if (k >= 0) { list[k] = { ...list[k], p: v, name: typed ? p.label : list[k].name, rel: (document.querySelector('select[name=rel]') as HTMLSelectElement | null)?.value || list[k].rel }; storeFriends(list) }
    guestProfile = v; guestAsk = false; editFriendId = null; return
  }
  if (guestAsk) { guestProfile = v; guestAsk = false; rememberFriend(p.label, v, (document.querySelector('select[name=rel]') as HTMLSelectElement | null)?.value || '친구'); return } // 친구는 이 기기에만 저장한다(rememberFriend)
  try { localStorage.setItem(PKEY, JSON.stringify(v)) } catch { /* 저장 불가 환경 */ }
  editMine = false
  memProfile = v
  void pushData({ profile: v })
}
// 친구 것 봐주기: 내 저장 정보는 그대로 두고 잠깐 다른 사람 정보로 본다
let guestProfile: Profile | null = null
let guestAsk = false
let editFriendId: string | null = null // 저장된 친구 정보 수정 중
let editMine = false // 내 정보 수정 중(저장된 값을 폼에 미리 채워 보여준다)
let memProfile: Profile | null = null
function loadProfile(): Profile | null {
  if (guestAsk || editMine) return null
  if (guestProfile) return guestProfile
  if (memProfile) return memProfile
  try { const raw = localStorage.getItem(PKEY); if (raw) memProfile = JSON.parse(raw) } catch { /* 무시 */ }
  return memProfile
}
function clearProfile() {
  if (guestProfile) { guestProfile = null; return }
  memProfile = null
  try { localStorage.removeItem(PKEY) } catch { /* 무시 */ }
}

function personOf(pr: Profile): Person {
  return { label: selectedName(), placeName: pr.place, result: resultOf(pr) }
}
/** 궁합 화면: 내 쪽은 저장된 정보를 보여주고, 상대방만 입력받는다 */
function matchSavedHtml(): string {
  const pr = loadProfile()!
  return `<form id="form" novalidate>
    <section class="card pcard"><div class="pch"><b>${esc(selectedName())}</b><i>${guestProfile ? '선택한 사람' : '본인'}</i><button type="button" class="sbtn" id="selchg3">변경</button></div><p class="pcb">${esc(birthLine(pr))}</p>${miniChart(pr)}</section>
    ${personForm('b', t().fav)}
    <p class="err" id="err" role="alert"></p>
    <button class="go" type="submit">${t().goMatch}</button>
  </form><section id="out"></section>`
}
function resultOf(pr: Profile): SajuResult {
  return calculateSaju({ year: pr.y, month: pr.m, day: pr.d, hour: pr.hh, minute: pr.mm, gender: pr.gender, unknownTime: pr.unk, jasiMethod: pr.yj ? 'yajasi' : 'unified', latitude: pr.lat, longitude: pr.lon, timezone: tzlookup(pr.lat, pr.lon) })
}

/* ───────── 오늘의 운세 화면 ───────── */
const starRow = (n: number) => '★'.repeat(n) + '<span class="off">' + '★'.repeat(5 - n) + '</span>'

function showToday() {
  if (!AS) { void loadAstro().then(() => { if (mode === 'today') render() }); return }
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const a = analyze(r)
  const base = new Date()
  const date = new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset)
  if (lang === 'ko') {
    const key = `${pr.y}${pr.m}${pr.d}${pr.hh}${pr.mm}${pr.gender}|${base.toDateString()}`
    const dstr2 = date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })
    const label2 = dayOffset === 0 ? '오늘' : dayOffset === -1 ? '어제' : dayOffset === 1 ? '내일' : ''
    const draw = () => {
      const ni = r.input as NatalIn
      const mt = AS!.natal({ ...ni, year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: 12, minute: 0, unknownTime: true }).planets.Moon.sign
      const ac = AS!.astroTodayCard(AS!.natal(ni), mt, lang)
      out.innerHTML = todayHtml(r, a, date, label2, dstr2, { moon: Number(mt), sun: AS!.natal(ni).planets.Sun.sign }) +
        `<article class="card"><h3 class="dh">${esc(ac.title)}</h3>${ac.paras.map((q) => `<p class="dbody">${esc(q)}</p>`).join('')}</article>
        <article class="card"><h3>더 깊이 보는 내 사주</h3><div class="row"><button class="go" data-mode="year" type="button">올해 월별 흐름</button><button class="go ghost" data-mode="solo" type="button">내 사주 풀이</button><button class="go ghost" data-mode="ask" type="button">고민 상담</button></div></article>
        <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
      bindToday(out, (d) => { const b0 = new Date(base.getFullYear(), base.getMonth(), base.getDate()); dayOffset = Math.round((d.getTime() - b0.getTime()) / 86400000); showToday() })
      out.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode as Mode; window.scrollTo(0, 0); render() }))
      document.getElementById('prev')!.onclick = () => { dayOffset--; showToday() }
      document.getElementById('next')!.onclick = () => { dayOffset++; showToday() }
      document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
    }
    if (shouldLoad(key)) { out.innerHTML = loadingHtml(); setTimeout(() => { if (document.getElementById('out') === out && mode === 'today') draw() }, 1500) } else draw()
    return
  }
  const f = dailyFortune(r, a, date)
  const v = composeDaily(f, lang)
  const dstr = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', weekday: 'short' })
  const label = dayOffset === 0 ? x.dToday : dayOffset === -1 ? x.dYest : dayOffset === 1 ? x.dTom : ''
  out.innerHTML = `
  <article class="card daily">
    <div class="dnav">
      <button type="button" id="prev" aria-label="${x.dYest}">‹</button>
      <div class="dtitle"><b>${esc(dstr)}</b>${label ? `<span>${esc(label)}</span>` : ''}</div>
      <button type="button" id="next" aria-label="${x.dTom}">›</button>
    </div>
    <div class="hero"><img class="dmascot" src="${art('daily-' + Math.min(5, Math.max(1, Math.round(v.stars))))}" alt="" width="150" height="150">
      <div class="stars" role="img" aria-label="${v.stars}/5">${starRow(v.stars)}</div>
      <div class="slabel">${esc(v.starLabel)}</div>
    </div>
    <h2 class="dh">${esc(v.title)}</h2>
    <p class="dbody">${esc(v.body)}</p>
    ${v.event ? `<p class="devent">${esc(v.event)}</p>` : ''}
    <div class="dcats">${v.cats.map((c) => `<div class="dcat"><div class="cn">${esc(c.name)}</div><div class="cs" aria-label="${c.stars}/5">${starRow(c.stars)}</div><p>${esc(c.line)}</p></div>`).join('')}</div>
    <p class="dtip">✦ ${esc(v.tip)}</p>
    ${(() => {
      const ni = r.input as NatalIn
      const mt = AS!.natal({ ...ni, year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: 12, minute: 0, unknownTime: true }).planets.Moon.sign
      const ac = AS!.astroTodayCard(AS!.natal(ni), mt, lang)
      return `<h3 class="dh">${esc(ac.title)}</h3>${ac.paras.map((q) => `<p class="dbody">${esc(q)}</p>`).join('')}`
    })()}
    <h3>${esc(v.lucky.title)}</h3>
    <div class="lucky">${v.lucky.items.map((i) => `<div><span>${esc(i.label)}</span><b>${esc(i.value)}</b></div>`).join('')}</div>
    <p class="note">${esc(v.disclaimer)}</p>
  </article>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  document.getElementById('prev')!.onclick = () => { dayOffset--; showToday() }
  document.getElementById('next')!.onclick = () => { dayOffset++; showToday() }
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}




/* ───────── 종합 사주 리포트 (12단계) ───────── */
let rpTone: Tone = 'pro'
const rpTicket = () => { try { return localStorage.getItem('fb-saju-ticket') || '' } catch { return '' } }
/** AI가 쓴 글을 안전하게 화면에 옮긴다(HTML은 모두 이스케이프). 번호 제목은 소제목으로 */
function mdLite(text: string): string {
  return text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => {
    const clean = b.replace(/\*\*/g, '').replace(/^#{1,4}\s*/, '')
    if (/^\d+\.\s/.test(clean) && clean.length < 60 && !clean.includes('\n')) return `<h3 class="rph">${esc(clean.replace(/^\d+\.\s*/, ''))}</h3>`
    const lines = clean.split('\n').filter((l) => !/^\s*\|?\s*:?-{2,}/.test(l)).map((l) => (/^\s*\|.*\|\s*$/.test(l) ? '- ' + l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()).join(' · ') : l))
    if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${esc(l.replace(/^\s*[-•*]\s+/, '').replace(/^\[[ xX]?\]\s*/, '☐ '))}</li>`).join('')}</ul>`
    return lines.map((l) => (/^#{1,4}\s/.test(l) || (/^\d+[.\-)]\s?/.test(l) && l.length < 50) ? `<h4>${esc(l.replace(/^#{1,4}\s*/, ''))}</h4>` : `<p>${esc(l)}</p>`)).join('')
  }).join('')
}

function showReport() {
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const person = { label: x.me, placeName: pr.place, result: r }
  const baseData = reportData(person)
  const withConcern = (): string => {
    const q = ((document.getElementById('rpq') as HTMLTextAreaElement | null)?.value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200)
    const st = loadNow(), now = [relLabel(st.rel), jobLabel(st.job)].filter(Boolean).join(', ')
    return baseData + (now ? `\n\n[지금 상황]\n${now}` : '') + (q ? `\n\n[고민]\n${q}` : '')
  }
  out.innerHTML = `
  <article class="card">
    <div class="freehead"><div><h2>${esc(x.rpT)}</h2><p class="meta">${esc(x.rpD)}</p></div><img class="fmascot" src="${art('dragon-cheer')}" alt="" width="92" height="92"></div>
    <div class="chips2">${x.rpList.map((v: string) => `<span>${esc(v)}</span>`).join('')}</div>
    ${lang === 'ko' ? `<label class="rpq"><b>지금 가장 궁금한 고민 <small>(선택)</small></b><textarea id="rpq" rows="3" maxlength="200" placeholder="예) 올해 이직해도 될까요? 돈이 언제부터 모일까요?"></textarea><small class="note">적어 주시면 풀이 앞부분에서 이 고민에 먼저 답해 드려요.</small></label>
    ${nowPicker(['rel', 'job'])}` : ''}
    <div class="row between"><span>${esc(x.rpTone)}</span><div class="seg small"><label><input type="radio" name="rpt" value="pro" ${rpTone === 'pro' ? 'checked' : ''}><span>${esc(x.rpPro)}</span></label><label><input type="radio" name="rpt" value="warm" ${rpTone === 'warm' ? 'checked' : ''}><span>${esc(x.rpWarm)}</span></label></div></div>
    ${rpTicket() ? aiConsentHtml(lang, false) : ''}
    <button class="go" type="button" id="rpmake">${esc(x.rpMake)}</button>
    <p class="note" id="rpmsg" role="status">${rpTicket() ? '' : esc(x.rpNoTicket)}</p>
  </article>
  <section id="rpout"></section>
  ${lang === 'ko' ? '' : `  <article class="card">
    <h2>${esc(x.rpFreeT)}</h2><p class="meta">${esc(x.rpFreeD)}</p>
    <div class="faceact">${([1, 2, 3] as Part[]).map((n) => `<button class="go ghost" type="button" data-cp="${n}">${esc(x.rpCopy(n))}</button>`).join('')}</div>
    <div class="ais"><a href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a><a href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a></div>
    <p class="ok" id="rpok" role="status"></p>
    <p class="note">🔒 ${esc(x.privacy)}</p>
  </article>`}
  <p class="note">${esc(x.rpNote)}</p>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  out.querySelectorAll<HTMLInputElement>('input[name=rpt]').forEach((i) => (i.onchange = () => { rpTone = i.value as Tone }))
  bindNow()
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
  out.querySelectorAll<HTMLButtonElement>('[data-cp]').forEach((b) => (b.onclick = async () => {
    const part = +(b.dataset.cp as string) as Part
    const rq = buildReportRequest(withConcern(), part, { tone: rpTone })
    const text = rq.system + '\n\n' + rq.user
    try { await navigator.clipboard.writeText(text) } catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove()
    }
    document.getElementById('rpok')!.textContent = x.rpCopied
  }))
  const msg = document.getElementById('rpmsg')!
  const box = document.getElementById('rpout')!
  document.getElementById('rpmake')!.onclick = async () => {
    const tk = rpTicket()
    if (!tk) { msg.textContent = x.rpNoTicket; return }
    if (!aiConsentOk(out)) { msg.textContent = lang === 'ko' ? '풀이를 받으려면 위의 동의 칸을 체크해 주세요.' : 'Tick the consent box above to use the AI report.'; return }
    const btn = document.getElementById('rpmake') as HTMLButtonElement
    btn.disabled = true; msg.textContent = x.rpBusy(1); box.innerHTML = ''
    let got = 0, failed = false
    try {
      const res = await fetch('/api/report', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tk}` }, body: JSON.stringify({ data: withConcern(), tone: rpTone }) })
      if ((res.headers.get('content-type') ?? '').includes('application/json')) { msg.textContent = x.rpNoTicket; btn.disabled = false; return }
      const reader = res.body!.getReader(); const dec = new TextDecoder(); let buf = ''
      for (;;) {
        const { value, done } = await reader.read(); if (done) break
        buf += dec.decode(value, { stream: true })
        let i: number
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1)
          if (!line) continue
          const m = JSON.parse(line) as { part?: number; text?: string; error?: string; refunded?: boolean; done?: boolean }
          if (m.text) { got++; for (const ch of m.text.split(/^(?=## )/m).filter((c) => c.trim())) box.insertAdjacentHTML('beforeend', `<article class="rcard rp${got === 1 && !box.children.length ? ' sumcard' : ''}">${mdLite(ch)}</article>`); msg.textContent = got < 3 ? x.rpBusy(got + 1) : ''; try { localStorage.removeItem('fb-saju-ticket') } catch { /* 사용한 질문권은 지운다 */ } }
          if (m.error) { failed = true; if (m.refunded) { try { localStorage.setItem('fb-saju-ticket', tk) } catch { /* 저장 불가 */ } } }
        }
      }
    } catch { failed = true }
    btn.disabled = false
    if (failed) msg.textContent = got ? x.rpFail : x.rpFailAll
  }
}

let yearSel = 0
let yearAll = false
let newYearMode = false
function showYear() {
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const a = analyze(r)
  const y0 = new Date().getFullYear()
  const nyr = newYearMode && yearSel === 1
  const v = composePage(r, a, y0 + yearSel, lang, new Date(), nyr ? y0 + 1 : y0)
  if (nyr) { v.care.title = lang === 'ko' ? `${y0 + 1}년 조심할 것` : `What to watch in ${y0 + 1}`; v.care.incomingT = lang === 'ko' ? `${y0 + 1}년에 들어오는 살` : `Stars coming in ${y0 + 1}` }
  const step = (m: (typeof v.past.items)[number]) => `<article class="rcard ym k-${m.kind}${m.isNow ? ' now' : ''}"><div class="yh"><b>${esc(m.range)}</b><span class="yk">${esc(m.label)}</span></div>
    <p>${esc(m.line)}</p>${m.why ? `<p class="ywhy">${esc(m.why)}</p>` : ''}${m.days && (m.days.good || m.days.care) ? `<p class="dtip">${m.days.good ? `✦ 움직이기 좋은 날 ${esc(m.days.good)}` : ''}${m.days.good && m.days.care ? ' · ' : ''}${m.days.care ? `조심할 날 ${esc(m.days.care)}` : ''}</p>` : ''}${m.areas.length ? `<div class="chips2">${m.areas.map((ar) => `<span>${esc(ar)}</span>`).join('')}</div>` : ''}</article>`
  const sal = (s: (typeof v.care.incoming)[number]) => `<li class="sal ${s.caution ? 'c' : 'g'}"><b>${esc(s.name)}<small>${esc(s.hanja)}</small></b><span>${esc(s.text)}</span></li>`
  const ko = lang === 'ko', gl = ko ? yearGlance(r, a, y0 + yearSel) : null
  const glHtml = gl ? `<article class="card yr"><h2>${y0 + yearSel}년 운세 한눈에 보기</h2><p class="dbody"><b>${esc(gl.headline)}</b></p>
    <table class="glance"><thead><tr><th>분야</th><th>흐름</th><th>좋은 달</th><th>조심할 달</th></tr></thead><tbody>${gl.rows.map((q) => `<tr><th>${esc(q.name)}</th><td><i class="gl-${q.tone}">${q.level}</i></td><td>${q.good}</td><td>${q.bad}</td></tr>`).join('')}</tbody></table></article>` : ''
  const mine = `<p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  if (ko && newYearMode) {
    const st = yearStory(r, a, y0 + yearSel)
    out.innerHTML = storyHtml(st, selectedName(), pr.y) + mine
    bindStory(out, st, `fb-saju-task-${st.year}-${pr.y}${pr.m}${pr.d}`)
    document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
    return
  }
  out.innerHTML = `
  ${glHtml}
  ${ko ? `<article class="card">${yearOpening(r, a, y0 + yearSel).slice(1).map((p) => `<p class="dbody">${esc(p)}</p>`).join('')}</article>` : ''}
  ${ko ? '' : `<article class="card yr">
    <h2>${esc(v.total.title)}</h2>
    <p class="dbody"><b>${esc(v.total.summary)}</b></p>
    ${v.total.reasons.length ? `<ul class="rs">${v.total.reasons.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}
    <p class="dbody">${esc(v.total.months)}</p>
  </article>`}
  <article class="card">
    <h2>${esc(v.care.title)}</h2>
    ${v.care.incoming.length ? `<h3>${esc(v.care.incomingT)}</h3><ul class="sals">${v.care.incoming.map(sal).join('')}</ul>` : ''}
    ${v.care.natal.length ? `<h3>${esc(v.care.natalT)}</h3><ul class="sals">${v.care.natal.map(sal).join('')}</ul>` : ''}
  </article>
  ${nyr ? '' : `<article class="card"><h2>${esc(v.past.title)}</h2><p class="meta">${esc(v.past.intro)}</p></article>
  ${v.past.items.map(step).join('')}
  <p class="note">${esc(v.past.note)}</p>
  <article class="card"><h2>${esc(v.now.title)}</h2></article>
  ${v.now.item ? step(v.now.item) : ''}
  <article class="card"><h2>${esc(v.next.title)}</h2><p class="meta">${esc(v.next.intro)}</p></article>
  ${v.next.items.map(step).join('')}`}
  <article class="card yr">
    <button class="go ghost" type="button" id="yall">${esc(yearAll ? v.btn.hide : v.btn.show)}</button>
    ${yearAll ? `<div class="seg small ytabs"><label><input type="radio" name="ysel" value="0" ${yearSel === 0 ? 'checked' : ''}><span>${esc(x.yThis)}</span></label><label><input type="radio" name="ysel" value="1" ${yearSel === 1 ? 'checked' : ''}><span>${esc(x.yNext)}</span></label></div><h3>${esc(v.all.title)}</h3>` : ''}
  </article>
  ${yearAll ? v.all.months.map((m) => `<article class="rcard ym k-${m.kind}${m.isNow ? ' now' : ''}"><div class="yh"><b>${esc(m.range)}</b><span class="yk">${esc(m.label)}</span>${m.isNow ? `<i class="ynow">${esc(v.all.nowLabel)}</i>` : ''}</div>
    <p>${esc(m.head)}</p>
    ${m.areas.length ? `<div class="chips2">${m.areas.map((ar) => `<span>${esc(ar.label)}</span>`).join('')}</div>` : ''}
    ${m.tip ? `<p class="dtip">✦ ${esc(m.tip)}</p>` : ''}</article>`).join('') : ''}
  <p class="note">${esc(v.note)}</p>
  ${mine}`
  document.getElementById('yall')!.onclick = () => { yearAll = !yearAll; showYear() }
  out.querySelectorAll<HTMLInputElement>('input[name=ysel]').forEach((i) => (i.onchange = () => { yearSel = +i.value; showYear() }))
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}

function showTojeong() {
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const yr = new Date().getFullYear() + (new Date().getMonth() >= 10 ? 1 : 0)
  const v = composeTojeong(tojeongOf(pr.y, pr.m, pr.d, yr), lang)
  const en = lang === 'en'
  out.innerHTML = `
  <article class="card yr"><h2>${esc(v.title)}</h2><p class="meta">${en ? 'Hexagram code' : '괘 번호'} ${esc(v.code)}</p>
    <p class="note">${en ? `Based on your saved birth date (${pr.y}.${pr.m}.${pr.d}). Tojeong is fixed by birth date and year, so the result stays the same all year.` : `저장해 둔 생년월일(${pr.y}.${pr.m}.${pr.d})로 본 풀이예요. 토정비결은 생년월일과 그 해로 정해지기 때문에 한 해 동안은 몇 번을 봐도 같은 결과가 나와요.`}</p>
    <p class="dbody"><b>${esc(v.summary)}</b></p></article>
  ${v.life ? ['재물', '건강', '집안과 사람'].map((h, i) => `<article class="rcard chap"><h3>${h}</h3><p>${esc(v.life![i])}</p></article>`).join('') : ''}
  <article class="card"><p class="dbody"><b>${esc(v.flow[0])}</b> ${esc(v.flow[1])}</p>
    <p class="dbody"><b>${esc(v.advice[0])}</b> ${esc(v.advice[1])}</p></article>
  <article class="card"><h2>${en ? `${yr}: 12 lunar months` : `${yr}년 12개월 (음력 기준)`}</h2></article>
  ${v.months.map((m) => `<article class="rcard ym k-${m.tone === 'good' ? 'good' : m.tone === 'care' ? 'care' : 'mid'}"><div class="yh"><b>${en ? `Lunar month ${m.n}` : `음력 ${m.n}월`}${m.range ? ` <small>${esc(m.range)}</small>` : ''}</b><span class="yk">${esc(m.label)}</span></div><p>${esc(m.line)}</p><p class="dtip">✦ ${esc(m.tip)}</p></article>`).join('')}
  <article class="card"><ul class="rs">${v.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul><p class="note">${esc(v.note)}</p></article>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${t().change}</button></p>`
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}

function showIching() {
  const out = document.getElementById('out')!
  const pr = loadProfile()
  const now = new Date()
  const key = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  const en = lang === 'en'
  const h = dailyHexagram(key, pr ? `${pr.y}-${pr.m}-${pr.d}` : '', lang)
  const lines = [...h.lines].reverse().map((y) => `<i class="yl ${y ? 'yang' : 'yin'}"></i>`).join('')
  out.innerHTML = `<article class="card ic">
    <h2>${en ? 'Hexagram of the day' : '오늘의 한 괘'}</h2><p class="meta">${esc(en ? now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : `${now.getMonth() + 1}월 ${now.getDate()}일`)} · ${en ? 'one of the 64 I Ching hexagrams' : '주역 64괘 중 하나'}</p>
    <div class="hex" role="img" aria-label="${esc(h.name)}">${lines}</div>
    <h3 class="icn">${en ? `No. ${h.no}` : `제${h.no}괘`} ${esc(h.name)}${en ? `(${esc(h.hanja)})` : ''} — ${esc(h.keyword)}</h3>
    <p class="meta">${en ? 'Upper' : '위'} ${esc(h.upper)} · ${en ? 'Lower' : '아래'} ${esc(h.lower)}</p>
    <p class="dbody">${esc(h.message)}</p>
    <p class="dtip">✦ ${esc(h.tip)}</p>
    ${en ? '' : ichingMore(h.up, h.lo).map(([k, v]) => `<p class="dbody"><b>${k}</b><br>${esc(v)}</p>`).join('')}
    <p class="note">${en ? 'The hexagram shape (upper/lower trigram) is as in the I Ching; the wording is newly written by Yongyong Saju. One hexagram per day, set by today’s date (different per person if you saved your birthday). For fun and reference only.' : '괘의 모양(상괘·하괘)은 주역을 그대로 따르고, 풀이 글은 용용사주가 현대적인 말로 새로 썼어요. 하루 한 번, 오늘 날짜를 기준으로 정해져요(내 생일을 입력해 두었다면 사람마다 달라요). 재미와 참고용이에요.'}</p></article>
  <button class="go ghost" id="icback" type="button">${en ? 'Home' : '홈으로'}</button>`
  document.getElementById('icback')!.onclick = () => { mode = 'home'; render() }
}

const WD = ['일', '월', '화', '수', '목', '금', '토']
function taegilHtml(): string {
  const pr = loadProfile()
  if (lang === 'en') {
    const ZBe = '子丑寅卯辰巳午未申酉戌亥'
    const yN = new Date().getFullYear()
    const defe = pr ? yearBranch(pr.y) : ''
    return `<section class="card tg"><h2>Auspicious dates</h2>
    <p class="meta">Pick good days for moves, weddings, openings and more, using the traditional almanac and your zodiac sign.</p>
    <label class="lbl" for="tgcat">What is it for?</label>
    <select id="tgcat">${(Object.keys(CATS) as CatKey[]).map((k) => `<option value="${k}">${esc(CAT_EN[k].name)}: ${esc(CAT_EN[k].hint)}</option>`).join('')}</select>
    <label class="lbl" for="tgper">How far ahead?</label>
    <select id="tgper"><option value="30">Next 30 days</option><option value="90" selected>Next 3 months</option><option value="180">Next 6 months</option><option value="365">Next year</option></select>
    <label class="lbl" for="tgzod">Your zodiac sign (we avoid clashing days)</label>
    <select id="tgzod"><option value="">Not sure / skip</option>${ZBe.split('').map((b) => `<option value="${b}"${b === defe ? ' selected' : ''}>${ZODIAC_EN[b]} (e.g. ${Array.from({ length: 72 }, (_, k) => yN - k).filter((yy) => yearBranch(yy) === b).slice(0, 4).join(', ')})</option>`).join('')}</select>
    <label class="chk"><input type="checkbox" id="tgwk"> Weekends only</label>
    <button class="go" id="tggo" type="button">Find good days</button></section>
  <section id="tgout"></section>`
  }
  const yNow = new Date().getFullYear()
  const def = pr ? yearBranch(pr.y) : ''
  const ZB = '子丑寅卯辰巳午未申酉戌亥'
  return `<section class="card tg"><h2>택일 — 좋은 날 고르기</h2>
    <p class="meta">이사, 결혼, 개업처럼 중요한 일의 날짜를 전통 책력과 내 띠를 바탕으로 골라드려요.</p>
    <label class="lbl" for="tgcat">어떤 일의 날짜를 고를까요?</label>
    <select id="tgcat">${(Object.keys(CATS) as CatKey[]).map((k) => `<option value="${k}"${taegilPreset === k ? ' selected' : ''}>${esc(CATS[k].name)} — ${esc(CATS[k].hint)}</option>`).join('')}</select>
    <label class="lbl" for="tgper">날짜를 찾을 기간</label>
    <select id="tgper"><option value="30">앞으로 30일</option><option value="90" selected>앞으로 3개월</option><option value="180">앞으로 6개월</option><option value="365">앞으로 1년</option></select>
    <label class="lbl" for="tgzod">내 띠 (나와 부딪히는 날은 제외)</label>
    <select id="tgzod"><option value="">모름·선택 안 함</option>${ZB.split('').map((b) => `<option value="${b}"${b === def ? ' selected' : ''}>${esc(zodiacOf(b))}띠 (${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => yNow - k).find((yy) => yearBranch(yy) === b)}·${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => yNow - 12 - k).find((yy) => yearBranch(yy) === b)}년생…)</option>`).join('')}</select>
    <label class="chk"><input type="checkbox" id="tgwk"> 주말만 보기</label>
    <button class="go" id="tggo" type="button">좋은 날 찾기</button></section>
  <section id="tgout"></section>`
}
const GRADE_CLS: Record<DayPick['grade'], string> = { 대길: 'good', 길: 'good', 보통: 'mid', 조심: 'care', 피하세요: 'care' }
const WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
function tgCard(p: DayPick, bad = false): string {
  const d = p.date, en = lang === 'en'
  const catShort = (ko: string) => (Object.values(CAT_EN).find((_, i) => (CATS[Object.keys(CATS)[i] as CatKey].name.split('·')[0] === ko))?.short ?? ko)
  const tr = (r: string) => (en ? reasonEn(r, catShort) : reasonKo(r))
  return `<article class="rcard ym k-${GRADE_CLS[p.grade]}"><div class="yh"><b>${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} (${en ? WD_EN[d.getDay()] : WD[d.getDay()]})</b><span class="yk">${esc(en ? GRADE_EN[p.grade] : p.grade)}</span></div>
    <p class="meta">${esc(en ? `${lunarEn(p.lunar)} · ${p.ganji}` : p.lunar)}</p>
    ${(bad ? p.cautions : p.reasons).map((r) => `<p>${bad ? '✕' : '✓'} ${esc(tr(r))}</p>`).join('')}
    ${!bad && p.cautions.length ? `<p class="meta">${en ? 'Watch out' : '조심'}: ${esc(p.cautions.map(tr).join(en ? ' · ' : ' '))}</p>` : ''}
    ${p.note ? `<p class="dtip">✦ ${esc(en ? noteEn(p.note) : noteKo(p.note))}</p>` : ''}</article>`
}
function initTaegil() {
  const go = document.getElementById('tggo') as HTMLButtonElement
  const run = () => {
    const cat = (document.getElementById('tgcat') as HTMLSelectElement).value as CatKey
    const per = +(document.getElementById('tgper') as HTMLSelectElement).value
    const zod = (document.getElementById('tgzod') as HTMLSelectElement).value
    const wk = (document.getElementById('tgwk') as HTMLInputElement).checked
    const pr = loadProfile()
    let dayBranch: string | undefined
    let dayStem: string | undefined
    if (pr) { try { const dp = resultOf(pr).pillars[1].pillar; dayBranch = dp.branch; dayStem = dp.stem } catch { /* 일지 없이 진행 */ } }
    const r = pickDays(cat, new Date(), per, { yearBranch: zod || undefined, dayBranch, dayStem, gender: pr?.gender === 'F' ? 'F' : pr?.gender === 'M' ? 'M' : undefined }, wk)
    const out = document.getElementById('tgout')!
    if (lang === 'en') {
      out.innerHTML = `<article class="card"><h2>Good days for: ${esc(CAT_EN[cat].name)}</h2><p class="meta">We looked at ${r.total} days and picked ${r.best.length} good ones.${zod ? ` Your zodiac sign (${esc(ZODIAC_EN[zod])})${dayBranch ? ' and day branch' : ''} is taken into account.` : ' Choose your zodiac sign to avoid clashing days more precisely.'}</p></article>
      ${r.best.length ? r.best.map((p) => tgCard(p)).join('') : '<article class="card"><p>No clearly good days in this period. Try a longer range.</p></article>'}
      ${r.worst.length ? `<article class="card"><h3>Days to avoid if you can</h3><p class="meta">Several unfavorable factors overlap on these days.</p></article>${r.worst.map((p) => tgCard(p, true)).join('')}` : ''}
      <article class="card"><p class="note">A simple scoring of the traditional almanac (no-evil-spirits days, the Twelve Day Officers, auspicious/inauspicious days, daily advice) plus clashes and harmonies with your zodiac sign and day branch. Schools differ, so the same day can be rated differently. For entertainment and reference only.</p></article>`
      return
    }
    out.innerHTML = `<article class="card"><h2>${esc(CATS[cat].name)} 좋은 날</h2><p class="meta">${r.total}일을 살펴 좋은 날 ${r.best.length}일을 골랐어요.${zod ? ` 내 띠(${esc(zodiacOf(zod))})${dayBranch ? '·일주' : ''}를 반영했어요.` : ' 내 띠를 선택하면 나와 부딪히는 날까지 걸러 드려요.'}</p></article>
      <article class="card"><h3>날짜를 정하기 전에</h3><p class="dbody">${esc(CAT_TIP[cat])}</p></article>
      ${r.best.length ? r.best.map((p) => tgCard(p)).join('') : '<article class="card"><p>이 기간에는 추천할 만한 날이 없어요. 기간을 늘려 보세요.</p></article>'}
      ${r.worst.length ? `<article class="card"><h3>가능하면 피할 날</h3><p class="meta">꺼리는 이유가 여러 개 겹친 날이에요. 이미 정한 날이라면 걱정하지 말고 준비를 조금 더 꼼꼼히 하세요.</p></article>${r.worst.map((p) => tgCard(p, true)).join('')}` : ''}
      <section class="card tg" id="tgai">${rpTicket() ? `<h3>내 사정에 맞춘 날짜 추천 (질문권 1장)</h3><p class="meta">가능한 일정을 적으면 내게 맞는 날을 1~3순위로 골라드려요. 추천 이유와 준비물도 알려드려요.</p><textarea id="tgsit" rows="4" maxlength="600" placeholder="예: 이번 달 안에 중요한 계약을 해야 하고, 평일 오후만 가능해요. 상대방은 20일 이후를 원해요."></textarea>${aiConsentHtml(lang, true)}<button class="go" id="tgaib" type="button">맞춤 날짜 추천받기</button><p class="note" id="tgmsg" role="status"></p><div id="tgaiout"></div>` : '<p class="note">내 상황(일정·제약)에 맞는 날짜 추천에는 질문권이 필요해요. 질문권은 곧 판매할 예정이에요.</p>'}</section>
      <article class="card"><p class="note">옛 달력에 적힌 일별 좋고 나쁨, 손 없는 날, 내 띠와 태어난 날이 그날과 어울리는지를 점수로 더해 골랐어요. 보는 사람마다 기준이 달라 같은 날도 풀이가 다를 수 있어요. 예식장·계약 일정·가족 사정을 우선하고, 재미와 참고용으로 봐 주세요.</p></article>`
    const toCand = (p: DayPick): TaegilCand => ({ date: `${p.date.getMonth() + 1}월 ${p.date.getDate()}일`, weekday: WD[p.date.getDay()], lunar: p.lunar, ganji: p.ganji, grade: p.grade, reasons: p.reasons, cautions: p.cautions, note: p.note })
    const aib = document.getElementById('tgaib') as HTMLButtonElement | null
    if (aib) aib.onclick = async () => {
      const m = document.getElementById('tgmsg')!
      const sit = (document.getElementById('tgsit') as HTMLTextAreaElement).value.trim()
      const box = document.getElementById('tgai') as HTMLElement
      if (sit.length < 10) { m.textContent = '상황을 10자 이상 적어 주세요.'; return }
      if (looksSensitive(sit)) { showSensitive(box, true); m.textContent = '전화번호나 이메일로 보이는 내용이 있어요. 지우고 다시 시도해 주세요.'; return }
      if (!aiConsentOk(box)) { m.textContent = '풀이를 받으려면 위의 동의 칸을 체크해 주세요.'; return }
      const tk = rpTicket(); if (!tk) { m.textContent = '사용할 수 있는 질문권이 없어요.'; return }
      if (!r.best.length) { m.textContent = '추천할 날짜가 없어요. 기간을 늘려 보세요.'; return }
      let chart = ''
      if (pr) { try { const rr = resultOf(pr); chart = chartText({ label: '나', placeName: pr.place, result: rr }) + '\n' + analysisText(analyze(rr)).slice(0, 2000) } catch { chart = '' } }
      aib.disabled = true; m.textContent = '좋은 날을 찾는 중… 1분 정도 걸릴 수 있어요.'
      try {
        const res = await fetch('/api/taegil', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tk}` }, body: JSON.stringify({ category: CATS[cat].name, situation: sit, zodiac: zod ? zodiacOf(zod) : '', candidates: r.best.map(toCand), avoid: r.worst.map(toCand), chart }) })
        const j = await res.json() as { mode?: string; text?: string }
        if (j.mode === 'ai' && j.text) {
          try { localStorage.removeItem('fb-saju-ticket') } catch { /* 사용한 질문권은 지운다 */ }
          m.textContent = ''
          ;(document.getElementById('tgaiout') as HTMLElement).innerHTML = `<article class="rcard rp">${mdLite(j.text)}</article><p class="note">AI가 작성한 풀이예요. 날짜 하나로 결과가 정해지지는 않아요. 재미와 참고용이에요.</p>`
        } else m.textContent = '풀이를 받지 못했어요. 질문권은 그대로예요. 잠시 후 다시 시도해 주세요.'
      } catch { m.textContent = '연결이 원활하지 않아요. 질문권은 그대로예요. 다시 시도해 주세요.' }
      aib.disabled = false
    }
  }
  go.onclick = run
}

function compass(rs: DirRead[], center: number): string {
  const by = Object.fromEntries(rs.map((r) => [r.dir, r])) as Record<string, DirRead>
  const dn = (d: string) => (lang === 'en' ? DIR_EN[d] : d)
  const sn = (n: number) => (lang === 'en' ? `${n}${EL_EN[STARS[n].el].slice(0, 2)}` : STARS[n].name.slice(0, 2))
  const cell = (d: string) => {
    const r = by[d]
    return r ? `<div class="cgc v-${r.verdict === '대길' || r.verdict === '길' ? 'good' : r.verdict === '보통' ? 'mid' : 'care'}"><b>${dn(d)}</b><span>${sn(r.star)}</span><i>${lang === 'en' ? VERDICT_EN[r.verdict] : r.verdict}</i></div>` : ''
  }
  return `<div class="cg">${['북서', '북', '북동', '서', null, '동', '남서', '남', '남동'].map((d) => d ? cell(d) : `<div class="cgc ctr"><b>${dn('중앙')}</b><span>${sn(center)}</span></div>`).join('')}</div>`
}
function showPast() {
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const an = analyze(r)
  const key = `fb-past-${pr.y}${pr.m}${pr.d}${pr.hh}${pr.mm}${pr.gender}`
  let fb: Record<string, 'y' | 'n'> = {}
  try { fb = JSON.parse(localStorage.getItem(key) || '{}') } catch { /* 무시 */ }
  const list = pastMarkers(r, an, new Date(), 6).filter((m) => m.themes.length || m.turning).sort((a, b) => Number(b.turning) - Number(a.turning) || b.weight - a.weight).slice(0, 7).sort((a, b) => a.year - b.year)
  /** 십 년마다 같은 달이 되풀이되므로, 이미 말한 달 이야기와 문장은 다시 쓰지 않는다 */
  const saidMonth = new Set<string>(), saidLine = new Set<string>(), saidScene = new Set<string>()
  const card = (m: (typeof list)[number]) => {
    const rd0 = pastYearRead(r, an, m.year), rd = { ...rd0, months: rd0.months.filter((x) => { const k = x.when + x.text; return !saidMonth.has(k) && saidMonth.add(k) }) }
    const th = [...m.themes].sort((p, q) => q.weight - p.weight).filter((x) => !saidLine.has(x.text) && saidLine.add(x.text)).slice(0, 2)
    const st = fb[m.year]
    const ask = rd.months.length ? `${rd.areas.join(', ') || '생활'} 쪽으로 힘들거나 달라진 일이 있었나요?` : '이 무렵, 맞나요?'
    return `<article class="rcard ym k-mid" data-yr="${m.year}"><div class="yh"><b>${m.year}년 무렵</b><span>만 ${m.age}세</span></div>
    <p class="dbody"><b>${esc(pastScene(r, an, m.year, saidScene))}</b></p>
    ${rd.months.length || m.turning ? '' : `<p class="dbody">${esc(rd.headline)}</p>`}
    ${m.turning ? '<p class="dbody">이 무렵은 십 년 단위의 큰 흐름이 바뀌는 때예요. 하는 일, 사는 곳, 맡은 역할이 달라지기 시작했을 수 있어요.</p>' : ''}
    ${rd.months.length ? `<h3 class="pyh">변화가 컸을 가능성이 있는 시기</h3>${rd.months.map((x) => `<div class="pm"><b>${esc(x.when)}</b><p class="dbody">${esc(x.text)}</p></div>`).join('')}` : ''}
    ${th.length ? `<h3 class="pyh">이 해의 주요 흐름</h3><ul class="dpts">${th.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>` : ''}
    <details class="learn"><summary>계산 근거 보기</summary><p class="meta">${esc(m.turning ? '대운이 바뀌는 해 · ' : '')}${esc(m.ganzi)}년 · ${esc(th.map((x) => x.basis).join(' / '))}</p>${rd.months.map((x) => `<p class="meta">${esc(x.when)} — ${esc(x.basis)}</p>`).join('')}</details>
    <p class="dbody"><b>${esc(ask)}</b></p>
    <div class="pfb"><button type="button" class="${st === 'y' ? 'on' : ''}" data-fb="y">맞아요</button><button type="button" class="${st === 'n' ? 'on' : ''}" data-fb="n">조금 달라요</button></div></article>`
  }
  const um = usualMonths(r, an)
  const usualLine = um.whens.length ? `<p class="dbody"><b>해마다 반복되는 흐름</b><br>${esc(selectedName() === '나' ? '내' : selectedName() + '님')} 사주는 해마다 ${esc(um.whens.join(', '))} 무렵에 ${esc(um.areas.join(', ') || '생활')} 쪽으로 신경 쓸 일이 늘어나는 편이에요. 아래 해별 풀이에는 이 시기를 빼고, 그해에 유난히 변화가 컸던 시기만 올렸어요.</p>` : ''
  const tally = () => { const v = Object.values(fb); return v.length ? `${v.length}개 중 ${v.filter((x) => x === 'y').length}개가 맞았다고 답하셨어요.` : '각 해마다 맞았는지 눌러 주세요. 이 기기에만 기록돼요.' }
  out.innerHTML = `<article class="card yr"><h2>지나온 해 돌아보기</h2><p class="dbody">${esc(selectedName() === '나' ? '내' : selectedName() + '님')} 사주에서 일이 몰렸을 가능성이 큰 해를 골랐어요. 이미 지나온 시간이라 직접 맞춰 볼 수 있어요.</p>${usualLine}<p class="meta" id="pasttally">${tally()}</p></article>
  ${list.length ? list.map(card).join('') : '<article class="card"><p class="dbody">뚜렷한 변화의 시기가 많지 않아요. 태어난 시간을 입력하면 더 자세히 볼 수 있어요.</p></article>'}
  <article class="card"><p class="note">사주를 바탕으로 추정한 참고용 풀이이며, 실제로 일어난 일을 확정하지 않아요. 맞지 않는 해가 있는 것도 자연스러워요.</p></article>`
  out.querySelectorAll<HTMLElement>('[data-yr]').forEach((c) => c.querySelectorAll<HTMLButtonElement>('[data-fb]').forEach((b) => b.addEventListener('click', () => {
    fb[c.dataset.yr!] = b.dataset.fb as 'y' | 'n'
    try { localStorage.setItem(key, JSON.stringify(fb)) } catch { /* 저장 못 해도 됨 */ }
    c.querySelectorAll('[data-fb]').forEach((x) => x.classList.toggle('on', x === b))
    document.getElementById('pasttally')!.textContent = tally()
  })))
}
function showMbti() {
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const m = mbtiOf(analyze(resultOf(pr)))
  const card = (r: { type: string; line: string; reason: string }, k: string) => `<article class="rcard ym k-${k}"><div class="yh"><b>${esc(r.type)}</b></div><p class="dbody"><b>${esc(r.line)}</b></p><p class="dbody">${esc(r.reason)}</p></article>`
  out.innerHTML = `
  <article class="card yr"><h2>내 사주와 잘 맞는 MBTI</h2><p class="dbody">${esc(m.head)}</p></article>
  <article class="card"><h2>잘 맞는 유형</h2></article>
  ${m.best.map((r) => card(r, 'good')).join('')}
  <article class="card"><h2>서로 배려가 필요한 유형</h2></article>
  ${m.worst.map((r) => card(r, 'care')).join('')}
  <article class="card"><h2>내 MBTI와 비교하기</h2><p class="meta">내 MBTI를 선택하면 사주와 비슷한 점, 다른 점을 알려줘요.</p>
    <div class="chips" id="mbtipick">${TYPE_LIST.map((x) => `<label class="chip"><input type="radio" name="mt" value="${x}"> ${x}</label>`).join('')}</div></article>
  <div id="mbtiown"></div>
  <article class="card"><p class="note">재미로 보는 풀이예요. MBTI와 사주는 서로 다른 체계로, 정해진 대응 관계는 없어요. 각 유형의 성향을 오행으로 대략 환산해 내 사주에 필요한 기운과 비교했어요. 잘 맞지 않는 유형과도 좋은 관계를 맺을 수 있어요. MBTI는 해당 상표권자의 공식 검사와 관계가 없어요.</p></article>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${t().change}</button></p>`
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
  const an = analyze(resultOf(pr))
  const showOwn = (ty: string) => {
    const o = myTypeRead(an, ty)
    document.getElementById('mbtiown')!.innerHTML = `<article class="rcard ym k-mid"><div class="yh"><b>${esc(ty)}</b></div><p class="dbody"><b>${esc(o.head)}</b></p>${o.lines.map((l) => `<p class="dbody">${esc(l)}</p>`).join('')}</article>`
    try { localStorage.setItem('fb-mbti', ty) } catch { /* 저장 못 해도 됨 */ }
  }
  out.querySelectorAll<HTMLInputElement>('input[name=mt]').forEach((r) => (r.onchange = () => showOwn(r.value)))
  try { const sv = localStorage.getItem('fb-mbti'); const r = sv && out.querySelector<HTMLInputElement>(`input[name=mt][value=${sv}]`); if (r) { r.checked = true; showOwn(r.value) } } catch { /* 무시 */ }
}
function showGusung() {
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const en = lang === 'en'
  const g = gusungOf(pr.y, pr.m, pr.d, pr.gender)
  const st = STARS[g.mine]
  const tx = en ? STAR_TEXT_EN[g.mine] : STAR_TEXT[g.mine]
  const dn = (d: string) => (en ? DIR_EN[d] : d)
  const list = (rs: DirRead[]) => rs.filter((r) => r.verdict !== '보통').map((r) => en
    ? `<li><b>${dn(r.dir)} · ${VERDICT_EN[r.verdict]}</b> — ${esc(WHY_EN[r.why] || r.why)}</li>`
    : `<li><b>${r.dir}쪽 · ${r.verdict}</b> — ${esc(r.why)}</li>`).join('')
  if (en) {
    out.innerHTML = `
  <article class="card yr"><h2>My Life Star: ${esc(STAR_NAME_EN[g.mine])}</h2><p class="meta">Born in ${g.ey} (Lichun-based year) · ${pr.gender === 'M' ? 'Male' : 'Female'} · Home direction: ${esc(dn(st.dir))}</p>
    <p class="dbody"><b>${esc(tx[0])}</b> ${esc(tx[1])}</p></article>
  <article class="card"><h2>${g.yearLabel} directions (Lichun-based)</h2><p class="meta">This year's center star is ${esc(STAR_NAME_EN[g.yearStar])}. Use it as a reference when choosing the direction of a move, trip or big undertaking.</p>${compass(g.year, g.yearStar)}<ul class="rs">${list(g.year)}</ul></article>
  <article class="card"><h2>This month's directions (${esc(g.monthLabel.replace('월(절기 기준)', ''))} solar-term month)</h2>${compass(g.month, g.monthStar)}<ul class="rs">${list(g.month)}</ul></article>
  <article class="card"><p class="note">Nine Star Ki compares the star of your birth year with the stars that move through the directions each year and month. The Five-Yellow, Hidden Blade, Self-Strike and Self-Opposed directions are avoided; the rest are judged by how the elements feed or suppress yours. For entertainment and reference only.</p></article>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${t().change}</button></p>`
    document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
    return
  }
  out.innerHTML = `
  <article class="card yr"><h2>내 본명성: ${esc(st.name)} </h2><p class="meta">${g.ey}년생(입춘 기준) · ${pr.gender === 'M' ? '남' : '여'} · 기본 방위 ${esc(st.dir)}</p>
    <p class="dbody"><b>${esc(tx[0])}</b> ${esc(tx[1])}</p></article>
  <article class="card"><h2>${g.yearLabel}년 방위 (입춘 기준)</h2><p class="meta">이사, 여행, 큰일을 앞두고 어느 쪽으로 갈지 고를 때 참고하세요. 지금 사는 집을 가운데로 놓고 보면 돼요. 새해 방위는 양력 2월 4일 무렵부터 바뀌어요.</p>${compass(g.year, g.yearStar)}<ul class="rs">${list(g.year)}</ul></article>
  <article class="card"><h2>이번 달 방위</h2>${compass(g.month, g.monthStar)}<ul class="rs">${list(g.month)}</ul></article>
  <article class="card"><p class="note">구성기학은 태어난 해의 별(본명성)과 해·달마다 바뀌는 방위의 별을 비교하는 방법이에요. 오황살·암검살·본명살·본명적살 방위는 피하고, 나머지는 내 별과의 상생·상극을 살펴봐요. 이사나 여행처럼 방향을 선택할 때 참고용으로만 봐 주세요. 풀이 글은 용용사주가 새로 썼어요.</p></article>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${t().change}</button></p>`
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}

const koOnly = () => lang === 'en' && (mode === 'name' || mode === 'mbti')
function koOnlyHtml(): string {
  return `<section class="card"><h2>Korean only for now</h2><p class="meta">This reading (name reading, dream interpretation, MBTI match) is currently available in Korean only. Try Auspicious Dates, Tarot, Tojeong, I Ching, Nine Star Ki, the birth chart or "Get your Korean name" instead.</p></section>`
}
function nameHtml(): string {
  return `<section class="card tg"><h2>이름 풀이 · 작명 비교</h2>
    <p class="meta">한글 이름의 발음오행과 획수로 원·형·이·정 네 가지 운을 살펴봐요. 여러 이름을 입력하면 서로 비교할 수 있어요.</p>
    <label class="lbl" for="nmf">성</label><input id="nmf" maxlength="2" placeholder="예: 김" autocomplete="off">
    <label class="lbl" for="nmg">이름 (한 줄에 하나씩, 최대 8개)</label>
    <textarea id="nmg" rows="4" placeholder="서연&#10;하윤&#10;지안"></textarea>
    <button class="go" id="nmgo" type="button">이름 풀이 보기</button></section>
  <section id="nmout"></section>`
}
function initName() {
  const go = document.getElementById('nmgo') as HTMLButtonElement
  go.onclick = () => {
    const fam = (document.getElementById('nmf') as HTMLInputElement).value.trim()
    const gs = (document.getElementById('nmg') as HTMLTextAreaElement).value.split(/[\n,，、]+/).map((v) => v.trim()).filter(Boolean).slice(0, 8)
    const out = document.getElementById('nmout')!
    const pr = loadProfile()
    let miss: Wx[] = []
    if (pr) {
      try {
        const m: Record<string, Wx> = { tree: '木', fire: '火', earth: '土', metal: '金', water: '水' }
        miss = analyze(resultOf(pr)).elementStatus.missing.map((e: string) => m[e]).filter(Boolean)
      } catch { /* 사주 보완 없이 진행 */ }
    }
    const rs = gs.map((g) => readName(fam, g)).filter((r): r is NonNullable<typeof r> => !!r)
    if (!fam || !rs.length) { out.innerHTML = '<article class="card"><p>성과 이름을 한글로 입력해 주세요. (성 1~2글자, 이름 1~3글자)</p></article>'; return }
    const rank = [...rs].sort((a, b) => b.score - a.score)
    out.innerHTML = `${rs.length > 1 ? `<article class="card"><h2>후보 비교</h2><ol class="rs">${rank.map((r) => `<li><b>${esc(r.name)}</b> — 점수 ${r.score} · ${esc(r.summary)}</li>`).join('')}</ol></article>` : ''}
      ${rs.map((r) => `<article class="card"><h2>${esc(r.name)}</h2><p class="meta">발음오행 ${r.syls.map((s) => `${esc(s.ch)}(${WX_KO[s.wx]}·${s.strokes}획)`).join(' ')}</p>
        <ul class="rs">${r.gyeok.map((g) => `<li><b>${g.key} ${g.n}수 · ${g.grade}</b> — ${esc(g.label)}: ${esc(g.text)}</li>`).join('')}</ul>
        <p class="dbody">글자 흐름: ${r.flow.map((f) => `${esc(f.pair)} ${f.rel}`).join(' · ')}</p>
        ${miss.length ? `<p class="dtip">✦ 내 사주에 부족한 기운(${miss.map((w) => WX_KO[w]).join('·')}) ${miss.some((w) => r.wxCount[w] > 0) ? '을 이름이 채워 줘요.' : '은 이 이름에 없어요.'}</p>` : ''}
        <p class="dbody"><b>${esc(r.summary)}</b></p></article>`).join('')}
      <article class="card"><p class="note">한글 이름의 초성 발음오행(ㄱㅋ 목, ㄴㄷㄹㅌ 화, ㅇㅎ 토, ㅅㅈㅊ 금, ㅁㅂㅍ 수)과 한글 획수를 바탕으로 한 간단한 풀이예요. 전통 성명학은 한자 획수를 사용하며, 유파마다 기준과 결과가 다를 수 있어요. 부르기 쉽고 뜻이 좋은 이름이 가장 중요해요. 참고용으로만 봐 주세요.</p></article>`
  }
}

async function showAstro() {
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  out.innerHTML = `<article class="card"><p>${lang === 'en' ? 'Calculating the sky…' : '천체의 위치를 계산하는 중…'}</p></article>`
  const { natalChart } = await import('./myeongri/natal')
  const { composeAstro } = await import('./i18n/natal')
  const v = composeAstro(natalChart(pr.y, pr.m, pr.d, pr.hh, pr.mm, pr.unk, pr.lat, pr.lon), lang)
  out.innerHTML = `<article class="card yr"><h2>${esc(v.title)}</h2><p class="meta">${esc(v.summary)}</p></article>
  ${v.cards.map((c) => `<article class="card"><h3>${esc(c.title)}</h3><p class="dbody"><b>${esc(c.head)}</b> ${esc(c.body)}</p></article>`).join('')}
  <article class="card"><p class="note">${esc(v.note)}</p></article>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${t().change}</button></p>`
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}

function tarotHtml(): string {
  const en = lang === 'en'
  return `<section class="card tg"><h2>${en ? 'Tarot' : '타로'}</h2>
    <p class="meta">${en ? 'Hold one question in mind, shuffle, then pick your cards.' : '마음속으로 질문을 하나 떠올리고, 카드를 섞은 뒤 끌리는 카드를 직접 골라 보세요.'}</p>
    <label class="lbl" for="trq">${en ? 'Question (optional)' : '질문 (선택)'}</label><input id="trq" maxlength="80" placeholder="${en ? 'e.g. Should I prepare for a job change this month?' : '예: 이번 달 이직을 준비해도 될까요?'}" autocomplete="off">
    <div class="trbtns"><button class="go" id="trd" type="button">${en ? 'Card of the day (1 card)' : '오늘의 카드 1장 뽑기'}</button><button class="go" id="tr3" type="button">${en ? 'Draw 3 (situation · obstacle · advice)' : '3장 뽑기 (상황·걸림돌·조언)'}</button></div></section>
  <section id="trtable"></section>
  <section id="trout"></section>`
}
const ROMAN_T = ['0', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'ⅩⅠ', 'ⅩⅡ', 'ⅩⅢ', 'ⅩⅣ', 'ⅩⅤ', 'ⅩⅥ', 'ⅩⅦ', 'ⅩⅧ', 'ⅩⅨ', 'ⅩⅩ', 'ⅩⅪ']
function tarotFace(d: Drawn): string {
  const c = d.card
  const major = c.id < 22
  const top = major ? ROMAN_T[c.id] : ''
  return `<div class="tface${d.reversed ? ' rev' : ''}${major ? ' major' : ''}"><span class="tn">${top}</span><span class="tm">${esc(c.mark)}</span><b>${esc(c.name)}</b><small>${esc(c.en)}</small></div>`
}
function trCard(d: Drawn, label: string, pos = 0): string {
  const c = d.card
  const en = lang === 'en'
  return `<article class="card trc"><p class="meta">${esc(label)}</p>
    <div class="tcard${d.reversed ? ' rev' : ''}" role="img" aria-label="${esc(c.name)}">${tarotFace(d)}</div>
    <h3>${esc(c.name)} ${d.reversed ? (en ? '(reversed)' : '(거꾸로)') : ''} — ${esc(c.key)}</h3><p class="dbody">${esc(cardText(d, pos))}</p></article>`
}
function initTarot() {
  const out = document.getElementById('trout')!
  const table = document.getElementById('trtable')!
  const en = lang === 'en'
  const q = () => (document.getElementById('trq') as HTMLInputElement).value.trim()
  const head = () => (q() ? `<article class="card"><p class="meta">${en ? 'Question' : '질문'}</p><p class="dbody">${esc(q())}</p></article>` : '')
  const note = en
    ? '<article class="card"><p class="note">Card readings are newly written by Yongyong Saju. Tarot helps you think rather than deciding for you. For health, legal or investment matters, consult a professional. For fun and reference only.</p></article>'
    : '<article class="card"><p class="note">카드 풀이 글은 용용사주가 새로 썼어요. 타로는 정답을 알려주기보다 생각을 정리하도록 돕는 도구예요. 건강·법률·투자처럼 중요한 결정은 전문가와 상의하세요. 재미와 참고용이에요.</p></article>'
  const labels = en ? ['Current situation', 'Obstacle or hidden factor', 'Advice'] : ['현재 상황', '걸림돌 또는 숨은 변수', '조언']
  const start = (n: 1 | 3) => {
    out.innerHTML = ''
    const deck = draw(Math.max(n, 3), lang).slice(0, n) // 미리 정해 두되, 어느 자리에서 나오는지는 고르는 순서로 정해진다
    const FAN = 16
    const picked: number[] = []
    table.innerHTML = `<section class="card trtab"><p class="trstat" id="trstat">${en ? 'Shuffling…' : '카드를 섞는 중…'}</p>
      <div class="trdeck shuf" id="trdeck"><i></i><i></i><i></i></div>
      <div class="trfan" id="trfan" hidden>${Array.from({ length: FAN }, (_, k) => `<button type="button" class="tback" data-k="${k}" style="--k:${k};--n:${FAN}" aria-label="${en ? 'Card' : '카드'} ${k + 1}"><span></span></button>`).join('')}</div>
      <div class="trslots" id="trslots">${Array.from({ length: n }, (_, k) => `<div class="tslot" data-s="${k}"><em>${n === 3 ? labels[k] : (en ? 'Your card' : '내 카드')}</em></div>`).join('')}</div>
      <button class="go" id="trflip" type="button" hidden>${en ? 'Reveal cards' : '카드 열기'}</button></section>`
    table.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const stat = document.getElementById('trstat')!
    const fan = document.getElementById('trfan') as HTMLElement
    setTimeout(() => {
      ;(document.getElementById('trdeck') as HTMLElement).hidden = true
      fan.hidden = false
      stat.textContent = en ? `Pick ${n} card${n > 1 ? 's' : ''} that call to you` : `끌리는 카드 ${n}장을 골라 보세요`
    }, 1500)
    fan.querySelectorAll<HTMLButtonElement>('.tback').forEach((b) => (b.onclick = () => {
      if (picked.length >= n || b.classList.contains('gone')) return
      const slot = table.querySelector<HTMLElement>(`.tslot[data-s="${picked.length}"]`)!
      picked.push(+(b.dataset.k as string))
      b.classList.add('gone')
      slot.classList.add('filled')
      slot.insertAdjacentHTML('beforeend', `<div class="tflip" data-i="${picked.length - 1}"><div class="tin"><div class="tbk"></div><div class="tfr">${tarotFace(deck[picked.length - 1])}</div></div></div>`)
      if (picked.length === n) {
        stat.textContent = en ? 'All set. Open your cards' : '다 골랐어요. 카드를 열어 보세요'
        fan.classList.add('done')
        const f = document.getElementById('trflip') as HTMLButtonElement
        f.hidden = false
        f.onclick = () => {
          f.hidden = true
          const flips = [...table.querySelectorAll<HTMLElement>('.tflip')]
          flips.forEach((el, i) => setTimeout(() => el.classList.add('open'), i * 700))
          setTimeout(() => {
            out.innerHTML = head() + (n === 3 ? deck.map((d, i) => trCard(d, labels[i], i)).join('') + (en ? '' : `<article class="card"><h3>세 장을 이어서 보면</h3>${threeCards(deck).map((p) => `<p class="dbody">${esc(p)}</p>`).join('')}</article>`) : trCard(deck[0], en ? 'Your card' : '내 카드')) + note
            out.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }, flips.length * 700 + 700)
        }
      }
    }))
  }
  ;(document.getElementById('trd') as HTMLButtonElement).onclick = () => start(1)
  ;(document.getElementById('tr3') as HTMLButtonElement).onclick = () => start(3)
}

const FEELS = ['무서움', '불안', '기쁨', '설렘', '슬픔', '분노', '당황', '평온', '외로움', '그리움', '혼란', '답답함']
function dreamHtml(): string {
  const pr = loadProfile()
  if (lang === 'en') {
    return `<section class="card tg"><h2>Dream interpretation</h2>
    <p class="meta">Describe the dream and how it felt. The reading looks for classic symbols and the feelings you had. Nothing you type leaves your device.</p>
    <label class="lbl" for="drm">Your dream (at least 20 characters)</label>
    <textarea id="drm" rows="6" maxlength="1500" placeholder="e.g. A huge snake was lying on the floor of my house and it just looked at me without moving…"></textarea>
    <p class="lbl">How did you feel in the dream? (pick any)</p>
    <div class="chips" id="drf">${FEELS_EN.map((f) => `<label class="chip"><input type="checkbox" value="${f}"> ${f}</label>`).join('')}</div>
    <label class="lbl" for="drsit">Anything on your mind lately? (optional)</label><input id="drsit" maxlength="200" placeholder="e.g. a job change, exams, a breakup" autocomplete="off">
    <button class="go" id="drfree" type="button">Read my dream</button>
    <p class="note" id="drmsg" role="status"></p></section>
  <section id="drout"></section>`
  }
  return `<section class="card tg"><h2>꿈해몽</h2>
    <p class="meta">꿈속 장면과 느꼈던 감정을 자세히 적으면 더 구체적인 풀이를 볼 수 있어요. 자세한 풀이에는 질문권 1장이 필요해요.</p>
    <label class="lbl" for="drm">꿈 내용 (20자 이상, 기억나는 대로)</label>
    <textarea id="drm" rows="6" maxlength="1500" placeholder="예: 아주 큰 구렁이가 우리 집 마루에 누워 있었는데 도망가지 않고 가만히 저를 쳐다봤어요…"></textarea>
    <label class="lbl" for="drs">가장 기억에 남는 장면 (선택)</label><input id="drs" maxlength="200" autocomplete="off">
    <p class="lbl">꿈속에서 느낀 감정 (여러 개 선택)</p>
    <div class="chips" id="drf">${FEELS.map((f) => `<label class="chip"><input type="checkbox" value="${f}"> ${f}</label>`).join('')}</div>
    <label class="lbl" for="dra">잠에서 깬 직후의 느낌 (선택)</label><input id="dra" maxlength="120" placeholder="예: 가슴이 두근거렸어요 / 이상하게 개운했어요" autocomplete="off">
    <label class="lbl" for="drsit">요즘 마음에 걸리는 일 (선택)</label><input id="drsit" maxlength="200" placeholder="예: 이직 고민, 시험 준비, 헤어진 사람" autocomplete="off">
    ${pr ? '<label class="chk"><input type="checkbox" id="drchart" checked> 내 사주의 최근 흐름과 함께 풀이하기</label>' : ''}
    <button class="go ghost" id="drfree" type="button">무료로 꿈속 상징 보기</button>
    ${rpTicket() ? `${aiConsentHtml(lang, true)}<button class="go" id="drai" type="button">자세히 풀이받기 (질문권 1장)</button>` : '<p class="note">자세한 풀이에는 질문권이 필요해요. 질문권은 곧 판매할 예정이에요.</p>'}
    <p class="note" id="drmsg" role="status"></p></section>
  <section id="drout"></section>`
}
function initDream() {
  const root = document.querySelector('.tg') as HTMLElement
  const val = (id: string) => ((document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? '').trim()
  const msg = document.getElementById('drmsg')!
  const out = document.getElementById('drout')!
  const input = () => ({
    dream: val('drm'), strongest: val('drs'), afterFeel: val('dra'), situation: val('drsit'),
    feelings: [...document.querySelectorAll<HTMLInputElement>('#drf input:checked')].map((i) => i.value),
  })
  const all = () => { const i = input(); return `${i.dream} ${i.strongest} ${i.afterFeel} ${i.situation}` }
  document.getElementById('drm')!.addEventListener('input', () => showSensitive(root, looksSensitive(all())))
  document.getElementById('drfree')!.onclick = () => {
    const i = input()
    if (lang === 'en') {
      if (i.dream.length < 20) { msg.textContent = 'Please write at least 20 characters about the dream.'; return }
      msg.textContent = ''
      const r = readDreamEn({ dream: i.dream, feelings: i.feelings, situation: i.situation })
      const TAGE: Record<string, string> = { good: 'Leaning good', warn: 'A check-in signal', change: 'A sign of change', mixed: 'Depends on your feelings' }
      out.innerHTML = `<article class="card"><h2>${esc(r.headline)}</h2><p class="meta"><b>${esc(TAGE[r.tone])}</b> · ${esc(r.toneLine)}</p></article>
      <article class="card"><h3>How this dream reads</h3>${r.story.map((p) => `<p class="dbody">${esc(p)}</p>`).join('')}</article>
      ${r.symbols.length ? `<article class="card"><h3>Symbols in your dream</h3>${r.symbols.map((x) => `<p class="dbody"><b>${esc(x.name)}</b><br>Traditional lore: ${esc(x.trad)}<br>Psychologically: ${esc(x.mind)}</p>`).join('')}</article>` : ''}
      ${r.feelLines.length ? `<article class="card"><h3>What your feelings say</h3>${r.feelLines.slice(0, 4).map(([f, l]) => `<p class="dbody"><b>${esc(f)}</b> ${esc(l)}</p>`).join('')}</article>` : ''}
      ${r.context.length ? `<article class="card"><h3>Connecting it to your life right now</h3>${r.context.map((c) => `<p class="dbody">${esc(c)}</p>`).join('')}</article>` : ''}
      <article class="card"><h3>One thing to try today</h3><p class="dbody">${esc(r.action)}</p><h3>A question to ask yourself</h3><p class="dbody">${esc(r.ask)}</p></article>
      <article class="card"><p class="note">This reading matches scenes and feelings against common dream symbols. Dreams do not decide the future; they mirror your state of mind. For entertainment and reference only.</p></article>`
      return
    }
    if (i.dream.length < 20) { msg.textContent = '꿈 내용을 20자 이상 적어 주세요.'; return }
    msg.textContent = ''
    const r = readDreamFree(i)
    const TAG: Record<string, string> = { good: '긍정적인 기운', warn: '마음을 살펴볼 신호', change: '변화의 신호', mixed: '감정에 따라 달라지는 풀이' }
    out.innerHTML = `<article class="card"><h2>${esc(r.headline)}</h2><p class="meta"><b>${esc(TAG[r.tone])}</b> · ${esc(r.toneLine)}</p></article>
      <article class="card"><h3>이 꿈은 이렇게 읽혀요</h3>${r.story.map((p) => `<p class="dbody">${esc(p)}</p>`).join('')}</article>
      ${r.symbols.length ? `<article class="card"><h3>꿈속 상징 풀이</h3>${r.symbols.map((s) => `<p class="dbody"><b>${esc(s.name)}</b><br>전통 해몽 — ${esc(s.trad)}<br>마음으로 보면 — ${esc(s.mind)}</p>`).join('')}</article>` : ''}
      ${r.feelLines.length ? `<article class="card"><h3>꿈속 감정의 의미</h3>${r.feelLines.slice(0, 4).map(([f, l]) => `<p class="dbody"><b>${esc(f)}</b> ${esc(l)}</p>`).join('')}</article>` : ''}
      ${r.context.length ? `<article class="card"><h3>요즘 내 상황과의 연결점</h3>${r.context.map((c) => `<p class="dbody">${esc(c)}</p>`).join('')}</article>` : ''}
      <article class="card"><h3>오늘 실천할 한 가지</h3><p class="dbody">${esc(r.action)}</p><h3>나에게 던지는 질문</h3><p class="dbody">${esc(r.ask)}</p></article>
      <article class="card"><p class="note">무료 풀이는 꿈 내용에서 주요 장면과 상징을 찾아 해석하는 방식이에요. 자세한 풀이에서는 꿈의 세부 내용과 내 사주의 최근 흐름까지 함께 살펴봐요. 꿈은 미래를 정하기보다 마음 상태를 비추는 거울이에요. 재미와 참고용이에요.</p></article>`
  }
  const ai = document.getElementById('drai') as HTMLButtonElement | null
  if (ai) ai.onclick = async () => {
    const i = input()
    if (i.dream.length < 20) { msg.textContent = '꿈 내용을 20자 이상 적어 주세요.'; return }
    if (looksSensitive(all())) { showSensitive(root, true); msg.textContent = '전화번호나 이메일로 보이는 내용이 있어요. 지우고 다시 시도해 주세요.'; return }
    if (!aiConsentOk(root)) { msg.textContent = '풀이를 받으려면 위의 동의 칸을 체크해 주세요.'; return }
    const tk = rpTicket()
    if (!tk) { msg.textContent = '사용할 수 있는 질문권이 없어요.'; return }
    let chart = ''
    const pr = loadProfile()
    if (pr && (document.getElementById('drchart') as HTMLInputElement | null)?.checked) {
      try { const r = resultOf(pr); chart = chartText({ label: '나', placeName: pr.place, result: r }) + '\n' + analysisText(analyze(r)).slice(0, 2500) } catch { chart = '' }
    }
    ai.disabled = true; msg.textContent = '꿈의 의미를 풀이하는 중… 1분 정도 걸릴 수 있어요.'
    try {
      const res = await fetch('/api/dream', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tk}` }, body: JSON.stringify({ ...i, chart }) })
      const j = await res.json() as { mode?: string; text?: string; reason?: string }
      if (j.mode === 'ai' && j.text) {
        try { localStorage.removeItem('fb-saju-ticket') } catch { /* 사용한 질문권은 지운다 */ }
        msg.textContent = ''
        out.innerHTML = `<article class="rcard rp">${mdLite(j.text)}</article><article class="card"><p class="note">AI가 작성한 풀이예요. 꿈은 미래를 정하기보다 마음과 상황을 비추는 거울이에요. 재미와 참고용이에요.</p></article>`
      } else msg.textContent = '풀이를 받지 못했어요. 질문권은 그대로예요. 잠시 후 다시 시도해 주세요.'
    } catch { msg.textContent = '연결이 원활하지 않아요. 질문권은 그대로예요. 다시 시도해 주세요.' }
    ai.disabled = false
  }
}

function konameHtml(): string {
  const ko = lang === 'ko'
  return `<section class="card tg"><h2>${ko ? '내 한국 이름 만들기' : 'Get Your Korean Name'}</h2>
    <p class="meta">${ko ? '외국인 친구의 이름을 입력하면 한국 이름을 만들어 줘요. 친구에게 선물해 보세요!' : 'Type your name and get a Korean name with a meaning behind it — just for fun.'}</p>
    <label class="lbl" for="knn">${ko ? '이름 (영문)' : 'Your name (English letters)'}</label>
    <input id="knn" maxlength="30" placeholder="e.g. Emily" autocomplete="off">
    <label class="lbl" for="knb">${ko ? '생년월일 (선택) — 사주에 필요한 기운 반영' : 'Birth date (optional): matches the name to what your birth chart needs'}</label>
    <input id="knb" type="date" min="1920-01-01" max="2030-12-31" autocomplete="off">
    <p class="lbl">${ko ? '원하는 이름 분위기' : 'Style'}</p>
    <div class="chips" id="kng"><label class="chip"><input type="radio" name="kg" value="F"> ${ko ? '여성스러운 느낌' : 'Feminine'}</label><label class="chip"><input type="radio" name="kg" value="M"> ${ko ? '남성스러운 느낌' : 'Masculine'}</label><label class="chip"><input type="radio" name="kg" value="N" checked> ${ko ? '상관없음' : 'Any'}</label></div>
    <button class="go" id="kngo" type="button">${ko ? '한국 이름 만들기' : 'Make my Korean name'}</button></section>
  <section id="knout"></section>`
}
function initKoname() {
  let variant = 0
  const out = document.getElementById('knout')!
  const make = () => {
    const nm = (document.getElementById('knn') as HTMLInputElement).value.trim()
    const g = (document.querySelector('input[name=kg]:checked') as HTMLInputElement)?.value as Gender
    // 생년월일을 넣으면 내 사주에 필요한 오행(용신·희신)에 맞는 글자를 우선 고른다(시간은 몰라도 됨)
    const bd = (document.getElementById('knb') as HTMLInputElement | null)?.value
    let need: Array<'木' | '火' | '土' | '金' | '水'> = []
    let needTxt = ''
    if (bd && /^\d{4}-\d{2}-\d{2}$/.test(bd)) {
      try {
        const [by, bm, bdd] = bd.split('-').map(Number)
        const a = analyze(resultOf({ y: by, m: bm, d: bdd, hh: 12, mm: 0, gender: g === 'M' ? 'M' : 'F', unk: true, lat: SEOUL.lat, lon: SEOUL.lon, place: '' }))
        const W = { tree: '木', fire: '火', earth: '土', metal: '金', water: '水' } as const
        const NM = { tree: ['Wood', '목'], fire: ['Fire', '화'], earth: ['Earth', '토'], metal: ['Metal', '금'], water: ['Water', '수'] } as const
        need = [W[a.yongsin.primary], W[a.yongsin.heesin]]
        needTxt = lang === 'ko' ? `내 사주에 필요한 ${NM[a.yongsin.primary][1]}·${NM[a.yongsin.heesin][1]} 기운의 글자를 우선 골랐어요.` : `Characters were chosen to favor ${NM[a.yongsin.primary][0]} and ${NM[a.yongsin.heesin][0]}, the energies your birth chart needs.`
      } catch { need = [] }
    }
    const k = makeKoName(nm, g || 'N', variant, need)
    if (!k) { out.innerHTML = `<article class="card"><p>${lang === 'ko' ? '영문 이름을 2글자 이상 입력해 주세요.' : 'Please type at least 2 English letters.'}</p></article>`; return }
    const share = `${nm} → ${k.full} (${k.rom})\n${k.story[0]}\n#용용사주`
    out.innerHTML = `<article class="card ic"><p class="meta">${esc(nm)}</p>
      <h2 class="kbig">${esc(k.full)}</h2><p class="icn">${esc(k.rom)}</p>
      <ul class="rs"><li><b>${esc(k.family)}</b> — ${esc(k.surnameGloss[0])}${lang === 'ko' ? ` (${esc(k.surnameGloss[1])})` : ''}</li>
      ${k.parts.map((p) => `<li><b>${esc(p.h)}</b> ${esc(p.r)} — ${esc(lang === 'ko' ? p.ko : p.en)}</li>`).join('')}</ul>
      <p class="dbody">${esc(k.story[1])}</p>${needTxt ? `<p class="meta">${esc(needTxt)}</p>` : ''}
      <div class="trbtns"><button class="go" id="knshare" type="button">${lang === 'ko' ? '복사해서 공유하기' : 'Copy to share'}</button><button class="go ghost" id="knagain" type="button">${lang === 'ko' ? '다른 이름 만들기' : 'Try another'}</button></div>
      <p class="note" id="knmsg" role="status"></p>
      <p class="note">${lang === 'ko' ? '재미로 만든 이름이에요. 글자의 뜻은 흔히 쓰이는 한자 하나를 기준으로 소개한 예시예요.' : 'Just for fun. Meanings are examples based on one commonly used Hanja for each syllable.'}</p></article>`
    document.getElementById('knagain')!.onclick = () => { variant++; make() }
    document.getElementById('knshare')!.onclick = async () => {
      const m = document.getElementById('knmsg')!
      try { if (navigator.share) { await navigator.share({ text: share }); return } } catch { /* 취소하면 복사로 */ }
      try { await navigator.clipboard.writeText(share); m.textContent = lang === 'ko' ? '복사했어요!' : 'Copied!' } catch { m.textContent = share }
    }
  }
  ;(document.getElementById('kngo') as HTMLButtonElement).onclick = () => { variant = 0; make() }
}

let examDate = (() => { const t0 = new Date(); const iso = `${t0.getFullYear()}-${String(t0.getMonth() + 1).padStart(2, '0')}-${String(t0.getDate()).padStart(2, '0')}`; return iso <= EXAM_DATE ? EXAM_DATE : iso })()
function showExam() {
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const a = analyze(r)
  const [ey, em, ed] = examDate.split('-').map(Number)
  const day = new Date(ey, em - 1, ed)
  const t0 = new Date(); const today = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate())
  const dday = Math.round((day.getTime() - today.getTime()) / 86400000)
  const f = dailyFortune(r, a, day)
  const bef = [3, 2, 1].map((n) => dailyFortune(r, a, new Date(ey, em - 1, ed - n)))
  const v = composeExam(f, bef, dday, lang)
  const dfmt = (s: string) => { const [yy, mm, dd] = s.split('-').map(Number); return new Date(yy, mm - 1, dd).toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', { month: 'long', day: 'numeric', weekday: 'short' }) }
  out.innerHTML = `
  <article class="card daily">
    <div class="dnav"><div class="dtitle"><b>${esc(v.title)}</b><span>${esc(v.dday)}</span></div></div>
    <label class="field"><span>${esc(v.pickDate)}</span><input type="date" id="exdate" value="${esc(examDate)}"></label>
    <p class="meta">${esc(dfmt(examDate))}${examDate === EXAM_DATE ? ' · ' + esc(v.examName) : ''}</p>
    <div class="hero"><div class="stars" role="img" aria-label="${v.stars}/5">${starRow(v.stars)}</div><div class="slabel">${esc(v.label)}</div></div>
    <h2 class="dh">${esc(v.headline)}</h2>
    <p class="dbody">${esc(v.body)}</p>
    <p class="dbody">${esc(v.tierLine)}</p>
    ${v.event ? `<p class="devent">${esc(v.event)}</p>` : ''}
    <h3>${esc(v.beforeT)}</h3>
    <div class="exbefore">${v.before.map((b) => `<div><b>${esc(dfmt(b.date))}</b><span class="stars">${starRow(b.stars)}</span><em>${esc(b.line)}</em></div>`).join('')}</div>
    <h3>${esc(v.luckyT)}</h3>
    <div class="lucky">${v.lucky.map((i) => `<div><span>${esc(i.label)}</span><b>${esc(i.value)}</b></div>`).join('')}</div>
    <p class="meta">${esc(v.luckyNote)}</p>
    <h3>${esc(v.checkT)}</h3>
    <ul class="tips">${v.check.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <p class="note">${esc(v.note)}</p>
  </article>
  ${lang === 'ko' ? chapHtml(examChapters(r, a)) : ''}
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  document.getElementById('exdate')!.onchange = (e) => { const val = (e.target as HTMLInputElement).value; if (val) { examDate = val; showExam() } }
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}

const KID_TOPICS = ['kid', 'kidguide', 'gifted', 'univ', 'study', 'parent']
function showTopic(key: TopicKey) {
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const meta = TOPICS.find((m) => m.go === key)!
  const who = key === 'parent' ? '<p class="note">부모님의 생년월일로 보세요. 메뉴 상세 화면의 “다른 사람 사주로 보기”에서 부모님을 고를 수 있어요.</p>' : KID_TOPICS.includes(key) && key !== 'univ' && key !== 'study' ? '<p class="note">아이의 생년월일로 보세요. 메뉴 상세 화면의 “다른 사람 사주로 보기”에서 아이를 고를 수 있어요.</p>' : ''
  out.innerHTML = `<article class="card yr"><h2>${esc(meta.name)}</h2><p class="dbody"><b>${esc(meta.hook)}</b></p>${who}${key === 'love' ? nowPicker(['rel']) : ''}</article>
  ${chapHtml(topicChapters(key, r, analyze(r), new Date(), loadNow().rel))}
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
  bindNow(() => showTopic(key))
}
function showPet() {
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const y0 = new Date().getFullYear()
  out.innerHTML = `<article class="card yr"><h2>반려동물 찰떡궁합</h2><p class="dbody"><b>우리 집 아이와 나, 얼마나 잘 맞을까요? 아이 정보를 골라 주세요.</b></p>
  <div class="row"><label class="lbl" for="pk">동물 종류</label><select id="pk">${PETS.map((p) => `<option>${esc(p.k)}</option>`).join('')}</select></div>
  <div class="row"><label class="lbl" for="pn">이름 (선택)</label><input id="pn" maxlength="10" placeholder="예: 콩이"></div>
  <div class="row"><label class="lbl" for="py">태어난 해 (선택, 알면 띠 궁합까지)</label><input id="py" inputmode="numeric" maxlength="4" placeholder="${y0 - 3}"></div>
  <div class="row"><button class="go" type="button" id="pgo">궁합 보기</button></div></article><section id="pout" aria-live="polite"></section>`
  document.getElementById('pgo')!.onclick = () => {
    const k = (document.getElementById('pk') as HTMLSelectElement).value
    const n = (document.getElementById('pn') as HTMLInputElement).value.trim()
    const yv = Number((document.getElementById('py') as HTMLInputElement).value)
    const yy = yv >= 1990 && yv <= y0 ? yv : undefined
    const pe = document.getElementById('pout')!
    pe.innerHTML = chapHtml(petChapters(r, analyze(r), k, n, yy))
    pe.scrollIntoView({ behavior: 'smooth' })
  }
}
function showCrewMap() {
  const out = document.getElementById('out')!
  showCrew({
    out, me: loadProfile()!, friends: loadFriends, save: storeFriends,
    resultOf, esc, lat: SEOUL.lat, lon: SEOUL.lon, go: (g) => startService(g as Mode),
  })
}
function showWealth() {
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  out.innerHTML = `<article class="card yr"><h2>재물·직업 풀이</h2><p class="dbody"><b>돈 앞에서 나오는 버릇, 새는 자리, 움직일 달까지</b></p>${nowPicker(['job'])}</article>
  ${chapHtml(wealthChapters(r, analyze(r), new Date(), loadNow().job))}
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
  bindNow(showWealth)
}

/** 장별 풀이를 앱처럼: 위쪽 목차 칩(누르면 이동) + 번호 배지 카드 + 첫 문장 강조 + 목록 */
let chapSeq = 0
function chapHtml(chs: { no: string; title: string; paras: string[]; list?: string[] }[]): string {
  const id = 'ch' + (++chapSeq) + '-'
  const nav = `<nav class="chnav" aria-label="목차">${chs.map((c) => `<a href="#${id}${c.no}" data-chj="${id}${c.no}"><i>${c.no}</i>${esc(c.title.replace(/^\d{4}년\s*/, ''))}</a>`).join('')}</nav>`
  const cards = chs.map((c) => `<article class="rcard chap" id="${id}${c.no}"><h3><i>${c.no}</i>${esc(c.title)}</h3>${c.paras.length ? `<p class="lead">${esc(c.paras[0])}</p>` : ''}${c.paras.slice(1).map((p) => `<p>${esc(p)}</p>`).join('')}${c.list ? `<ul class="chlist">${c.list.map((l) => { const m = l.match(/^([^:]{1,16}):\s*(.+)$/); return m ? `<li><b>${esc(m[1])}</b><span>${esc(m[2])}</span></li>` : `<li><span>${esc(l)}</span></li>` }).join('')}</ul>` : ''}</article>`).join('')
  return nav + cards
}
document.addEventListener('click', (e) => { const a = (e.target as HTMLElement).closest('[data-chj]') as HTMLElement | null; if (a) { e.preventDefault(); document.getElementById(a.dataset.chj!)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) } })

function showPick() {
  const x = t()
  const pr = loadProfile()!
  const out = document.getElementById('out')!
  const r = resultOf(pr)
  const v = composePick(pickCalc(r, analyze(r)), r, lang)
  const row = (p: (typeof v.best)[number]) => `<article class="rcard pk ${p.tier}"><div class="yh"><b>${esc(p.title)}</b><span class="yk">${esc(p.tag)}</span></div><p>${esc(p.line)}</p></article>`
  out.innerHTML = `
  <article class="card yr"><h2>${esc(v.title)}</h2><p class="dbody"><b>${esc(v.summary)}</b></p><p class="dbody">${esc(v.you)}</p></article>
  <article class="card"><h2>${esc(v.bestT)}</h2></article>
  ${v.best.length ? v.best.map(row).join('') : `<p class="note">${esc(v.none)}</p>`}
  <article class="card"><h2>${esc(v.careT)}</h2></article>
  ${v.care.length ? v.care.map(row).join('') : `<p class="note">${esc(v.none)}</p>`}
  ${lang === 'ko' ? chapHtml(loveChapters(r, analyze(r), new Date(), loadNow().rel)) : ''}
  <p class="note">${esc(v.note)}</p>
  <button class="go" type="button" data-mode="match">${esc(v.toMatch)}</button>
  <p class="mine">${esc(pr.y + '.' + pr.m + '.' + pr.d)} · ${esc(pr.place)} <button type="button" id="reset" class="linkbtn">${x.change}</button></p>`
  out.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode as Mode; window.scrollTo(0, 0); render() }))
  document.getElementById('reset')!.onclick = () => { clearProfile(); render() }
}

/** 캐릭터 이미지 자리: public/char/<키>.png 가 있으면 한자 타일 위에 덮고, 없으면 그대로 둔다. */
const chImg = (key: string) => `<img class="chr" src="/char/${key}.png" alt="" loading="lazy" onerror="this.remove()">`

const NAV_ICON: Record<string, string> = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  menu: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
  ask: '<path d="M4 5h16v11H9l-5 4z"/>',
  solo: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  shop: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M3 9h18v-3H3zM12 6c-3 0-4-3-2-3s2 3 2 3zM12 6c3 0 4-3 2-3s-2 3-2 3z"/>',
}
const navIcon = (m: string) => `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICON[m] ?? NAV_ICON.menu}</svg>`
function navHtml(): string {
  const x = t()
  const ko = lang === 'ko'
  const items: [Mode, string, string][] = ko
    ? [['home', '家', '홈'], ['menu', '運', '전체 운세'], ['ask', '問', '용용이 상담'], ['solo', '命', '내 사주'], ['shop', '福', '혜택']]
    : [['home', '家', x.home], ['today', '運', x.today], ['ask', '問', x.ask], ['solo', '命', x.solo], ['shop', '籤', x.shop]]
  const onMenu = ko && !items.some(([m]) => m === mode) && (PROFILE_MODES.includes(mode) || mode === 'detail' || mode === 'tarot' || mode === 'dream' || mode === 'match' || mode === 'koname' || mode === 'taegil' || mode === 'name')
  return `<nav class="bnav" aria-label="menu">${items.map(([m, hj, label]) => `<button type="button" data-mode="${m}" class="${mode === m || (m === 'menu' && onMenu) ? 'on' : ''}" ${mode === m ? 'aria-current="page"' : ''}><span class="hj">${navIcon(m)}</span>${esc(label)}</button>`).join('')}</nav>`
}


type Svc = { go: Mode; hj: string; name: string; desc: string; price: string; cats: string[]; tag?: string; pts?: string[]; who?: string }
const KO_CATS = ['전체', '무료', '오늘·올해', '연애·결혼', '친구·관계', '직업·시험·고민', '가족·아이', '나를 알아보기', '재미·타로']
/** 탭 하나에 서비스가 들어가는지 — '무료' 탭은 가격이 무료인 것만 */
const inCat = (v: { cats: string[]; price: string }, c: string): boolean => c === '전체' || (c === '무료' ? v.price === '무료' : v.cats.includes(c))
const KO_SVC: Svc[] = [
  { pts: ['매일 보는 애정·재물·직장·건강 점수', '아침·점심·저녁의 좋은 시기와 쉬어 갈 때', '내 사주와 오늘의 합·충 관계 풀이'], who: '매일 아침 하루 계획을 세울 때', go: 'today', hj: '運', name: '오늘의 운세', desc: '애정·재물·직장·건강 점수와 시간대별 흐름', price: '무료', cats: ['오늘·미래'], tag: 'HOT' },
  { pts: ['사주 여덟 글자와 오행 분포 한눈에 보기', '타고난 성향과 강점·약점 풀이', '어려운 사주 용어를 쉽게 설명'], who: '내 사주를 처음 보는 분께 추천', go: 'solo', hj: '命', name: '내 사주 (무료 풀이)', desc: '사주 여덟 글자와 타고난 성향 풀이', price: '무료', cats: ['나를 알아보기'] },
  { pts: ['내 사주에 맞춘 고민 풀이', '직장·연애·돈·이직 고민과 좋은 시기', '질문권으로 이용하기'], who: '중요한 결정을 앞둔 분께 추천', go: 'ask', hj: '問', name: '고민 상담', desc: '고민에 맞는 좋은 시기 찾기', price: '베타 무료', cats: ['고민·좋은 시기'] },
  { go: 'exam', hj: '試', name: '시험 날 사주', desc: '수능·자격시험 날 컨디션과 마음가짐', price: '베타 무료', cats: ['고민·좋은 시기'] },
  { pts: ['올해 월별 운세 그래프와 풀이', '기회가 오는 달과 쉬어 갈 달', '남은 달 중 좋은 시기 찾기'], who: '올해 남은 기간을 계획하는 분', go: 'year', hj: '歲', name: '올해 흐름 (월별)', desc: '월별 기회와 쉬어 갈 시기', price: '베타 무료', cats: ['오늘·미래'] },
  { pts: ['올해 생기기 쉬운 일과 대처법', '달마다 오르내리는 그래프', '나이에 맞춘 돈·건강·가족·사랑 풀이'], who: '올해 나에게 무슨 일이 생길지 궁금한 분', go: 'newyear', hj: '歲', name: '2027 신년운세', desc: '올해 나에게 생길 일 미리 보기', price: '베타 무료', cats: ['오늘·미래'], tag: 'NEW' },
  { pts: ['토정비결 원전 기반 올해 총운과 12개월 풀이', '월별 길흉과 주의할 점', '전통 방식으로 보는 참고용 풀이'], who: '매년 토정비결을 챙겨 보는 분', go: 'tojeong', hj: '卦', name: '토정비결', desc: '전통 방식으로 보는 올해 총운·12개월', price: '베타 무료', cats: ['오늘·미래'], tag: 'NEW' },
  { pts: ['두 사주로 보는 끌림과 갈등의 이유', '궁합 점수와 서로 맞춰 가는 방법', '연애·결혼·동료 관계 풀이'], who: '썸·연애·결혼을 앞둔 분', go: 'match', hj: '緣', name: '두 사람의 궁합', desc: '서로 끌리는 이유와 부딪히는 부분', price: '베타 무료', cats: ['연애·궁합'], tag: 'NEW' },
  { pts: ['내 사주와 잘 맞는 사람의 특징', '끌리는 유형과 오래 함께할 유형', '연애 상대를 찾을 때 참고'], who: '나와 잘 맞는 사람이 궁금한 분', go: 'pick', hj: '合', name: '나와 잘 맞는 사주', desc: '나와 잘 맞는 사람의 특징', price: '베타 무료', cats: ['연애·궁합'] },
  { go: 'mbti', hj: '性', name: '내 사주와 잘 맞는 MBTI', desc: '사주로 보는 나와 어울리는 성향', price: '무료', cats: ['나를 알아보기', '연애·궁합'] },
  { go: 'wealth', hj: '財', name: '재물·직업 풀이', desc: '어울리는 일과 돈의 흐름', price: '베타 무료', cats: ['고민·좋은 시기'] },
  { pts: ['12단계 평생 사주 종합 리포트', '원국·대운·세운과 돈·직업·연애·결혼·건강 풀이', '어려운 사주 용어도 쉽게 풀이'], who: '인생 전체의 흐름을 깊이 보고 싶은 분', go: 'report', hj: '書', name: '종합 풀이 리포트', desc: '12단계 평생 사주', price: '준비 중', cats: ['나를 알아보기'] },
  { pts: ['꿈 내용에 담긴 의미 풀이', '자주 등장하는 꿈속 상징 찾기', '재미와 참고용 풀이'], who: '어젯밤 꿈이 궁금한 분', go: 'dream', hj: '夢', name: '꿈해몽', desc: '꿈 내용에 맞춘 풀이', price: '무료', cats: ['재미로 보기'] },
  { go: 'tarot', hj: '🂠', name: '타로', desc: '오늘의 카드 3장 뽑기', price: '무료', cats: ['재미로 보기'] },
  { go: 'astro', hj: '☉', name: '별자리 출생 차트', desc: '서양 점성술로 보는 나', price: '무료', cats: ['나를 알아보기'] },
  { go: 'face', hj: '相', name: '관상 (사진으로 보기)', desc: '정면 사진 1장으로 기기 안에서만 분석', price: '베타 무료', cats: ['나를 알아보기'], tag: 'NEW' },
  { go: 'hand', hj: '手', name: '손 모양 관상', desc: '손 모양으로 보는 성향', price: '무료', cats: ['나를 알아보기'] },
  { pts: ['내 사주를 바탕으로 지나온 해를 살펴봐요.', '10년 단위의 흐름이 바뀐 해와 일이 몰렸을 가능성이 있는 해를 먼저 살펴봐요.', '풀이가 맞았는지 선택하면 일치 여부를 기록해요.'], who: '지나온 시기의 사주 흐름이 궁금한 분', go: 'past', hj: '過', name: '지나온 해 돌아보기', desc: '내 사주로 보는 지난 10여 년', price: '무료', cats: ['나를 알아보기'], tag: 'NEW' },
  { go: 'iching', hj: '易', name: '주역으로 보는 오늘의 한 괘', desc: '64괘로 보는 오늘의 흐름', price: '무료', cats: ['오늘·미래', '재미로 보기'] },
  { go: 'gusung', hj: '星', name: '구성기학', desc: '본명성과 좋은 방위', price: '무료', cats: ['고민·좋은 시기'] },
  { go: 'name', hj: '名', name: '이름 풀이·작명 비교', desc: '이름에 담긴 글자의 기운 풀이', price: '무료', cats: ['나를 알아보기'] },
  { go: 'koname', hj: '韓', name: '내 한국 이름 만들기', desc: '외국인 친구에게도 추천', price: '무료', cats: ['재미로 보기'] },
  { pts: ['이사·결혼·개업·계약에 좋은 날 고르기', '내 사주에 맞는 날 먼저 보기', '피해야 할 날짜 안내'], who: '중요한 일의 날짜를 정해야 하는 분', go: 'taegil', hj: '擇', name: '택일(좋은 날 고르기)', desc: '이사·결혼·개업에 좋은 날', price: '무료', cats: ['고민·좋은 시기'] },
]
{
  const CAT_MAP: Record<string, string> = { '오늘·미래': '운세', '나를 알아보기': '내 사주', '연애·궁합': '연애·결혼', '고민·좋은 시기': '직업·고민', '재미로 보기': '타로·재미' }
  const CAT_OVR: Record<string, string[]> = { exam: ['시험·학업'], taegil: ['운세'], gusung: ['운세'], ask: ['직업·고민'], wealth: ['직업·고민'], iching: ['운세', '타로·재미'], mbti: ['연애·결혼', '내 사주'] }
  const NAME_OVR: Record<string, [string, string?]> = { match: ['궁합 보기', '서로 끌리는 이유와 부딪히는 부분'], exam: ['시험 당일 운세', '시험 날의 컨디션과 마음가짐'], pick: ['잘 맞는 사람 찾기', '나와 잘 맞는 사람의 특징'], taegil: ['좋은 날 고르기', '이사·결혼·개업에 좋은 날'] }
  KO_SVC.forEach((v) => {
    v.cats = CAT_OVR[v.go] ?? v.cats.map((c) => CAT_MAP[c] ?? c)
    const o = NAME_OVR[v.go]; if (o) { v.name = o[0]; if (o[1]) v.desc = o[1] }
  })
  for (const tp of TOPICS) {
    if (tp.go === 'match') continue
    KO_SVC.push({ go: tp.go as Mode, hj: tp.hj, name: tp.name, desc: tp.desc, price: '베타 무료', cats: tp.cats, tag: tp.tag, pts: tp.pts, who: tp.who })
    TOC[tp.go] = { hook: tp.hook, gives: tp.gives, chapters: tp.gives.map((g, i) => [g, tp.pts[i] ? [tp.pts[i]] : []] as [string, string[]]) }
  }
  KO_SVC.push(
    { go: 'friend' as Mode, hj: '友', name: '친구 찰떡궁합', desc: '내 친구와 나, 얼마나 잘 맞을까', price: '베타 무료', cats: ['친구·관계'], tag: 'NEW', pts: ['친구 궁합 점수', '같이 있으면 좋은 점과 부딪히는 순간', '오래 가는 사이가 되는 법'], who: '친구와 얼마나 잘 맞는지 궁금한 분' },
    { go: 'crew' as Mode, hj: '緣', name: '우리 무리 지도', desc: '내 친구들 속 나의 역할, 누가 내 부족한 기운을 채워줄까', price: '무료', cats: ['친구·관계'], tag: 'NEW', pts: ['친구가 채워주는 기운과 귀인 Lv', '리더·광대·탱커… 무리 속 내 역할', '친구가 늘수록 열리는 무리 분석'], who: '친구들 사이에서 나는 어떤 사람인지 궁금한 분' },
    { go: 'fight' as Mode, hj: '怒', name: '싸운 내 친구, 도대체 왜 이럴까', desc: '그 친구가 왜 그랬는지, 사주로 근거부터', price: '베타 무료', cats: ['친구·관계'], tag: 'NEW', pts: ['싸운 이유를 사주 근거로 짚기', '그 친구가 지금 속으로 하는 생각', '내가 먼저 돌아볼 것'], who: '친구와 싸우고 마음이 불편한 분' },
    { go: 'makeup' as Mode, hj: '和', name: '싸운 친구와 화해하려면', desc: '연락할 때와 첫 마디, 마음 여는 행동', price: '베타 무료', cats: ['친구·관계'], tag: 'NEW', pts: ['연락하기 좋은 때와 시간대', '그 친구에게 통하는 첫 마디', '마음을 여는 작은 행동'], who: '먼저 풀고 싶은데 어떻게 할지 모르겠는 분' },
    { go: 'bf' as Mode, hj: '男', name: '내 남자친구는 왜 그럴까', desc: '그 사람이 그렇게 행동하는 이유와 속마음', price: '베타 무료', cats: ['연애·결혼'], tag: 'NEW', pts: ['연애할 때 나오는 행동의 이유', '겉과 다른 속마음', '마음을 얻는 말과 행동'], who: '남자친구의 마음이 궁금한 분' },
    { go: 'gf' as Mode, hj: '女', name: '내 여자친구는 왜 그럴까', desc: '그 사람이 그렇게 행동하는 이유와 속마음', price: '베타 무료', cats: ['연애·결혼'], tag: 'NEW', pts: ['연애할 때 나오는 행동의 이유', '겉과 다른 속마음', '마음을 얻는 말과 행동'], who: '여자친구의 마음이 궁금한 분' },
    { go: 'betray' as Mode, hj: '信', name: '배신자 사주', desc: '이 사람, 믿어도 될까? 틀어지기 쉬운 지점', price: '베타 무료', cats: ['친구·관계'], tag: 'NEW', pts: ['믿음 점검 한눈에 보기', '돈·약속에서 틀어지기 쉬운 지점', '믿을 수 있는 신호와 지키는 법'], who: '친구·동료와 선을 어디까지 둘지 고민인 분' },
    { go: 'pet' as Mode, hj: '寵', name: '반려동물 찰떡궁합', desc: '우리 집 아이와 나의 궁합 점수', price: '베타 무료', cats: ['반려동물'], tag: 'NEW', pts: ['나와 반려동물의 궁합 점수', '내 사주에 맞는 동물', '서로에게 힘이 되는 점'], who: '반려동물과 잘 맞는지 궁금한 분' },
  )
  TOC['friend'] = { hook: '친구와 나의 사주를 나란히 놓고 얼마나 찰떡인지 봐요.', gives: ['궁합 점수', '좋은 점', '부딪히는 순간', '오래 가는 법'], chapters: [['궁합 점수', []], ['좋은 점', []], ['부딪히는 순간', []], ['오래 가는 법', []]] }
  TOC['crew'] = { hook: '친구를 넣을수록 지도가 자라요. 내 부족한 기운을 채워주는 사람과 무리 속 내 역할을 봐요.', gives: ['귀인 Lv', '무리 속 역할', '무리 한줄평', '한 방 분석'], chapters: [['귀인 Lv', []], ['무리 속 역할', []], ['무리 한줄평', []], ['한 방 분석', []]] }
  TOC['fight'] = { hook: '싸운 친구의 속마음을 사주 근거로 짚어봐요.', gives: ['친구 성향', '싸운 이유', '속으로 하는 생각', '내가 돌아볼 것'], chapters: [['친구 성향', []], ['싸운 이유', []], ['속으로 하는 생각', []], ['내가 돌아볼 것', []]] }
  TOC['makeup'] = { hook: '화해할 때와 첫 마디, 마음 여는 행동을 알려드려요.', gives: ['화해 가능성', '연락할 때', '첫 마디', '마음 여는 행동'], chapters: [['화해 가능성', []], ['연락할 때', []], ['첫 마디', []], ['마음 여는 행동', []]] }
  TOC['bf'] = { hook: '그 사람이 왜 그렇게 행동하는지 사주로 읽어드려요.', gives: ['한 줄 성향', '연애 행동', '속마음', '궁합', '처방'], chapters: [['한 줄 성향', []], ['연애 행동', []], ['속마음', []], ['궁합', []], ['처방', []]] }
  TOC['gf'] = { hook: '그 사람이 왜 그렇게 행동하는지 사주로 읽어드려요.', gives: ['한 줄 성향', '연애 행동', '속마음', '궁합', '처방'], chapters: [['한 줄 성향', []], ['연애 행동', []], ['속마음', []], ['궁합', []], ['처방', []]] }
  TOC['betray'] = { hook: '믿어도 될까 싶은 사람과 틀어지기 쉬운 지점을 재미로 점검해 봐요.', gives: ['믿음 점검', '틀어지는 지점', '믿을 수 있는 신호', '지키는 방법'], chapters: [['믿음 점검', []], ['틀어지는 지점', []], ['믿을 수 있는 신호', []], ['지키는 방법', []]] }
  TOC['pet'] = { hook: '반려동물과 나의 궁합 점수와, 내 사주에 맞는 동물을 알려 드려요.', gives: ['궁합 점수', '반려동물의 기질', '서로에게 힘이 되는 점', '어울리는 동물'], chapters: [['궁합 점수', []], ['반려동물의 기질', []], ['서로에게 힘이 되는 점', []], ['어울리는 동물', []]] }
  KO_SVC.push({ go: 'pregday', hj: '祈', name: '임신 길일', desc: '아이를 기다리며 마음을 모으는 좋은 날', price: '무료', cats: ['가족·아이'], tag: 'NEW', pts: ['옛 책력으로 고른 좋은 날', '내 띠와 맞는 날 먼저 보기', '병원 일정이나 배란일과는 별개인 전통 참고'], who: '아이를 기다리며 좋은 날을 챙기고 싶은 분' })
  TOC['pregday'] = { hook: '아이를 기다리는 마음을 모으고 싶은 날, 옛 책력이 말하는 좋은 날을 골라 드려요. 의학적 시기와는 별개예요.', gives: ['좋은 날 후보', '피할 날', '내 띠와의 궁합'], chapters: [['좋은 날 후보', []], ['피하면 좋은 날', []], ['내 띠와 맞는 날', []]] }
  /* 새 대분류로 한 번에 정리(서비스 키 기준). 목록에 없는 서비스는 예전 이름을 새 이름으로 옮긴다 */
  const NEW_CAT: Record<string, string[]> = {
    today: ['오늘·올해'], year: ['오늘·올해'], newyear: ['오늘·올해'], tojeong: ['오늘·올해'], iching: ['오늘·올해', '재미·타로'], taegil: ['오늘·올해'], gusung: ['오늘·올해'], past: ['오늘·올해'],
    match: ['연애·결혼'], pick: ['연애·결혼'], mbti: ['연애·결혼', '나를 알아보기'], some: ['연애·결혼'], love: ['연애·결혼'], charm: ['연애·결혼'], escape: ['연애·결혼'], marry: ['연애·결혼'], bf: ['연애·결혼'], gf: ['연애·결혼'],
    friend: ['친구·관계'], crew: ['친구·관계'], fight: ['친구·관계'], makeup: ['친구·관계'], betray: ['친구·관계'],
    ask: ['직업·시험·고민'], wealth: ['직업·시험·고민'], exam: ['직업·시험·고민'], univ: ['직업·시험·고민'], study: ['직업·시험·고민'],
    kid: ['가족·아이'], kidguide: ['가족·아이'], gifted: ['가족·아이'], preg: ['가족·아이'], samsin: ['가족·아이'], parent: ['가족·아이'], pregday: ['가족·아이'], pet: ['가족·아이'],
    solo: ['나를 알아보기'], report: ['나를 알아보기'], astro: ['나를 알아보기'], face: ['나를 알아보기'], hand: ['나를 알아보기'], name: ['나를 알아보기'],
    tarot: ['재미·타로'], dream: ['재미·타로'], koname: ['재미·타로'],
  }
  const OLD_TO_NEW: Record<string, string> = { '운세': '오늘·올해', '시험·학업': '직업·시험·고민', '직업·고민': '직업·시험·고민', '반려동물': '가족·아이', '내 사주': '나를 알아보기', '타로·재미': '재미·타로' }
  KO_SVC.forEach((v) => { v.cats = NEW_CAT[v.go as string] ?? [...new Set(v.cats.map((c) => OLD_TO_NEW[c] ?? c))] })
  const order = KO_CATS.slice(2)
  KO_SVC.sort((a, b) => order.indexOf(a.cats[0]) - order.indexOf(b.cats[0]))
}

import { zxImg, POSE, animalOfYear, ZX_ANIMALS } from './zx'
const myAnimal = (g: string) => { const p = loadProfile(); return p ? animalOfYear(p.y) : ZX_ANIMALS[[...g].reduce((a, c) => a + c.charCodeAt(0), 0) % 12] }
let detailGo: Mode = 'today'
function openDetail(g: Mode) { detailGo = g; mode = 'detail'; window.scrollTo(0, 0); render(); showIntro(g) }
/** 메뉴를 누르면 잠깐 뜨는 소개 애니메이션: 캐릭터가 튀어 오르고 제공 항목이 차례로 나타난다. */
function showIntro(g: Mode) {
  const sv = KO_SVC.find((v) => v.go === g); const t = TOC[g]
  if (!sv || !t || lang !== 'ko') return
  document.getElementById('introov')?.remove()
  document.body.insertAdjacentHTML('beforeend', `<div class="introov" id="introov" role="dialog" aria-label="${esc(sv.name)} 소개"><div class="introin"><div class="introch"><span class="ihj">${sv.hj}</span>${zxImg(myAnimal(g), POSE[g] || 'happy', 'chr')}</div><p class="introt">${esc(sv.name)}</p><p class="introsub">풀이 목차</p><ul class="introl">${t.gives.map((x, i) => `<li style="--d:${0.55 + i * 0.28}s">${i + 1}. ${esc(x)}</li>`).join('')}</ul><p class="introskip">화면을 누르면 넘어가요</p></div></div>`)
  const ov = document.getElementById('introov')!
  const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 280) }
  ov.onclick = close
  setTimeout(() => { if (document.getElementById('introov') === ov) close() }, 2800)
}
/** 포스텔러식: 서비스 설명을 먼저 보여주고, 아래 고정 버튼으로 시작한다. */
const LVIMG: Record<string, string> = { match: 'love-couple.jpg', pick: 'love-couple.jpg', some: 'love-couple.jpg', love: 'love-wide.jpg', charm: 'love-slush.jpg', escape: 'love-wide.jpg', marry: 'love-elder.jpg', mbti: 'love-monkey.jpg', friend: 'big-friend.jpg', crew: 'big-friend.jpg', fight: 'big-friend.jpg', makeup: 'big-friend.jpg', bf: 'love-couple.jpg', gf: 'love-couple.jpg', pet: 'big-pet.jpg' }
function detailHtml(): string {
  const sv = KO_SVC.find((v) => v.go === detailGo)
  if (!sv) return ''
  const free = /무료/.test(sv.price)
  const cur = loadProfile()
  const card = cur ? `<div class="pcard"><div class="pch"><b>${esc(selectedName())}</b>${guestProfile ? '' : '<i>본인</i>'}<button type="button" class="sbtn" id="selchg2">변경</button></div><p class="pcb">${esc(birthLine(cur))}</p>${miniChart(cur)}</div>` : ''
  const BIGIMG = LVIMG
  const isLove = !!BIGIMG[detailGo]
  const loveTop = isLove ? `<div class="lovetop"><img src="/char/${BIGIMG[detailGo]}" alt="" onerror="this.remove()"></div><blockquote class="lovequote">${esc(sv.desc)}</blockquote><h2 class="lovename">${esc(sv.name)}</h2><p class="lovechips">${sv.tag ? `<i class="ftag">${sv.tag}</i>` : ''}<span class="dpr ${free ? 'free' : ''}">${esc(sv.price)}</span></p>` : ''
  return `<section class="card det ${isLove ? 'lovedet' : ''}">${loveTop}${card}
    <div class="dhero"><span class="fth big" aria-hidden="true">${sv.hj}${chImg('menu-' + sv.go)}</span><h2>${esc(sv.name)}${sv.tag ? `<i class="ftag">${sv.tag}</i>` : ''}</h2><p class="dsub">${esc(sv.desc)}</p>
      <p class="dpr ${free ? 'free' : ''}">${esc(sv.price)}</p></div>
    ${TOC[sv.go] ? `<blockquote class="svhook">${esc(TOC[sv.go].hook)}</blockquote>` : ''}
    ${TOC[sv.go] ? `<h3 class="sec2">풀이 목차</h3><ol class="toc">${TOC[sv.go].chapters.map(([t, subs], i) => `<li><details ${i < 2 ? 'open' : ''}><summary><i>${String(i + 1).padStart(2, '0')}</i>${esc(t)}</summary><ul>${subs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details></li>`).join('')}</ol>` : ''}
    ${sv.pts ? `<h3 class="sec2">이런 내용을 볼 수 있어요</h3><ul class="dpts">${sv.pts.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${sv.who ? `<h3 class="sec2">이런 분께 추천</h3><p class="dwho">${esc(sv.who)}</p>` : ''}
    <p class="note">계산은 이 기기 안에서 해요. 결과는 참고용이에요.</p>
  </section>
  <div class="dfix">${cur ? '<button type="button" class="linkbtn dalt" id="dother">다른 사람 사주로 보기</button>' : ''}<button type="button" class="go" id="dgo">${cur ? (selectedName() === '나' ? `내 사주 ${free ? '무료로 ' : ''}보기` : `${esc(selectedName())}님 ${free ? '무료로 ' : ''}보기`) : (free ? '지금 무료로 보기' : '지금 보러 가기')}</button></div>`
}
let taegilPreset: CatKey | null = null
const REL_KINDS = ['bf', 'gf', 'fight', 'makeup'] as const
type RelK = typeof REL_KINDS[number]
let matchKind: 'love' | 'friend' | 'betray' | RelK = 'love'
function startService(g: Mode) { matchKind = g === 'friend' ? 'friend' : g === 'betray' ? 'betray' : (REL_KINDS as readonly string[]).includes(g) ? (g as RelK) : 'love'; if (g === 'friend' || g === 'betray' || (REL_KINDS as readonly string[]).includes(g)) g = 'match'; if (g === 'pregday') { taegilPreset = 'preg'; g = 'taegil' } mode = g; window.scrollTo(0, 0); render() }
function bindDetail() {
  document.getElementById('dother')?.addEventListener('click', () => { openSelectSheet() })
  const go = document.getElementById('dgo')
  if (go) go.onclick = () => {
    // 로그인이 가능하고 아직 로그인 전이면 먼저 권해 본다(로그인 없이도 계속할 수 있다)
    if (!acct.in && acct.ready && (acct.avail.kakao || acct.avail.google || acct.avail.naver)) {
      const links = [acct.avail.kakao ? '<a class="lbtn kakao" href="/api/auth/kakao/start">카카오로 시작하기</a>' : '', acct.avail.naver ? '<a class="lbtn naver" href="/api/auth/naver/start">네이버로 시작하기</a>' : '', acct.avail.google ? '<a class="lbtn google" href="/api/auth/google/start">구글로 시작하기</a>' : ''].join('')
      document.body.insertAdjacentHTML('beforeend', `<div class="sheetbg" id="sheetbg"><div class="sheet" role="dialog" aria-modal="true" aria-label="로그인"><b>로그인하고 내 사주 보기</b><p class="note">한 번 설정하고 폰·PC 어디서나 내 사주 보기</p><div class="lbtns">${links}</div><button type="button" class="linkbtn" id="sheetgo">로그인 없이 계속하기</button></div></div>`)
      const close = () => document.getElementById('sheetbg')?.remove()
      document.getElementById('sheetgo')!.onclick = () => { close(); startService(detailGo) }
      document.getElementById('sheetbg')!.onclick = (e) => { if ((e.target as HTMLElement).id === 'sheetbg') close() }
      return
    }
    startService(detailGo)
  }
}
const BANNERS: { go: Mode; hj: string; t: string; s: string; cls: string; k: string; img: string }[] = [
  { go: 'newyear', hj: '歲', t: '2027 정미년 신년운세', s: '한 해의 흐름을 월별로 미리 보기', cls: 'b1', k: '붉은 양의 해', img: 'sheep-stars.png' },
  { go: 'today', hj: '運', t: '오늘의 운세', s: '애정·재물·직장·건강 점수와 시간대별 흐름', cls: 'b2', k: '매일 아침', img: 'rooster-happy.png' },
  { go: 'match', hj: '緣', t: '궁합 보기', s: '서로 끌리는 이유와 부딪히는 점', cls: 'b3', k: '연애·궁합', img: '' },
  { go: 'tojeong', hj: '卦', t: '토정비결', s: '전통 방식으로 보는 올해 총운·12개월', cls: 'b4', k: '전통 신수', img: 'tiger-crystal.png' },
]
function bannerHtml(): string {
  return `<div class="bnwrap" aria-roledescription="carousel" aria-label="추천"><div class="bnrow" id="bnrow">${BANNERS.map((b, i) => `<button type="button" class="bnc ${b.cls}${b.cls === 'b3' ? ' bimg' : ''}" data-detail="${b.go}" aria-label="${i + 1}/${BANNERS.length} ${esc(b.t)}"><span class="bnh" aria-hidden="true">${b.hj}</span>${b.img ? `<img class="bni" src="/char/${b.img}" alt="" loading="lazy" onerror="this.remove()">` : ''}<i class="bnk">${esc(b.k)}</i><span class="bnt">${esc(b.t)}</span><span class="bns">${esc(b.s)}</span><span class="bng">자세히 보기</span></button>`).join('')}</div>
  <div class="bndots" aria-hidden="true">${BANNERS.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div></div>`
}
let bnTimer = 0
function bindBanner() {
  const sb = document.getElementById('srchbtn')
  if (sb) sb.onclick = () => openSearch(KO_SVC.map((v) => ({ go: v.go, name: v.name, desc: v.desc })), ['today', 'newyear', 'match', 'year', 'tarot', 'dream'], (g) => openDetail(g as Mode))
  window.clearInterval(bnTimer)
  const row = document.getElementById('bnrow'); if (!row) return
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let hold = 0
    row.addEventListener('touchstart', () => { hold = Date.now() + 8000 }, { passive: true })
    bnTimer = window.setInterval(() => {
      if (Date.now() < hold || !row.isConnected) return
      const w = (row.firstElementChild as HTMLElement).offsetWidth
      const n = row.children.length
      const i = Math.round(row.scrollLeft / w)
      row.scrollTo({ left: ((i + 1) % n) * w, behavior: 'smooth' })
    }, 4500)
  }
  row.querySelectorAll<HTMLElement>('[data-detail]').forEach((b) => (b.onclick = () => openDetail(b.dataset.detail as Mode)))
  const dots = document.querySelectorAll<HTMLElement>('.bndots i')
  row.addEventListener('scroll', () => {
    const i = Math.round(row.scrollLeft / (row.firstElementChild as HTMLElement).offsetWidth)
    dots.forEach((d, k) => d.classList.toggle('on', k === i))
  }, { passive: true })
}
let homeCat = '전체'
function feedHtml(): string {
  const list = KO_SVC.filter((s) => inCat(s, homeCat))
  if (homeCat === '연애·결혼') {
    const LV: Record<string, [string, string, string]> = { match: ['love-couple.jpg', '50% 40%', '#끌림 #갈등 #결혼궁합'], pick: ['love-wide.jpg', '80% 72%', '#오늘의선택 #썸 #고백'], mbti: ['love-monkey.jpg', '50% 50%', '#연애성향 #나의스타일'], some: ['love-couple.jpg', '50% 40%', '#썸 #고백타이밍 #호감신호'], love: ['love-wide.jpg', '75% 60%', '#연애성향 #인연시기'], charm: ['love-slush.jpg', '50% 50%', '#나의매력 #장점어필'], escape: ['love-wide.jpg', '95% 85%', '#솔로탈출 #인연이오는때'], marry: ['love-elder.jpg', '50% 50%', '#결혼시기 #배우자자리'] }
    return list.map((s) => { const v = LV[s.go] || LV.match; return `<li class="lvc"><button type="button" data-detail="${s.go}"><span class="lvi"><img src="/char/${v[0]}" alt="" loading="lazy" style="object-position:${v[1]}"><i class="lvb">${s.tag || (/무료/.test(s.price) ? '무료' : '연애')}</i></span><b>${esc(s.name)}</b><em>${esc(s.desc)}</em><span class="lvt">${v[2]}</span></button></li>` }).join('')
  }
  return list.map((s) => `<li><button type="button" class="fc" data-detail="${s.go}"><span class="fth" aria-hidden="true">${s.hj}${chImg('menu-' + s.go)}</span><span class="fbody"><span class="ft">${esc(s.name)}${s.tag ? `<i class="ftag">${s.tag}</i>` : ''}</span><span class="fd">${esc(s.desc)}</span></span><span class="fpr ${/무료/.test(s.price) ? 'free' : ''}">${esc(s.price)}</span></button></li>`).join('')
}


/* ───────── 점신식 홈(보고서) / 운세·타로 ───────── */
const QUICK: [Mode, string, string][] = [['today', '運', '오늘의 운세'], ['newyear', '歲', '2027 신년운세'], ['match', '緣', '궁합'], ['dream', '夢', '꿈해몽'], ['tarot', '牌', '타로'], ['taegil', '日', '좋은 날 고르기']]
const GRID: [Mode | 'tomorrow', string, string][] = [['newyear', '歲', '신년 운세'], ['today', '運', '오늘의 운세'], ['tomorrow', '明', '내일의 운세'], ['year', '月', '월별 운세'], ['tojeong', '卦', '토정비결'], ['match', '緣', '궁합'], ['solo', '命', '내 사주'], ['tarot', '牌', '타로']]
function heroHtml(part: 'today' | 'rest' = 'today'): string {
  const pr = loadProfile()
  if (!pr) {
    if (part === 'rest') return ''
    return `<section class="hero0 hero0reg"><i class="rbadge">처음이라면 여기부터</i><h2>내 사주를 등록하고<br>오늘의 운세 바로 보기</h2><p>생년월일과 태어난 시간만 있으면 돼요. 태어난 시간을 몰라도 괜찮아요.</p><button type="button" class="go regpulse" id="regme">내 사주 등록하기</button><small class="rnote">30초면 끝 · 로그인 필요 없음</small></section>`
  }
  try {
    const r = resultOf(pr); const a = analyze(r)
    const hd = homeData(r, a)
    return homeV3Html(hd, part)
  } catch { return '' }
}
function homeData(r: SajuResult, a: ReturnType<typeof analyze>): HomeData {
  const d = new Date()
  const t = todayData(r, a, d)
  const v = composeTodayKo(t, d.getFullYear() - r.input.year)
  const zs = zodiacToday(t.dayGanzi[1], t.who.yearBranch, t.base.seed, t.dayGanzi[0]).find((z) => z.mine) ?? null
  const days = ['일', '월', '화', '수', '목', '금', '토']
  const pad = (n: number) => String(n).padStart(2, '0')
  return { dateKey: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, dateLabel: `${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일`, name: selectedName() === '나' ? '나' : selectedName() + '님', score: v.score, label: v.label, headline: v.headline, check: v.check, caution: v.caution, lucky: v.lucky, avoid: v.avoid, axes: v.axes, zodiac: zs ? { name: zs.name, text: zs.text } : null }
}
function quickHtml(): string {
  return `<div class="quick" role="list">${QUICK.map(([m, hj, n]) => `<button type="button" role="listitem" data-open="${m}"><i>${hj}</i>${n}</button>`).join('')}</div>`
}
function gridHtml(): string {
  return `<div class="mgrid">${GRID.map(([m, hj, n]) => `<button type="button" data-open="${m}"><i>${hj}${chImg('menu-' + m)}</i><span>${n}</span></button>`).join('')}</div>`
}
function menuHtml(): string {
  return `<div class="catrow bmtabs" role="tablist" aria-label="분류">${KO_CATS.map((c) => `<button type="button" role="tab" class="cat bmtab ${c === homeCat ? 'on' : ''}" data-cat="${c}" aria-selected="${c === homeCat}">${c}</button>`).join('')}</div>
  <ul class="feed" id="feed">${feedHtml()}</ul>`
}
/** 넷플릭스식 가로 줄: 제목 + 옆으로 넘기는 포스터 카드 (rank=true면 큰 순위 숫자) */
function rowHtml(title: string, gos: string[], rank = false): string {
  const items = gos.map((g) => KO_SVC.find((v) => v.go === g)).filter((v): v is Svc => !!v)
  if (items.length < 2) return ''
  const love = (g: string) => LVIMG[g] || ''
  return `<section class="nrow"><div class="nrh"><h3 class="nrt">${esc(title)}</h3><button type="button" class="nrall" data-mode="menu">전체보기 ›</button></div><div class="nrs${rank ? ' rank' : ''}">${items.map((v, i) => `<button type="button" class="pc" data-detail="${v.go}" style="--pi:${i % 5}">${rank ? `<em class="pcn">${i + 1}</em>` : ''}<span class="pcimg"><span class="pchj">${v.hj}</span>${love(v.go) ? `<img class="chr" src="/char/${love(v.go)}" alt="" loading="lazy" style="object-position:${love(v.go).includes('wide') ? '85% 78%' : '50% 35%'}">` : chImg('menu-' + v.go)}${v.tag ? `<i class="pctag">${v.tag}</i>` : ''}</span><b class="pcname">${esc(v.name)}</b><span class="pcsub">${esc(/무료/.test(v.price) ? '무료' : v.price)}</span></button>`).join('')}</div></section>`
}
function koRows(): string {
  const byCat = (c: string) => KO_SVC.filter((v) => inCat(v, c)).map((v) => v.go as string)
  return [
    rowHtml('오늘 많이 보는 운세', ['today', 'newyear', 'match', 'tarot', 'dream', 'tojeong', 'wealth', 'face', 'year', 'taegil']),
    rowHtml('연애·궁합', byCat('연애·결혼')),
    rowHtml('고민·좋은 시기', byCat('직업·시험·고민')),
    rowHtml('나를 알아보기', byCat('나를 알아보기')),
    rowHtml('재미로 보기', byCat('재미·타로')),
  ].join('')
}
/* ───────── 배민식 홈 ───────── */
const SHORTN: Record<string, string> = { mbti: '사주 MBTI', astro: '별자리', face: '관상', hand: '손 관상', iching: '주역', wealth: '재물·직업', exam: '시험 날', name: '이름 풀이', koname: '한국 이름', report: '종합 리포트', solo: '내 사주', gusung: '구성기학', taegil: '좋은 날', tojeong: '토정비결', newyear: '신년 운세', year: '월별 운세', tomorrow: '내일 운세', pick: '오늘의 선택', ask: '고민 상담', dream: '꿈해몽' }
const BM_TABS = KO_CATS
let bmTab = '전체'
function bmPagesHtml(): string {
  const list = KO_SVC.filter((v) => inCat(v, bmTab))
  const pages: Svc[][] = []
  for (let i = 0; i < list.length; i += 10) pages.push(list.slice(i, i + 10))
  const cell = (v: Svc) => `<button type="button" class="bmi" data-detail="${v.go}"><span class="bmpic">${chImg('menu-' + v.go)}${v.tag ? `<i class="bmtag">${esc(v.tag)}</i>` : ''}</span><span class="bmn">${esc(SHORTN[v.go] || v.name)}</span></button>`
  return `<div class="bmpages" id="bmpages">${pages.map((pg) => `<div class="bmpage">${pg.map(cell).join('')}</div>`).join('')}</div>${pages.length > 1 ? `<div class="bmpager" aria-hidden="true"><i id="bmthumb" style="width:${100 / pages.length}%"></i></div>` : ''}`
}
function bmMenuHtml(): string {
  return `<div class="bmtabs" role="tablist" aria-label="운세 분류">${BM_TABS.map((c) => `<button type="button" role="tab" class="bmtab${c === bmTab ? ' on' : ''}" data-bmtab="${c}" aria-selected="${c === bmTab}">${c}</button>`).join('')}</div>
  <div id="bmgrid">${bmPagesHtml()}</div>
  <button type="button" class="bmmore" data-mode="menu"><b>운세 전체</b>에서 더보기 ›</button>`
}
function bmCirclesHtml(): string {
  const gos = ['today', 'newyear', 'match', 'tarot', 'dream']
  const items = gos.map((g) => KO_SVC.find((v) => v.go === g)).filter((v): v is Svc => !!v)
  return `<section class="bmcir"><div class="bmcirs">${items.map((v, i) => `<button type="button" class="bmc" data-detail="${v.go}" style="--pi:${i}"><i class="bmct">${esc(v.tag || (/무료/.test(v.price) ? '무료' : v.price))}</i><span class="bmcp">${chImg('menu-' + v.go)}</span><span class="bmcn">${esc(SHORTN[v.go] || v.name)}</span></button>`).join('')}</div></section>`
}
function koHomeHtml(): string {
  const srch = `<button type="button" class="bmsearch" id="srchbtn2" aria-label="검색"><span>궁합? 꿈해몽? 오늘 운세?</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button>`
  return `${srch}
  ${heroHtml('today')}
  ${bmMenuHtml()}
  ${bmCirclesHtml()}
  ${bannerHtml()}
  ${koRows()}
  ${acctHtml()}
  ${heroHtml('rest')}`
}
function bindBm() {
  const draw = () => {
    const g = document.getElementById('bmgrid'); if (!g) return
    g.innerHTML = bmPagesHtml()
    g.querySelectorAll<HTMLElement>('[data-detail]').forEach((b) => (b.onclick = () => openDetail(b.dataset.detail as Mode)))
    const pg = document.getElementById('bmpages'); const th = document.getElementById('bmthumb')
    if (pg && th) pg.addEventListener('scroll', () => { const n = pg.children.length; const i = pg.scrollLeft / Math.max(1, pg.scrollWidth - pg.clientWidth); th.style.left = `${i * (100 - 100 / n)}%` }, { passive: true })
  }
  document.querySelectorAll<HTMLElement>('[data-bmtab]').forEach((b) => (b.onclick = () => {
    bmTab = b.dataset.bmtab!
    document.querySelectorAll<HTMLElement>('[data-bmtab]').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)) })
    draw()
  }))
  draw()
  document.querySelectorAll<HTMLElement>('.bmc').forEach((b) => (b.onclick = () => openDetail(b.dataset.detail as Mode)))
  document.getElementById('srchbtn2')?.addEventListener('click', () => document.getElementById('srchbtn')?.click())
}
function bindHome() {
  bindBm()
  { const pr = loadProfile(); if (pr && mode === 'home' && lang === 'ko') { try { const r = resultOf(pr); const an = analyze(r); bindHomeV3(app, homeData(r, an)); app.querySelector('[data-story]')?.addEventListener('click', () => openStory({ name: selectedName() === '나' ? '나' : selectedName(), r, a: an, onDetail: () => openDetail('report'), onAsk: () => { mode = 'ask'; window.scrollTo(0, 0); render() } })) } catch { /* 무시 */ } } }
  document.getElementById('regme')?.addEventListener('click', openSelectSheet.bind(null))
  document.querySelectorAll<HTMLElement>('.nrs [data-detail]').forEach((b) => (b.onclick = () => openDetail(b.dataset.detail as Mode)))
  document.querySelectorAll<HTMLElement>('[data-hero]').forEach((b) => b.addEventListener('click', () => { dayOffset = b.dataset.hero === 'tomorrow' ? 1 : 0; mode = 'today'; window.scrollTo(0, 0); render() }))
  document.querySelectorAll<HTMLElement>('[data-open]').forEach((b) => b.addEventListener('click', () => {
    const g = b.dataset.open as string
    if (g === 'tomorrow') { dayOffset = 1; mode = 'today' } else { if (g === 'today') dayOffset = 0; mode = g as Mode }
    window.scrollTo(0, 0); render()
  }))
}

function homeHtml(): string { return lang === 'ko' ? koHomeHtml() : homeHtmlOld() }
function homeHtmlOld(): string {
  const x = t()
  const news = x.newItems.map(([badge, title, desc, when, go]) => `<button type="button" class="newc" data-mode="${go}"><span class="badge">${badge}</span><b>${esc(title)}</b><span>${esc(desc)}</span><em>${esc(when)}</em></button>`).join('')
  const hot = x.hotItems.map(([name, price, go], i) => `<li><button type="button" data-mode="${go}"><span class="rk">${i + 1}</span><span class="nm">${esc(name)}</span><span class="pr ${/무료|Free/.test(price) ? 'free' : ''}">${esc(price)}</span></button></li>`).join('')
  const svc = [['today', '運', x.quick[0][2]], ['solo', '命', x.quick[1][2]], ['ask', '問', x.quick[2][2]], ['match', '緣', x.quick[3][2]], ['year', '歲', x.shopItems[1][1]], ['tojeong', '卦', lang === 'ko' ? '토정비결 (올해의 운세)' : 'Tojeong Bigyeol (yearly)'], ['koname', '韓', lang === 'ko' ? '내 한국 이름 만들기' : 'Get your Korean name'], ['dream', '夢', lang === 'ko' ? '꿈해몽 (AI 상세 풀이)' : 'Dream reading'], ['tarot', '🂠', lang === 'ko' ? '타로 (오늘의 카드·3장)' : 'Tarot'], ['astro', '☉', lang === 'ko' ? '별자리 출생 차트 (서양 점성술)' : 'Birth chart (Western astrology)'], ['name', '名', lang === 'ko' ? '이름 풀이·작명 비교' : 'Name reading'], ['mbti', '性', lang === 'ko' ? '내 사주와 잘 맞는 MBTI' : 'MBTI match'], ['gusung', '星', lang === 'ko' ? '구성기학 (본명성·방위)' : 'Nine Star Ki'], ['taegil', '擇', lang === 'ko' ? '택일(좋은 날 고르기)' : 'Auspicious dates'], ['iching', '易', lang === 'ko' ? '주역으로 보는 오늘의 한 괘' : 'I Ching: hexagram of the day'], ['exam', '試', x.examName], ['pick', '合', x.pickName], ['face', '相', x.faceName], ['hand', '手', lang === 'ko' ? '손 모양 관상' : 'Hand-shape reading'], ['report', '書', x.shopItems[5][1]], ...x.shopItems.slice(2).filter((_, i) => i !== 3).map(([, name]) => ['shop', '籤', name])]
    .filter(([go]) => lang === 'ko' || !['name', 'mbti'].includes(go as string))
    .map(([go, hj, name]) => `<li><button type="button" data-mode="${go}"><span class="hj">${hj}</span><span class="nm">${esc(name)}</span><span class="chev">›</span></button></li>`).join('')
  const pieces = x.pieces.map((p) => `<li>${esc(p)}</li>`).join('')
  const promo = lang === 'ko'
    ? `<section class="card promo"><img class="pimg" src="${art('dragon-orb')}" alt="" width="84" height="84"><div><span class="badge">${esc(x.starTag)}</span><h2>${esc(x.starT)}</h2><p>${esc(x.starD)}</p><button type="button" class="bgo" data-mode="star">${esc(x.starCta)}</button></div></section>`
    : `<section class="card promo intro"><img class="pimg" src="${art('ui-teach')}" alt="" width="96" height="96"><div><h2>${esc(x.introT)}</h2><p>${esc(x.introD)}</p><ul>${x.introL.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div></section>`
  return `
  ${lang === 'ko' ? bannerHtml() : ''}
  ${lang === 'ko' ? acctHtml() : ''}
  ${lang === 'ko' ? '' : promo}
  <section class="card freebox" aria-label="${esc(x.freeTitle)}">
    <div class="freehead"><div><h2>${esc(x.freeTitle)}</h2><p class="meta">${esc(x.freeSub)}</p></div><img class="fmascot" src="${art('dragon-cheer')}" alt="" width="92" height="92"></div>
    <form id="freeform" novalidate>
      ${dateField('fdate')}
      <div class="row">
        ${timeField('ftime')}
        <label class="chk"><input type="checkbox" name="funk"> ${x.unknownTime}</label>
      </div>
      <div class="row">
        <span class="gl">${x.gender}</span>
        <div class="seg" role="radiogroup" aria-label="${x.gender}">
          <label><input type="radio" name="fg" value="F" checked><span>${x.female}</span></label>
          <label><input type="radio" name="fg" value="M"><span>${x.male}</span></label>
        </div>
      </div>
      ${cityField('f')}
      <p class="err" id="ferr" role="alert"></p>
      <button class="go" type="submit">${esc(x.freeGo)}</button>
      <p class="note">🔒 ${esc(x.privacy)} <button type="button" class="linkbtn" data-legal="privacy">${esc(x.legalPrivacy)}</button></p>
    </form>
  </section>
  ${lang === 'ko' ? `<section class="card classics"><h2>사주 고전을 바탕으로 더 깊이 있는 풀이</h2><p class="meta">용용사주는 사주 고전의 풀이 방식을 연구하고 하나씩 적용하고 있어요.</p><ul><li><b>『궁통보감』</b> — 태어난 계절을 바탕으로 내게 필요한 기운을 찾아요. (무료 사주 풀이에 적용)</li><li><b>택일</b> — 옛 책력과 내 띠로 이사·결혼·개업에 좋은 날을 골라요. <button type="button" class="linkbtn" data-mode="taegil">좋은 날 찾기</button></li><li><b>『주역』</b> — 64괘 중 오늘의 한 괘를 뽑아요. <button type="button" class="linkbtn" data-mode="iching">오늘의 괘 보기</button></li><li><b>『토정비결』</b> — 원전 방식으로 괘를 계산해 올해 12개월의 흐름을 봐요. <button type="button" class="linkbtn" data-mode="tojeong">올해의 운세 보기</button></li></ul><p class="note">풀이 글은 이해하기 쉬운 현대적인 말로 새로 썼어요. 재미와 참고용이에요.</p></section>` : ''}
  <section class="lockcard" aria-label="${esc(x.todayLockT)}">
    <div class="lk1"><img class="lockic" src="${art('ui-lock')}" alt="" width="52" height="52"><div><b>${esc(x.todayLockT)}</b><span>${esc(x.todayLockD)}</span></div></div>
    <div class="dim" aria-hidden="true">★★★★☆</div>
    <button type="button" class="bgo" data-mode="today">${esc(x.todayLockB)}</button>
  </section>
  <section class="banner" aria-label="${esc(x.homeBannerT)}">
    <div class="bmain"><img class="mascot" src="${art('dragon-hello')}" alt="" width="104" height="104"><div><h2>${esc(x.homeBannerT)}</h2><p>${esc(x.homeBannerD)}</p></div></div>
    <div class="brow"><span class="beta">${esc(x.homeBeta)}</span><button type="button" class="bgo" data-mode="ask">${esc(x.homeBannerB)}</button></div>
  </section>
  ${lang === 'ko' ? promo : ''}
  ${lang === 'ko' ? `<h3 class="sec">서비스 전체</h3>
  <div class="catrow" role="tablist" aria-label="분류">${KO_CATS.map((c) => `<button type="button" role="tab" class="cat ${c === homeCat ? 'on' : ''}" data-cat="${c}" aria-selected="${c === homeCat}">${c}</button>`).join('')}</div>
  <ul class="feed" id="feed">${feedHtml()}</ul>` : `<h3 class="sec">${esc(x.hotTitle)}</h3>
  <ol class="hot">${hot}</ol>
  <h3 class="sec">${esc(x.newTitle)}</h3>
  <div class="news">${news}</div>
  <h3 class="sec">${esc(x.svcTitle)}</h3>
  <ul class="svc">${svc}</ul>`}
  <h3 class="sec">${esc(x.pieceTitle)}</h3>
  <ul class="pieces">${pieces}</ul>`
}

let freePerson: Person | null = null
function showFree() {
  if (!AS) { void loadAstro().then(() => { if (mode === 'free') render() }); return }
  const x = t()
  const out = document.getElementById('out')!
  if (!freePerson) { mode = 'home'; render(); return }
  const r = freePerson.result
  const a = analyze(r)
  const dayBranch = r.pillars[1].pillar.branch
  const dg = GROUP_OF[sipsinOf(a.dayStem, mainStemOf(dayBranch))]
  const tone = luckAt(r, a, new Date()).year.tone
  const base = freeCards(r, a, lang, dg, tone)
  const ac = AS!.astroFreeCard(AS!.natal(r.input as NatalIn), lang)
  const gt = lang === 'ko' ? gungtongCard(a.dayStem, a.monthBranch, a.gungtong) : null
  const cards = [base[0], ...(gt ? [{ title: gt.title, head: '', body: gt.paras }] : []), { title: ac.title, head: '', body: ac.paras }, ...base.slice(1)] as typeof base
  const fp = freePool(lang)
  out.innerHTML = `${chartHtml(freePerson)}${plainHtml(r)}
  ${cards.map((c, i) => `<article class="rcard${i === 0 ? ' lead' : ''}"><h3>${esc(c.title)}</h3>${c.head ? `<p class="fhead">${esc(c.head)}</p>` : ''}${c.body.map((b) => `<p>${esc(b)}</p>`).join('')}</article>`).join('')}
  <article class="card"><h3>${esc(fp.t.next)}</h3><div class="row"><button class="go" data-mode="today" type="button">${esc(fp.t.todayCta)}</button><button class="go ghost" data-mode="ask" type="button">${esc(fp.t.askCta)}</button></div></article>
  <p class="note demo">${esc(fp.t.free)}</p>
  <button class="go ghost" id="freeback" type="button">${esc(x.freeBack)}</button>`
  out.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode as Mode; window.scrollTo(0, 0); render() }))
  document.getElementById('freeback')!.onclick = () => { mode = 'home'; render() }
}

/** 연·월·일 따로 고르는 칸. 값은 숨은 input(name)에 YYYY-MM-DD로 모은다. */
/** 음력 생일(윤달 포함)을 양력 YYYY-MM-DD로 바꾼다. 그 달에 없는 날짜면 null. */
function lunarToSolar(y: number, m: number, d: number, leap: boolean): string | null {
  try {
    const s = Lunar.fromYmd(y, leap ? -m : m, d).getSolar()
    const b = s.getLunar()
    if (b.getYear() !== y || b.getMonth() !== (leap ? -m : m) || b.getDay() !== d) return null
    return `${s.getYear()}-${String(s.getMonth()).padStart(2, '0')}-${String(s.getDay()).padStart(2, '0')}`
  } catch { return null }
}
function dateField(name: string): string {
  const x = t()
  const ko = lang === 'ko'
  const yNow = new Date().getFullYear()
  const ys = Array.from({ length: yNow - 1919 }, (_, i) => yNow - i).map((v) => `<option value="${v}">${v}</option>`).join('')
  const ms = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')
  const ds = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')
  const cal = ko ? ['양력', '음력', '음력(윤달)'] : ['Solar', 'Lunar', 'Lunar (leap)']
  return `<div class="dsel" data-dt="date" data-cal="solar"><span class="lbl">${x.date}</span>
    <div class="calseg" role="group" aria-label="${ko ? '양력·음력 선택' : 'Calendar type'}">${(['solar', 'lunar', 'leap'] as const).map((k, i) => `<button type="button" data-c="${k}" aria-pressed="${i === 0}">${cal[i]}</button>`).join('')}</div>
    <div class="sels">
    <select aria-label="${x.selY}" data-k="y"><option value="">${x.selY}</option>${ys}</select>
    <select aria-label="${x.selM}" data-k="m"><option value="">${x.selM}</option>${ms}</select>
    <select aria-label="${x.selD}" data-k="d"><option value="">${x.selD}</option>${ds}</select></div>
    <p class="note calhint" hidden></p>
    <input type="hidden" name="${name}"></div>`
}
/** 시·분 따로 고르는 칸(00~23시). 값은 숨은 input(name)에 HH:MM. */
function timeField(name: string): string {
  const x = t()
  const hs = Array.from({ length: 24 }, (_, i) => `<option value="${i}">${String(i).padStart(2, '0')}</option>`).join('')
  const mi = Array.from({ length: 60 }, (_, i) => `<option value="${i}">${String(i).padStart(2, '0')}</option>`).join('')
  return `<div class="dsel grow" data-dt="time"><span class="lbl">${x.time}</span><div class="sels">
    <select aria-label="${x.selH}" data-k="h"><option value="">${x.selH}</option>${hs}</select>
    <select aria-label="${x.selMi}" data-k="mi">${mi}</select></div>
    <p class="note calhint" hidden></p>
    ${lang === 'ko' ? `<label class="chk yj" hidden><input type="checkbox" data-yj> 야자시 적용하기 <span class="note">(밤 11시 반~12시 사이에 태어났다면 선택할 수 있어요. 켜면 태어난 날의 일주로, 끄면 다음 날의 일주로 계산해요. 잘 모르면 그대로 두세요.)</span></label>` : ''}
    <input type="hidden" name="${name}"></div>`
}
/** 위 두 칸을 동작시킨다. 값이 바뀌면 숨은 input에 input 이벤트를 보낸다. */
function bindDT(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.dsel').forEach((box) => {
    const hid = box.querySelector<HTMLInputElement>('input[type=hidden]')!
    const sel = (k: string) => box.querySelector<HTMLSelectElement>(`select[data-k=${k}]`)!
    const pad = (n: string | number) => String(n).padStart(2, '0')
    const sync = () => {
      if (box.dataset.dt === 'date') {
        const dsel = sel('d'), y = +sel('y').value, m = +sel('m').value
        const calk = box.dataset.cal || 'solar'
        const hint = box.querySelector<HTMLElement>('.calhint')!
        const max = calk !== 'solar' ? 30 : y && m ? new Date(y, m, 0).getDate() : 31
        Array.from(dsel.options).forEach((o) => { if (o.value) o.hidden = o.disabled = +o.value > max })
        if (+dsel.value > max) dsel.value = String(max)
        if (calk === 'solar') {
          hid.value = y && m && dsel.value ? `${y}-${pad(m)}-${pad(dsel.value)}` : ''
          hint.hidden = true
        } else if (y && m && dsel.value) {
          const sol = lunarToSolar(y, m, +dsel.value, calk === 'leap')
          hid.value = sol ?? ''
          hint.hidden = false
          hint.classList.toggle('bad', !sol)
          const ko = lang === 'ko'
          hint.textContent = sol
            ? (ko ? `양력 ${sol.slice(0, 4)}년 ${+sol.slice(5, 7)}월 ${+sol.slice(8, 10)}일로 계산해요.` : `Calculated as the solar date ${sol}.`)
            : (ko ? '선택한 해·달에 없는 음력 날짜예요. 날짜나 윤달 선택을 확인해 주세요.' : 'That lunar date does not exist. Check the day or leap-month choice.')
        } else { hid.value = ''; hint.hidden = true }
      } else {
        hid.value = sel('h').value ? `${pad(sel('h').value)}:${pad(sel('mi').value || 0)}` : ''
        const th = box.querySelector<HTMLElement>('.calhint')
        if (th) {
          if (lang === 'ko' && hid.value) {
            const mins = +sel('h').value * 60 + +(sel('mi').value || 0)
            const idx = Math.floor(((mins + 30) % 1440) / 120)
            const NM = ['자(子)', '축(丑)', '인(寅)', '묘(卯)', '진(辰)', '사(巳)', '오(午)', '미(未)', '신(申)', '유(酉)', '술(戌)', '해(亥)']
            const RG = ['23:30~01:29', '01:30~03:29', '03:30~05:29', '05:30~07:29', '07:30~09:29', '09:30~11:29', '11:30~13:29', '13:30~15:29', '15:30~17:29', '17:30~19:29', '19:30~21:29', '21:30~23:29']
            th.hidden = false; th.textContent = `${NM[idx]}시(${RG[idx]})에 태어났어요. 한국 표준시를 서울 기준으로 맞춘 시간대예요.`
          } else th.hidden = true
        }
        const yj = box.querySelector<HTMLElement>('.yj')
        if (yj) { const late = !!hid.value && +sel('h').value === 23 && +(sel('mi').value || 0) >= 30; yj.hidden = !late; if (!late) (yj.querySelector('input') as HTMLInputElement).checked = false }
      }
      hid.dispatchEvent(new Event('input', { bubbles: true }))
    }
    box.querySelectorAll('select').forEach((e) => e.addEventListener('change', sync))
    box.querySelectorAll<HTMLButtonElement>('.calseg button').forEach((bt) => bt.addEventListener('click', () => {
      box.dataset.cal = bt.dataset.c!
      box.querySelectorAll('.calseg button').forEach((o) => o.setAttribute('aria-pressed', String(o === bt)))
      sync()
    }))
  })
}
const setDT = (root: ParentNode, dis: boolean) => root.querySelectorAll<HTMLSelectElement>('.dsel[data-dt=time] select').forEach((e) => (e.disabled = dis))


/** 도시 찾기: "광주 (광주광역시)"처럼 목록 표기 그대로 와도, 괄호 앞 이름만 써도 찾는다 */
function findCity(typed: string): City | null {
  const q = typed.trim()
  if (!q) return null
  const all = filterCities(q)
  const exact = all.find((c) => formatCityName(c) === q)
  if (exact) return exact
  if (all.length) return all[0]
  const base = q.replace(/\s*[(（].*$/, '').trim()
  if (base && base !== q) {
    const b = filterCities(base)
    return b.find((c) => formatCityName(c) === q) ?? b[0] ?? null
  }
  return null
}
/** 입력칸 바로 아래에 뜨는 도시 후보 목록(브라우저 기본 목록 대신) */
function attachCity(input: HTMLInputElement, onType?: (exact: City | null) => void) {
  let ul = input.parentElement!.querySelector<HTMLUListElement>('.clist')
  if (!ul) { ul = document.createElement('ul'); ul.className = 'clist'; ul.setAttribute('role', 'listbox'); ul.hidden = true; input.insertAdjacentElement('afterend', ul) }
  const box = ul
  const hide = () => { box.hidden = true }
  const show = () => {
    const q = input.value.trim()
    const found = q ? filterCities(q).slice(0, 6) : []
    box.innerHTML = found.map((c, i) => `<li role="option" data-i="${i}">${esc(formatCityName(c))}</li>`).join('')
    box.hidden = !found.length
    box.onpointerdown = (e) => {
      const li = (e.target as HTMLElement).closest('li'); if (!li) return
      e.preventDefault()
      const c = found[Number(li.dataset.i)]
      input.value = formatCityName(c); hide(); onType?.(c)
    }
  }
  input.addEventListener('input', () => { show(); onType?.(findCity(input.value)) })
  input.addEventListener('focus', () => { if (input.value.trim() && input.value !== formatCityName(SEOUL)) show() })
  input.addEventListener('blur', () => setTimeout(hide, 120))
}

/** 출생지 입력칸(홈 무료풀이·별자리용). 기본값은 서울. */
function cityField(id: string): string {
  const x = t()
  return `<label>${x.place}<input type="text" name="${id}city" placeholder="${x.placeHint}" autocomplete="off" value="${esc(formatCityName(SEOUL))}"></label>`
}
function bindCity(id: string) {
  const input = document.querySelector<HTMLInputElement>(`input[name=${id}city]`)
  if (input) attachCity(input)
}
/** 입력한 도시를 찾는다. 비어 있으면 서울, 못 찾으면 null */
function pickCity(f: HTMLFormElement, id: string): { lat: number; lon: number; tz: string; name: string } | null {
  const typed = (f.elements.namedItem(`${id}city`) as HTMLInputElement).value.trim()
  if (!typed) return { lat: SEOUL.lat, lon: SEOUL.lon, tz: 'Asia/Seoul', name: formatCityName(SEOUL) }
  const c = findCity(typed)
  if (!c) return null
  return { lat: c.lat, lon: c.lon, tz: tzlookup(c.lat, c.lon), name: formatCityName(c) }
}

let legalKind: LegalDoc = 'privacy'
let legalFrom: Mode = 'home'
function legalHtml(): string {
  const x = t()
  const d = legalDoc(legalKind, lang)
  return `<article class="card legal"><h2>${esc(d.title)}</h2><p class="meta">${esc(d.date)}</p>${d.secs.map((c) => `<h3>${esc(c.h)}</h3>${c.p.map((q) => `<p>${esc(q)}</p>`).join('')}`).join('')}</article>
  <button class="go ghost" type="button" data-mode="${legalFrom}">${esc(x.legalBack)}</button>`
}
/** 사진 올리기 전 동의창. 세 가지를 모두 체크해야 사진 고르기가 열린다. */
/** 컴퓨터에서는 파일 선택창 대신 실제 카메라를 켜서 찍는다(안 되면 파일 선택으로 되돌린다) */
async function openCamera(fallbackId: string) {
  let stream: MediaStream
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false }) }
  catch { document.getElementById(fallbackId)?.click(); return }
  const ko = lang === 'ko'
  const wrap = document.createElement('div'); wrap.className = 'modal'
  wrap.innerHTML = `<div class="sheet camsheet" role="dialog" aria-modal="true"><div class="camview"><video autoplay playsinline muted></video><i class="camguide" aria-hidden="true"></i></div>
    <p class="meta">${ko ? '얼굴을 원 안에 맞추고 정면을 바라보며 찍어 주세요.' : 'Face the camera and keep your face inside the oval.'}</p>
    <div class="sact"><button class="go" type="button" id="camshot">${ko ? '찍기' : 'Take photo'}</button><button class="go ghost" type="button" id="camx">${ko ? '닫기' : 'Close'}</button></div></div>`
  document.body.appendChild(wrap)
  const v = wrap.querySelector('video')!; v.srcObject = stream
  const close = () => { stream.getTracks().forEach((tr) => tr.stop()); wrap.remove() }
  wrap.querySelector<HTMLButtonElement>('#camx')!.onclick = close
  wrap.querySelector<HTMLButtonElement>('#camshot')!.onclick = () => {
    if (!v.videoWidth) return
    const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d')!.drawImage(v, 0, 0)
    close()
    c.toBlob((b) => { if (b) void onFacePick(new File([b], 'cam.jpg', { type: 'image/jpeg' })) }, 'image/jpeg', 0.92)
  }
}

function askFaceConsent(inputId: string) {
  const x = t()
  const wrap = document.createElement('div')
  wrap.className = 'modal'
  wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(x.faceConsentT)}">
    <div class="sbody">
    <h3>${esc(x.faceConsentT)}</h3>
    <label class="chk all"><input type="checkbox" id="fcall"> <b>${esc(x.faceAll)}</b></label>
    ${[x.faceC1, x.faceC2, x.faceC3].map((c: string) => `<label class="chk"><input type="checkbox" class="fc"> ${esc(c)}</label>`).join('')}
    <p class="note"><button type="button" class="linkbtn" data-legal="privacy">${esc(x.legalPrivacy)}</button> · <button type="button" class="linkbtn" data-legal="terms">${esc(x.legalTerms)}</button></p>
    </div>
    <div class="sact"><button class="go" type="button" id="fcok" disabled>${esc(x.faceOk)}</button>
    <button class="go ghost" type="button" id="fcno">${esc(x.faceNo)}</button></div></div>`
  document.body.appendChild(wrap)
  const ok = wrap.querySelector<HTMLButtonElement>('#fcok')!
  const boxes = Array.from(wrap.querySelectorAll<HTMLInputElement>('.fc'))
  const all = wrap.querySelector<HTMLInputElement>('#fcall')!
  const sync = () => { ok.disabled = !boxes.every((c) => c.checked); all.checked = boxes.every((c) => c.checked) }
  boxes.forEach((b) => (b.onchange = sync))
  all.onchange = () => { boxes.forEach((b) => (b.checked = all.checked)); sync() }
  wrap.querySelector<HTMLButtonElement>('#fcno')!.onclick = () => wrap.remove()
  ok.onclick = () => { wrap.remove(); if (inputId === 'facecam' && !matchMedia('(pointer:coarse)').matches && navigator.mediaDevices) void openCamera(inputId); else document.getElementById(inputId)?.click() }
  wrap.querySelectorAll<HTMLElement>('[data-legal]').forEach((b) => (b.onclick = () => { legalKind = b.dataset.legal as LegalDoc; legalFrom = mode === 'hand' ? 'hand' : 'face'; wrap.remove(); mode = 'legal'; window.scrollTo(0, 0); render() }))
}

function handHtml(): string {
  const x = t(), ko = lang === 'ko'
  return `<section class="card" aria-label="hand">
    <div class="freehead"><div><h2>${ko ? '손 모양으로 보는 관상' : 'Hand-shape reading'}</h2><p class="meta">${ko ? '손바닥이 보이도록 손가락을 활짝 펴고 찍어 주세요. 사진은 내 기기 안에서만 분석해요.' : 'Spread your fingers with the palm facing the camera. One photo, analysed on your device only.'}</p></div><img class="fmascot" src="${art('dragon-think')}" alt="" width="92" height="92"></div>
    <ul class="tips">${(ko ? ['밝은 곳에서 손바닥이 정면을 향하게', '손가락을 붙이지 않고 활짝 펴기', '단순한 배경에서 한 손만 찍기'] : ['Bright light, palm facing the camera', 'Spread your fingers apart', 'One hand, plain background']).map((v) => `<li>${esc(v)}</li>`).join('')}</ul>
    <div class="faceact"><input type="file" id="handcam" accept="image/*" capture="environment" hidden><input type="file" id="handalb" accept="image/*" hidden>
      <button type="button" class="go filebtn" data-faceask="handcam">${ko ? '카메라로 찍기' : 'Take a photo'}</button>
      <button type="button" class="go filebtn ghost" data-faceask="handalb">${ko ? '앨범에서 고르기' : 'Choose from album'}</button></div>
    <p class="note">${esc(x.faceKept)} <button type="button" class="linkbtn" data-legal="privacy">${esc(x.legalPrivacy)}</button> · <button type="button" class="linkbtn" data-legal="terms">${esc(x.legalTerms)}</button></p>
    <p class="err" id="faceerr" role="alert"></p>
  </section>
  <section id="faceout" aria-live="polite"></section>`
}

async function onHandPick(file: File) {
  await loadFace()
  const x = t(), ko = lang === 'ko'
  const err = document.getElementById('faceerr')!, out = document.getElementById('faceout')!
  err.textContent = ''
  out.innerHTML = `<article class="card scan"><div class="fphoto"></div><p class="scancap" id="scancap" role="status"></p></article>`
  const t0 = performance.now()
  try {
    const cv = await F.fileToCanvas(file)
    const ov = F.makeOverlay(cv); cv.className = 'fcanvas'
    const wrapEl = document.createElement('div'); wrapEl.className = 'fwrap scanning'
    const beam = document.createElement('i'); beam.className = 'beam'; const brk = document.createElement('i'); brk.className = 'brackets'
    wrapEl.append(cv, ov, brk, beam); out.querySelector('.fphoto')!.append(wrapEl)
    document.getElementById('scancap')!.textContent = ko ? '손 모양을 분석하는 중…' : 'Reading your hand…'
    const found = await Promise.race([F.findHand(cv), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 40000))])
    await new Promise((r) => setTimeout(r, Math.max(0, 2200 - (performance.now() - t0))))
    if (found === 'none') { out.innerHTML = ''; err.textContent = ko ? '손을 찾지 못했어요. 밝은 곳에서 손바닥을 펴고 다시 찍어 주세요.' : 'No hand found. Spread your fingers, palm facing the camera, in good light.'; return }
    if (found === 'many') { out.innerHTML = ''; err.textContent = ko ? '여러 손이 보여요. 한 손만 나오게 찍어 주세요.' : 'More than one hand. Please show one hand only.'; return }
    const g = ov.getContext('2d')!; g.fillStyle = 'rgba(190,255,225,.95)'
    for (const p of found.pts) { g.beginPath(); g.arc(p.x * ov.width, p.y * ov.height, Math.max(3, ov.width / 130), 0, 7); g.fill() }
    wrapEl.classList.remove('scanning')
    await new Promise((r) => setTimeout(r, 700))
    const m = F.measureHand(found), r = F.readHand(m, lang)
    const dbg = /[?&]debug\b/.test(location.search)
    out.innerHTML = `<article class="card animal"><div class="aemoji" aria-hidden="true">🖐️</div><h2>${esc(r.elName)}</h2><p class="atitle">${esc(r.head)}</p><p>${esc(r.body)}</p>
      <h3>${esc(F.handMixTitle(lang))}</h3><div class="amix">${r.mix.map((a) => `<div><span>${esc(a.name)}</span><i class="tr"><b style="width:${a.pct}%"></b></i><em>${a.pct}%</em></div>`).join('')}</div></article>
      ${r.cards.map((c) => `<article class="rcard"><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p></article>`).join('')}
      ${dbg ? `<pre class="dbg">${Object.entries(m).map(([k, v]) => `${k}\t${(v as number).toFixed(3)}`).join('\n')}</pre>` : ''}
      <p class="note">${esc(F.handNote(lang))}</p>
      <article class="card"><div class="row"><button class="go filebtn ghost" type="button" data-faceask="handalb">${ko ? '다른 손으로 다시 보기' : 'Try another photo'}</button></div></article>`
    out.querySelectorAll<HTMLElement>('[data-faceask]').forEach((b) => (b.onclick = () => askFaceConsent(b.dataset.faceask!)))
    out.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch (e) { console.error('hand', e); out.innerHTML = ''; err.textContent = (e as Error).message === 'timeout' ? x.faceSlow : x.faceFail }
}

function faceHtml(): string {
  const x = t()
  return `<section class="card" aria-label="${esc(x.faceT)}">
    <div class="freehead"><div><h2>${esc(x.faceT)}</h2><p class="meta">${esc(x.faceD)}</p></div><img class="fmascot" src="${art('dragon-think')}" alt="" width="92" height="92"></div>
    <ul class="tips">${x.faceTips.map((v: string) => `<li>${esc(v)}</li>`).join('')}</ul>
    <div class="faceact">
      <input type="file" id="facecam" accept="image/*" capture="user" hidden><input type="file" id="facealb" accept="image/*" hidden><input type="file" id="facepair" accept="image/*" hidden>
      <button type="button" class="go filebtn" data-faceask="facecam">${esc(x.faceCam)}</button>
      <button type="button" class="go filebtn ghost" data-faceask="facealb">${esc(x.faceAlbum)}</button>
    </div>
    <p class="note">${esc(x.faceKept)} <button type="button" class="linkbtn" data-legal="privacy">${esc(x.legalPrivacy)}</button> · <button type="button" class="linkbtn" data-legal="terms">${esc(x.legalTerms)}</button></p>
    <p class="err" id="faceerr" role="alert"></p>
  </section>
  <section id="faceout" aria-live="polite"></section>`
}

const FACE_OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]

let lastFace: Side | null = null
async function onFacePair(file: File) {
  await loadFace()
  const x = t(); const box = document.getElementById('pairout'); const err = document.getElementById('faceerr')!
  if (!box || !lastFace) return
  err.textContent = ''; box.innerHTML = `<article class="card"><p class="meta">${esc(x.faceBusy)}</p></article>`
  try {
    const cv = await F.fileToCanvas(file)
    const found = await Promise.race([F.findFace(cv), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 40000))])
    if (found === 'none') { box.innerHTML = ''; err.textContent = x.faceNone; return }
    if (found === 'many') { box.innerHTML = ''; err.textContent = x.faceMany; return }
    const m = F.measure(found)
    if (m.yaw > 0.24 || m.yawDeg > 55 || m.pitchDeg > 50) { box.innerHTML = ''; err.textContent = x.faceAngle(Math.round(m.yawDeg), Math.round(m.pitchDeg), Math.round(Math.abs(m.roll))); return }
    const r = F.readFace(m, lang), an = F.animalOf(m, r.axes, lang), wu = F.wuxingOf(m), wn = F.EL_NAME[lang] ?? F.EL_NAME.en
    const other: Side = { key: an.key, emoji: an.emoji, name: an.name, tags: an.tags, el: wu[0].el, elName: wn[wu[0].el][0] }
    const pr = F.pairOf(lastFace, other, lang)
    box.innerHTML = `<article class="card animal pair"><div class="aemoji" aria-hidden="true">${lastFace.emoji} × ${other.emoji}</div><h2>${esc(lastFace.name)}${lang === 'ko' ? '상' : ''} × ${esc(other.name)}${lang === 'ko' ? '상' : ''}</h2>
      <p class="atitle">${pr.score}${lang === 'ko' ? '점' : ''} · ${esc(pr.head)}</p>
      ${pr.lines.map((l) => `<p>${esc(l)}</p>`).join('')}
      <div class="row"><button class="go" type="button" id="pshare">${lang === 'ko' ? '궁합 결과 공유하기' : 'Share match'}</button></div><p class="ok" id="pshok" role="status"></p>
      <p class="meta">${lang === 'ko' ? '재미로 보는 궁합이에요. 사진은 저장되지 않아요.' : 'For fun only. Photos are not saved.'}</p></article>`
    box.scrollIntoView({ behavior: 'smooth', block: 'start' })
    document.getElementById('pshare')!.onclick = async () => {
      const txt = `${pr.shareText}\n${location.origin}${location.pathname}#face`
      try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); document.getElementById('pshok')!.textContent = x.faceShared } } catch { /* 취소 */ }
    }
  } catch (e) { box.innerHTML = ''; err.textContent = (e as Error).message === 'timeout' ? x.faceSlow : x.faceFail }
}

async function onFacePick(file: File) {
  await loadFace()
  const x = t()
  const err = document.getElementById('faceerr')!, out = document.getElementById('faceout')!
  err.textContent = ''
  out.innerHTML = `<article class="card scan"><div class="fphoto"></div><p class="scancap" id="scancap" role="status"></p><i class="scanbar"><b id="scanbar"></b></i></article>`
  const tScan = performance.now()
  let capTimer = 0
  const stopScan = () => clearInterval(capTimer)
  try {
    const cv = await F.fileToCanvas(file)
    // 사진 위로 스캔 빛줄기가 오르내린다(사진은 화면에만 쓰고 저장하지 않는다)
    const ov = F.makeOverlay(cv)
    cv.className = 'fcanvas'
    const wrapEl = document.createElement('div'); wrapEl.className = 'fwrap scanning'
    const beam = document.createElement('i'); beam.className = 'beam'
    const brk = document.createElement('i'); brk.className = 'brackets'
    wrapEl.append(cv, ov, brk, beam)
    out.querySelector('.fphoto')!.append(wrapEl)
    out.scrollIntoView({ behavior: 'smooth', block: 'start' })
    const caps = [...x.ringCaps]; let ci = 0
    const setCap = () => { document.getElementById('scancap')!.textContent = caps[ci++ % caps.length]; (document.getElementById('scanbar') as HTMLElement).style.width = Math.min(40, ci * 12) + '%' }
    setCap(); capTimer = window.setInterval(setCap, 1300)
    const found = await Promise.race([F.findFace(cv), new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 40000))])
    await new Promise((r) => setTimeout(r, Math.max(0, (/[?&]slow\b/.test(location.search) ? 12000 : 2600) - (performance.now() - tScan))))
    stopScan()
    if (found === 'none') { out.innerHTML = ''; err.textContent = x.faceNone; return }
    if (found === 'many') { out.innerHTML = ''; err.textContent = x.faceMany; return }
    const m = F.measure(found)
    const yw = Math.round(m.yawDeg), pt = Math.round(m.pitchDeg), rl = Math.round(Math.abs(m.roll))
    if (m.yaw > 0.24 || yw > 55 || pt > 50) {
      // 벗어난 정도를 알려주고, 인식된 얼굴 위치를 사진 위에 박스로 보여 준다
      const xs = found.pts.map((p) => p.x), ys = found.pts.map((p) => p.y)
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
      cv.className = 'fcanvas'
      const box = document.createElement('i'); box.className = 'fbox'
      box.style.cssText = `left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%`
      const w2 = document.createElement('div'); w2.className = 'fwrap'; w2.append(cv, box)
      out.innerHTML = '<article class="card scan"><div class="fphoto"></div></article>'
      out.querySelector('.fphoto')!.append(w2)
      err.textContent = x.faceAngle(Math.max(yw, m.yaw > 0.24 && yw < 55 ? 56 : 0), pt, rl)
      return
    }
    wrapEl.classList.remove('scanning')
    const cap = (txt: string, pct: number) => { document.getElementById('scancap')!.textContent = txt; (document.getElementById('scanbar') as HTMLElement).style.width = pct + '%' }
    cap(x.scan1, 15); await F.drawDots(ov, found)
    cap(x.scan2, 55); await F.drawGuide(ov, found, [...x.guideLabels])
    cap(x.scan3, 90); await new Promise((r) => setTimeout(r, 500))
    const r = F.readFace(m, lang)
    const an = F.animalOf(m, r.axes, lang)
    const debug = /[?&]debug\b/.test(location.search)
    const wu = F.wuxingOf(m), wn = F.EL_NAME[lang] ?? F.EL_NAME.en
    lastFace = { key: an.key, emoji: an.emoji, name: an.name, tags: an.tags, el: wu[0].el, elName: wn[wu[0].el][0] }
    const mom = F.momentsOf(m, r.axes, lang)
    const wuHtml = `<article class="rcard wux"><h3>${esc(x.wuTitle)}</h3><div class="wtop"><span class="wbadge">${esc(wn[wu[0].el][0])}</span><div><b>${wu[0].pct}%</b><em>${esc(wn[wu[0].el][1])}</em></div></div>
      <p>${esc((F.EL_BODY[lang] ?? F.EL_BODY.en)[wu[0].el])}</p><p class="meta">${esc(x.wuMix(wn[wu[1].el][0]))}</p>
      <div class="wbars">${wu.map((w) => `<div><span>${esc(wn[w.el][0])}</span><i class="tr"><b style="width:${Math.min(100, w.pct * 2)}%"></b></i><em>${w.pct}%</em></div>`).join('')}</div></article>`
    const pr0 = loadProfile()
    let comboHtml = ''
    if (pr0) { try { const cb = F.comboOf(wu[0].el, analyze(resultOf(pr0)), lang); comboHtml = `<article class="rcard combo"><h3>${esc(cb.title)}</h3>${cb.rows.map(([k, v]) => `<div class="mrow"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}<p class="meta">${esc(cb.note)}</p></article>` } catch { /* 사주 계산 실패 시 생략 */ } }
    const momHtml = `<article class="rcard mom"><h3>${esc(mom.title)}</h3><p class="meta">${esc(mom.intro)}</p>${mom.rows.map(([k, v]) => `<div class="mrow"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</article>`
    out.innerHTML = `<article class="card animal"><div class="aemoji" aria-hidden="true">${an.emoji}</div><h2>${esc(an.name)}${lang === 'ko' ? '상' : ' face'}</h2><p class="atitle">${esc(an.title)}</p>
      <div class="chips2">${an.tags.map((c) => `<span>#${esc(c)}</span>`).join('')}</div>
      <p>${esc(an.look)}</p>
      ${an.evidence.length ? `<p class="aevi"><b>${esc(an.similarT)}</b> ${an.evidence.map((e) => esc(e)).join(' · ')}</p>` : ''}
      <div class="amix">${an.mix.map((a) => `<div><span>${a.emoji} ${esc(a.name)}</span><i class="tr"><b style="width:${a.pct}%"></b></i><em>${a.pct}%</em></div>`).join('')}</div>
      <p>${esc(an.body)}</p><p>${esc(an.fortuneBody)}</p>
      <p class="amate">${esc(an.mate.label)} ${an.mate.emoji} ${esc(an.mate.name)}</p>
      <div class="row"><button class="go" type="button" id="fshare">${esc(x.faceShare)}</button></div><p class="ok" id="fshok" role="status"></p></article>
      ${wuHtml}
      ${lang === 'ko' ? (() => { const tt = F.titanOf(m); return `<article class="rcard"><h3>거인의 힘을 이어받는다면</h3><p><b>${esc(tt.name)}</b> · ${tt.pct}%</p><p>${esc(tt.line)}</p><p>${esc(tt.body)}</p><p class="meta">${esc(tt.cost)}</p>${tt.second ? `<p class="meta">다음으로 가까운 힘: ${esc(tt.second)}</p>` : ''}<p class="meta">재미로 만든 비공식 풀이예요. 원작과 관계가 없어요.</p></article>` })() : ''}
      <article class="rcard lead faceres"><div class="fphoto"></div><h3>${esc(r.headline)}</h3><p>${esc(r.cards[0].paras[0])}</p>
      <div class="chips2">${r.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
      <div class="axes">${r.axes.map((a) => `<div class="ax"><span>${esc(a.label)}</span><i class="tr"><b style="width:${a.value}%"></b></i><em>${a.value}</em></div>`).join('')}</div></article>
      ${r.cards.slice(1).map((c) => `<article class="rcard"><h3>${esc(c.title)}</h3>${c.paras.map((p) => `<p>${esc(p)}</p>`).join('')}</article>`).join('')}
      ${momHtml}
      <p class="note">${esc(r.note)}</p>
      ${debug ? `<pre class="dbg">${r.debug.map((d) => `${d.k}\t${d.v}\t${d.z}`).join('\n')}</pre>` : ''}
      ${comboHtml}
      <article class="card"><h3>${lang === 'ko' ? '친구와 관상 궁합' : 'Face match with a friend'}</h3><p class="meta">${lang === 'ko' ? '친구 사진 한 장을 더 선택하면 두 사람의 동물 궁합을 볼 수 있어요.' : 'Pick one more photo to see how your animals match.'}</p><div class="row"><button class="go" type="button" data-faceask="facepair">${lang === 'ko' ? '친구 사진 고르기' : 'Choose friend photo'}</button></div></article><section id="pairout" aria-live="polite"></section>
      <article class="card"><div class="row">${comboHtml ? '' : `<button class="go" type="button" data-mode="solo">${esc(x.faceToSaju)}</button>`}</div><div class="row"><button class="go filebtn ghost" type="button" data-faceask="facealb">${esc(x.faceAgain)}</button></div></article>`
    out.querySelector('.fphoto')!.append(wrapEl)
    out.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode as Mode; window.scrollTo(0, 0); render() }))
    out.querySelectorAll<HTMLElement>('[data-faceask]').forEach((b) => (b.onclick = () => askFaceConsent(b.dataset.faceask!)))
    document.getElementById('fshare')!.onclick = async () => {
      const ok = document.getElementById('fshok')!
      const url = location.origin + location.pathname + '#face'
      try {
        const blob = await makeFaceCard({ emoji: an.emoji, animal: an.name + (lang === 'ko' ? '상' : ' face'), title: an.title, tags: an.tags, axes: r.axes, brand: x.title, foot: 'saju.feedbuddi.com', mate: `${an.mate.label} ${an.mate.emoji} ${an.mate.name}` })
        const file = new File([blob], 'yongyong-face.png', { type: 'image/png' })
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: x.title, text: `${an.shareText}\n${url}` }); return }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'yongyong-face.png'; document.body.append(a); a.click(); a.remove()
        try { await navigator.clipboard.writeText(`${an.shareText}\n${url}`) } catch { /* 복사 불가 */ }
        ok.textContent = x.faceShared
      } catch (e) {
    if ((e as Error).name !== 'AbortError') ok.textContent = '' }
    }
    out.scrollIntoView({ behavior: 'smooth', block: 'start' })
  } catch (e) {
    stopScan()
    console.error('face', e)
    out.innerHTML = ''; err.textContent = (e as Error).message === 'timeout' ? x.faceSlow : x.faceFail
  }
}

function starHtml(): string {
  const x = t()
  return `<section class="card" aria-label="${esc(x.starPageT)}">
    <div class="freehead"><div><h2>${esc(x.starPageT)}</h2><p class="meta">${esc(x.starPageD)}</p></div><img class="fmascot" src="${art('dragon-orb')}" alt="" width="92" height="92"></div>
    <form id="starform" novalidate>
      ${dateField('sdate')}
      <div class="row">
        ${timeField('stime')}
        <label class="chk"><input type="checkbox" name="sunk" checked> ${x.unknownTime}</label>
      </div>
      ${cityField('s')}
      <p class="err" id="serr" role="alert"></p>
      <button class="go" type="submit">${esc(x.starGo)}</button>
    </form>
  </section>
  <section id="sout"></section>`
}

function onStarSubmit(e: Event) {
  if (!AS) { e.preventDefault(); void loadAstro().then(() => onStarSubmit(e)); return }
  e.preventDefault()
  const x = t()
  const f = e.target as HTMLFormElement
  const err = document.getElementById('serr')!
  const date = (f.elements.namedItem('sdate') as HTMLInputElement).value
  const timeV = (f.elements.namedItem('stime') as HTMLInputElement).value
  const unk = (f.elements.namedItem('sunk') as HTMLInputElement).checked || !timeV
  if (!date) { err.textContent = x.errDate; return }
  const city = pickCity(f, 's')
  if (!city) { err.textContent = x.errPlace; return }
  err.textContent = ''
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = unk ? [12, 0] : timeV.split(':').map(Number)
  const ac = AS!.astroFreeCard(AS!.natal({ year: y, month: m, day: d, hour: hh, minute: mm, latitude: city.lat, longitude: city.lon, timezone: city.tz, unknownTime: unk }), lang)
  const out = document.getElementById('sout')!
  out.innerHTML = `<article class="rcard lead"><h3>${esc(ac.title)}</h3>${ac.paras.map((p) => `<p>${esc(p)}</p>`).join('')}</article>
  <article class="card"><div class="row"><button class="go" type="button" data-mode="home">${esc(x.starMore)}</button></div></article>`
  out.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode as Mode; window.scrollTo(0, 0); render() }))
}

function onFreeSubmit(e: Event) {
  e.preventDefault()
  const x = t()
  const f = e.target as HTMLFormElement
  const err = document.getElementById('ferr')!
  const date = (f.elements.namedItem('fdate') as HTMLInputElement).value
  const timeV = (f.elements.namedItem('ftime') as HTMLInputElement).value
  const unk = (f.elements.namedItem('funk') as HTMLInputElement).checked
  const yjBox = f.querySelector<HTMLInputElement>('[data-yj]'); const yj = !!yjBox && yjBox.checked && !unk
  const gender = (f.querySelector('input[name=fg]:checked') as HTMLInputElement).value as 'M' | 'F'
  if (!date) { err.textContent = x.errDate; return }
  if (!unk && !timeV) { err.textContent = x.errTime; return }
  const city = pickCity(f, 'f')
  if (!city) { err.textContent = x.errPlace; return }
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = unk ? [12, 0] : timeV.split(':').map(Number)
  try {
    const result = calculateSaju({ year: y, month: m, day: d, hour: hh, minute: mm, gender, unknownTime: unk, jasiMethod: yj ? 'yajasi' : 'unified', latitude: city.lat, longitude: city.lon, timezone: city.tz })
    freePerson = { label: x.me, placeName: city.name, result }
    saveProfile(freePerson)
    mode = 'free'
    window.scrollTo(0, 0)
    render()
  } catch { err.textContent = x.errCalc }
}

/* ───────── 풀이 목록 (준비 중 카탈로그) ───────── */
function shopHtml(): string {
  const x = t()
  const items = x.shopItems.map(([emoji, name, desc, price]) => `<li class="prod"><span class="pe">${emoji}</span><div><b>${esc(name)}</b><p>${esc(desc)}</p></div><span class="pp">${esc(price)}</span></li>`).join('')
  return `<section class="card shop"><h2>${esc(x.shopTitle)}</h2><p class="meta">${esc(x.shopNote)}</p><ul class="prods">${items}</ul></section>`
}

const app = document.getElementById('app')!
// 기본은 한국어(검색 로봇은 영어 환경으로 들어와 영어 사이트로 읽히기 쉽다). 사용자가 EN을 누르면 그 선택을 기억한다
let lang: Lang = (() => { try { return localStorage.getItem('yy_lang') === 'en' ? 'en' : 'ko' } catch { return 'ko' } })()
let mode: Mode = 'home'
let invite: Invite | null = readInvite(location.hash)
if (invite) mode = 'invite'
else if (location.hash === '#tojeong') mode = 'tojeong'
else if (location.hash === '#mbti') mode = 'mbti'
else if (location.hash === '#iching') mode = 'iching'
else if (location.hash === '#koname') mode = 'koname'
else if (location.hash === '#dream') mode = 'dream'
else if (location.hash === '#tarot') mode = 'tarot'
else if (location.hash === '#astro') mode = 'astro'
else if (['gusung', 'taegil', 'name', 'year', 'today', 'newyear', 'face', 'hand', 'match', 'exam'].includes(location.hash.slice(1))) mode = location.hash.slice(1) as Mode
else if (location.hash === '#name') mode = 'name'
else if (location.hash === '#gusung') mode = 'gusung'
else if (location.hash === '#taegil') mode = 'taegil'
else if (location.hash === '#face') mode = 'face'
else if (location.hash === '#hand') mode = 'hand'
let lastMatch: { people: Person[]; m: ReturnType<typeof matchReading> } | null = null
let dayOffset = 0
let readLang: Lang = lang
const cityState: Record<string, City> = { a: SEOUL, b: SEOUL }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const t = () => T[lang]

function personForm(id: 'a' | 'b', label: string): string {
  const x = t()
  return `<fieldset class="card person" data-p="${id}">
    <legend class="tag">${esc(label)}</legend>
    <label>${x.nm}<input type="text" name="nm" maxlength="12" autocomplete="off"></label>
    <p class="note nmhint">${x.nmHint}</p>
    ${guestAsk && id === 'a' && lang === 'ko' ? `<label class="relrow">관계<select name="rel"><option>가족</option><option selected>친구</option><option>회사</option><option>기타</option></select></label>` : ''}
    ${dateField('date')}
    <div class="row">
      ${timeField('time')}
      <label class="chk"><input type="checkbox" name="unk"> ${x.unknownTime}</label>
    </div>
    <div class="row">
      <span class="gl">${x.gender}</span>
      <div class="seg" role="radiogroup" aria-label="${x.gender}">
        <label><input type="radio" name="g-${id}" value="F" checked><span>${x.female}</span></label>
        <label><input type="radio" name="g-${id}" value="M"><span>${x.male}</span></label>
      </div>
    </div>
    <label>${x.place}<input type="text" name="city" placeholder="${x.placeHint}" autocomplete="off" value="${esc(formatCityName(SEOUL))}"></label>
    <div class="acc" aria-live="polite"><div class="accrow"><b>${x.acc}</b><span class="accn">60%</span></div><i class="tr"><b class="accbar"></b></i><p class="note acctip"></p></div>
  </fieldset>`
}

// 유료화 준비: 시험 오픈 중에는 access()가 항상 open 이라 아래 잠금 화면은 나오지 않는다.
function lockedHtml(kind: 'need-login' | 'need-pay'): string {
  const p = CATALOG[mode]; const ko = lang === 'ko'
  return `<article class="card"><h2>${esc(ko ? (p?.nameKo ?? '') : mode)}</h2><p>${ko ? (kind === 'need-login' ? '로그인하면 볼 수 있어요.' : '전체 풀이는 결제 후 볼 수 있어요.') : (kind === 'need-login' ? 'Please sign in to view this.' : 'The full reading is available after purchase.')}</p></article>`
}
let joinMode = false
function render() {
  if (joinMode) return
  if (mode === 'home') { guestAsk = false; editMine = false; editFriendId = null }
  else if (!PROFILE_MODES.includes(mode) && !SELF_MODES.includes(mode)) { guestAsk = false; editMine = false; editFriendId = null }
  if (mode === 'newyear') { mode = 'year'; yearSel = Math.max(0, Math.min(1, 2027 - new Date().getFullYear())); yearAll = true; newYearMode = true } else if (mode !== 'year') newYearMode = false
  const x = t()
  document.documentElement.lang = lang
  document.title = x.title
  document.body.classList.toggle('bmhome', mode === 'home' && lang === 'ko')
  app.innerHTML = `
  <header class="top">
    <svg class="mtn" viewBox="0 0 560 200" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs><filter id="wash" x="-5%" y="-10%" width="110%" height="120%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="rough" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/><feGaussianBlur stdDeviation=".7"/></filter><linearGradient id="peak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1c19" stop-opacity=".95"/><stop offset=".7" stop-color="#1e1c19" stop-opacity=".35"/><stop offset="1" stop-color="#1e1c19" stop-opacity="0"/></linearGradient><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#ece5d2" stop-opacity="0"/><stop offset="1" stop-color="#ece5d2" stop-opacity="1"/></linearGradient></defs><path d="M0 128 L38 96 L70 110 L118 62 L160 104 L206 78 L250 116 L300 72 L352 112 L402 84 L452 118 L504 90 L560 110 V200 H0Z" fill="url(#peak)" opacity=".3" filter="url(#wash)"/><ellipse cx="190" cy="120" rx="230" ry="13" fill="#ece5d2" opacity=".8" filter="url(#wash)"/><path d="M0 156 L46 120 L92 142 L146 88 L206 146 L262 108 L334 156 L398 114 L458 150 L512 112 L560 138 V200 H0Z" fill="url(#peak)" opacity=".55" filter="url(#rough)"/><ellipse cx="400" cy="150" rx="210" ry="11" fill="#ece5d2" opacity=".75" filter="url(#wash)"/><path d="M0 184 L64 154 L126 174 L192 146 L262 180 L340 150 L424 180 L498 156 L560 176 V200 H0Z" fill="#1e1c19" opacity=".62" filter="url(#rough)"/><path d="M96 168 q3-16 7-4 q2-10 6 0 q-2 6-6 8z M470 170 q3-14 7-3 q3-9 6 1 q-3 6-7 7z" fill="#1e1c19" opacity=".7"/><rect width="560" height="200" fill="url(#fade)"/></svg><svg class="emblem ${mode === 'home' ? '' : 'sm'}" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="40" cy="40" r="36"/><circle cx="40" cy="40" r="31" stroke-opacity=".45"/><path d="M52 40a14 14 0 1 1-14-14 11 11 0 0 0 14 14z" fill="currentColor" stroke="none"/><circle cx="52" cy="24" r="1.6" fill="currentColor" stroke="none"/><circle cx="24" cy="54" r="1.2" fill="currentColor" stroke="none"/></svg>
    <h1 id="logo" role="link" tabindex="0" style="cursor:pointer">${x.title}</h1>
    ${mode === 'home' && !(lang === 'ko' && myProfile()) ? `<p class="sub">${esc(x.sub).replace(/\n/g, '<br>')}</p>` : ''}
    ${mode !== 'home' ? `<button class="homebtn" id="homebtn" type="button" aria-label="${lang === 'ko' ? '홈으로' : 'Home'}">🏠 ${lang === 'ko' ? '홈' : 'Home'}</button>` : ''}
    ${lang === 'ko' ? '<button class="srchbtn" id="srchbtn" type="button" aria-label="검색"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button>' : ''}
    <button class="langbtn" id="lang" type="button">${lang === 'ko' ? 'EN' : '한국어'}</button>
  </header>
  ${selBarHtml()}
  ${mode === 'home' ? homeHtml() : mode === 'menu' ? menuHtml() : mode === 'detail' ? detailHtml() : koOnly() ? koOnlyHtml() : mode === 'face' ? faceHtml() : mode === 'hand' ? handHtml() : mode === 'legal' ? legalHtml() : mode === 'star' ? starHtml() : mode === 'free' ? '<section id="out"></section>' : mode === 'taegil' ? taegilHtml() : mode === 'name' ? nameHtml() : mode === 'tarot' ? tarotHtml() : mode === 'dream' ? dreamHtml() : mode === 'koname' ? konameHtml() : mode === 'shop' ? shopHtml() : mode === 'solo' && loadProfile() ? '<section id="out"></section>' : mode === 'match' && loadProfile() && !guestAsk ? matchSavedHtml() : (mode === 'today' || mode === 'ask' || mode === 'year' || mode === 'report' || mode === 'pick' || mode === 'wealth' || mode === 'exam' || mode === 'tojeong' || mode === 'gusung' || mode === 'mbti' || mode === 'astro' || mode === 'iching' || mode === 'past' || isTopic(mode) || mode === 'pet' || mode === 'crew') && loadProfile() ? '<section id="out"></section>' : `<form id="form" novalidate>
    ${mode === 'invite' && invite ? `<section class="card promo"><img class="pimg" src="${art('dragon-hello')}" alt="" width="84" height="84"><div><h2>${esc(x.invT(invite.n))}</h2><p>${esc(x.invD)}</p></div></section>` : ''}
    ${guestAsk && editFriendId ? `<p class="whobar">저장된 정보를 수정해 주세요. 저장하면 바로 반영돼요. <button type="button" class="linkbtn" id="guestcancel">취소</button></p>` : guestAsk ? `<p class="whobar">${lang === 'ko' ? '친구 정보를 입력해 주세요. 이름을 입력하면 이 기기에 저장돼 다음에도 바로 선택할 수 있어요.' : 'Enter your friend’s birth info. It is saved on this device so you can pick it next time.'} <button type="button" class="linkbtn" id="guestcancel">${lang === 'ko' ? '취소' : 'Cancel'}</button></p>` : ''}
    ${editMine ? `<p class="whobar">내 정보를 수정해 주세요. 저장하면 바로 반영돼요. <button type="button" class="linkbtn" id="editcancel">취소</button></p>` : ''}
    ${mode === 'match' && !guestAsk && !editMine && loadProfile() ? '' : personForm('a', guestAsk ? (lang === 'ko' ? '친구' : 'Friend') : x.me)}
    ${mode === 'match' ? personForm('b', x.fav) : ''}
    <p class="err" id="err" role="alert"></p>
    <button class="go" type="submit">${mode === 'solo' ? x.go : mode === 'today' || mode === 'ask' || mode === 'year' || mode === 'report' || mode === 'pick' || mode === 'wealth' || mode === 'exam' || mode === 'tojeong' || mode === 'gusung' || mode === 'mbti' || mode === 'astro' || mode === 'iching' || mode === 'past' || isTopic(mode) || mode === 'pet' || mode === 'crew' ? (mode === 'today' || lang !== 'ko' ? x.todayGo : '무료 풀이 보기') : mode === 'invite' ? x.invGo : x.goMatch}</button>
  </form>
  <section id="out"></section>`}
  ${mode === 'detail' ? '' : navHtml()}
  <footer>
    <p>${x.fun}</p>
    <p>${x.footer}</p>
    <p><button type="button" class="linkbtn" data-legal="privacy">${x.legalPrivacy}</button> · <button type="button" class="linkbtn" data-legal="terms">${x.legalTerms}</button></p>
  </footer>`
  bind()
}

function bind() {
  { const lg = document.getElementById('logo'); const goHome = () => { document.getElementById('story')?.remove(); document.getElementById('introov')?.remove(); mode = 'home'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0, 0); render() }; if (lg) { lg.onclick = goHome; lg.onkeydown = (e) => { if (e.key === 'Enter') goHome() } } }
  const hb = document.getElementById('homebtn'); if (hb) hb.onclick = () => { mode = 'home'; if (location.hash) history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0, 0); render() }
  document.getElementById('lang')!.onclick = () => { lang = lang === 'ko' ? 'en' : 'ko'; readLang = lang; try { localStorage.setItem('yy_lang', lang) } catch { /* 저장 불가 */ } render() }
  app.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => (b.onclick = () => { mode = b.dataset.mode as Mode; window.scrollTo(0, 0); render() }))
  const bindFeed = () => document.querySelectorAll<HTMLElement>('#feed [data-detail]').forEach((b) => (b.onclick = () => openDetail(b.dataset.detail as Mode)))
  bindFeed()
  document.querySelectorAll<HTMLElement>('.catrow .cat').forEach((c) => (c.onclick = () => {
    homeCat = c.dataset.cat || '전체'
    document.querySelectorAll('.catrow .cat').forEach((e) => { const on = e === c; e.classList.toggle('on', on); e.setAttribute('aria-selected', String(on)) })
    const f = document.getElementById('feed'); if (f) { f.innerHTML = feedHtml(); bindFeed() }
  }))
  acctBind(); bindBanner(); bindDetail(); bindHome()
  document.getElementById('selchg')?.addEventListener('click', openSelectSheet)
  document.getElementById('selchg2')?.addEventListener('click', openSelectSheet)
  document.getElementById('selchg3')?.addEventListener('click', openSelectSheet)
  app.querySelectorAll<HTMLFieldSetElement>('fieldset.person').forEach((fs) => {
    const id = fs.dataset.p as 'a' | 'b'
    const input = fs.querySelector<HTMLInputElement>('input[name=city]')!
    const unk = fs.querySelector<HTMLInputElement>('input[name=unk]')!
    const time = fs.querySelector<HTMLInputElement>('input[name=time]')!
    const date = fs.querySelector<HTMLInputElement>('input[name=date]')!
    const accN = fs.querySelector<HTMLElement>('.accn')!, accBar = fs.querySelector<HTMLElement>('.accbar')!, accTip = fs.querySelector<HTMLElement>('.acctip')!
    let placeTouched = false
    const updAcc = () => {
      const x = t()
      const hasTime = !unk.checked && !!time.value, hasPlace = placeTouched
      const v = (date.value ? 60 : 0) + (hasTime ? 25 : 0) + (hasPlace ? 10 : 0) + 5
      accN.textContent = `${v}%`; accBar.style.width = `${v}%`
      accTip.textContent = !hasTime ? x.accTimeTip : !hasPlace ? x.accPlaceTip : x.accFull
    }
    unk.onchange = () => { time.disabled = unk.checked; setDT(fs, unk.checked); updAcc() }
    date.oninput = updAcc; time.oninput = updAcc
    updAcc()
    attachCity(input, (c) => { if (c) cityState[id] = c; placeTouched = true; updAcc() })
  })
  app.querySelectorAll<HTMLElement>('[data-faceask]').forEach((b) => (b.onclick = () => askFaceConsent(b.dataset.faceask!)))
  app.querySelectorAll<HTMLElement>('[data-legal]').forEach((b) => (b.onclick = () => { legalKind = b.dataset.legal as LegalDoc; legalFrom = mode === 'legal' ? legalFrom : mode; mode = 'legal'; window.scrollTo(0, 0); render() }))
  document.getElementById('form')?.addEventListener('submit', onSubmit)
  document.getElementById('handcam')?.addEventListener('change', (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) void onHandPick(f) })
  document.getElementById('handalb')?.addEventListener('change', (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) void onHandPick(f) })
  ;['facecam', 'facealb'].forEach((id) => document.getElementById(id)?.addEventListener('change', (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) void onFacePick(f) }))
  document.getElementById('facepair')?.addEventListener('change', (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) void onFacePair(f); (e.target as HTMLInputElement).value = '' })
  bindDT(app); bindCity('f'); bindCity('s')
  if (editMine && myProfile()) prefillMine(myProfile()!)
  else if (guestAsk && editFriendId) { const f = loadFriends().find((q) => q.id === editFriendId); if (f) { prefillMine(f.p, f.name, f.rel) } }
  ;(['funk', 'sunk'] as const).forEach((n) => {
    const c = document.querySelector<HTMLInputElement>(`input[name=${n}]`)
    if (c) { const f = () => setDT(c.closest('form')!, c.checked); c.onchange = f; f() }
  })
  document.getElementById('freeform')?.addEventListener('submit', onFreeSubmit)
  document.getElementById('starform')?.addEventListener('submit', onStarSubmit)
  if (mode === 'free') showFree()
  if (mode === 'solo' && loadProfile()) showResult([personOf(loadProfile()!)])
  if (mode === 'today' && loadProfile()) showToday()
  if (mode === 'year' && loadProfile()) showYear()
  if (mode === 'report' && loadProfile()) showReport()
  if (mode === 'pick' && loadProfile()) showPick()
  if (mode === 'wealth' && loadProfile()) showWealth()
  if (isTopic(mode) && loadProfile()) showTopic(mode)
  if (mode === 'pet' && loadProfile()) showPet()
  if (mode === 'crew' && loadProfile()) showCrewMap()
  if (mode === 'exam' && loadProfile()) showExam()
  if (mode === 'tojeong' && loadProfile()) showTojeong()
  if (mode === 'mbti' && loadProfile()) showMbti()
  if (mode === 'gusung' && loadProfile()) showGusung()
  if (mode === 'astro' && loadProfile()) void showAstro()
  if (mode === 'iching' && loadProfile()) showIching()
  if (mode === 'past' && loadProfile()) showPast()
  if (mode === 'taegil' && !koOnly()) initTaegil()
  if (mode === 'name' && !koOnly()) initName()
  if (mode === 'tarot') initTarot()
  if (mode === 'dream' && !koOnly()) initDream()
  if (mode === 'koname') initKoname()
  if (mode === 'ask' && loadProfile()) mountAsk(document.getElementById('out')!, lang, resultOf(loadProfile()!))
  const acc = access(mode)
  if (acc !== 'open') { const o = document.getElementById('out'); if (o) o.innerHTML = lockedHtml(acc); return }
  whoBar()
}
const SELF_MODES = ['solo'] // 저장된 내 사주가 있으면 폼 없이 바로 결과를 보여주는 화면
const PROFILE_MODES = ['today', 'ask', 'year', 'report', 'pick', 'wealth', 'exam', 'tojeong', 'gusung', 'mbti', 'astro', 'iching', 'past']

/* ───────── 사주 선택 (점신식): 맨 위에 "사주정보 [이름] [변경]"을 항상 보여준다 ───────── */
function myProfile(): Profile | null {
  if (!memProfile) { try { const raw = localStorage.getItem(PKEY); if (raw) memProfile = JSON.parse(raw) } catch { /* 무시 */ } }
  return memProfile
}
function curId(): string { return guestProfile ? (loadFriends().find((f) => sameProfile(f.p, guestProfile!))?.id ?? '') : 'me' }
function selectedName(): string {
  if (!guestProfile) return myProfile()?.name || '나'
  return loadFriends().find((f) => sameProfile(f.p, guestProfile!))?.name ?? '친구'
}
const birthLine = (p: Profile) => `${p.y}.${String(p.m).padStart(2, '0')}.${String(p.d).padStart(2, '0')} (양력) ${p.unk ? '태어난 시간 모름' : `${String(p.hh).padStart(2, '0')}:${String(p.mm).padStart(2, '0')}`} · ${p.gender === 'M' ? '남성' : '여성'}`
function selBarHtml(): string {
  if (lang !== 'ko' || !(mode === 'home' || mode === 'menu' || mode === 'detail' || PROFILE_MODES.includes(mode) || SELF_MODES.includes(mode))) return ''
  if (!myProfile() && !guestProfile) return ''
  return `<div class="selbar"><span class="sbl">사주 정보</span><b class="sbn">${esc(selectedName())}</b>${curId() === mainId() ? '<i class="mainb">대표</i>' : ''}<button type="button" class="sbtn" id="selchg">변경</button></div>`
}
const EL_OF: Record<string, string> = { 甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth', 庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water', 寅: 'wood', 卯: 'wood', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth', 申: 'metal', 酉: 'metal', 亥: 'water', 子: 'water' }
function miniChart(p: Profile): string {
  const r = resultOf(p)
  const names = ['시주', '일주', '월주', '년주']
  return `<div class="mini4" aria-label="사주 여덟 글자">${r.pillars.map((pl, i) => {
    const g = pl.pillar.ganzi
    if (g.includes('?')) return `<div class="mc"><i>${names[i]}</i><span class="mx">?</span><span class="mx">?</span></div>`
    return `<div class="mc"><i>${names[i]}</i><span class="mx el-${EL_OF[g[0]] ?? 'earth'}">${g[0]}</span><span class="mx el-${EL_OF[g[1]] ?? 'earth'}">${g[1]}</span></div>`
  }).join('')}</div>`
}
function openSelectSheet() {
  const me = myProfile()
  type Row = { id: string; name: string; rel: string; p: Profile }
  const rows = (): Row[] => [...(me ? [{ id: 'me', name: me.name || '나', rel: '본인', p: me }] : []), ...loadFriends().map((f) => ({ id: f.id, name: f.name, rel: f.rel || '친구', p: f.p }))]
  let tab = '전체'
  let pick = guestProfile ? (loadFriends().find((f) => sameProfile(f.p, guestProfile!))?.id ?? 'me') : 'me'
  document.getElementById('selsheet')?.remove()
  document.body.insertAdjacentHTML('beforeend', '<div class="sheetbg" id="selsheet"><div class="sheet sel" role="dialog" aria-modal="true" aria-label="사주 선택"></div></div>')
  const root = document.getElementById('selsheet')!
  const draw = () => {
    const all = rows(); const tabs = ['전체', '가족', '친구', '회사', '기타']
    const cnt = (t: string) => t === '전체' ? all.length : all.filter((r) => (t === '기타' ? !['가족', '친구', '회사', '본인'].includes(r.rel) : r.rel === t)).length
    const list = all.filter((r) => tab === '전체' || (tab === '기타' ? !['가족', '친구', '회사', '본인'].includes(r.rel) : r.rel === tab))
    root.querySelector('.sheet')!.innerHTML = `<div class="shhead"><button type="button" class="shx" id="shx" aria-label="닫기">✕</button><b>사주 선택</b><button type="button" class="linkbtn" id="shadd">추가하기 +</button></div>
    <div class="shtabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" class="shtab${t === tab ? ' on' : ''}" data-tab="${t}" aria-selected="${t === tab}">${t} ${cnt(t)}</button>`).join('')}</div>
    <ul class="shlist">${list.length ? list.map((r) => `<li><button type="button" class="shrow${r.id === pick ? ' on' : ''}" data-id="${r.id}" role="radio" aria-checked="${r.id === pick}"><span class="shn"><b>${esc(r.name)}</b>${r.id === 'me' ? '<i>본인</i>' : `<i>${esc(r.rel)}</i>`}${r.id === mainId() ? '<i class="mainb">대표</i>' : ''}<small>${esc(birthLine(r.p))}</small></span><span class="shrd" aria-hidden="true"></span></button>${r.id === mainId() ? '' : `<button type="button" class="shdel" data-main="${r.id}" aria-label="${esc(r.name)} 대표로 설정">대표</button>`}${r.id === 'me' ? '<button type="button" class="shdel" data-edit="me" aria-label="내 정보 수정">수정</button>' : `<button type="button" class="shdel" data-fedit="${r.id}" aria-label="${esc(r.name)} 수정">수정</button><button type="button" class="shdel" data-del="${r.id}" aria-label="${esc(r.name)} 삭제">삭제</button>`}</li>`).join('') : '<li class="note">이 분류에 저장된 사람이 없어요. 위 "추가하기"로 넣어 보세요.</li>'}</ul>
    <p class="note">저장한 정보는 이 기기에만 남아요. 로그인 후 계정 저장에 동의하면 계정에도 저장돼요.</p>
    <button type="button" class="go" id="shok">선택 완료</button>`
    root.querySelector('#shx')!.addEventListener('click', () => root.remove())
    root.querySelectorAll<HTMLElement>('.shtab').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab!; draw() }))
    root.querySelectorAll<HTMLElement>('.shrow').forEach((b) => b.addEventListener('click', () => { pick = b.dataset.id!; draw() }))
    root.querySelectorAll<HTMLElement>('.shdel').forEach((b) => b.addEventListener('click', () => {
      const f = loadFriends().find((q) => q.id === b.dataset.del)
      storeFriends(loadFriends().filter((q) => q.id !== b.dataset.del)); if (mainId() === b.dataset.del) setMain('me')
      if (f && guestProfile && sameProfile(guestProfile, f.p)) { guestProfile = null; pick = 'me' }
      if (pick === b.dataset.del) pick = 'me'
      draw()
    }))
    root.querySelectorAll<HTMLElement>('[data-main]').forEach((b) => b.addEventListener('click', () => { setMain(b.dataset.main!); pick = b.dataset.main!; guestProfile = pick === 'me' ? null : (loadFriends().find((f) => f.id === pick)?.p ?? null); dayOffset = 0; draw() }))
    root.querySelectorAll<HTMLElement>('[data-fedit]').forEach((b) => b.addEventListener('click', () => { root.remove(); guestProfile = null; editMine = false; editFriendId = b.dataset.fedit!; guestAsk = true; if (!PROFILE_MODES.includes(mode) && !SELF_MODES.includes(mode)) mode = 'solo'; window.scrollTo(0, 0); render() }))
    root.querySelector('[data-edit=me]')?.addEventListener('click', () => { root.remove(); guestProfile = null; guestAsk = false; editMine = true; if (!PROFILE_MODES.includes(mode) && !SELF_MODES.includes(mode)) mode = 'solo'; window.scrollTo(0, 0); render() })
    root.querySelector('#shadd')!.addEventListener('click', () => { root.remove(); guestProfile = null; editMine = false; editFriendId = null; guestAsk = true; if (!PROFILE_MODES.includes(mode) && !SELF_MODES.includes(mode)) mode = 'solo'; window.scrollTo(0, 0); render() })
    root.querySelector('#shok')!.addEventListener('click', () => {
      guestProfile = pick === 'me' ? null : (loadFriends().find((f) => f.id === pick)?.p ?? null)
      dayOffset = 0; root.remove(); render()
    })
  }
  root.addEventListener('click', (e) => { if (e.target === root) root.remove() })
  draw()
}

/** 내 정보 수정: 저장해 둔 값을 입력칸에 미리 채운다 */
function prefillMine(pr: Profile, nameOv?: string, rel?: string) {
  const fs = app.querySelector<HTMLFieldSetElement>('fieldset[data-p=a]'); if (!fs) return
  const ev = (el: Element) => el.dispatchEvent(new Event('change', { bubbles: true }))
  const nm = fs.querySelector<HTMLInputElement>('input[name=nm]'); if (nm && (nameOv ?? pr.name)) nm.value = (nameOv ?? pr.name)!
  const rs = fs.querySelector<HTMLSelectElement>('select[name=rel]'); if (rs && rel) rs.value = rel
  const setSel = (box: Element | null, k: string, v: number) => { const el = box?.querySelector<HTMLSelectElement>(`select[data-k=${k}]`); if (el) { el.value = String(v); ev(el) } }
  const dbox = fs.querySelector('.dsel[data-dt=date]'), tbox = fs.querySelector('.dsel[data-dt=time]')
  setSel(dbox, 'y', pr.y); setSel(dbox, 'm', pr.m); setSel(dbox, 'd', pr.d)
  const unk = fs.querySelector<HTMLInputElement>('input[name=unk]')!
  if (pr.unk) { unk.checked = true; ev(unk) } else { setSel(tbox, 'h', pr.hh); setSel(tbox, 'mi', pr.mm) }
  const yj = fs.querySelector<HTMLInputElement>('[data-yj]'); if (yj && pr.yj) yj.checked = true
  const g = fs.querySelector<HTMLInputElement>(`input[name=g-a][value=${pr.gender}]`); if (g) g.checked = true
  const city = fs.querySelector<HTMLInputElement>('input[name=city]')
  if (city && pr.place) { city.value = pr.place; const c = findCity(pr.place); if (c) cityState.a = c; city.dispatchEvent(new Event('input', { bubbles: true })) }
}
function whoBar() {
  document.getElementById('guestcancel')?.addEventListener('click', () => { guestAsk = false; editFriendId = null; render() })
  document.getElementById('editcancel')?.addEventListener('click', () => { editMine = false; render() })
}

function readPerson(id: 'a' | 'b', label: string): Person | string {
  const x = t()
  const fs = app.querySelector<HTMLFieldSetElement>(`fieldset[data-p=${id}]`)!
  const date = fs.querySelector<HTMLInputElement>('input[name=date]')!.value
  const timeV = fs.querySelector<HTMLInputElement>('input[name=time]')!.value
  const unk = fs.querySelector<HTMLInputElement>('input[name=unk]')!.checked
  const yjBox = fs.querySelector<HTMLInputElement>('[data-yj]'); const yj = !!yjBox && yjBox.checked && !unk
  const gender = (fs.querySelector<HTMLInputElement>(`input[name=g-${id}]:checked`)!.value) as 'M' | 'F'
  if (!date) return x.errDate
  if (!unk && !timeV) return x.errTime
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = unk ? [12, 0] : timeV.split(':').map(Number)
  const typed = fs.querySelector<HTMLInputElement>('input[name=city]')!.value
  const hit = findCity(typed)
  if (typed.trim() && !hit) return x.errPlace
  const city = hit ?? cityState[id]
  try {
    const tz = tzlookup(city.lat, city.lon)
    const result = calculateSaju({ year: y, month: m, day: d, hour: hh, minute: mm, gender, unknownTime: unk, jasiMethod: yj ? 'yajasi' : 'unified', latitude: city.lat, longitude: city.lon, timezone: tz })
    const nm = fs.querySelector<HTMLInputElement>('input[name=nm]')!.value.trim().slice(0, 12)
    return { label: nm || label, placeName: formatCityName(city), result }
  } catch {
    return x.errCalc
  }
}

function onSubmit(e: Event) {
  e.preventDefault()
  const x = t()
  const err = document.getElementById('err')!
  err.textContent = ''
  const people: Person[] = []
  const useSaved = mode === 'match' && !guestAsk && !editMine && !!loadProfile() // 궁합: 내 쪽은 저장된 내 정보로 자동 입력
  const a = useSaved ? personOf(loadProfile()!) : readPerson('a', x.me)
  if (typeof a === 'string') { err.textContent = a; return }
  people.push(a)
  if (mode === 'solo' && (guestAsk || editMine || !loadProfile())) { saveProfile(a); dayOffset = 0; render(); return }
  if (mode === 'today' || mode === 'ask' || mode === 'year' || mode === 'report' || mode === 'pick' || mode === 'wealth' || mode === 'exam' || mode === 'tojeong' || mode === 'gusung' || mode === 'mbti' || mode === 'astro' || mode === 'iching' || mode === 'past' || isTopic(mode) || mode === 'pet' || mode === 'crew') {
    saveProfile(a)
    dayOffset = 0
    render()
    return
  }
  if (mode === 'invite' && invite) {
    try {
      const result = calculateSaju({ year: invite.y, month: invite.m, day: invite.d, hour: invite.hh, minute: invite.mm, gender: invite.g, unknownTime: invite.u, latitude: invite.la, longitude: invite.lo, timezone: invite.tz })
      people.push({ label: invite.n || x.fav, placeName: '', result })
      showResult(people, matchHtml(people))
    } catch { err.textContent = x.errCalc }
    return
  }
  if (mode === 'match') {
    const b = readPerson('b', x.fav)
    if (typeof b === 'string') { err.textContent = b; return }
    people.push(b)
    showResult(people, matchHtml(people))
    return
  }
  showResult(people)
}

const stemEl = (s: string): El | null => (STEM_INFO[s]?.element as El) ?? null
const branchEl = (b: string): El | null => (BRANCH_ELEMENT[b] as El) ?? null

function plainHtml(r: SajuResult): string {
  if (lang !== 'ko') return ''
  try { const c = plainRead(r); return `<article class="rcard"><h3>${esc(c.title)}</h3>${c.rows.map(([k, v]) => `<div class="mrow"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}<details class="learn"><summary>용신 알아보기 (종류별 설명)</summary>${c.learn.map(([k, v]) => `<div class="mrow"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</details><p class="meta">${esc(c.note)}</p></article>` } catch { return '' }
}
const STEM_KO: Record<string, string> = { 甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무', 己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계' }
const BRANCH_KO: Record<string, string> = { 子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사', 午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해' }
const EL_NAME_KO: Record<El, string> = { tree: '나무', fire: '불', earth: '흙', metal: '쇠', water: '물' }
const EL_HAN_KO: Record<El, string> = { tree: '목', fire: '화', earth: '토', metal: '금', water: '수' }
const stemElKo = (s: string) => { const e = stemEl(s); return e ? EL_HAN_KO[e] : '' }
const branchElKo = (b: string) => { const e = branchEl(b); return e ? EL_HAN_KO[e] : '' }
const elState = (n: number): [string, string] => (n === 0 ? ['없어요', 'none'] : n === 1 ? ['적어요', 'low'] : n <= 3 ? ['알맞아요', 'ok'] : ['많아요', 'high'])

const GLOSSARY = `<details class="learn gloss"><summary>어려운 사주 용어 쉽게 보기</summary><dl>
  <dt>일간</dt><dd>여덟 글자 중 태어난 날의 위 글자예요. 사주에서 "나 자신"을 뜻해요.</dd>
  <dt>천간·지지</dt><dd>위쪽 글자(하늘의 기운) 10개를 천간, 아래쪽 글자(땅의 기운) 12개를 지지라고 해요.</dd>
  <dt>오행</dt><dd>나무·불·흙·쇠·물, 다섯 가지 기운이에요. 각 글자는 하나의 기운에 속해요. 글자 수를 세면 어떤 기운이 많고 적은지 알 수 있어요.</dd>
  <dt>십성</dt><dd>나(일간)와 다른 글자의 관계를 나타내는 이름이에요. 비견·겁재는 나와 같은 힘, 식신·상관은 표현하는 힘, 편재·정재는 돈, 편관·정관은 규칙과 책임, 편인·정인은 도움과 배움을 뜻해요.</dd>
  <dt>신강·신약</dt><dd>내 기운이 강한지(신강) 약한지(신약)를 나타내요. 좋고 나쁨을 따지는 것이 아니라 필요한 기운을 찾는 기준이에요.</dd>
  <dt>용신</dt><dd>내 사주의 균형을 맞춰 주는 기운이에요. 이 기운이 들어오는 해와 날은 힘을 얻는 시기로 봐요.</dd>
  <dt>대운</dt><dd>10년마다 바뀌는 큰 운의 흐름을 뜻해요. "지금" 표시된 칸이 현재 시기예요.</dd>
  <dt>12운성</dt><dd>기운이 태어나고 자라며 약해지고 쉬는 과정을 12단계로 나눈 것이에요. 참고용으로 봐 주세요.</dd></dl></details>`
function chartHtml(p: Person): string {
  const x = t()
  const ko = lang === 'ko'
  const r: SajuResult = p.result
  const unkTime = !!r.input.unknownTime
  const counts: Record<El, number> = { tree: 0, fire: 0, earth: 0, metal: 0, water: 0 }
  const cells = r.pillars.map((d, i) => {
    const hide = unkTime && i === 0
    const se = hide ? null : stemEl(d.pillar.stem)
    const be = hide ? null : branchEl(d.pillar.branch)
    if (se) counts[se]++
    if (be) counts[be]++
    const sipS = hide ? '?' : esc(ko ? (SIP_KO[d.stemSipsin] ?? d.stemSipsin) : d.stemSipsin)
    const sipB = hide ? '?' : esc(ko ? (SIP_KO[d.branchSipsin] ?? d.branchSipsin) : d.branchSipsin)
    const rdS = ko && !hide ? `<span class="rd">${STEM_KO[d.pillar.stem] ?? ''}${stemElKo(d.pillar.stem)}</span>` : ''
    const rdB = ko && !hide ? `<span class="rd">${BRANCH_KO[d.pillar.branch] ?? ''}${branchElKo(d.pillar.branch)}</span>` : ''
    return `<div class="pillar ${i === 1 ? 'me' : ''}">
      <div class="plabel">${ko ? (i === 1 ? '나(일)' : x.pillars[i] + '주') : x.pillars[i]}</div>
      <div class="ss">${sipS}</div>
      <div class="ch ${se ? EL_CLASS[se] : ''}">${hide ? '?' : d.pillar.stem}</div>${rdS}
      <div class="ch ${be ? EL_CLASS[be] : ''}">${hide ? '?' : d.pillar.branch}</div>${rdB}
      <div class="ss">${sipB}</div>
    </div>`
  })
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
  const bars = EL.map((k, i) => {
    const [st, cls] = elState(counts[k])
    return `<div class="bar"><span class="bl">${ko ? `<b>${EL_NAME_KO[k]}</b> <small>${EL_HAN_KO[k]}</small>` : `${EL_EMOJI[k]} ${x.elements[i]}`}</span><span class="track"><span class="fill ${EL_CLASS[k]}" style="width:${(counts[k] / total) * 100}%"></span></span><span class="bn">${counts[k]}</span>${ko ? `<span class="bs ${cls}">${st}</span>` : ''}</div>`
  }).join('')
  const dm = r.pillars[1].pillar.stem
  const dmEl = stemEl(dm)
  const now = Date.now()
  const curIdx = r.daewoon.reduce((acc, d, i) => (new Date(d.startDate).getTime() <= now ? i : acc), -1)
  const luck = r.daewoon.map((d, i) => `<div class="lk${i === curIdx ? ' now' : ''}"><b>${d.age}${x.age}${ko && i === curIdx ? ' · 지금' : ''}</b><span class="ch sm ${stemEl(d.ganzi[0]) ? EL_CLASS[stemEl(d.ganzi[0])!] : ''}">${d.ganzi[0]}</span><span class="ch sm ${branchEl(d.ganzi[1]) ? EL_CLASS[branchEl(d.ganzi[1])!] : ''}">${d.ganzi[1]}</span></div>`).join('')
  const title = ko ? `${p.label}${x.who}` : p.label === x.me ? 'My chart' : `${p.label}'s chart`
  let brief = ''
  if (ko) {
    try {
      const a = analyze(r)
      const top = EL.reduce((m, k) => (counts[k] > counts[m] ? k : m), EL[0])
      const lack = EL.filter((k) => counts[k] === 0).map((k) => EL_NAME_KO[k])
      brief = `<div class="brief">
        <div class="bhead"><span class="ch inline ${dmEl ? EL_CLASS[dmEl] : ''}">${dm}</span><div><b>${STEM_KO[dm] ?? ''}${dmEl ? EL_HAN_KO[dmEl] : ''} · ${esc(DM[dm] ?? '')}</b><small>나를 나타내는 글자(일간)예요</small></div></div>
        <ul class="bl3">
          <li><em>기운의 세기</em><span>${esc(a.strength.label)}</span></li>
          <li><em>가장 많은 기운</em><span>${EL_NAME_KO[top]}(${EL_HAN_KO[top]}) ${counts[top]}개</span></li>
          <li><em>없는 기운</em><span>${lack.length ? esc(lack.join('·')) : '모든 기운이 고루 있어요'}</span></li>
          <li><em>내게 필요한 기운</em><span>${EL_NAME_KO[a.yongsin.primary as El]}(${EL_HAN_KO[a.yongsin.primary as El]})</span></li>
        </ul></div>`
    } catch { /* 요약 없이 진행 */ }
  }
  const unseong = ko && !unkTime ? `<details class="learn us-d"><summary>12운성 보기 (기운의 시기별 세기)</summary><div class="uso">${r.pillars.map((d, i) => `<div><em>${x.pillars[i]}주</em><b>${esc(UN_KO[d.unseong] ?? d.unseong)}</b></div>`).join('')}</div></details>` : ''
  return `<article class="card chart">
    <h2>${esc(title)}</h2>
    <p class="meta">${r.input.year}.${r.input.month}.${r.input.day}${unkTime ? '' : ` ${String(r.input.hour).padStart(2, '0')}:${String(r.input.minute).padStart(2, '0')}`} · ${esc(p.placeName)}</p>
    ${brief}
    <h3>${ko ? '내 사주 여덟 글자' : x.dayMaster}</h3>
    <div class="pillars">${cells.join('')}</div>
    ${ko ? '<p class="hint">위쪽 칸은 십성(나와의 관계), 가운데는 천간·지지(하늘과 땅의 글자)를 뜻해요. 글자 색은 오행을 나타내요.</p>' : `<p class="dm">${x.dayMaster}: <span class="ch inline ${dmEl ? EL_CLASS[dmEl] : ''}">${dm}</span></p>`}
    ${unseong}
    <h3>${x.elTitle}</h3><div class="bars">${bars}</div>
    <h3>${x.luck}</h3><div class="luck">${luck}</div>
    ${ko ? GLOSSARY : ''}
  </article>`
}

function matchHtml(people: Person[]): string {
  const mp = matchPool(lang)
  const [A, B] = people
  const m = matchReading(A.result, analyze(A.result), B.result, analyze(B.result), lang)
  lastMatch = { people, m }
  const [lead, ...rest0] = m.cards
  const ac = AS!.astroMatchCard(AS!.natal(A.result.input as NatalIn), AS!.natal(B.result.input as NatalIn), lang)
  const rest = [...rest0, { kind: 'astro', title: ac.title, paras: ac.paras } as (typeof rest0)[number]]
  return `<article class="rcard lead score">
    <img class="smascot" src="${art('match-sprite')}" alt="" width="110" height="110">
    <div class="sc"><b>${m.score}</b><span>${esc(mp.ui.ofHundred)}</span><small>${esc(mp.ui.score)}</small></div>
    <h3>${esc(lead.title)}</h3>${lead.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    <div class="axes">${m.axes.slice(1).map((a) => `<div class="ax"><span>${esc(a.label)}</span><i class="tr"><b style="width:${a.value}%"></b></i><em>${a.value}</em></div>`).join('')}</div>
    <ul class="chips2">${m.chips.map((c) => `<li><small>${esc(c.k)}</small>${esc(c.v)}</li>`).join('')}</ul>
  </article>
  ${lang === 'ko' && matchKind === 'love' ? pairStoryHtml(pairStory(analyze(A.result).dayStem, analyze(B.result).dayStem), A.label, B.label) : ''}
  ${lang === 'ko' ? (() => { const aA = analyze(A.result), aB = analyze(B.result); const mc = matchCalc(A.result, aA, B.result, aB); if (matchKind === 'friend') return chapHtml(friendChapters({ calc: mc, a: A.label, b: B.label, ra: A.result, A: aA, rb: B.result, B: aB, now: new Date() })); if (matchKind === 'betray') return chapHtml(betrayChapters({ calc: mc, a: A.label, b: B.label, ra: A.result, A: aA, rb: B.result, B: aB, now: new Date() })); if ((REL_KINDS as readonly string[]).includes(matchKind)) return chapHtml(relChapters({ kind: matchKind as RelK, calc: mc, a: A.label, b: B.label, A: aA, B: aB, gender: B.result.input.gender })); const chs = matchChapters({ calc: mc, a: A.label, b: B.label, dayBranchA: A.result.pillars[1].pillar.branch, dayBranchB: B.result.pillars[1].pillar.branch, yearA: A.result.input.year, yearB: B.result.input.year, now: new Date() }); return chapHtml(chs) })() : ''}
  ${matchKind !== 'love' ? '' : rest.map((c) => `<article class="rcard"><h3>${esc(c.title)}</h3>${c.paras.map((p) => `<p>${esc(p)}</p>`).join('')}${c.list ? `<ul>${c.list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}</article>`).join('')}
  ${lang === 'ko' ? `<article class="card" id="mbtipair"><h3>MBTI 궁합도 함께 보기 (재미)</h3><p class="meta">두 사람의 MBTI를 선택하면 서로의 사주와 상대 유형이 어떻게 어울리는지 알려줘요.</p>
    <div class="row"><select id="mtA" aria-label="첫 번째 사람의 MBTI">${['<option value="">첫 번째 사람 MBTI</option>', ...TYPE_LIST.map((x) => `<option>${x}</option>`)].join('')}</select>
    <select id="mtB" aria-label="두 번째 사람의 MBTI">${['<option value="">두 번째 사람 MBTI</option>', ...TYPE_LIST.map((x) => `<option>${x}</option>`)].join('')}</select></div>
    <div id="mtout"></div></article>` : ''}
  <p class="note">${esc(mp.ui.note)}</p>
  <article class="card share"><h3>${esc(t().shT)}</h3>
    ${invite ? `<div class="row"><button class="go" type="button" id="again">${esc(t().again)}</button></div>` : ''}
    <div class="row"><button class="go${invite ? ' ghost' : ''}" type="button" id="shsend">${esc(t().shSend)}</button></div>
    <div class="row"><button class="go ghost" type="button" id="shcard">${esc(t().shCard)}</button></div>
    <p class="note">${esc(t().shPriv)}</p><p class="ok" id="shok" role="status"></p></article>`
}

const ZOO = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'sheep', 'monkey', 'rooster', 'dog', 'pig']
const ZOO_KO = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지']
function soloTopHtml(p: Person): string {
  const r: SajuResult = p.result
  const a = analyze(r)
  const dm = r.pillars[1].pillar.stem
  const dmEl = stemEl(dm)
  const bi = EARTH.indexOf(String(r.pillars[1].pillar.branch))
  const z = bi >= 0 ? ZOO[bi] : ''
  const need = EL_NAME_KO[a.yongsin.primary as El]
  const recs: [string, string, string][] = [
    ['today', '이 사주로 오늘의 운세 보기', `오늘 들어오는 기운과 ${need} 기운이 만나는 시간대를 확인해요`],
    ['newyear', '2027 신년운세 보기', '올해 월별 흐름과 큰 결정을 내리기 좋은 달'],
    ['pick', '연애·인연 흐름 보기', '끌리는 사람의 유형과 인연이 들어오는 시기'],
    ['wealth', '재물·직업 풀이 보기', '맞는 일의 방향과 돈이 붙는 때'],
  ]
  return `<article class="card solotop">
    <div class="sthead">${z ? zxImg(z, 'stars', 'stzoo') : ''}<div><small>${p.label === '나' ? '나의 사주' : esc(p.label) + '님의 사주'}</small><b>${STEM_KO[dm] ?? ''}${dmEl ? EL_HAN_KO[dmEl] : ''} · ${esc(DM[dm] ?? '')}</b>${z ? `<span>일주 동물 · ${ZOO_KO[bi]}</span>` : ''}</div></div>
    <p class="stline">아래에서 내 사주 풀이를 읽고, 이어서 볼 운세를 골라 보세요.</p>
    <div class="strecs">${recs.map(([g, t2, d]) => `<button type="button" class="strec" data-detail="${g}"><span class="strp">${chImg('menu-' + g)}</span><span class="strt"><b>${esc(t2)}</b><small>${esc(d)}</small></span><i>›</i></button>`).join('')}</div>
  </article>`
}
function showResult(people: Person[], lead = '') {
  if (!AS) { void loadAstro().then(() => showResult(people, lead)); return }
  const x = t()
  const out = document.getElementById('out')!
  const render2 = () => buildPrompt(mode === 'match' ? 'match' : 'solo', readLang, people)
  const soloTop = lang === 'ko' && mode === 'solo' && people.length === 1 ? soloTopHtml(people[0]) : ''
  const soloRows = lang === 'ko' && mode === 'solo' && people.length === 1 ? rowHtml('이 사주로 이어서 보기', ['today', 'newyear', 'tojeong', 'tarot', 'match', 'face']) : ''
  const soloRead = lang === 'ko' && mode === 'solo' && people.length === 1 ? chapHtml(selfChapters(people[0].result, analyze(people[0].result), new Date())) : ''
  out.innerHTML = `${soloTop}${soloRead}${lead}${lead ? `<details class="charts"><summary>${esc(matchPool(lang).ui.charts)}</summary>${people.map(chartHtml).join('')}</details>` : people.map(chartHtml).join('')}
  ${soloRows}
  ${lang === 'ko' ? '' : `<article class="card ai">
    <h2>${x.aiTitle}</h2>
    <p>${x.aiDesc}</p>
    <div class="row between"><span>${x.reading}</span>
      <div class="seg small"><label><input type="radio" name="rl" value="ko" ${readLang === 'ko' ? 'checked' : ''}><span>한국어</span></label><label><input type="radio" name="rl" value="en" ${readLang === 'en' ? 'checked' : ''}><span>English</span></label></div></div>
    <button class="go" id="copy" type="button">${x.copy}</button>
    <div class="ais">
      <a data-u="https://gemini.google.com/app" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a>
      <a data-u="https://chatgpt.com/" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a>
      <a data-u="https://claude.ai/new" href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a>
    </div>
    <p class="ok" id="ok" role="status"></p>
    <details><summary>${x.preview}</summary><pre id="pv"></pre></details>
    <p class="note">🔒 ${x.privacy}</p>
  </article>`}`
  const pv = document.getElementById('pv')
  const refresh = () => { if (pv) pv.textContent = render2() }
  refresh()
  out.querySelectorAll<HTMLInputElement>('input[name=rl]').forEach((r) => (r.onchange = () => { readLang = r.value as Lang; refresh() }))
  const copy = async () => {
    const text = render2()
    try { await navigator.clipboard.writeText(text) } catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove()
    }
    const okEl = document.getElementById('ok'); if (okEl) okEl.textContent = x.copied
  }
  const cpBtn = document.getElementById('copy'); if (cpBtn) cpBtn.onclick = copy
  out.querySelectorAll<HTMLAnchorElement>('.ais a').forEach((a) => a.addEventListener('click', copy))
  out.querySelectorAll<HTMLElement>('[data-detail]').forEach((b) => (b.onclick = () => openDetail(b.dataset.detail as Mode)))
  out.querySelectorAll<HTMLElement>('.nrall[data-mode]').forEach((b) => (b.onclick = () => { mode = 'menu'; window.scrollTo(0, 0); render() }))
  bindShare()
  bindMbtiPair(people)
  out.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function bindMbtiPair(people: Person[]) {
  const a = document.getElementById('mtA') as HTMLSelectElement | null, b = document.getElementById('mtB') as HTMLSelectElement | null
  if (!a || !b || people.length < 2) return
  const go = () => {
    const o = document.getElementById('mtout')!
    if (!a.value || !b.value) { o.innerHTML = ''; return }
    const r = pairRead(analyze(people[0].result), analyze(people[1].result), a.value, b.value)
    o.innerHTML = `<p class="dbody"><b>${esc(r.head)} · MBTI까지 보면 ${r.score}점</b></p>${r.lines.map((l) => `<p class="dbody">${esc(l)}</p>`).join('')}<p class="note">재미와 참고용 점수예요. 사주 궁합 점수와는 별도로 계산해요.</p>`
  }
  a.onchange = go; b.onchange = go
}

function bindShare() {
  const send = document.getElementById('shsend'), card = document.getElementById('shcard')
  if (!send || !card || !lastMatch) return
  const x = t(), ok = document.getElementById('shok')!
  const { people, m } = lastMatch
  document.getElementById('again')?.addEventListener('click', () => { history.replaceState(null, '', location.pathname); invite = null; mode = 'match'; render(); window.scrollTo(0, 0) })
  send.onclick = async () => {
    const a = people[0]
    const url = makeInviteUrl(a.result.input as Parameters<typeof makeInviteUrl>[0], a.label === x.me ? '' : a.label)
    const text = x.shText(m.score, m.headline)
    try {
      if (navigator.share) { await navigator.share({ title: x.title, text, url }); return }
    } catch (e) { if ((e as Error).name === 'AbortError') return }
    try { await navigator.clipboard.writeText(`${text}\n${url}`) } catch {
      const ta = document.createElement('textarea'); ta.value = `${text}\n${url}`; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove()
    }
    ok.textContent = x.shCopied
  }
  card.onclick = async () => {
    try {
      const blob = await makeCard({ score: m.score, headline: m.headline, axes: m.axes, brand: x.title, foot: 'saju.feedbuddi.com' })
      const file = new File([blob], 'yongyong-match.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: x.title }); return }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'yongyong-match.png'; document.body.append(a); a.click(); a.remove()
      ok.textContent = x.shSaved
    } catch (e) { if ((e as Error).name !== 'AbortError') ok.textContent = '' }
  }
}

{ const mid = mainId(); if (mid !== 'me') { const f = loadFriends().find((q) => q.id === mid); if (f) guestProfile = f.p; else setMain('me') } }
{ const mid = mainId(); if (mid !== 'me') { const f = loadFriends().find((q) => q.id === mid); if (f) guestProfile = f.p; else setMain('me') } }
const crewSlug = new URLSearchParams(location.search).get('crew')
if (crewSlug && /^[a-z0-9]{6,12}$/.test(crewSlug)) {
  // 친구가 초대 링크로 들어온 경우: 사이트 첫 화면 대신 합류 화면부터 보여준다(다른 곳의 render() 호출이 덮어쓰지 않게 잠근다)
  joinMode = true
  void showCrewJoin(crewSlug, { root: app, resultOf, esc, lat: SEOUL.lat, lon: SEOUL.lon, home: () => { history.replaceState(null, '', location.pathname); location.reload() } })
} else {
  if (new URLSearchParams(location.search).get('go') === 'crew') { history.replaceState(null, '', location.pathname); startService('crew' as Mode) }
  render()
  showSplash()
  setTimeout(() => { if (mode === 'home' && loadProfile()) maybeNotice((g) => { if (g === 'story') (document.querySelector('[data-story]') as HTMLElement | null)?.click() }) }, 1500)
  setTimeout(() => void loadAstro(), 1200) // 첫 화면이 뜬 뒤 미리 받아 둔다
}
// 탭을 켜 둔 채 날짜가 바뀌면(자정이 지나거나 다음 날 다시 열면) 어제 화면이 그대로 남는다.
// 화면에 돌아왔을 때 날짜가 달라졌으면 오늘 기준으로 다시 그린다. 입력 중인 화면은 건드리지 않는다.
let shownDay = new Date().toDateString()
function refreshIfNewDay() {
  if (document.visibilityState !== 'visible') return
  const now = new Date().toDateString()
  if (now === shownDay) return
  shownDay = now
  if (!loadProfile()) return
  const el = document.activeElement
  if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return
  if (mode === 'today' || mode === 'year' || mode === 'home') { dayOffset = 0; render() }
}
document.addEventListener('visibilitychange', refreshIfNewDay)
window.addEventListener('pageshow', refreshIfNewDay)
window.addEventListener('focus', refreshIfNewDay)
setInterval(refreshIfNewDay, 60000)
// 질문권 링크(?tk=번호)로 들어오면 질문권을 이 기기에 저장하고 주소창에서 지운다.
try {
  const q = new URLSearchParams(location.search)
  const tk = q.get('tk') ?? ''
  if (/^[0-9a-f]{32}$/.test(tk)) {
    // 이미 가진 질문권을 말없이 덮어쓰지 않는다(남이 보낸 링크로 내 질문권이 사라지는 것 방지)
    const had = localStorage.getItem('fb-saju-ticket')
    if (!had || had === tk || window.confirm(lang === 'ko' ? '이미 가진 질문권이 있어요. 링크의 질문권으로 바꿀까요? 바꾸면 지금 가진 질문권은 이 기기에서 사라져요.' : 'You already have a ticket. Replace it with the one in this link? Your current ticket will be removed from this device.')) localStorage.setItem('fb-saju-ticket', tk)
    q.delete('tk')
    history.replaceState(null, '', location.pathname + (q.toString() ? `?${q}` : '') + location.hash)
  }
} catch { /* 저장소를 쓸 수 없으면 건너뜀 */ }
function acctBind() {
  document.getElementById('aout')?.addEventListener('click', async () => {
    if (!(await acctLogout())) { acct.msg = '로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.'; render(); return }
    acct.in = false; acct.synced = false; acct.askConsent = false; acct.msg = '로그아웃했어요. 이 기기에 저장된 내 사주도 삭제했어요.'
    clearProfile(); storeFriendsLocalOnly([])
    render()
  })
  document.getElementById('adel')?.addEventListener('click', async () => {
    if (!window.confirm('계정과 서버에 저장된 내 사주를 모두 삭제해요. 되돌릴 수 없어요. 계속할까요?')) return
    // 서버에서 실제로 지워졌을 때만 완료라고 말한다
    if (!(await deleteAccount())) { acct.msg = '탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.'; render(); return }
    acct.in = false; acct.synced = false; acct.askConsent = false; acct.msg = '탈퇴가 완료됐어요. 서버에 저장된 정보를 모두 삭제했어요.'
    clearProfile(); storeFriendsLocalOnly([])
    render()
  })
  document.getElementById('asave')?.addEventListener('click', async () => {
    const ok = (document.getElementById('aok') as HTMLInputElement | null)?.checked
    if (!ok) { acct.msg = '정보를 저장하지 못했어요. 동의 칸을 체크한 뒤 다시 시도해 주세요.'; render(); return }
    const done = await consentSave(loadProfile(), loadFriends())
    acct.msg = done ? '내 사주를 계정에 저장했어요.' : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'
    render()
  })
}
function storeFriendsLocalOnly(f: Friend[]) { memFriends = f; try { localStorage.setItem(FKEY, JSON.stringify(f)) } catch { /* 무시 */ } }
// 로그인 상태 확인 → 서버에 저장된 내 사주가 있으면 이 기기에 적용
{
  const q = new URLSearchParams(location.search)
  const lg = q.get('login')
  if (lg) {
    acct.msg = lg === 'ok' ? '로그인했어요.' : lg === 'unavailable' ? '이 로그인은 아직 준비 중이에요.' : '로그인하지 못했어요. 다시 시도해 주세요.'
    q.delete('login'); history.replaceState(null, '', location.pathname + (q.toString() ? `?${q}` : '') + location.hash)
  }
  void initAccount().then((d) => {
    if (d) {
      if (d.profile) { memProfile = d.profile; try { localStorage.setItem(PKEY, JSON.stringify(d.profile)) } catch { /* 무시 */ } }
      if (Array.isArray(d.friends)) storeFriendsLocalOnly(d.friends)
    }
    if (mode === 'home') render()
  })
}
void ticketBanner(lang)
