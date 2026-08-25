import { User, PortfolioItem, TopicPrompt } from '../types';

export const DEMO_USERS: User[] = [
  {
    id: 'u_minji',
    email: 'student@school.kr',
    name: '김민지',
    role: 'student',
    grade: '중학교 2학년 3반',
    avatarColor: 'bg-indigo-500',
    joinedAt: '2026-03-02T09:00:00.000Z',
  },
  {
    id: 'u_junho',
    email: 'junho@school.kr',
    name: '이준호',
    role: 'student',
    grade: '중학교 2학년 3반',
    avatarColor: 'bg-emerald-500',
    joinedAt: '2026-03-05T11:00:00.000Z',
  },
  {
    id: 'u_teacher',
    email: 'teacher@school.kr',
    name: '박서연 선생님',
    role: 'teacher',
    grade: '2학년 국어 담당 교사',
    avatarColor: 'bg-purple-600',
    joinedAt: '2026-02-20T08:30:00.000Z',
  },
];

export const INITIAL_PORTFOLIOS: PortfolioItem[] = [
  {
    id: 'p_101',
    userId: 'u_minji',
    userEmail: 'student@school.kr',
    authorName: '김민지',
    grade: '중학교 2학년 3반',
    title: '인공지능 시대, 우리가 지켜야 할 인간다움',
    category: 'persuasive',
    targetLength: 600,
    content: `최근 생성형 인공지능 기술이 발전하면서 많은 사람들이 과제나 일상에서 AI를 활용하고 있습니다. 하지만 AI가 발전할수록 우리는 몇 가지 중요한 점을 잊지 말아야 합니다.

첫째, 비판적 사고력을 길러야 합니다. AI가 주는 답변을 맹목적으로 믿기보다는 정보의 출처와 타당성을 스스로 검토해야 합니다.
둘째, 인간 고유의 감수성과 공감 능력을 발전시켜야 합니다. 타인의 아픔에 깊이 공감하고 따뜻한 위로를 건네는 것은 기계가 흉내 낼 수 없는 인간만의 영역입니다.

따라서 우리는 기술에 끌려다니지 않고, 주체적으로 AI를 도구로 활용하는 성숙한 디지털 시민이 되어야 할 것입니다.`,
    charCount: 307,
    wordCount: 78,
    feedback: {
      summary: "글의 논리적 전개가 '서론-본론-결론'으로 매우 명확하며, 주장을 뒷받침하는 2가지 근거(비판적 사고, 공감 능력)가 설득력 있게 제시되었습니다. 특히 '성숙한 디지털 시민'이라는 마무리 표현이 매우 성숙합니다.",
      rubricGrade: 'S (탁월)',
      scores: {
        grammar: 96,
        vocabulary: 92,
        structure: 95,
        creativity: 94,
        total: 94,
      },
      strengths: [
        "첫째, 둘째로 나누어 근거를 제시하여 읽는 이가 주장을 쉽게 파악할 수 있습니다.",
        "'기계가 흉내 낼 수 없는 인간만의 영역'이라는 문맥적 표현이 깊은 인상을 줍니다.",
        "맞춤법과 띄어쓰기가 완벽하게 지켜졌습니다.",
      ],
      improvements: [
        "본론에 구체적인 일상 사례(예: 학교 과제 중 AI 할루시네이션을 겪었던 경험 등)를 1문장 추가하면 설득력이 배가될 것입니다.",
      ],
      corrections: [],
      betterSentences: [
        {
          original: "많은 사람들이 과제나 일상에서 AI를 활용하고 있습니다.",
          enhanced: "우리의 일상과 배움터 곳곳에 인공지능이 깊숙이 스며들고 있습니다.",
          tip: "'활용하고 있다'는 평이한 서술보다 생동감 있는 동사('스며들다')를 사용하면 서론의 흡인력이 높아집니다.",
        },
      ],
      nextChallenge: "다음 글에서는 통계 자료나 구체적인 일상 사례를 근거 속에 자연스럽게 녹여보세요!",
      evaluatedAt: '2026-08-10T14:20:00.000Z',
    },
    selfReflection: 'AI 피드백을 받고 서론 문장을 좀 더 생동감 있게 다듬어보고 싶어졌다. 다음엔 실제 내 경험담을 예시로 넣어봐야겠다.',
    teacherComment: '민지 학생의 사려 깊은 통찰이 돋보이는 훌륭한 논설문입니다. 논리 구성이 탄탄하여 모범 작문으로 추천합니다! 🌟',
    teacherName: '박서연 선생님',
    teacherCommentedAt: '2026-08-11T10:15:00.000Z',
    tags: ['인공지능', '논설문', '디지털시민', '비판적사고'],
    createdAt: '2026-08-10T14:15:00.000Z',
    updatedAt: '2026-08-10T14:25:00.000Z',
  },
  {
    id: 'p_102',
    userId: 'u_minji',
    userEmail: 'student@school.kr',
    authorName: '김민지',
    grade: '중학교 2학년 3반',
    title: '할머니의 텃밭에서 배운 기다림의 미학',
    category: 'narrative',
    targetLength: 500,
    content: `지난 여름방학 동안 시골 할머니 댁에서 머물렀습니다. 할머니의 작은 텃밭에는 방울토마토와 가지, 고추가 싱그럽게 자라고 있었습니다.
처음에는 매일 물을 주고 들여다보아도 키가 크지 않는 것 같아 조바심이 났습니다. 하지만 할머니께서는 "씨앗도 흙 속에서 제 시간을 견뎌야 싹을 틔우는 법이란다"라며 웃으셨습니다.

뜨거운 햇볕과 소나기를 묵묵히 이겨낸 토마토는 마침내 새빨간 열매를 맺었습니다. 바로 따서 맛본 토마토의 달콤함은 어떤 마트 과일보다 진했습니다.
패스트푸드처럼 모든 것이 빠른 세상 속에서, 텃밭은 나에게 '기다림과 정성의 가치'를 조용히 일깨워 주었습니다.`,
    charCount: 312,
    wordCount: 82,
    feedback: {
      summary: "시각적 묘사와 할머니와의 따뜻한 대화가 자연스럽게 어우러져 한 편의 서정적인 수필이 완성되었습니다. 특히 결론에서 현대 사회와 대비하여 '기다림의 미학'을 도출해낸 구성이 탁월합니다.",
      rubricGrade: 'S (탁월)',
      scores: {
        grammar: 98,
        vocabulary: 95,
        structure: 92,
        creativity: 96,
        total: 95,
      },
      strengths: [
        "할머니의 말씀('씨앗도 흙 속에서 제 시간을 견뎌야...')을 인용하여 주제 의식을 깊이 있게 전달했습니다.",
        "'새빨간 열매', '싱그럽게' 등 감각적 표현이 글의 분위기를 풍성하게 만듭니다.",
      ],
      improvements: [
        "방울토마토 잎에서 나던 풀 향기나 흙의 온기 등 오감(후각, 촉각) 묘사를 한 줄 더 보강하면 더욱 생생해집니다.",
      ],
      corrections: [],
      betterSentences: [
        {
          original: "처음에는 매일 물을 주고 들여다보아도 키가 크지 않는 것 같아 조바심이 났습니다.",
          enhanced: "조급한 마음에 매일 아침 텃밭을 서성였지만, 푸른 싹은 고요히 침묵할 뿐이었습니다.",
          tip: "인물의 감정을 직접 서술하기보다 묘사(서성이다, 침묵하다)로 드러내면 더욱 문학적인 감동을 줍니다.",
        },
      ],
      nextChallenge: "다음 수필에서는 시각뿐 아니라 소리나 냄새를 활용한 감각적 묘사에 도전해보세요!",
      evaluatedAt: '2026-08-04T16:10:00.000Z',
    },
    selfReflection: '선생님 피드백을 보고 오감 묘사가 얼마나 글을 생생하게 만드는지 깨달았다. 글쓰기가 점점 재미있어진다.',
    teacherComment: '읽는 내내 마음이 따뜻해지는 아름다운 글이네요. 민지의 감수성이 문장에 고스란히 담겨 있습니다. 참 잘했어요! 👍',
    teacherName: '박서연 선생님',
    teacherCommentedAt: '2026-08-05T09:30:00.000Z',
    tags: ['수필', '여름방학', '할머니', '성장', '자연'],
    createdAt: '2026-08-04T16:00:00.000Z',
    updatedAt: '2026-08-04T16:15:00.000Z',
  },
  {
    id: 'p_103',
    userId: 'u_junho',
    userEmail: 'junho@school.kr',
    authorName: '이준호',
    grade: '중학교 2학년 3반',
    title: '우주 탐사의 필요성과 미래 가치',
    category: 'informative',
    targetLength: 500,
    content: `많은 사람들이 지구에도 해결할 문제가 많은데 왜 막대한 비용을 들여 우주를 탐사하는지 의문을 가집니다. 하지만 우주 탐사는 우리 인류에게 필수적인 도전입니다.

첫째, 우주 과학 기술은 지구의 일상 기술로 파급됩니다. 예를 들어 정수기 필터, 메모리폼, 무선 진공청소기 등은 모두 우주 개발 과정에서 파생된 발명품입니다.
둘째, 지구의 자원 고갈 문제를 해결할 대체 자원을 달과 소행성에서 확보할 수 있습니다. 헬륨-3나 희토류 같은 자원은 미래 에너지의 핵심입니다.

우주 탐사는 단순한 호기심이 아니라 인류의 지속 가능한 생존을 위한 가장 확실한 투자입니다.`,
    charCount: 318,
    wordCount: 84,
    feedback: {
      summary: "우주 탐사에 대한 반대 의견을 서두에 제시하고, 이를 구체적인 실생활 예시(정수기 필터, 메모리폼)와 미래 자원 확보라는 2가지 명확한 축으로 반박한 설명문/보고서입니다. 정보의 객관성과 신뢰성이 매우 높습니다.",
      rubricGrade: 'A (우수)',
      scores: {
        grammar: 92,
        vocabulary: 90,
        structure: 93,
        creativity: 88,
        total: 91,
      },
      strengths: [
        "구체적인 파생 기술 예시를 들어 독자의 흥미와 이해도를 크게 높였습니다.",
        "문장이 간결하고 주술 호응이 명확하여 가독성이 좋습니다.",
      ],
      improvements: [
        "마지막 결론부에 우주 탐사를 위한 국제 협력이나 환경 윤리에 대한 짧은 제언을 더하면 글의 깊이가 더해질 것입니다.",
      ],
      corrections: [],
      betterSentences: [
        {
          original: "우주 탐사는 단순한 호기심이 아니라 인류의 지속 가능한 생존을 위한 가장 확실한 투자입니다.",
          enhanced: "우주 탐사는 막연한 미지의 동경을 넘어, 인류의 내일을 개척하는 가장 담대한 도약입니다.",
          tip: "주제를 강조할 때 '담대한 도약'과 같은 인상적인 비유적 표현을 쓰면 결론의 여운이 깊어집니다.",
        },
      ],
      nextChallenge: "다양한 통계 수치(예: 전 세계 우주 투자 규모)를 인용해보는 보고서 작성을 시도해보세요!",
      evaluatedAt: '2026-08-12T11:00:00.000Z',
    },
    selfReflection: '구체적인 예시를 찾는 데 시간이 좀 걸렸지만, 덕분에 설득력 있는 글이 된 것 같다.',
    teacherComment: '준호의 과학적 관심과 탄탄한 논리가 잘 드러난 우수한 설명글입니다. 다음 교내 과학 글짓기 대회 출전을 추천합니다!',
    teacherName: '박서연 선생님',
    teacherCommentedAt: '2026-08-12T15:00:00.000Z',
    tags: ['우주과학', '설명문', '미래기술', '탐사'],
    createdAt: '2026-08-12T10:45:00.000Z',
    updatedAt: '2026-08-12T11:05:00.000Z',
  },
];

