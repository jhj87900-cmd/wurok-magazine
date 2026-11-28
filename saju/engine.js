/* ============================================================
   우럭여사의 도파민 사주 — 사주 계산 엔진 (engine.js)
   만세력 계산: lunar-javascript (로컬 vendor, CDN 폴백)
   모든 계산은 브라우저 안에서만 이루어집니다.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./lunar.js'));
  } else {
    root.SajuEngine = factory(root);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (L) {

  var VERSION = '1.0.0';

  /* ---------- 기본 자료 ---------- */
  var GAN = [
    { ko: '갑', han: '甲', el: '목', yy: '양' },
    { ko: '을', han: '乙', el: '목', yy: '음' },
    { ko: '병', han: '丙', el: '화', yy: '양' },
    { ko: '정', han: '丁', el: '화', yy: '음' },
    { ko: '무', han: '戊', el: '토', yy: '양' },
    { ko: '기', han: '己', el: '토', yy: '음' },
    { ko: '경', han: '庚', el: '금', yy: '양' },
    { ko: '신', han: '辛', el: '금', yy: '음' },
    { ko: '임', han: '壬', el: '수', yy: '양' },
    { ko: '계', han: '癸', el: '수', yy: '음' }
  ];
  var ZHI = [
    { ko: '자', han: '子', el: '수', animal: '쥐' },
    { ko: '축', han: '丑', el: '토', animal: '소' },
    { ko: '인', han: '寅', el: '목', animal: '호랑이' },
    { ko: '묘', han: '卯', el: '목', animal: '토끼' },
    { ko: '진', han: '辰', el: '토', animal: '용' },
    { ko: '사', han: '巳', el: '화', animal: '뱀' },
    { ko: '오', han: '午', el: '화', animal: '말' },
    { ko: '미', han: '未', el: '토', animal: '양' },
    { ko: '신', han: '申', el: '금', animal: '원숭이' },
    { ko: '유', han: '酉', el: '금', animal: '닭' },
    { ko: '술', han: '戌', el: '토', animal: '개' },
    { ko: '해', han: '亥', el: '수', animal: '돼지' }
  ];
  var ELS = ['목', '화', '토', '금', '수'];
  var EL_HAN = { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' };
  var EL_COLOR = { 목: '#5C8E68', 화: '#C2605A', 토: '#B0894E', 금: '#8C889C', 수: '#4F7396' };
  var EL_SOFT = { 목: '#E8F0E5', 화: '#FAE7E3', 토: '#F5ECDD', 금: '#EDECF2', 수: '#E4ECF3' };
  var GEN = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };   // 생
  var CTRL = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };  // 극

  function idxOf(list, ko) {
    for (var i = 0; i < list.length; i++) if (list[i].ko === ko) return i;
    return -1;
  }
  function ganInfo(g) { return GAN[idxOf(GAN, g)] || null; }
  function zhiInfo(z) { return ZHI[idxOf(ZHI, z)] || null; }

  /* 만세력 라이브러리는 한자를 돌려줍니다 → 한글 간지로 변환 */
  function toKoGan(han) {
    for (var i = 0; i < GAN.length; i++) if (GAN[i].han === han) return GAN[i].ko;
    return null;
  }
  function toKoZhi(han) {
    for (var i = 0; i < ZHI.length; i++) if (ZHI[i].han === han) return ZHI[i].ko;
    return null;
  }

  /* 십신(十神) — 일간과 다른 천간의 관계 */
  function shiShen(dayGan, otherGan) {
    var d = ganInfo(dayGan), o = ganInfo(otherGan);
    if (!d || !o) return null;
    var sameYY = d.yy === o.yy;
    if (d.el === o.el) return sameYY ? '비견' : '겁재';
    if (GEN[d.el] === o.el) return sameYY ? '식신' : '상관';
    if (CTRL[d.el] === o.el) return sameYY ? '편재' : '정재';
    if (CTRL[o.el] === d.el) return sameYY ? '편관' : '정관';
    if (GEN[o.el] === d.el) return sameYY ? '편인' : '정인';
    return null;
  }

  /* ---------- 일간 10가지 얼굴 ---------- */
  var DAY_PROFILE = {
    '갑': {
      title: '하늘로 곧게 뻗는 큰 나무',
      emoji: '🌳',
      oneLiner: '한번 마음먹으면 끝까지 가는, 앞장서는 사람',
      mbti: 'ENFJ',
      personality: [
        '갑목은 숲의 큰 나무예요. 옆으로 휘지 않고 위로 곧게 자라듯, 생각이 뚜렷하고 한번 정한 일은 끝을 봅니다.',
        '남에게 기대기보다 내가 앞장서는 쪽이 편해요. 모임에서도 자연스럽게 중심이 되곤 하지요.',
        '속은 정이 많아서, 겉으로는 단단해도 가까운 사람에게는 한없이 부드럽습니다.'
      ],
      charm: '곧은 태도가 만들어 내는 신뢰감. 말과 행동이 달라지지 않아서 사람들이 따라옵니다.',
      love: '좋아하면 직진! 밀당보다 진심으로 표현하는 편이에요. 다만 상대를 이끌려는 마음이 세서, 가끔은 한 걸음 물러나 기다려 주면 더 깊어집니다.',
      money: '크게 벌고 크게 쓰는 스타일. 씀씀이가 시원한 대신 들어오는 길도 큽니다. 큰 지출은 한 번 더 확인하는 습관이 재물을 지켜요.',
      job: ['교육·강의·상담처럼 사람을 세우는 일', '기획·대표·리더 자리', '브랜드를 처음부터 만들어 가는 일'],
      strength: '추진력과 원칙',
      caution: '고집이 세고, 지는 걸 싫어해요',
      dopamine: '내가 세운 계획대로 일이 척척 풀릴 때',
      luckyColor: '초록 · 연두',
      luckyPlace: '나무가 많은 공원, 산책길',
      kicker: '당신은 \'시작하는 사람\'이에요. 새 일을 벌일 때 가장 빛납니다.'
    },
    '을': {
      title: '담장을 타고 오르는 넝쿨',
      emoji: '🌿',
      oneLiner: '부드럽게 휘어서 결국엔 이겨 내는 사람',
      mbti: 'ISFJ',
      personality: [
        '을목은 돌담을 감아 오르는 넝쿨이에요. 세게 밀지 않아도 조금씩, 그러나 끝까지 자리를 잡습니다.',
        '사람 마음을 읽는 눈치가 빨라요. 그래서 싸우지 않고도 원하는 걸 이뤄 내지요.',
        '겉은 순해 보여도 속은 질겨서, 정말 중요한 순간에는 누구보다 단단합니다.'
      ],
      charm: '상대를 편하게 만드는 부드러움. 함께 있으면 긴장이 풀립니다.',
      love: '상대의 기분을 먼저 살피는 다정한 연애. 다만 참다가 한 번에 마음이 닫히니, 불편한 건 그때그때 말해 주세요.',
      money: '작은 돈도 놓치지 않고 모으는 살림 재주. 꾸준함이 복이 되어 돌아옵니다.',
      job: ['사람을 챙기는 일(상담·코칭·돌봄)', '디자인·글쓰기·감성 콘텐츠', '두 사람 사이를 잇는 중간 역할'],
      strength: '유연함과 끈기',
      caution: '속마음을 너무 참아요',
      dopamine: '누군가에게 꼭 필요한 사람이 되었다는 말을 들을 때',
      luckyColor: '연둣빛 · 아이보리',
      luckyPlace: '화분 많은 카페, 온실',
      kicker: '당신은 \'이어 주는 사람\'이에요. 사람과 사람 사이에서 빛납니다.'
    },
    '병': {
      title: '한낮의 태양',
      emoji: '☀️',
      oneLiner: '어디서든 분위기를 밝히는, 숨길 수 없는 존재감',
      mbti: 'ENFP',
      personality: [
        '병화는 하늘 높이 뜬 태양이에요. 가리지 않고 다 비추기 때문에, 좋아하는 마음도 숨기지 못합니다.',
        '웃음이 크고 말이 시원해서, 방에 들어서면 공기가 밝아져요.',
        '뒤끝이 거의 없습니다. 화가 나도 금방 풀리고, 미워도 오래 미워하지 못해요.'
      ],
      charm: '텐션과 솔직함. 함께 있으면 기분이 좋아지는 사람.',
      love: '첫눈에 확 불붙는 스타일. 다만 뜨거운 만큼 식는 것도 빨라서, 설렘 다음의 평범한 날들을 견디는 게 숙제예요.',
      money: '쓰는 데 인색하지 않아 통이 큽니다. 사람 때문에 나가는 돈이 많으니, 딱 한 줄만 정해 두면 좋아요.',
      job: ['방송·영상·강연처럼 무대가 있는 일', '홍보·마케팅·영업', '사람을 모으는 모임의 기획자'],
      strength: '밝음과 추진력',
      caution: '욱하는 성질, 마무리가 약해요',
      dopamine: '사람들 앞에서 박수받을 때',
      luckyColor: '코랄 · 오렌지',
      luckyPlace: '햇살 드는 테라스',
      kicker: '당신은 \'비추는 사람\'이에요. 무대 위에 있을 때 가장 예쁩니다.'
    },
    '정': {
      title: '촛불 한 자루',
      emoji: '🕯️',
      oneLiner: '조용히 그러나 오래, 한 사람을 비추는 사람',
      mbti: 'INFJ',
      personality: [
        '정화는 어두운 방의 촛불이에요. 크게 타오르지는 않지만, 그 작은 빛이 있어야 방이 따뜻해집니다.',
        '직관이 좋아서 말하지 않아도 상대의 마음을 알아요. 그래서 위로가 정확합니다.',
        '혼자 있는 시간이 꼭 필요하고, 마음에 든 사람에게만 문을 열어요.'
      ],
      charm: '섬세한 배려와 깊은 눈빛. 말보다 마음으로 알아주는 사람.',
      love: '한 사람만 오래 바라보는 사랑. 시작은 느리지만, 마음을 주면 쉽게 돌아서지 않아요.',
      money: '큰 욕심은 없지만 감각이 좋아서 필요한 순간에 돈이 생깁니다. 기록해 두는 습관이 복을 키워요.',
      job: ['상담·치유·교육', '글·음악·그림 같은 창작', '섬세함이 필요한 전문직'],
      strength: '직관과 다정함',
      caution: '혼자 앓다가 지쳐요',
      dopamine: '내 마음을 알아주는 한마디를 들을 때',
      luckyColor: '라벤더 · 핑크',
      luckyPlace: '조용한 서점, 밤의 강변',
      kicker: '당신은 \'따뜻하게 비추는 사람\'이에요. 한 사람에게 깊이 스며듭니다.'
    },
    '무': {
      title: '큰 산',
      emoji: '⛰️',
      oneLiner: '흔들리지 않는 든든함, 기대고 싶은 사람',
      mbti: 'ISTJ',
      personality: [
        '무토는 우뚝 선 큰 산이에요. 쉽게 흔들리지 않고, 한자리를 오래 지킵니다.',
        '말수는 적어도 책임은 확실히 집니다. 주변에서 어려운 일이 생기면 결국 이 사람을 찾게 돼요.',
        '변화보다 안정을 좋아하고, 검증된 방식을 끝까지 밀고 갑니다.'
      ],
      charm: '변하지 않는 신뢰. 이 사람 곁이 가장 안전하다는 느낌.',
      love: '표현보다 행동으로 사랑하는 사람. 말은 없어도 밥을 챙기고, 우산을 챙깁니다.',
      money: '재물을 지키는 힘이 좋아요. 부동산·저축처럼 시간이 편드는 곳에서 복이 커집니다.',
      job: ['부동산·건설·유통처럼 기반을 다지는 일', '관리·총무·행정', '오래 해 온 일의 전문가'],
      strength: '신용과 지구력',
      caution: '변화를 너무 싫어해요',
      dopamine: '오래 준비한 일이 안정적으로 자리 잡을 때',
      luckyColor: '베이지 · 브라운',
      luckyPlace: '넓은 들판, 흙내음 나는 길',
      kicker: '당신은 \'버티는 사람\'이에요. 시간이 지날수록 단단해집니다.'
    },
    '기': {
      title: '기름진 밭',
      emoji: '🌾',
      oneLiner: '사람을 키우고 살림을 이루는, 실속 있는 사람',
      mbti: 'ESFJ',
      personality: [
        '기토는 곡식을 키우는 밭이에요. 눈에 띄지 않지만, 모든 열매는 이 밭에서 나옵니다.',
        '챙길 것을 잘 챙기고, 실속을 놓치지 않아요. 뒤에서 판을 정리하는 사람입니다.',
        '정이 많아서 남의 일도 내 일처럼 나섭니다. 그만큼 손해를 보기도 해요.'
      ],
      charm: '살뜰함. 함께 있으면 밥 잘 챙겨 먹고, 생활이 정돈되는 느낌.',
      love: '상대를 내 사람으로 만들고 끝까지 챙기는 사랑. 다만 챙김이 간섭이 되지 않게 조심하세요.',
      money: '현실 감각이 뛰어난 재물가. 작은 이익을 꾸준히 쌓아 큰돈을 만듭니다.',
      job: ['요식·식품·유통·부동산', '상담·고객관리', '가정을 기반으로 한 사업'],
      strength: '실속과 살림',
      caution: '속을 썩이고 혼자 삭혀요',
      dopamine: '내가 챙긴 사람들이 잘 지내는 걸 볼 때',
      luckyColor: '노란빛 · 살구색',
      luckyPlace: '시장, 따뜻한 부엌',
      kicker: '당신은 \'키우는 사람\'이에요. 사람과 살림을 풍성하게 만듭니다.'
    },
    '경': {
      title: '단단한 바위이자 큰 칼',
      emoji: '🗡️',
      oneLiner: '결단이 빠르고 앞뒤가 시원한, 추진력의 사람',
      mbti: 'ESTJ',
      personality: [
        '경금은 벼려진 큰 칼이에요. 망설이지 않고 한 번에 자릅니다.',
        '결단이 빠르고 말이 직설적이에요. 돌려 말하지 않아서 오해를 받기도 하지만, 뒤끝은 없습니다.',
        '어려운 일에서 오히려 힘이 나는 타입. 판을 정리해야 할 때 꼭 필요한 사람이지요.'
      ],
      charm: '시원시원한 결단력. 이 사람이 나서면 일이 빨라집니다.',
      love: '좋으면 좋다고, 싫으면 싫다고 확실한 스타일. 상처 주는 말은 한 박자 늦게 하면 사랑이 오래갑니다.',
      money: '벌이는 세지만 나가는 것도 시원해요. 큰 결정 전에 하루만 묵혀 보세요.',
      job: ['영업·개척·구조조정', '법·의료·기술처럼 정확함이 필요한 일', '사업체 운영'],
      strength: '결단력과 추진력',
      caution: '직설적인 말투',
      dopamine: '복잡했던 일을 단칼에 정리했을 때',
      luckyColor: '흰색 · 은색',
      luckyPlace: '깔끔한 사무실, 바위산',
      kicker: '당신은 \'끊는 사람\'이에요. 매듭이 필요한 순간에 등장합니다.'
    },
    '신': {
      title: '세공된 보석',
      emoji: '💎',
      oneLiner: '감각이 살아 있고 예의가 바른, 세련된 사람',
      mbti: 'ISFP',
      personality: [
        '신금은 잘 다듬어진 보석이에요. 작지만 빛나는 자리가 분명합니다.',
        '미적 감각이 뛰어나고 손끝이 야무져요. 예쁜 것, 깔끔한 것에 대한 기준이 높습니다.',
        '자존심이 세고 예민한 편이라, 무시당하면 오래 기억합니다.'
      ],
      charm: '세련된 취향과 단정함. 말투와 매너가 사람을 편안하게 만듭니다.',
      love: '좋아하는 사람에게는 한없이 다정하고, 실망하면 조용히 멀어져요. 서운함은 그 자리에서 말하는 게 좋아요.',
      money: '돈을 예쁘게 쓰는 사람. 품질 좋은 것을 오래 쓰는 방식으로 재물을 지킵니다.',
      job: ['뷰티·패션·디자인', '의료·정밀·금융처럼 정확함이 필요한 분야', '강의·컨설팅'],
      strength: '감각과 정확함',
      caution: '예민함, 자존심',
      dopamine: '내가 고른 물건과 콘텐츠가 사람들에게 칭찬받을 때',
      luckyColor: '실버 · 페일핑크',
      luckyPlace: '갤러리, 잘 꾸민 쇼룸',
      kicker: '당신은 \'빛내는 사람\'이에요. 디테일을 아는 사람이 완성도를 만듭니다.'
    },
    '임': {
      title: '넓은 바다',
      emoji: '🌊',
      oneLiner: '스케일 크고 자유로운, 아이디어가 샘솟는 사람',
      mbti: 'ENTP',
      personality: [
        '임수는 깊고 넓은 바다예요. 담으려면 끝없이 담고, 넘치면 한없이 넘칩니다.',
        '생각이 크고 아이디어가 많아요. 남들이 못 보는 길을 먼저 봅니다.',
        '구속받는 걸 싫어하고, 마음 한번 정하면 어디든 갑니다.'
      ],
      charm: '규모가 다른 사람. 이야기를 듣다 보면 세상이 넓어집니다.',
      love: '자유롭게 흐르는 사랑. 붙잡으려 할수록 멀어지고, 편하게 두면 스스로 돌아옵니다.',
      money: '돈의 흐름을 크게 보는 눈이 있어요. 다만 새는 곳을 막지 않으면 크게 나갑니다.',
      job: ['무역·글로벌·온라인 사업', '기획·마케팅·콘텐츠', '여행·교육처럼 세상을 넓히는 일'],
      strength: '큰 그림과 적응력',
      caution: '약속을 가볍게 여겨요',
      dopamine: '새로운 아이디어로 판이 커질 때',
      luckyColor: '네이비 · 블루',
      luckyPlace: '바다, 큰 강',
      kicker: '당신은 \'흐르는 사람\'이에요. 막힌 곳을 뚫고 길을 냅니다.'
    },
    '계': {
      title: '이슬비와 맑은 개울',
      emoji: '💧',
      oneLiner: '조용히 스며들어 마음을 적시는, 섬세한 사람',
      mbti: 'INFP',
      personality: [
        '계수는 이른 봄의 이슬비예요. 소리 없이 내리지만, 그 비에 세상이 초록으로 바뀝니다.',
        '감수성이 풍부하고 공감을 잘해요. 남의 아픔을 내 일처럼 느낍니다.',
        '속으로 생각이 많고, 혼자만의 세계가 넓습니다. 그래서 창작에 재능이 있어요.'
      ],
      charm: '조용한 공감. 말하지 않아도 이해받는다는 느낌을 줍니다.',
      love: '마음을 주는 데 오래 걸리지만, 한번 주면 깊어요. 상처를 오래 담아 두니, 표현을 조금 더 해 보세요.',
      money: '욕심이 적어 새는 돈이 없어요. 다만 마음 약해서 빌려주는 돈은 정해 두는 게 좋습니다.',
      job: ['글·음악·미술·영상 창작', '상담·교육·복지', '기획·리서치처럼 섬세함이 필요한 일'],
      strength: '감수성과 공감',
      caution: '생각이 많아 망설여요',
      dopamine: '내가 만든 것으로 누군가 위로받았다고 말할 때',
      luckyColor: '하늘색 · 민트',
      luckyPlace: '비 온 뒤의 길, 강가',
      kicker: '당신은 \'스며드는 사람\'이에요. 조용한 힘으로 사람을 살립니다.'
    }
  };

  /* ---------- 십신 10가지 테마 ---------- */
  var SISIN = {
    비견: {
      key: '나와 같은 기운, 동료와 경쟁',
      tone: '힘',
      money: '내 힘으로 버는 돈. 공동 투자나 동업은 이익 배분을 문서로 남기면 탈이 없어요.',
      job: '독립·전문직·1인 사업처럼 내 이름을 거는 일이 잘 맞아요.',
      love: '친구처럼 편한 사랑. 서로의 영역을 존중하면 오래갑니다.',
      flow: '내가 주인공이 되는 흐름'
    },
    겁재: {
      key: '승부, 판 키우기',
      tone: '강',
      money: '들어오는 만큼 나가는 폭도 커요. 큰 지출 전 하루 묵히는 습관이 돈을 지킵니다.',
      job: '영업·경쟁 입찰·새 판을 여는 일에서 힘이 나요.',
      love: '밀당이 심한 사랑. 주도권 싸움만 줄이면 뜨겁습니다.',
      flow: '판이 커지며 사람이 몰리는 흐름'
    },
    식신: {
      key: '먹고 즐기는 복, 재능',
      tone: '복',
      money: '꾸준한 수입과 생활의 여유. 먹는 장사, 취미가 돈이 되는 구조가 잘 맞아요.',
      job: '요리·교육·콘텐츠처럼 내 재능을 편하게 꺼내는 일.',
      love: '함께 밥 먹고 웃는 사랑. 표현이 자연스러워 상대가 편안합니다.',
      flow: '여유와 복이 차오르는 흐름'
    },
    상관: {
      key: '끼와 표현, 재주',
      tone: '빛',
      money: '아이디어와 말재주로 버는 돈. 부업·강의·콘텐츠에서 길이 열려요.',
      job: '방송·마케팅·강연처럼 나를 드러내는 일이 잘 맞습니다.',
      love: '재미와 설렘이 중요한 사랑. 말로 상처 주지 않게만 조심하세요.',
      flow: '내 끼가 세상에 알려지는 흐름'
    },
    편재: {
      key: '큰 돈, 사업, 유동',
      tone: '재물',
      money: '규모 있는 재물. 들어오고 나가는 폭이 크니 통장을 둘로 나눠 관리하면 좋아요.',
      job: '사업·투자·유통처럼 돈이 도는 판이 잘 맞습니다.',
      love: '설레는 만남이 잦은 시기. 다만 인연이 넓어진 만큼 선택이 중요해요.',
      flow: '돈과 인연이 넓게 도는 흐름'
    },
    정재: {
      key: '알뜰한 재물, 성실',
      tone: '재물',
      money: '월급·계약·임대처럼 정해진 돈이 차곡차곡 쌓여요. 가장 안정적인 재물운입니다.',
      job: '회계·관리·실무처럼 정확함이 중요한 일.',
      love: '현실적인 조건도 보는 사랑. 오래 갈 사람을 고르는 시기예요.',
      flow: '차곡차곡 쌓이는 흐름'
    },
    편관: {
      key: '압박과 추진, 책임',
      tone: '강',
      money: '힘들게 번 돈이 크게 남는 구조. 무리한 확장보다 실속을 챙기세요.',
      job: '책임이 큰 자리, 조직에서 인정받는 시기. 스트레스 관리가 관건.',
      love: '강하게 끌리는 인연. 상대를 몰아붙이면 금이 갑니다.',
      flow: '책임이 커지며 단단해지는 흐름'
    },
    정관: {
      key: '안정, 명예, 조직',
      tone: '명예',
      money: '안정적 수입과 사회적 신뢰. 자격·계약·승진과 인연이 깊어요.',
      job: '조직·공공·전문 자격 분야에서 인정받는 시기.',
      love: '책임 있는 만남, 혼인으로 이어지기 좋은 흐름.',
      flow: '이름이 알려지고 자리가 잡히는 흐름'
    },
    편인: {
      key: '직관, 전문성, 비정형',
      tone: '지혜',
      money: '전문 지식이 돈이 되는 구조. 자격증·강의·온라인 클래스가 잘 맞아요.',
      job: '연구·상담·기획처럼 남다른 눈이 필요한 일.',
      love: '혼자만의 시간이 필요한 사랑. 설명을 조금 더 하면 오해가 줄어요.',
      flow: '새로운 배움이 문을 여는 흐름'
    },
    정인: {
      key: '보호, 배움, 후원',
      tone: '복',
      money: '도와주는 사람 덕에 재물이 들어오는 흐름. 문서·계약을 꼼꼼히 보세요.',
      job: '교육·행정·자격·콘텐츠처럼 배운 것을 나누는 일.',
      love: '든든한 사람을 만나는 시기. 보호받는 느낌이 사랑을 키웁니다.',
      flow: '귀인을 만나 든든해지는 흐름'
    }
  };

  /* ---------- 오행 보완 처방 ---------- */
  var EL_ADVICE = {
    목: {
      lack: '목(木)이 비어 있어요. 시작하는 힘, 새로 벌이는 기운이 조금 약합니다.',
      fix: '초록색 소품, 아침 산책, 화분 하나. 새 일은 봄처럼 천천히 시작해 보세요.',
      excess: '생각이 많아져 우유부단해지기 쉬워요. 결정은 하루 안에 끝내는 연습이 약이 됩니다.'
    },
    화: {
      lack: '화(火)가 비어 있어요. 표현하고 드러내는 기운이 아쉽습니다.',
      fix: '붉은 소품, 햇볕 쬐기, 노래 부르기. 기쁨을 참지 말고 표현해 보세요.',
      excess: '열정이 앞서다 지치기 쉬워요. 저녁엔 일찍 불을 끄고 쉬세요.'
    },
    토: {
      lack: '토(土)가 비어 있어요. 중심을 잡아 주는 안정감이 부족합니다.',
      fix: '규칙적인 식사와 산책, 황토색 소품. 생활 리듬을 먼저 잡으면 운이 붙습니다.',
      excess: '걱정이 많아지고 변동을 두려워하게 돼요. 작은 변화부터 연습해 보세요.'
    },
    금: {
      lack: '금(金)이 비어 있어요. 정리하고 끊어 내는 힘이 약합니다.',
      fix: '흰색·은색 소품, 서랍 정리, 하루 한 번 결단. 미룬 일을 하나씩 끝내 보세요.',
      excess: '예민하고 날카로워지기 쉬워요. 말하기 전에 한 박자 쉬어 가세요.'
    },
    수: {
      lack: '수(水)가 비어 있어요. 쉬어 가는 지혜와 유연함이 아쉽습니다.',
      fix: '물 많이 마시기, 파란 소품, 강이나 바다 산책. 충분히 쉬는 게 곧 재물입니다.',
      excess: '생각이 깊어지다 흐려지기 쉬워요. 몸을 먼저 움직이면 머리가 맑아집니다.'
    }
  };

  /* ---------- 60갑자 일주 한 줄 ---------- */
  var ILJU = {
    '갑자': '큰 나무가 맑은 물을 품은 모습 — 지혜로운 시작',
    '갑인': '깊은 숲의 큰 나무 — 타고난 리더십',
    '갑진': '용이 오른 나무 — 큰 일을 벌이는 기질',
    '갑오': '뜨거운 태양 아래 나무 — 열정과 명예',
    '갑신': '새로 다듬어지는 나무 — 변화 속 성장',
    '갑술': '단단한 언덕의 나무 — 신뢰와 책임',
    '을축': '언 땅에서 겨울을 난 풀 — 질긴 생명력',
    '을묘': '봄 들판의 풀꽃 — 사랑받는 부드러움',
    '을사': '꽃을 피운 덩굴 — 재주와 매력',
    '을미': '풀밭에 내려앉은 여유 — 실속 있는 다정함',
    '을유': '가위로 다듬은 꽃 — 섬세한 감각',
    '을해': '물 위에 뜬 연꽃 — 맑고 깊은 마음',
    '병자': '겨울 물 위의 태양 — 반전의 힘',
    '병인': '봄볕이 내리쬐는 숲 — 왕성한 기운',
    '병진': '용이 하늘로 오르는 태양 — 큰 무대',
    '병오': '한여름 정오의 해 — 최고조의 열정',
    '병신': '보석을 비추는 태양 — 빛나는 재능',
    '병술': '노을 진 언덕 — 따뜻한 포용력',
    '정축': '촛불이 비추는 창고 — 알뜰한 살림',
    '정묘': '달빛 아래 꽃 — 섬세한 낭만',
    '정사': '등불 곁의 뱀 — 지혜로운 집념',
    '정미': '따뜻한 밥상 — 사람을 먹이는 마음',
    '정유': '촛불 앞 보석 — 세련된 취향',
    '정해': '물 위의 등불 — 조용한 감수성',
    '무자': '큰 산 아래 흐르는 물 — 든든한 지혜',
    '무인': '태산 같은 산 — 변치 않는 의리',
    '무진': '용의 산 — 큰 그릇',
    '무오': '볕 좋은 산 — 시원한 성품',
    '무신': '광산 위의 산 — 재물복',
    '무술': '깊은 산의 개 — 신용과 책임',
    '기축': '기름진 겨울 땅 — 인내의 결실',
    '기묘': '봄을 기다리는 밭 — 조용한 끈기',
    '기사': '볕 든 밭 — 따뜻한 실속',
    '기미': '여름 들판 — 넉넉한 살림',
    '기유': '잘 여문 곡식 — 정확한 손끝',
    '기해': '물 댄 논 — 포용하는 마음',
    '경자': '칼날을 간 물 — 날카로운 지혜',
    '경인': '바위에 선 호랑이 — 강한 추진력',
    '경진': '용의 칼 — 큰 결단',
    '경오': '불에 벼린 칼 — 뜨거운 승부욕',
    '경신': '두 개의 칼 — 결단과 결단',
    '경술': '언덕 위의 칼 — 신뢰의 결단',
    '신축': '겨울 창고의 보석 — 숨은 가치',
    '신묘': '꽃잎 위의 보석 — 여린 아름다움',
    '신사': '보석을 감은 불 — 강한 매력',
    '신미': '보석이 묻힌 밭 — 은근한 복',
    '신유': '완성된 보석 — 단정한 완벽',
    '신해': '물에 씻긴 보석 — 맑은 감각',
    '임자': '깊고 푸른 바다 — 무한한 가능성',
    '임인': '바다로 흐르는 강 — 큰 뜻',
    '임진': '용이 노니는 바다 — 큰 스케일',
    '임오': '불을 품은 바다 — 뜨거운 열정',
    '임신': '바다 위의 배 — 넓은 세상',
    '임술': '큰 호수 — 깊은 신뢰',
    '계축': '얼지 않은 샘 — 꺾이지 않는 마음',
    '계묘': '맑은 개울가 풀 — 부드러운 생명력',
    '계사': '이슬 머금은 뱀 — 총명함',
    '계미': '촉촉한 논 — 섬세한 살림',
    '계유': '맑은 물의 보석 — 순수한 감각',
    '계해': '넓은 바다로 가는 물 — 큰 흐름'
  };

  /* ---------- 띠별 한 줄 ---------- */
  var TTEO = {
    쥐: '눈치 빠르고 살림에 밝아요', 소: '우직하고 신용이 두터워요', 호랑이: '배짱 좋고 의리가 있어요',
    토끼: '다정하고 감각이 좋아요', 용: '스케일이 크고 카리스마가 있어요', 뱀: '지혜롭고 매력이 있어요',
    말: '활발하고 자유로워요', 양: '온순하고 사람을 좋아해요', 원숭이: '재주 많고 임기응변이 빨라요',
    닭: '꼼꼼하고 예의가 발라요', 개: '정직하고 의리를 지켜요', 돼지: '복이 많고 넉넉해요'
  };

  /* ---------- 관계 궁합 타입 ---------- */
  var REL_TYPES = {
    lover: { label: '연인 · 부부', weight: 'romance', tip: '사랑은 점수보다 태도로 오래갑니다.' },
    partner: { label: '동업 · 사업', weight: 'money', tip: '돈이 오가면 반드시 글로 남기세요.' },
    boss: { label: '직장 상사 · 멘토', weight: 'authority', tip: '인정받는 법을 알면 일이 훨씬 편해집니다.' },
    coworker: { label: '직장 동료', weight: 'work', tip: '역할을 나누면 감정 소모가 줄어요.' },
    friend: { label: '친구 · 모임', weight: 'fun', tip: '즐거움이 오래가려면 서로의 속도가 중요해요.' },
    family: { label: '가족 · 부모자식', weight: 'blood', tip: '가까운 사이일수록 한 번 더 다정하게.' },
    customer: { label: '고객 · 거래처', weight: 'trust', tip: '신뢰가 쌓이면 재구매로 이어집니다.' }
  };

  /* ---------- 유틸 ---------- */
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h;
  }
  function pick(arr, seed) { var i = Math.abs(Math.floor(seed || 0)) % arr.length; return arr[i]; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function daysInMonth(y, m) {
    return [31, ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pct(n, total) { return Math.round((n / total) * 100); }

  function elementOfGan(g) { var i = ganInfo(g); return i ? i.el : null; }
  function elementOfZhi(z) { var i = zhiInfo(z); return i ? i.el : null; }

  /* ---------- 사주 계산 ---------- */
  function compute(input) {
    var y = +input.year, m = +input.month, d = +input.day;
    var hh = input.timeUnknown ? 12 : +input.hour;
    var mm = input.timeUnknown ? 0 : +input.minute;
    if (!(y >= 1900 && y <= 2100)) throw new Error('생년은 1900~2100년 사이로 입력해 주세요.');
    if (!(m >= 1 && m <= 12)) throw new Error('태어난 달을 확인해 주세요.');
    if (!(d >= 1 && d <= 31)) throw new Error('태어난 날을 확인해 주세요.');
    if (input.calendar === 'lunar') {
      if (!(d >= 1 && d <= 30)) throw new Error('음력 날짜는 1~30일 사이예요. 다시 확인해 주세요.');
    } else if (d > daysInMonth(y, m)) {
      throw new Error(y + '년 ' + m + '월은 ' + daysInMonth(y, m) + '일까지만 있어요. 날짜를 다시 확인해 주세요.');
    }

    var solarObj, lunarObj, lunarInfoOut;

    if (input.calendar === 'lunar') {
      var lm = input.leap ? -m : m;
      lunarObj = L.Lunar.fromYmdHms(y, lm, d, hh, mm, 0);
      solarObj = lunarObj.getSolar();
      if (!solarObj) throw new Error('음력 날짜를 찾을 수 없어요. 다시 확인해 주세요.');
      lunarInfoOut = { y: y, m: m, d: d, leap: !!input.leap, text: '(음) ' + y + '.' + m + '.' + d };
      y = solarObj.getYear(); m = solarObj.getMonth(); d = solarObj.getDay();
      lunarObj = solarObj.getLunar();
    } else {
      solarObj = L.Solar.fromYmdHms(y, m, d, hh, mm, 0);
      lunarObj = solarObj.getLunar();
      lunarInfoOut = {
        y: lunarObj.getYear(), m: Math.abs(lunarObj.getMonth()), d: lunarObj.getDay(),
        leap: lunarObj.getMonth() < 0,
        text: '(음) ' + lunarObj.getYear() + '.' + Math.abs(lunarObj.getMonth()) + '.' + lunarObj.getDay()
      };
    }

    var ec = lunarObj.getEightChar();
    var pillars = {
      year: { gan: toKoGan(ec.getYearGan()), zhi: toKoZhi(ec.getYearZhi()) },
      month: { gan: toKoGan(ec.getMonthGan()), zhi: toKoZhi(ec.getMonthZhi()) },
      day: { gan: toKoGan(ec.getDayGan()), zhi: toKoZhi(ec.getDayZhi()) },
      time: input.timeUnknown ? null : { gan: toKoGan(ec.getTimeGan()), zhi: toKoZhi(ec.getTimeZhi()) }
    };
    var dayGan = pillars.day.gan;

    /* 오행 분포 — 시간 모름이면 6글자로 계산 */
    var counts = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    ['year', 'month', 'day', 'time'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      counts[elementOfGan(p.gan)]++;
      counts[elementOfZhi(p.zhi)]++;
    });
    var totalChars = input.timeUnknown ? 6 : 8;
    var rawPct = ELS.map(function (el) { return (counts[el] / totalChars) * 100; });
    var pcts = rawPct.map(Math.floor);
    var rest = 100 - pcts.reduce(function (a, b) { return a + b; }, 0);
    var order = rawPct.map(function (v, i) { return { i: i, f: v - Math.floor(v) }; })
      .sort(function (a, b) { return b.f - a.f; });
    for (var oi = 0; oi < rest; oi++) pcts[order[oi % 5].i]++;
    var stats = {};
    ELS.forEach(function (el, i) { stats[el] = { count: counts[el], pct: pcts[i] }; });
    var missing = ELS.filter(function (el) { return counts[el] === 0; });
    var sorted = ELS.slice().sort(function (a, b) { return counts[b] - counts[a]; });
    var strongest = sorted[0], weakest = sorted[4];

    var dayEl = elementOfGan(dayGan);
    var genOfDay = Object.keys(GEN).filter(function (k) { return GEN[k] === dayEl; })[0];
    var support = stats[dayEl].pct + stats[genOfDay].pct;
    var strength = support >= 60 ? '신강' : (support <= 38 ? '신약' : '중화');

    /* 십신 */
    var shi = {};
    ['year', 'month', 'time'].forEach(function (k) {
      if (pillars[k]) shi[k] = shiShen(dayGan, pillars[k].gan);
    });
    shi.day = '일간(나)';

    var ilju = dayGan + pillars.day.zhi;
    var seed = hash([input.year, input.month, input.day, input.hour, input.calendar, input.gender].join('-'));

    return {
      version: VERSION,
      input: {
        calendar: input.calendar, timeUnknown: !!input.timeUnknown,
        gender: input.gender, married: input.married, job: input.job,
        year: +input.year, month: +input.month, day: +input.day,
        hour: input.timeUnknown ? null : +input.hour, minute: input.timeUnknown ? null : +input.minute,
        leap: !!input.leap
      },
      solar: { y: solarObj.getYear(), m: solarObj.getMonth(), d: solarObj.getDay() },
      lunar: lunarInfoOut,
      pillars: pillars,
      dayGan: dayGan,
      dayZhi: pillars.day.zhi,
      dayEl: dayEl,
      ilju: ilju,
      iljuText: ILJU[ilju] || '',
      shengXiao: zhiInfo(pillars.year.zhi).animal,
      tteo: TTEO[zhiInfo(pillars.year.zhi).animal],
      elements: stats,
      missing: missing,
      strongest: strongest,
      weakest: weakest,
      strength: strength,
      support: support,
      shiShen: shi,
      profile: DAY_PROFILE[dayGan],
      seed: seed,
      solarText: solarObj.getYear() + '년 ' + solarObj.getMonth() + '월 ' + solarObj.getDay() + '일' +
        (input.timeUnknown ? ' (시간 모름)' : ' ' + pad(hh) + ':' + pad(mm)),
      lunarText: lunarInfoOut.text + (lunarInfoOut.leap ? ' (윤달)' : '')
    };
  }

  function ageOf(chart, now) {
    now = now || new Date();
    var by = chart.input.year, bm = chart.input.month, bd = chart.input.day;
    var a = now.getFullYear() - by;
    if (now.getMonth() + 1 < bm || (now.getMonth() + 1 === bm && now.getDate() < bd)) a--;
    return a;
  }

  /* ---------- 풀이 ---------- */
  function analyze(chart) {
    var p = chart.profile, s = chart.seed;
    var strongLine = chart.strength === '신강'
      ? '기운이 힘차게 뻗는 사주예요. 내 힘으로 밀고 나가면 일이 풀리지만, 가끔은 힘을 빼는 법을 배우면 더 멀리 갑니다.'
      : chart.strength === '신약'
        ? '기운이 여린 대신 섬세한 사주예요. 혼자 다 하기보다 사람과 손잡을 때 운이 크게 열립니다.'
        : '기운이 고르게 잡힌 사주예요. 어느 한쪽으로 치우치지 않아 오래 가는 힘이 있습니다.';

    var elementLine = chart.missing.length
      ? '사주에 ' + chart.missing.join('·') + ' 기운이 비어 있어요. ' + EL_ADVICE[chart.missing[0]].fix
      : '사주에 ' + chart.strongest + ' 기운이 가장 많아요(' + chart.elements[chart.strongest].pct + '%). ' + EL_ADVICE[chart.strongest].excess;

    var moneyKey = null, jobKey = null, loveKey = null;
    var keys = Object.keys(chart.shiShen).filter(function (k) { return k !== 'day'; });
    keys.forEach(function (k) {
      var v = chart.shiShen[k];
      if (!moneyKey && (v === '편재' || v === '정재')) moneyKey = v;
      if (!jobKey && (v === '정관' || v === '편관')) jobKey = v;
      if (!loveKey && (v === '정관' || v === '편재' || v === '상관' || v === '정인')) loveKey = v;
    });

    var summary = [
      '당신은 ' + p.title + ' — ' + p.oneLiner + '이에요.',
      p.personality[0],
      strongLine,
      elementLine
    ];

    /* 가장 강한 십신 */
    var shiCount = {};
    keys.forEach(function (k) { var v = chart.shiShen[k]; if (v) shiCount[v] = (shiCount[v] || 0) + 1; });
    var dominantShi = Object.keys(shiCount).sort(function (x, y) { return shiCount[y] - shiCount[x]; })[0] || null;
    var dominantTheme = dominantShi ? SISIN[dominantShi] : null;

    return {
      summary: summary,
      personality: p.personality.concat([
        '강점은 ' + p.strength + '. 다만 ' + p.caution + ' — 이 점만 미리 알고 다스리면 훨씬 편해져요.'
      ]),
      charm: p.charm,
      love: p.love + (loveKey ? ' 사주 속 ' + loveKey + '의 기운이 연애에서 ' + SISIN[loveKey].key + ' 쪽으로 작용해요.' : ''),
      money: p.money + (moneyKey ? ' ' + SISIN[moneyKey].money : ''),
      job: p.job,
      jobLine: (jobKey ? '이번 사주의 ' + jobKey + ' 기운은 ' + SISIN[jobKey].job + ' ' : '') + p.kicker,
      mbti: p.mbti,
      mbtiWhy: '사주로 보는 성향을 MBTI로 옮기면 ' + p.mbti + '에 가까워요. 물론 재미로 보는 거예요!',
      strength: p.strength,
      caution: p.caution,
      dopamine: p.dopamine,
      luckyColor: p.luckyColor,
      luckyPlace: p.luckyPlace,
      elementLine: elementLine,
      strongLine: strongLine,
      dominantShi: dominantShi,
      dominantTheme: dominantTheme,
      marriageNote: (function () {
        if (chart.input.married === 'single') return '아직 짝을 기다리는 사주라면, ' + pick(['정(丁)과 임(壬), 무(戊)와 계(癸)처럼 서로를 채워 주는 사람', '말보다 행동으로 챙겨 주는 사람', '내 속도를 맞춰 주는 사람'], s) + '이 인연이 됩니다.';
        if (chart.input.married === 'married') return '배우자와의 사이에서는 ' + pick(['고마움을 말로 표현할 때 운이 트여요', '함께하는 작은 루틴이 관계를 지켜 줍니다', '한 달에 한 번 둘만의 시간을 가지면 금상첨화예요'], s >> 3) + '.';
        return '혼인 여부와 관계없이, 당신의 사랑은 ' + p.mbti + ' 방식으로 익어 갑니다.';
      })()
    };
  }

  /* ---------- 궁합 ---------- */
  function ganHe(a, b) {
    var pairs = [['갑', '기'], ['을', '경'], ['병', '신'], ['정', '임'], ['무', '계']];
    for (var i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][1] === a && pairs[i][0] === b)) return true;
    }
    return false;
  }
  function zhiHe(a, b) {
    var pairs = [['자', '축'], ['인', '해'], ['묘', '술'], ['진', '유'], ['사', '신'], ['오', '미']];
    for (var i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][1] === a && pairs[i][0] === b)) return true;
    }
    return false;
  }
  function zhiSamhap(a, b) {
    var groups = [['인', '오', '술'], ['해', '묘', '미'], ['신', '자', '진'], ['사', '유', '축']];
    for (var i = 0; i < groups.length; i++) {
      if (groups[i].indexOf(a) >= 0 && groups[i].indexOf(b) >= 0 && a !== b) return true;
    }
    return false;
  }
  function zhiChung(a, b) {
    var pairs = [['자', '오'], ['축', '미'], ['인', '신'], ['묘', '유'], ['진', '술'], ['사', '해']];
    for (var i = 0; i < pairs.length; i++) {
      if ((pairs[i][0] === a && pairs[i][1] === b) || (pairs[i][1] === a && pairs[i][0] === b)) return true;
    }
    return false;
  }

  function compatibility(a, b, relType) {
    relType = relType || 'lover';
    var rel = REL_TYPES[relType] || REL_TYPES.lover;
    var score = 58;
    var reasons = [];

    if (ganHe(a.dayGan, b.dayGan)) { score += 14; reasons.push('두 사람의 일간이 딱 맞물리는 천간합 — 처음부터 통하는 게 많아요.'); }
    else if (GEN[a.dayEl] === b.dayEl || GEN[b.dayEl] === a.dayEl) { score += 8; reasons.push('한쪽이 다른 쪽을 살려 주는 상생 관계예요. 함께 있으면 기운이 올라갑니다.'); }
    else if (a.dayEl === b.dayEl) { score += 5; reasons.push('같은 오행끼리 만나 편안한 동지 관계예요.'); }
    else if (CTRL[a.dayEl] === b.dayEl || CTRL[b.dayEl] === a.dayEl) { score -= 7; reasons.push('서로 누르는 상극 관계 — 티격태격해도 그만큼 끌리는 사이예요.'); }

    if (zhiHe(a.dayZhi, b.dayZhi)) { score += 9; reasons.push('일지가 육합으로 묶여 있어 생활 리듬이 잘 맞습니다.'); }
    else if (zhiSamhap(a.dayZhi, b.dayZhi)) { score += 7; reasons.push('일지가 삼합을 이뤄 함께할수록 힘이 커지는 사이예요.'); }
    else if (zhiChung(a.dayZhi, b.dayZhi)) { score -= 9; reasons.push('일지가 충이라 생활 방식이 부딪히기 쉬워요. 서로의 속도를 인정하는 게 관건.'); }

    if (zhiHe(a.pillars.year.zhi, b.pillars.year.zhi)) { score += 5; reasons.push('띠가 육합 — 인연이 자연스럽게 이어집니다.'); }
    else if (zhiChung(a.pillars.year.zhi, b.pillars.year.zhi)) { score -= 5; reasons.push('띠가 충이라 처음엔 어색해도, 시간이 지나면 오히려 단단해져요.'); }

    var complement = 0;
    a.missing.forEach(function (el) { if (b.elements[el].pct > 0) complement++; });
    b.missing.forEach(function (el) { if (a.elements[el].pct > 0) complement++; });
    if (complement > 0) { score += Math.min(complement * 4, 8); reasons.push('서로에게 없는 기운을 채워 주는 사이예요. 함께 있으면 빈 곳이 채워집니다.'); }

    score = clamp(Math.round(score), 41, 98);

    var grade, gradeEmoji;
    if (score >= 88) { grade = '천생연분'; gradeEmoji = '💞'; }
    else if (score >= 78) { grade = '아주 잘 맞는 사이'; gradeEmoji = '💗'; }
    else if (score >= 68) { grade = '좋은 인연'; gradeEmoji = '💖'; }
    else if (score >= 58) { grade = '노력하면 깊어지는 사이'; gradeEmoji = '💛'; }
    else { grade = '서로 배우는 사이'; gradeEmoji = '🧡'; }

    var aP = a.profile, bP = b.profile;
    var hearts = {
      a: aP.title + '인 당신은 ' + pick([aP.love, aP.charm], a.seed),
      b: bP.title + '인 상대는 ' + pick([bP.love, bP.charm], b.seed)
    };

    var good = reasons.slice(0, 3);
    if (!good.length) good = ['두 사람 모두 자기 색이 뚜렷한 사주라, 서로를 있는 그대로 인정할 때 관계가 깊어집니다.'];

    var watch = [];
    if (zhiChung(a.dayZhi, b.dayZhi)) watch.push('생활 습관(식사·잠·정리)에서 부딪히기 쉬워요. 역할을 미리 나누세요.');
    if (CTRL[a.dayEl] === b.dayEl || CTRL[b.dayEl] === a.dayEl) watch.push('한쪽이 밀면 다른 쪽이 지칩니다. 말투만 부드럽게 바꿔도 절반은 해결돼요.');
    if (a.strength === '신강' && b.strength === '신강') watch.push('둘 다 기가 세서 주도권 다툼이 생길 수 있어요. 순서를 정해 두면 편해집니다.');
    if (!watch.length) watch.push(pick(['서로 바쁠 때 연락이 뜸해지기 쉬워요. 짧아도 규칙적인 안부가 약이 됩니다.', '고마움을 당연하게 여기지 말고 한 번씩 말로 표현해 보세요.', '큰 결정은 함께 상의하는 습관이 관계를 지켜 줍니다.'], a.seed + b.seed));

    var relLine = {
      money: '돈 문제만 명확히 하면 오래가는 동업 파트너예요. 이익 배분과 역할을 처음에 문서로 남기세요.',
      authority: '상사-후배 사이로는 ' + (score >= 70 ? '서로의 강점을 인정하는 좋은 호흡이에요.' : '거리감을 두고 배울 점만 배우는 게 편해요.'),
      work: '함께 일할 때 ' + (score >= 70 ? '서로 빈 곳을 채워 주는 짝이에요.' : '업무 경계를 분명히 하면 갈등이 줄어요.'),
      fun: '웃음이 잘 맞는 사이예요. 다만 ' + (score >= 70 ? '약속 시간은 서로 지켜 주세요.' : '비밀은 가볍게 말하지 않는 게 좋아요.'),
      blood: '가족이라 더 신경 쓰이는 사이. ' + (score >= 70 ? '표현을 조금만 더 하면 훨씬 가까워져요.' : '서로 다른 점을 인정하는 것만으로도 편안해집니다.'),
      trust: '고객과의 신뢰가 ' + (score >= 70 ? '재구매와 소개로 이어집니다.' : '한 번 더 챙기면 마음이 열립니다.'),
      romance: '사랑은 점수보다 태도로 오래갑니다.'
    }[rel.weight];

    return {
      score: score, grade: grade, gradeEmoji: gradeEmoji,
      reasons: good, watch: watch,
      hearts: hearts, relLine: relLine,
      relLabel: rel.label,
      aName: a.ilju, bName: b.ilju
    };
  }

  /* ---------- 신년운세 ---------- */
  function yearGanZhi(year) {
    var lunar = L.LunarYear.fromYear(year);
    var gz = lunar.getGanZhi ? lunar.getGanZhi() : null;
    if (!gz) { var l = L.Solar.fromYmdHms(year, 6, 1, 12, 0, 0).getLunar(); gz = l.getYearInGanZhi(); }
    return { gan: toKoGan(gz.charAt(0)), zhi: toKoZhi(gz.charAt(1)) };
  }

  function yearFortune(chart, year) {
    var gz = yearGanZhi(year);
    var ss = shiShen(chart.dayGan, gz.gan);
    var theme = SISIN[ss] || SISIN.비견;
    var score = 66;

    if (theme.tone === '재물' || theme.tone === '복' || theme.tone === '빛') score += 10;
    else if (theme.tone === '명예' || theme.tone === '지혜') score += 6;
    else if (theme.tone === '강') score += 2;
    else score += 4;

    if (zhiHe(chart.dayZhi, gz.zhi)) score += 8;
    else if (zhiSamhap(chart.dayZhi, gz.zhi)) score += 6;
    else if (zhiChung(chart.dayZhi, gz.zhi)) score -= 9;

    if (zhiChung(chart.pillars.year.zhi, gz.zhi)) score -= 4;
    if (GEN[elementOfZhi(gz.zhi)] === chart.dayEl) score += 4;
    if (CTRL[elementOfZhi(gz.zhi)] === chart.dayEl) score -= 3;

    score = clamp(Math.round(score), 45, 97);

    var grade = score >= 85 ? '대박 나는 해' : score >= 75 ? '기회가 오는 해' : score >= 65 ? '무난히 흐르는 해' : score >= 55 ? '차분히 가는 해' : '쉬어 가는 해';

    var ganEl = elementOfGan(gz.gan), zhiEl = elementOfZhi(gz.zhi);

    return {
      year: year,
      ganZhi: gz.gan + gz.zhi,
      ganZhiHan: ganInfo(gz.gan).han + zhiInfo(gz.zhi).han,
      shengXiao: zhiInfo(gz.zhi).animal,
      shiShen: ss,
      score: score,
      grade: grade,
      theme: theme,
      total: year + '년은 ' + gz.gan + gz.zhi + '년, ' + zhiInfo(gz.zhi).animal + '의 해예요. ' +
        '당신 사주에는 ' + ss + '의 기운이 들어옵니다 — ' + theme.key + '. ' +
        pick(['그동안 미뤄 둔 일을 꺼내기 좋은 때예요.', '사람을 통해 기회가 들어오니 인연을 아끼세요.', '욕심을 조금 줄이면 오히려 크게 남습니다.', '준비해 온 것이 드러나는 해예요. 자신 있게 나서 보세요.'], chart.seed + year),
      job: theme.job + ' ' + (score >= 75 ? '특히 상반기에 움직이면 결과가 좋아요.' : '무리한 확장보다 실속을 챙기면 안정적이에요.'),
      money: theme.money + ' ' + (ganEl === '금' || zhiEl === '금' ? '큰 지출은 계약서를 꼭 확인하세요.' : '수입의 10%를 먼저 떼어 두면 복이 커집니다.'),
      love: theme.love + ' ' + (score >= 75 ? '새로운 인연이나 관계의 진전이 기대되는 해예요.' : '조급해하지 않으면 좋은 인연이 제 속도로 옵니다.'),
      health: (zhiEl === '화' ? '화 기운이 강한 해라 혈압·수면을 살피세요.' : zhiEl === '수' ? '찬 기운에 몸이 굳기 쉬워요. 따뜻하게 입으세요.' : zhiEl === '목' ? '간과 눈이 피로해지기 쉬워요. 자주 멀리 보세요.' : zhiEl === '금' ? '호흡기와 피부를 챙기세요. 물을 자주 드세요.' : '소화기 쪽을 살피세요. 천천히 드세요.') + ' ' +
        pick(['규칙적인 걷기가 올해 최고의 부적이에요.', '잠을 줄이면 운도 줄어요. 일찍 주무세요.', '따뜻한 물 한 잔과 가벼운 스트레칭이 약이 됩니다.'], chart.seed + year + 7),
      luckyMonth: pick(['3월', '4월', '5월', '9월', '10월', '11월'], chart.seed + year),
      luckyColor: { 목: '초록', 화: '코랄', 토: '베이지', 금: '흰색', 수: '네이비' }[zhiEl]
    };
  }

  /* ---------- 대운 ---------- */
  function daewoon(chart, now) {
    now = now || new Date();
    var genderInt = chart.input.gender === 'male' ? 1 : 0;
    var ec = L.Solar.fromYmdHms(chart.solar.y, chart.solar.m, chart.solar.d,
      chart.input.hour === null ? 12 : chart.input.hour,
      chart.input.minute === null ? 0 : chart.input.minute, 0).getLunar().getEightChar();
    var yun = ec.getYun(genderInt);
    var list = yun.getDaYun().slice(1).map(function (dy, i) {
      var gz = dy.getGanZhi();
      var gan = toKoGan(gz.charAt(0)), zhi = toKoZhi(gz.charAt(1));
      var ss = shiShen(chart.dayGan, gan);
      var theme = SISIN[ss] || SISIN.비견;
      return {
        index: i + 1,
        ganZhi: gan + zhi,
        gan: gan, zhi: zhi,
        startYear: dy.getStartYear(), endYear: dy.getEndYear(),
        startAge: dy.getStartAge(), endAge: dy.getEndAge(),
        shiShen: ss,
        theme: theme,
        title: theme.key,
        line: theme.flow + ' — ' + theme.job
      };
    });
    var age = ageOf(chart, now);
    var current = null;
    list.forEach(function (d) { if (d.startAge <= age && age <= d.endAge) current = d; });
    if (!current) current = list[0];
    var idx = list.indexOf(current);
    var past = list.slice(Math.max(0, idx - 2), idx);
    var future = list.slice(idx + 1, idx + 4);
    return {
      startAge: yun.getStartAge ? yun.getStartAge() : list[0].startAge,
      forward: yun.isForward ? yun.isForward() : null,
      list: list, current: current, past: past, future: future, age: age
    };
  }

  /* ---------- 공유 문구 ---------- */
  function shareText(chart, analysis) {
    return [
      '🔮 우럭여사의 도파민 사주',
      chart.input.year + '.' + chart.input.month + '.' + chart.input.day + '생' +
        (chart.input.timeUnknown ? ' (시간 모름)' : ' ' + pad(chart.input.hour) + ':' + pad(chart.input.minute)),
      '일주: ' + chart.ilju + ' (' + chart.iljuText + ')',
      '타고난 기운: ' + chart.profile.title + ' (' + chart.profile.mbti + ')',
      '오행: ' + ELS.map(function (el) { return el + ' ' + chart.elements[el].count; }).join(' · '),
      analysis ? '한마디: ' + analysis.summary[0] : '',
      '',
      '나도 보러 가기 → https://jhj87900-cmd.github.io/wurok-magazine/saju/',
      '우럭여사 카톡 상담 → https://open.kakao.com/o/sDP01VYi'
    ].filter(Boolean).join('\n');
  }

  return {
    VERSION: VERSION,
    GAN: GAN, ZHI: ZHI, ELS: ELS, EL_HAN: EL_HAN, EL_COLOR: EL_COLOR, EL_SOFT: EL_SOFT,
    DAY_PROFILE: DAY_PROFILE, SISIN: SISIN, EL_ADVICE: EL_ADVICE, ILJU: ILJU, REL_TYPES: REL_TYPES,
    compute: compute,
    analyze: analyze,
    compatibility: compatibility,
    yearFortune: yearFortune,
    yearGanZhi: yearGanZhi,
    daewoon: daewoon,
    ageOf: ageOf,
    shiShen: shiShen,
    shareText: shareText,
    helpers: {
      ganInfo: ganInfo, zhiInfo: zhiInfo, elementOfGan: elementOfGan, elementOfZhi: elementOfZhi,
      ganHe: ganHe, zhiHe: zhiHe, zhiSamhap: zhiSamhap, zhiChung: zhiChung, hash: hash, pad: pad
    }
  };
});
