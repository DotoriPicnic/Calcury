// ============================================================================
// Calcury — Korean (ko) locale
// ============================================================================
// Mirrors js/i18n/locales/en.js key-for-key — that file has the full section
// comments explaining what each key is for and which view file uses it.
// After editing either file, run `node scripts/check-locales.mjs` to confirm
// the two are still in sync (no missing/extra keys).
// ============================================================================

export default {
  meta: {
    code: "ko",
    label: "Korean"
  },

  common: {
    yes: "그렇다",
    no: "아니다",
    comingSoonBadge: "준비중",
    comingSoonToast: "준비중이에요. 곧 만나요! 🙏",
    alreadyReactedToast: "이미 반응을 남겼어요 💛",
    reactionFailedToast: "반영에 실패했어요. 다시 시도해주세요.",
    savedToast: "저장했어요! 📑",
    unsavedToast: "저장을 취소했어요",
    linkCopiedToast: "링크가 복사되었어요! 🔗",
    shareFailedToast: "공유에 실패했어요. 다시 시도해주세요.",
    copyResultToast: "결과가 복사되었어요! 📋",
    copyFailedToast: "복사에 실패했어요. 직접 선택해 복사해주세요.",
    footerCopyright: "© 2026 Calcury. 모든 결과는 재미로만 봐주세요."
  },

  header: {
    logoAria: "칼큐리 홈으로",
    menuOpenAria: "메뉴 열기",
    menuCloseAria: "메뉴 닫기"
  },

  menu: {
    title: "메뉴",
    about: "칼큐리란?",
    allTests: "전체 테스트",
    games: "게임",
    calculators: "계산기",
    contact: "문의하기",
    languageLabel: "언어"
  },

  home: {
    newTestsHeading: "✨ 새로운 테스트",
    seeAll: "전체보기",
    comingSoonSubtitle: "오픈 준비중이에요",
    popularBadge: "지금 가장 인기",
    promoDesc: "나이는 숫자일 뿐, 진짜 정신연령은?",
    top10Heading: "🔥 위클리 TOP 10",
    arcadeHeading: "🎮 오락실",
    utilityHeading: "🧮 귀여운 계산기"
  },

  arcade: {
    games: {
      apple_match: { title: "애플 매치 10" },
      fruit_merge: { title: "과일 합체" },
      mini_puzzle: { title: "미니 퍼즐" },
      reaction_test: { title: "반응속도 테스트" },
      card_match: { title: "카드 짝맞추기" }
    }
  },

  appleMatch: {
    scoreLabel: "점수",
    timeLabel: "시간",
    hint: "합이 10이 되는 사과들을 드래그로 선택하세요!",
    startTitle: "게임을 시작할까요?",
    startButton: "게임 시작",
    gameOverTitle: "시간 종료!",
    finalScoreLabel: "최종 점수",
    restartButton: "다시 하기",
    backButton: "← 오락실로"
  },

  fruitMerge: {
    scoreLabel: "점수",
    nextLabel: "다음",
    hint: "탭해서 과일을 떨어뜨리고, 같은 과일끼리 합쳐서 키워보세요!",
    startTitle: "게임을 시작할까요?",
    startButton: "게임 시작",
    loadingButton: "불러오는 중…",
    loadFailedToast: "게임 엔진을 불러오지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.",
    gameOverTitle: "게임 종료!",
    finalScoreLabel: "최종 점수",
    restartButton: "다시 하기",
    backButton: "← 오락실로"
  },

  calculators: {
    items: ["부가세 계산기", "월급 실수령액", "N빵 계산기", "디데이 계산기"]
  },

  intro: {
    minutesSuffix: "약 {n}분",
    startButton: "테스트 시작하기",
    save: "저장하기",
    fun: "재밌어요",
    accurate: "정확해요",
    share: "공유하기"
  },

  loading: {
    text: "결과를 계산하고 있어요...",
    subtext: "잠시만 기다려 주세요"
  },

  result: {
    eyebrowTemplate: "{quizTitle} 결과",
    scoreLabel: "내 점수",
    rankLine: "🎉 지금까지 {rank}번째로 이 테스트를 완료했어요!",
    likeButtonLabel: "이 테스트가 좋았어요",
    copyButton: "📋 결과 복사하기",
    copyTextTemplate: "[칼큐리] {quizTitle} 결과\n\n나의 결과: {title}\n\"{desc}\"\n\n너도 테스트 해보기 👉 {url}",
    shareAriaX: "X(트위터)로 공유하기",
    shareAriaFacebook: "Facebook으로 공유하기",
    retryAria: "테스트 다시하기",
    recoHeading: "다른 테스트도 해볼래요?"
  },

  pages: {
    about: {
      title: "칼큐리란?",
      heading: "숫자보다 재미있는, 칼큐리",
      p1: "칼큐리(Calcury)는 심리 테스트, 밸런스 게임, 미니 게임, 그리고 생활에 유용한 계산기를 한곳에서 즐길 수 있는 가볍고 재미있는 웹 서비스예요.",
      p2: "딱딱한 계산(Calculate)에 즐거움(Curious)을 더한다는 뜻을 담아, 결과를 기다리는 그 순간까지도 즐거운 경험이 되도록 만들고 있어요.",
      p3: "매주 새로운 테스트와 콘텐츠가 업데이트될 예정이니 자주 놀러 와주세요!"
    },
    tests: {
      title: "전체 테스트"
    },
    games: {
      title: "오락실"
    },
    calculators: {
      title: "귀여운 계산기"
    },
    contact: {
      title: "문의하기",
      heading: "궁금한 점이 있으신가요?",
      p1: "버그 제보, 테스트 아이디어, 제휴 문의는 언제든 환영이에요.",
      email: "contact@calcury.app",
      note: "보통 영업일 기준 2~3일 이내에 답변드리고 있어요."
    }
  },

  quizzes: {
    brain_test: {
      title: "정신연령 테스트",
      subtitle: "25가지 질문으로 알아보는 내 진짜 나이",
      category: "심리 테스트",
      teaser: [
        "Q: 나이가 들면 지혜가 저절로 생긴다는데, 진짜일까요?",
        "A: 그냥 싸울 기운이 없어지는 걸지도…",
        "몸은 애어른, 마음은 그 반대?",
        "25가지 질문이면 진짜 정신연령을 알 수 있어요 —",
        "지금 확인해보세요!"
      ],
      tags: ["심리", "성격", "밸런스", "레벨테스트"],
      shareText: "[칼큐리] 나의 정신연령은 무려 {resultTitle}?! \"{resultDesc}\"\n너의 정신연령도 확인해봐 👉",
      // 칼큐리를 위해 새로 쓴 오리지널 콘텐츠입니다 — 다른 테스트 사이트에서
      // 가져오거나 각색하지 않았습니다. 이유는 CLAUDE.md의 "Content provenance" 참고.
      questions: {
        1: "아침에 옷을 고르기 전에 일기예보부터 확인한다.",
        2: "불금보다 집에 있는 게 더 좋다.",
        3: "주방용품이나 사무용품 세일을 보면 괜히 설렌다.",
        4: "다음 날 일찍 일어나야 해도 늦게까지 휴대폰을 붙잡고 있다.",
        5: "예전보다 무릎, 허리 같은 몸 상태 얘기를 더 자주 한다.",
        6: "지금 이 순간, 낮잠보다 좋은 보상은 없다.",
        7: "시끄러운 식당이나 사람 많은 곳이 진심으로 짜증난다.",
        8: "첫 데이트나 새로운 자리 앞에서 아직도 긴장되고 설렌다.",
        9: "간식을 살 때 영양성분표부터 확인한다.",
        10: "부모님이 하시던 말을 나도 모르게 따라하고 있어서 놀란 적 있다.",
        11: "깜짝 선물보다 상품권이 더 좋다.",
        12: "밤을 새도 다음 날 크게 무리 없다.",
        13: "'잡동사니 서랍'이 따로 있고 뭐가 들었는지 정확히 안다.",
        14: "주차가 잘 되면 필요 이상으로 기쁘다.",
        15: "뭘 시켰는지 기억 안 나도 택배 열 때는 설렌다.",
        16: "나보다 어린 사람에게 부탁하지도 않은 조언을 한 적 있다.",
        17: "시끄러운 클럽보다 조용한 카페가 언제나 더 좋다.",
        18: "오늘 뭔가 멋진 일이 생길 것 같은 기분이 아직 있다.",
        19: "\"나 때는 말이야\"를 진심으로 말해본 적 있다.",
        20: "앱이나 엑셀로 지출을 기록한다.",
        21: "옷장이나 서랍을 정리하고 나면 짜릿하다.",
        22: "휴대폰에 좋은 소식이 뜨길 아직도 기대한다.",
        23: "이번 주에 스타일보다 편한 걸 고른 적이 있다.",
        24: "하루 이상 미리 식단을 계획한다.",
        25: "언젠가 갑자기 '발탁'될 상상을 아직도 한다."
      },
      results: {
        0: { title: "6세", desc: "아직도 '다 왔어요?'를 당당하게 묻는다." },
        1: { title: "8세", desc: "마법을 믿는다, 그리고 그건 좋은 거다." },
        2: { title: "10세", desc: "쉬는 시간이 하루 중 최고다." },
        3: { title: "12세", desc: "형, 언니보다 밈을 먼저 안다." },
        4: { title: "14세", desc: "모든 것에 확고한 의견이 있다, 특히 규칙에 대해." },
        5: { title: "16세", desc: "문자 하나로 감정이 롤러코스터를 탄다." },
        6: { title: "18세", desc: "모든 게 대단한 시작처럼 느껴진다." },
        7: { title: "20세", desc: "요란하게, 공개적으로 인생을 알아가는 중이다." },
        8: { title: "22세", desc: "냉장고에 세 개밖에 없어도 그럭저럭 잘 산다." },
        9: { title: "24세", desc: "어른인 척하지만 사실 다 즉흥이다." },
        10: { title: "26세", desc: "'할 수 있다'와 '모르겠다' 그 사이 어딘가." },
        11: { title: "28세", desc: "적금을 들었다. 성장이다!" },
        12: { title: "30세", desc: "매트리스에 대한 진지한 의견이 생겼다." },
        13: { title: "33세", desc: "숙면을 취하고 그걸 자기관리라 부른다." },
        14: { title: "35세", desc: "'재미'에서 '실용'으로 업그레이드했다." },
        15: { title: "37세", desc: "좋은 칼과 아주 좋은 칼의 차이를 안다." },
        16: { title: "40세", desc: "'책임자'로 사는 것에 마음의 평화를 찾았다." },
        17: { title: "42세", desc: "화끈한 밤이란 좋은 책 한 권이다." },
        18: { title: "45세", desc: "'나 때는 말이야'를 진심으로 말하기 시작했다." },
        19: { title: "47세", desc: "낮잠으로도 안 풀리는 피곤함이다." },
        20: { title: "50세", desc: "파티에서 먼저 자리를 뜰 자격을 얻었다, 설명은 필요 없다." },
        21: { title: "53세", desc: "고요함이 이제 나의 사랑의 언어다." },
        22: { title: "56세", desc: "누굴 감동시키려는 노력을 그만뒀다. 의외로 홀가분하다." },
        23: { title: "59세", desc: "좋은 의자의 가치를 인정하게 됐다." },
        24: { title: "62세", desc: "대부분의 것들과 화해했다." },
        25: { title: "65세", desc: "득도했다. 이제 뭐에도 흔들리지 않는다." }
      }
    },
    placeholder_2: {
      title: "MBTI 밸런스 테스트",
      subtitle: "곧 만나요!",
      category: "성격 테스트"
    },
    placeholder_3: {
      title: "연애 스타일 테스트",
      subtitle: "곧 만나요!",
      category: "연애 테스트"
    },
    placeholder_4: {
      title: "전생 테스트",
      subtitle: "곧 만나요!",
      category: "재미 테스트"
    },
    placeholder_5: {
      title: "스트레스 지수 테스트",
      subtitle: "곧 만나요!",
      category: "심리 테스트"
    },
    placeholder_6: { title: "표정으로 보는 심리 테스트" },
    placeholder_7: { title: "동물상 테스트" },
    placeholder_8: { title: "직장인 번아웃 테스트" },
    placeholder_9: { title: "여행지 취향 테스트" },
    placeholder_10: { title: "이상형 테스트" }
  }
};