export const WRITING_CATEGORY_CONFIG: Record<
  string,
  { label: string; icon: string; desc: string; placeholder: string; color: string }
> = {
  persuasive: {
    label: '주장/논설문',
    icon: 'fa-scale-balanced',
    desc: '자신의 생각을 논리적 근거로 설득하는 글',
    placeholder: '주장하는 바와 이를 뒷받침하는 2~3가지 타당한 근거를 서론-본론-결론 구조로 작성해보세요.',
    color: 'indigo',
  },
  informative: {
    label: '설명/보고서',
    icon: 'fa-book-open-reader',
    desc: '대상이나 지식을 객관적이고 알기 쉽게 전달하는 글',
    placeholder: '독자가 이해하기 쉽게 개념을 정의하고 구체적인 예시와 특징을 단계별로 설명해보세요.',
    color: 'blue',
  },
  narrative: {
    label: '수필/일기/이야기',
    icon: 'fa-heart',
    desc: '자신의 삶과 경험, 솔직한 감정을 담은 서정적인 글',
    placeholder: '기억에 남는 순간이나 깨달음을 오감 묘사와 진솔한 마음을 담아 자유롭게 서술해보세요.',
    color: 'emerald',
  },
  book_review: {
    label: '독서감상문',
    icon: 'fa-book-bookmark',
    desc: '책을 읽고 느낀 점과 내 삶과의 연결고리를 쓰는 글',
    placeholder: '책의 인상 깊은 구절이나 등장인물의 선택을 나의 경험과 연결지어 감상을 풀어보세요.',
    color: 'purple',
  },
  self_intro: {
    label: '자기소개서',
    icon: 'fa-user-tag',
    desc: '자신의 꿈, 강점, 가치관을 진정성 있게 알리는 글',
    placeholder: '자신의 성장 과정, 관심 분야, 극복 경험을 구체적인 에피소드로 소개해보세요.',
    color: 'amber',
  },
  free: {
    label: '자유 작문',
    icon: 'fa-feather-pointed',
    desc: '형식에 얽매이지 않고 자유롭게 펼치는 창의적 작문',
    placeholder: '시, 편지, 짧은 소설 등 원하는 형식으로 상상의 나래를 펼쳐보세요.',
    color: 'slate',
  },
};
