export type UserRole = 'student' | 'teacher';

export type WritingCategory = 
  | 'persuasive' // 주장하는 글 / 논설문
  | 'informative' // 설명하는 글 / 보고서
  | 'narrative' // 수필 / 일기 / 이야기
  | 'book_review' // 독서감상문
  | 'self_intro' // 자기소개서
  | 'free'; // 자유 작문

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  grade?: string;
  avatarColor?: string;
  joinedAt: string;
}

export interface GrammarCorrection {
  original: string;
  correction: string;
  reason: string;
  type: '맞춤법' | '띄어쓰기' | '문장부호' | '어법';
}

export interface EnhancedSentence {
  original: string;
  enhanced: string;
  tip: string;
}

export interface FeedbackScore {
  grammar: number; // 0-100 맞춤법 및 어법
  vocabulary: number; // 0-100 어휘 및 표현력
  structure: number; // 0-100 논리 및 구성력
  creativity: number; // 0-100 독창성 및 진정성
  total: number; // 0-100 종합 점수
}

export interface FeedbackDetail {
  summary: string;
  scores: FeedbackScore;
  strengths: string[];
  improvements: string[];
  corrections: GrammarCorrection[];
  betterSentences: EnhancedSentence[];
  nextChallenge: string;
  rubricGrade: 'S (탁월)' | 'A (우수)' | 'B (양호)' | 'C (발전가능)';
  evaluatedAt: string;
}

export interface PortfolioItem {
  id: string;
  userId: string;
  userEmail: string;
  authorName: string;
  grade?: string;
  title: string;
  category: WritingCategory;
  targetLength: number;
  content: string;
  charCount: number;
  wordCount: number;
  feedback: FeedbackDetail;
  selfReflection?: string; // 학생의 자기 성찰 일기/다짐
  teacherComment?: string; // 교사의 응원 및 첨삭 코멘트
  teacherName?: string;
  teacherCommentedAt?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TopicPrompt {
  id: string;
  category: WritingCategory;
  title: string;
  description: string;
  guidingQuestions: string[];
  recommendedLength: number;
}
