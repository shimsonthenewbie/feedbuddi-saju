// 검색에 잡히는 설명 페이지(정적 HTML)와 sitemap.xml을 public/ 에 만든다.
// 내용은 아래 PAGES 에서만 고치면 된다. 실행: node scripts/gen-seo.mjs
import { mkdirSync, writeFileSync } from 'node:fs'

const ORIGIN = 'https://saju.feedbuddi.com'
const SITE = '용용사주'
const CONTACT = 'followonder99@gmail.com'

const PAGES = [
  {
    slug: 'today',
    title: '오늘의 운세 – 생년월일로 보는 하루 흐름',
    desc: '생년월일만 넣으면 오늘 하루의 기운과 조심할 점, 잘 맞는 일을 쉬운 말로 알려 드려요. 로그인 없이 무료.',
    h1: '오늘의 운세, 사주로 보면 이래요',
    cta: ['오늘의 운세 보러 가기', '/'],
    body: [
      ['사주로 보는 오늘의 운세란?', ['사주는 태어난 해·달·날·시를 네 개의 기둥으로 세운 뒤, 각 기둥을 목·화·토·금·수 다섯 기운으로 나눠 읽는 방법이에요. 오늘의 운세는 이 타고난 기운에 "오늘 날짜가 가진 기운(일진)"이 어떻게 닿는지를 살펴서 하루의 흐름을 짚어요.', '별자리나 띠로 보는 운세는 같은 날 같은 결과가 많은 사람에게 나가지만, 사주는 생년월일시마다 오늘과 닿는 모양이 달라서 사람마다 다른 풀이가 나와요.']],
      ['무엇을 알려 주나요?', ['오늘 힘이 되는 기운과 쉬어 가야 할 기운, 사람을 만날 때 신경 쓸 점, 일이나 공부에서 서두르면 좋을지 차분히 가면 좋을지 같은 흐름을 말해 드려요. 좋다 나쁘다로 단정하지 않고 "이런 경향이 있으니 이렇게 해 보세요"라는 말투로 안내해요.']],
      ['더 정확하게 보려면', ['태어난 시간까지 넣으면 네 기둥이 모두 세워져서 풀이가 더 촘촘해져요. 시간을 모르면 모르는 대로 세 기둥만으로도 볼 수 있어요.']],
    ],
    faq: [['오늘의 운세는 매일 바뀌나요?', '네. 오늘 날짜의 기운이 매일 달라지기 때문에 같은 사람도 날마다 다른 풀이가 나와요.'], ['태어난 시간을 몰라도 되나요?', '괜찮아요. 시간을 모르면 연·월·일 세 기둥으로 풀이해요.']],
  },
  {
    slug: 'newyear-2027',
    title: '2027 정미년 신년운세 – 일간별·띠별·월별 흐름',
    desc: '2027년 정미년(붉은 양의 해)의 기운, 내 일간별 흐름, 띠별 합·충, 월별 간지와 조심할 시기를 쉬운 말로 정리했어요. 내 사주로 직접 보는 신년운세도 무료예요.',
    h1: '2027 정미년 신년운세',
    cta: ['내 신년운세 보기', '/'],
    body: [
      ['2027년은 어떤 해인가요?', ['2027년은 간지로 정미년(丁未年)이에요. 위 글자 정(丁)은 음의 불, 아래 글자 미(未)는 음의 흙이고, 십이지의 여덟 번째인 미는 양이에요. 그래서 "붉은 양의 해"라고도 불러요. 이 해의 기둥이 가진 소리 오행(납음)은 천하수(天河水)로, 하늘의 은하수처럼 높은 곳에서 내리는 물이라는 뜻이에요.', '불과 흙의 기운이 겹치는 해라서 따뜻하고 표현이 활발한 대신, 마음이 앞서 서두르거나 열이 올라 지치기 쉬운 해로 읽어요. 같은 해라도 내 사주에 불·흙이 이미 많은 사람은 기운이 넘칠 수 있고, 적은 사람은 도움이 될 수 있어요.', '입춘이 새해의 시작이에요. 입춘은 2027년 2월 4일 전후라서, 그 전에 태어난 사람은 사주에서 전년도(병오년) 사람으로 계산해요. 정확한 입춘 시각은 용용사주가 알아서 반영해요.']],
      ['내 일간으로 보는 정화(丁火)의 의미', ['사주에서 나를 대표하는 글자는 태어난 날의 위 글자인 일간이에요. 올해의 위 글자 정화가 내 일간과 어떤 관계인지에 따라 한 해의 주제가 달라져요. 아래는 일반적인 경향이고, 실제로는 사주 전체와 함께 읽어야 해요.'],
        { head: ['내 일간', '정화는 나에게', '올해의 주제'], rows: [
          ['갑목(甲)', '상관', '재능과 표현이 살아나요. 말이 앞서 구설이 생기지 않게 조심해요.'],
          ['을목(乙)', '식신', '여유롭게 만들고 즐기기 좋아요. 취미가 일이 되기도 해요.'],
          ['병화(丙)', '겁재', '경쟁자와 지출이 늘어요. 나눌 사람과 몫을 정해 두면 좋아요.'],
          ['정화(丁)', '비견', '나와 같은 기운이 겹쳐요. 독립심이 커지고 동료와 힘을 겨루게 돼요.'],
          ['무토(戊)', '정인', '배움과 도움을 받는 해예요. 자격, 공부, 안정적인 지원과 인연이 있어요.'],
          ['기토(己)', '편인', '독특한 공부와 직감이 강해요. 생각이 많아지니 결정은 천천히 해요.'],
          ['경금(庚)', '정관', '책임과 평가가 따라와요. 직장·규칙 안에서 인정받을 기회가 있어요.'],
          ['신금(辛)', '편관', '압박과 도전이 와요. 힘들지만 그만큼 단련돼요. 건강과 무리를 챙겨요.'],
          ['임수(壬)', '정재', '꾸준한 수입과 관리의 해예요. 정리·저축·계약에 유리해요.'],
          ['계수(癸)', '편재', '큰 돈과 사업 기회가 움직여요. 크게 벌 수도 크게 나갈 수도 있어요.'],
        ] }],
      ['내 띠로 보는 2027년', ['사주의 아래 글자(지지)는 띠로 알 수 있어요. 올해의 미(양)와 내 띠가 만나면 합, 충, 형 같은 관계가 생겨요. 이것은 태어난 해의 띠만 본 단순한 경향이고, 태어난 달·날·시의 글자까지 보면 더 정확해요.'],
        { head: ['내 띠', '미(양)와의 관계', '경향'], rows: [
          ['양띠(未)', '같은 글자', '내 해가 돌아왔어요. 변화와 새 출발의 기운이 있고, 무리하지 않는 게 좋아요.'],
          ['말띠(午)', '육합', '서로 끌어당겨 도움을 주고받아요. 인연과 협력에 좋아요.'],
          ['토끼띠(卯)·돼지띠(亥)', '삼합(해묘미)', '같은 편이 되어 힘이 모이는 해예요. 함께 하는 일에 유리해요.'],
          ['소띠(丑)', '충', '부딪히며 변동이 생겨요. 이동, 이직, 이사 같은 변화가 있을 수 있어요.'],
          ['개띠(戌)', '형·파', '신경 쓸 일과 마찰이 생겨요. 말과 약속을 한 번 더 확인해요.'],
          ['쥐띠(子)', '해', '작은 오해와 서운함이 쌓이기 쉬워요. 대화로 풀어요.'],
          ['뱀띠(巳)', '화의 기운 공유', '불의 기운이 이어져 활동이 활발해요. 다만 열이 오르기 쉬워요.'],
          ['호랑이띠(寅)·용띠(辰)·원숭이띠(申)·닭띠(酉)', '큰 관계 없음', '특별한 합충 없이 무난해요. 월별 흐름과 본인 사주에 따라 달라져요.'],
        ] }],
      ['월별 흐름: 올해의 달 간지', ['사주의 달은 양력 1일이 아니라 절기를 기준으로 바뀌어요. 정미년은 임인월(壬寅月)로 시작해요. 날짜는 해마다 하루쯤 다를 수 있어 대략으로 적어요.'],
        { head: ['달', '월 간지', '시작(대략)', '이 달의 분위기'], rows: [
          ['2월', '임인(壬寅)', '2/4', '새해의 시작. 계획을 세우고 사람을 만나기 좋아요.'],
          ['3월', '계묘(癸卯)', '3/6', '움직임이 늘고 일이 풀려요. 정리할 것도 챙겨요.'],
          ['4월', '갑진(甲辰)', '4/5', '시작하는 일이 많고 바빠져요.'],
          ['5월', '을사(乙巳)', '5/6', '불의 기운이 오르기 시작해요. 표현이 활발해져요.'],
          ['6월', '병오(丙午)', '6/6', '불이 강한 달. 서두르거나 열이 오르기 쉬워 쉬어 가요.'],
          ['7월', '정미(丁未)', '7/7', '올해 기운과 같은 달. 기운이 겹쳐 극단으로 가지 않게 조절해요.'],
          ['8월', '무신(戊申)', '8/7', '열이 가라앉고 현실적인 정리와 수확에 좋아요.'],
          ['9월', '기유(己酉)', '9/8', '결과를 정리하고 마무리하기 좋아요.'],
          ['10월', '경술(庚戌)', '10/8', '술(戌)과 올해의 미가 부딪혀 마찰이 생기기 쉬워요. 말조심, 약속 확인이 필요해요.'],
          ['11월', '신해(辛亥)', '11/7', '차분해지고 배움과 계획에 좋아요.'],
          ['12월', '임자(壬子)', '12/7', '물의 기운이 강해져 쉬어 가며 돌아보기 좋아요.'],
          ['다음 1월', '계축(癸丑)', '1/5', '축(丑)과 올해의 미가 충해 변동이 생기기 쉬워요. 큰 결정은 서두르지 않아요.'],
        ] }],
      ['올해 챙기면 좋은 것', ['불과 흙의 기운이 겹치는 해라서 열을 식히는 생활이 도움이 돼요. 충분한 수분과 수면, 무리하지 않는 일정이 기본이에요.', '돈과 관계에서는 큰 결정을 한 번에 몰아서 하지 않고, 서두르는 달(6월, 7월, 10월, 1월)에는 확인을 한 번 더 하면 좋아요.', '이 글의 내용은 모두 일반적인 경향이에요. 실제 흐름은 태어난 시간까지 넣은 내 사주 전체로 봐야 정확해요.']],
      ['입춘을 기준으로 해요', ['사주에서 새해는 1월 1일이 아니라 입춘부터 시작해요. 그래서 1월이나 2월 초에 태어난 분은 전년도 기준으로 계산될 수 있어요. 용용사주는 이 기준을 반영해 풀이해요.']],
    ],
    faq: [['신년운세는 유료인가요?', '지금은 베타 기간이라 무료로 볼 수 있어요.'], ['띠별 운세와 뭐가 달라요?', '띠는 태어난 해 하나만 보지만 사주는 연·월·일·시를 모두 보기 때문에 더 개인에게 맞는 풀이가 나와요.'], ['2027년은 몇 월부터 정미년인가요?', '사주에서는 입춘(2027년 2월 4일 전후)부터 정미년이에요. 그 전은 병오년으로 봐요.'], ['태어난 시간을 몰라도 신년운세를 볼 수 있나요?', '네. 시간을 모르면 연·월·일 세 기둥으로 풀이해요.']],
  },
  {
    slug: 'saju-basics',
    title: '사주팔자란? 쉽게 설명하는 사주 기초',
    desc: '사주팔자의 뜻, 네 기둥과 여덟 글자, 일간과 오행, 대운·세운을 어려운 한자 없이 쉽게 설명해요.',
    h1: '사주팔자, 쉽게 이해하기',
    cta: ['내 사주 무료로 보기', '/'],
    body: [
      ['사주팔자는 무슨 뜻인가요?', ['사주(四柱)는 "네 개의 기둥", 팔자(八字)는 "여덟 글자"라는 뜻이에요. 태어난 해·달·날·시를 각각 하늘의 글자(천간)와 땅의 글자(지지) 두 글자로 바꾸면 기둥 4개, 글자 8개가 돼요.']],
      ['일간이 중심이에요', ['네 기둥 가운데 태어난 날의 위 글자를 일간이라고 하고, 나 자신을 나타내는 중심으로 봐요. 나머지 글자들이 일간과 어떤 관계인지를 보면서 성격, 일, 인간관계의 경향을 읽어요.']],
      ['대운과 세운', ['대운은 약 10년 단위로 바뀌는 큰 흐름이고, 세운은 해마다 바뀌는 흐름이에요. 타고난 사주는 그대로지만 이 흐름과 만나는 모양이 시기마다 달라져요.']],
      ['사주는 정해진 운명인가요?', ['아니에요. 사주는 타고난 성향과 시기별 흐름을 보여 주는 참고 도구예요. 용용사주는 재미와 참고를 위한 풀이이며, 의학·법률·투자 같은 중요한 결정을 대신하지 않아요.']],
    ],
    faq: [['태어난 시간을 모르면 못 보나요?', '세 기둥(연·월·일)만으로도 기본 풀이는 가능해요.'], ['양력과 음력 중 뭘 넣나요?', '평소 아는 생일을 그대로 넣으세요. 음력이면 음력으로 선택하면 돼요.']],
  },
  {
    slug: 'five-elements',
    title: '오행(목·화·토·금·수) 쉽게 알아보기',
    desc: '사주의 핵심인 오행 다섯 기운의 성질과 서로 돕고 누르는 관계, 내게 부족한 기운 찾는 법을 쉽게 설명해요.',
    h1: '오행, 나를 이루는 다섯 기운',
    cta: ['내 오행 보러 가기', '/'],
    body: [
      ['다섯 기운의 성질', ['목(木)은 뻗어 나가는 성장과 시작, 화(火)는 열정과 표현, 토(土)는 안정과 중재, 금(金)은 결단과 정리, 수(水)는 지혜와 유연함을 나타내요. 어느 하나가 좋고 나쁜 게 아니라 사람마다 비율이 달라요.']],
      ['서로 돕고 누르는 관계', ['목은 화를, 화는 토를, 토는 금을, 금은 수를, 수는 목을 도와요(상생). 반대로 목은 토를, 토는 수를, 수는 화를, 화는 금을, 금은 목을 눌러요(상극). 사주 풀이는 이 관계로 내 사주의 균형을 살펴요.']],
      ['부족한 기운, 어떻게 쓰나요?', ['사주에서 부족하거나 도움이 되는 기운을 용신이라고 불러요. 그 기운과 어울리는 색, 방향, 활동을 일상에서 가볍게 챙겨 보는 정도로 참고하면 돼요.']],
    ],
    faq: [['오행이 한쪽으로 쏠리면 나쁜가요?', '나쁘다기보다 성향이 뚜렷하다는 뜻이에요. 뚜렷한 만큼 강점도 분명해요.']],
  },
  {
    slug: 'gunghap',
    title: '사주 궁합 – 두 사람의 기운이 맞는 정도',
    desc: '두 사람의 생년월일로 서로의 기운이 어떻게 맞고 부딪히는지, 잘 지내는 방법까지 쉽게 알려 드려요.',
    h1: '사주 궁합, 이렇게 봐요',
    cta: ['궁합 보러 가기', '/'],
    body: [
      ['궁합은 무엇을 보나요?', ['두 사람의 사주를 나란히 놓고 오행이 서로 돕는지 누르는지, 일간끼리 어떤 관계인지, 글자끼리 합이나 충이 있는지를 살펴봐요.']],
      ['점수보다 대화 방식', ['궁합은 "맞다 안 맞다"로 끝내기보다 서로의 다른 점을 어떻게 다루면 좋을지 알아보는 도구로 쓰면 좋아요. 용용사주는 잘 맞는 부분, 부딪히기 쉬운 부분, 서로 챙기면 좋은 점을 함께 알려 드려요.']],
      ['연인·친구·가족 모두 볼 수 있어요', ['연애 상대뿐 아니라 친구, 동료, 가족과도 비교해 볼 수 있어요. 상대 정보는 저장하지 않고 풀이에만 써요.']],
    ],
    faq: [['궁합이 나쁘면 헤어져야 하나요?', '아니에요. 경향을 참고하는 용도이고, 관계는 서로의 노력으로 달라져요.']],
  },
  {
    slug: 'face-reading',
    title: '관상 동물상 테스트 – 사진 한 장으로 닮은 동물 찾기',
    desc: '얼굴 사진으로 닮은 동물상 상위 3가지와 오행 기운을 재미로 알아보세요. 사진은 내 기기에서만 분석하고 서버에 저장하지 않아요.',
    h1: '관상 동물상 테스트',
    cta: ['동물상 테스트 해 보기', '/#face'],
    body: [
      ['어떻게 분석하나요?', ['얼굴의 눈 기울기, 코와 입의 비율, 턱선 같은 윤곽 특징을 재서 15가지 동물상 가운데 가까운 순서대로 비율로 보여 드려요. 하나로 딱 자르지 않고 "여우 48% · 고양이 30%"처럼 섞인 모습을 알려 줘요.']],
      ['사진은 안전한가요?', ['분석은 내 기기 안에서만 이뤄져요. 사진은 서버로 보내지 않고 저장하지 않아요.']],
      ['사주와 함께 보기', ['사주를 입력해 둔 상태라면 얼굴의 오행 기운과 사주의 기운을 같이 비교해 볼 수 있어요. 친구와 둘이 해 보는 관상 궁합도 있어요.']],
      ['재미로 즐겨 주세요', ['관상 결과는 재미로 보는 경향이에요. 성격이나 능력을 판단하는 근거가 아니에요.']],
    ],
    faq: [['정면 사진이 아니면 어떻게 되나요?', '얼굴이 많이 돌아가거나 기울면 각도를 알려 드리고 다시 찍도록 안내해요.'], ['PC에서도 되나요?', '네. 카메라로 바로 찍거나 사진을 골라서 분석할 수 있어요.']],
  },
  {
    slug: 'hand-reading',
    title: '손 모양 관상 – 손 사진으로 보는 오행 기운',
    desc: '손가락 길이와 비율로 나의 오행 기운을 재미로 알아보세요. 사진은 내 기기에서만 분석해요.',
    h1: '손 모양으로 보는 나의 기운',
    cta: ['손 모양 보기', '/#hand'],
    body: [
      ['손금이 아니라 손 모양이에요', ['손바닥의 선(손금)이 아니라 손가락의 길이와 비율, 손의 넓이 같은 모양을 재서 다섯 오행 가운데 어떤 기운이 두드러지는지 보여 드려요.']],
      ['사진은 저장하지 않아요', ['분석은 기기 안에서만 이뤄지고 사진은 서버에 보내거나 저장하지 않아요.']],
      ['재미로 즐겨 주세요', ['결과는 참고용 경향이에요. 사주나 얼굴 결과와 같이 보면 더 재미있어요.']],
    ],
    faq: [['어느 손으로 찍나요?', '손바닥이 보이게 손가락을 펴고 한 손을 화면에 담아 주세요.']],
  },
  {
    slug: 'exam-day',
    title: '시험 날 사주 – 수능·면접 날 컨디션 흐름',
    desc: '시험이나 면접 날의 기운과 컨디션 흐름을 내 사주로 확인하고 당일 챙길 점을 알아보세요.',
    h1: '시험 날 사주, 컨디션 흐름 보기',
    cta: ['시험 날 사주 보기', '/'],
    body: [
      ['어떤 날을 볼 수 있나요?', ['수능, 자격증, 면접처럼 중요한 날짜를 정해 그날의 기운이 내 사주와 어떻게 닿는지 살펴봐요.']],
      ['무엇을 알려 주나요?', ['집중이 잘 되는 시간대의 경향, 긴장하기 쉬운 부분, 당일 마음가짐과 챙길 점을 쉬운 말로 알려 드려요.']],
      ['부담 갖지 마세요', ['결과는 재미와 응원을 위한 참고예요. 시험 결과는 준비한 만큼 나와요. 마음 편히 보고 힘내세요.']],
    ],
    faq: [['날짜는 미리 볼 수 있나요?', '네. 날짜를 직접 골라 볼 수 있어요.']],
  },
  {
    slug: 'about',
    title: '용용사주 소개 – 용하디 용한 사주',
    desc: '용용사주는 생년월일만으로 오늘의 운세, 신년운세, 궁합, 관상까지 쉬운 말로 풀어 주는 사주 서비스예요.',
    h1: '용용사주 소개',
    cta: ['지금 시작하기', '/'],
    body: [
      ['용용사주는 이런 서비스예요', ['마스코트 용용이가 생년월일만으로 오늘의 운세, 신년운세, 고민 상담, 궁합, 관상 동물상, 손 모양 풀이까지 쉬운 말로 알려 드려요. 로그인 없이 바로 쓸 수 있어요.']],
      ['풀이는 이렇게 만들어져요', ['풀이는 전통 명리학(자평명리) 기준의 계산과 규칙으로 만들어요. 기본 풀이는 계산된 결과를 바탕으로 한 글이고, 상담처럼 개인 질문에는 선택적으로 AI를 함께 써요.']],
      ['공개 코드', ['사주 계산 엔진은 오픈소스로 공개되어 있어요. 소스는 GitHub 저장소 shimsonthenewbie/feedbuddi-saju 에서 볼 수 있어요.']],
      ['문의', [`문의는 ${CONTACT} 로 보내 주세요.`]],
    ],
    faq: [],
  },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const CSS = `:root{--wine:#3b4590;--ink:#1c2255;--paper:#f3f4fb;--tan:#dde1f2}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.8 system-ui,-apple-system,'Noto Sans KR',sans-serif}header,main,footer{max-width:720px;margin:0 auto;padding:0 18px}header{padding-top:18px;padding-bottom:8px}header a{color:var(--wine);font:700 20px system-ui,-apple-system,'Noto Sans KR',sans-serif;text-decoration:none}h1{font:700 28px/1.4 system-ui,-apple-system,'Noto Sans KR',sans-serif;color:var(--wine);margin:18px 0 10px}h2{font:700 20px/1.5 system-ui,-apple-system,'Noto Sans KR',sans-serif;margin:30px 0 6px;border-bottom:1px solid var(--tan);padding-bottom:4px}p{margin:8px 0}.lead{color:#555b80}.cta{display:block;margin:26px 0;text-align:center;background:var(--wine);color:#fff;text-decoration:none;font:700 18px system-ui,-apple-system,'Noto Sans KR',sans-serif;padding:14px;border-radius:14px;border:0}nav ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 14px}nav a{color:var(--wine)}details{margin:6px 0}summary{cursor:pointer;font-weight:700}footer{padding:24px 18px 40px;color:#6b7090;font-size:14px}small{display:block}.tw{overflow-x:auto;margin:10px 0}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.6}th,td{border:1px solid var(--tan);padding:6px 9px;text-align:left;vertical-align:top}th{background:#e6e9f7;white-space:nowrap}`

const nav = (cur) => `<nav aria-label="다른 풀이"><ul>${PAGES.filter((p) => p.slug !== cur).map((p) => `<li><a href="/${p.slug}/">${esc(p.title.split(' – ')[0])}</a></li>`).join('')}</ul></nav>`

const tableHtml = (t) => `<div class="tw"><table><thead><tr>${t.head.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`

function render(p) {
  const url = `${ORIGIN}/${p.slug}/`
  const faqLd = p.faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } : null
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: SITE, item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: p.h1, item: url }] }
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)} | ${SITE}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${SITE}">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" href="/favicon-96.png" sizes="96x96">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/fonts/fonts.css">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>
${faqLd ? `<script type="application/ld+json">${JSON.stringify(faqLd)}</script>` : ''}
</head>
<body>
<header><a href="/">${SITE}</a></header>
<main>
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.desc)}</p>
<a class="cta" href="${p.cta[1]}">${esc(p.cta[0])}</a>
${p.body.map(([h, ps, tb]) => `<section><h2>${esc(h)}</h2>${ps.map((t) => `<p>${esc(t)}</p>`).join('')}${tb ? tableHtml(tb) : ''}</section>`).join('\n')}
${p.faq.length ? `<section><h2>자주 묻는 질문</h2>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : ''}
<a class="cta" href="${p.cta[1]}">${esc(p.cta[0])}</a>
${nav(p.slug)}
</main>
<footer><small>풀이는 재미와 참고를 위한 경향이며 의학·법률·투자 등 중요한 결정을 대신하지 않아요.</small><small><a href="/">${SITE}</a> · 문의 ${CONTACT} · <a href="https://github.com/shimsonthenewbie/feedbuddi-saju" rel="noopener">소스 코드 (AGPL-3.0)</a></small></footer>
</body>
</html>
`
}

for (const p of PAGES) {
  mkdirSync(`public/${p.slug}`, { recursive: true })
  writeFileSync(`public/${p.slug}/index.html`, render(p))
}
const today = new Date().toISOString().slice(0, 10)
const urls = [['/', 'daily', '1.0'], ...PAGES.map((p) => [`/${p.slug}/`, 'weekly', p.slug === 'newyear-2027' ? '0.9' : '0.7'])]
writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, c, pr]) => `  <url><loc>${ORIGIN}${u}</loc><lastmod>${today}</lastmod><changefreq>${c}</changefreq><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`)
console.log('seo pages:', PAGES.length)
