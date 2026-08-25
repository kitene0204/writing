import React, { useState } from 'react';
import { User, WritingCategory, FeedbackDetail, PortfolioItem, TopicPrompt } from '../types';
import { WRITING_CATEGORY_CONFIG } from '../data/mockData';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Wand2,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BookmarkPlus,
  RefreshCw,
  Award,
  Lightbulb,
  ThumbsUp,
  ArrowRight,
  BookCheck,
  Send,
  HelpCircle,
} from 'lucide-react';

interface WritingStudioProps {
  currentUser: User | null;
  onSavePortfolio: (item: PortfolioItem) => void;
  onOpenAuth: () => void;
}

export const WritingStudio: React.FC<WritingStudioProps> = ({
  currentUser,
  onSavePortfolio,
  onOpenAuth,
}) => {
  const [category, setCategory] = useState<WritingCategory>('persuasive');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetLength, setTargetLength] = useState(500);
  const [selfReflection, setSelfReflection] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['논설문', '성장기록']);

  // AI State
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackDetail | null>(null);
  const [feedbackError, setFeedbackError] = useState('');

  // Topic suggestion state
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [suggestedTopics, setSuggestedTopics] = useState<TopicPrompt[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(false);

  // Statistics
  const charCountWithSpaces = content.length;
  const charCountNoSpaces = content.replace(/\s/g, '').length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const paragraphCount = content.trim() ? content.split(/\n+/).filter((p) => p.trim().length > 0).length : 0;
  const progressPercent = Math.min(100, Math.round((charCountWithSpaces / targetLength) * 100));

  // 1. 피드백 요청
  const handleRequestFeedback = async () => {
    if (!content || content.trim().length < 15) {
      alert('AI 피드백을 받으려면 최소 15자 이상의 글을 작성해주세요.');
      return;
    }

    setIsLoadingFeedback(true);
    setFeedbackError('');

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim() || '무제',
          category: WRITING_CATEGORY_CONFIG[category]?.label || category,
          content: content.trim(),
          targetLength,
          authorName: currentUser ? currentUser.name : '학생',
          grade: currentUser?.grade || '중학생',
        }),
      });

      const data = await response.json();
      if (data.success && data.feedback) {
        setFeedback(data.feedback);
        // 기본 태그 추천 생성
        const catLabel = WRITING_CATEGORY_CONFIG[category]?.label?.split('/')[0] || '작문';
        setTags([catLabel, data.feedback.rubricGrade.split(' ')[0] + '등급', 'AI피드백']);
      } else {
        throw new Error(data.message || '피드백 생성에 실패했습니다.');
      }
    } catch (err: any) {
      console.error('Feedback request failed:', err);
      setFeedbackError(err.message || 'AI 피드백 생성 중 문제가 발생했습니다.');
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  // 2. 포트폴리오 저장
  const handleSaveToPortfolio = () => {
    if (!feedback) {
      alert('먼저 AI 피드백을 받아주세요.');
      return;
    }

    if (!currentUser) {
      onOpenAuth();
      return;
    }

    const newPortfolio: PortfolioItem = {
      id: `p_${Date.now()}`,
      userId: currentUser.id,
      userEmail: currentUser.email,
      authorName: currentUser.name,
      grade: currentUser.grade,
      title: title.trim() || '무제 작문',
      category: category,
      targetLength: targetLength,
      content: content.trim(),
      charCount: charCountWithSpaces,
      wordCount: wordCount,
      feedback: feedback,
      selfReflection: selfReflection.trim(),
      tags: tags,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSavePortfolio(newPortfolio);

    // 축하 컨페티 효과
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4F46E5', '#10B981', '#F59E0B', '#8B5CF6'],
      });
    } catch (e) {}

    alert('🎉 글이 포트폴리오에 성공적으로 누적 저장되었습니다! [포트폴리오 보관함]에서 언제든 확인하고 성장을 확인할 수 있습니다.');
  };

  // 예시 글 불러오기
  const handleLoadSample = (sampleType: WritingCategory) => {
    setCategory(sampleType);
    if (sampleType === 'persuasive') {
      setTitle('인공지능(AI)과 함께 살아갈 우리들의 주체적 태도');
      setContent(`최근 생성형 인공지능 기술이 발전함에 따라 학교 교육 현장과 일상에서도 큰 변화가 일어나고 있습니다. 많은 친구들이 AI를 통해 정보를 얻고 과제를 해결하지만, 우리는 기술에 끌려다니지 않고 주체적인 태도를 지녀야 합니다.

첫째, 비판적 사고력을 길러야 합니다. AI가 제시하는 정보는 언제나 완벽하지 않으며, 편향이나 거짓 정보가 포함될 수 있습니다. 따라서 출처와 근거를 스스로 검증하는 습관이 중요합니다.
둘째, 인간 고유의 감수성과 공감 능력을 키워야 합니다. 논리적 계산은 AI가 잘하지만, 타인의 마음에 깊이 공감하고 따뜻한 위로를 전하는 것은 오직 사람만이 할 수 있습니다.

우리가 AI를 맹신하지 않고 유용한 조력자로 활용할 때, 기술은 진정으로 우리를 더욱 지혜롭고 행복하게 만들어 줄 것입니다.`);
    } else if (sampleType === 'narrative') {
      setTitle('시골 할머니 댁 마당에서 배운 기다림');
      setContent(`지난 여름방학, 시골 할머니 댁에서 보낸 일주일은 나에게 특별한 가르침을 주었습니다. 마당 한편에 심겨 있던 작은 방울토마토 묘목은 매일 아침 물을 주어도 좀처럼 자라지 않는 것 같아 조급한 마음이 들었습니다.

하지만 할머니께서는 흙을 어루만지시며 "씨앗도 흙 속에서 뜨거운 햇빛과 소나기를 견뎌야 빨간 열매를 맺는단다"라고 따뜻하게 말씀해 주셨습니다.
할머니의 말씀대로 묵묵히 시간을 견뎌낸 토마토는 마침내 탐스러운 붉은 열매를 맺었습니다. 모든 것이 즉각적인 디지털 시대에, 작은 마당은 나에게 정성과 기다림의 소중함을 조용히 일깨워 주었습니다.`);
    } else {
      setTitle('우주 탐사가 인류에게 가져다줄 미래의 선물');
      setContent(`많은 사람들은 지구의 환경과 빈곤 문제가 심각한데 왜 막대한 비용을 들여 우주를 탐사해야 하는지 묻곤 합니다. 그러나 우주 탐사는 인류의 생존과 미래 번영을 위해 꼭 필요한 도전입니다.

첫째, 우주 과학 기술은 지구의 일상 기술을 비약적으로 발전시킵니다. 현재 우리가 사용하는 정수기 필터, 메모리폼, 무선 통신 기술 등은 모두 우주 개발 과정에서 파생된 발명품입니다.
둘째, 지구의 자원 고갈 위기를 극복할 대체 자원을 우주에서 찾을 수 있습니다. 달과 소행성에 묻힌 희토류와 헬륨-3는 미래 청정에너지의 핵심 자원입니다.

우주 탐사는 막연한 호기심을 넘어, 인류가 더 넓은 미래로 나아가기 위한 가장 가치 있는 투자입니다.`);
    }
  };

  // 추천 주제 가져오기
  const handleOpenTopicModal = async () => {
    setTopicModalOpen(true);
    setLoadingTopics(true);
    try {
      const res = await fetch('/api/suggest-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: WRITING_CATEGORY_CONFIG[category]?.label || '주장하는 글',
          grade: currentUser?.grade || '중학생',
        }),
      });
      const data = await res.json();
      if (data.success && data.topics) {
        setSuggestedTopics(data.topics);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTopics(false);
    }
  };

  const handleApplyTopic = (topic: TopicPrompt) => {
    setTitle(topic.title);
    setTargetLength(topic.recommendedLength || 500);
    setTopicModalOpen(false);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  return (
    <div className="space-y-6">
      
      {/* 1. 상단 갈래 선택 바 (Editorial Layout) */}
      <div className="bg-white p-6 sm:p-7 rounded-sm border border-[#E5E1D8] shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between mb-4 pb-3 border-b border-[#F0EEE9] gap-2">
          <div className="flex items-baseline space-x-3">
            <span className="text-lg font-serif italic font-bold text-[#1A1A1A]">작문 갈래 선택</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C887D]">
              Genre & Rubric Criteria
            </span>
          </div>
          <span className="text-xs text-[#8C887D] font-serif italic">
            선택한 갈래에 최적화된 평가 기준과 AI 비평이 적용됩니다.
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {Object.entries(WRITING_CATEGORY_CONFIG).map(([key, config]) => {
            const isSelected = category === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key as WritingCategory)}
                className={`p-3.5 rounded-sm border text-left transition relative flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#1A1A1A] bg-[#F5F3EF] text-[#1A1A1A] shadow-2xs'
                    : 'border-[#E5E1D8] bg-white hover:border-[#8C887D] text-[#2C2C2C]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs ${isSelected ? 'font-serif italic font-bold' : 'font-semibold'}`}>
                      {config.label}
                    </span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#1A1A1A]"></span>}
                  </div>
                  <p className="text-[11px] text-[#8C887D] line-clamp-2 leading-relaxed">{config.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. 글쓰기 작성실 및 피드백 영역 그리드 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 좌측: 작문 에디터 (Manuscript Style) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-5">
          
          {/* 에디터 상단 컨트롤 */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F0EEE9]">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={handleOpenTopicModal}
                className="px-3 py-1.5 bg-[#FAF9F6] hover:bg-[#F0EEE9] text-[#1A1A1A] border border-[#E5E1D8] text-xs font-semibold rounded-sm flex items-center space-x-1.5 transition"
              >
                <Lightbulb className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>AI 글감 및 질문 추천</span>
              </button>
              
              <button
                type="button"
                onClick={() => handleLoadSample(category)}
                className="px-2.5 py-1.5 text-[#8C887D] hover:text-[#1A1A1A] hover:bg-[#FAF9F6] text-xs rounded-sm transition flex items-center space-x-1"
                title="빠른 테스트를 위한 모범 예시 글 자동 입력"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>예시 글 채우기</span>
              </button>
            </div>

            {/* 목표 글자 수 설정 */}
            <div className="flex items-center space-x-2 text-xs text-[#8C887D]">
              <span className="font-serif italic">목표 분량:</span>
              <select
                value={targetLength}
                onChange={(e) => setTargetLength(Number(e.target.value))}
                className="px-2.5 py-1 bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm text-[#1A1A1A] font-mono text-xs focus:outline-none focus:border-[#1A1A1A]"
              >
                <option value={300}>300자 (단상 / 일기)</option>
                <option value={500}>500자 (기본 에세이)</option>
                <option value={800}>800자 (심화 논술 / 독후감)</option>
                <option value={1200}>1,200자 (학술 보고서)</option>
              </select>
            </div>
          </div>

          {/* 제목 입력 */}
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="글의 제목을 입력하세요 (예: 인공지능 시대, 인간다움의 가치를 묻다)"
              className="w-full px-0 py-2 text-xl sm:text-2xl font-serif italic font-bold text-[#1A1A1A] placeholder:text-[#8C887D]/50 placeholder:font-normal bg-transparent border-b border-[#E5E1D8] focus:border-[#1A1A1A] focus:outline-none transition"
            />
          </div>

          {/* 본문 입력 영역 (Editorial Reading Surface) */}
          <div className="relative pt-2">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={15}
              placeholder={WRITING_CATEGORY_CONFIG[category]?.placeholder || '여기에 사유와 논리를 담아 글을 써내려가 보세요...'}
              className="w-full p-4 sm:p-5 text-sm sm:text-base leading-relaxed text-[#2C2C2C] placeholder:text-[#8C887D]/60 bg-[#FAF9F6]/60 border border-[#E5E1D8] rounded-sm focus:bg-white focus:border-[#1A1A1A] focus:outline-none resize-none font-serif text-justify transition"
            />
          </div>

          {/* 실시간 통계 바 */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-xs text-[#8C887D]">
            <div className="flex items-center space-x-3 font-serif">
              <span>
                글자수: <strong className="text-[#1A1A1A] font-mono font-bold">{charCountWithSpaces}</strong>자
                <span className="text-[10px] ml-1 text-[#8C887D]">(공백제외 {charCountNoSpaces})</span>
              </span>
              <span className="text-[#E5E1D8]">•</span>
              <span>단어: <strong className="text-[#1A1A1A] font-mono">{wordCount}</strong></span>
              <span className="text-[#E5E1D8]">•</span>
              <span>문단: <strong className="text-[#1A1A1A] font-mono">{paragraphCount}</strong></span>
            </div>

            <div className="flex items-center space-x-2">
              <div className="w-24 bg-[#E5E1D8] h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    progressPercent >= 100 ? 'bg-[#2C4A3E]' : 'bg-[#1A1A1A]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
              <span className="font-mono text-xs text-[#1A1A1A] font-bold">{progressPercent}%</span>
            </div>
          </div>

          {/* AI 피드백 요청 버튼 */}
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-[#8C887D] font-serif italic">
              초고를 작성한 후 AI 비평을 요청해보세요.
            </span>

            <button
              type="button"
              disabled={isLoadingFeedback || charCountWithSpaces < 10}
              onClick={handleRequestFeedback}
              className={`text-[10px] uppercase tracking-[0.2em] px-6 py-3.5 rounded-sm font-bold flex items-center space-x-2 shadow-xs transition ${
                isLoadingFeedback || charCountWithSpaces < 10
                  ? 'bg-[#E5E1D8] text-[#8C887D] cursor-not-allowed'
                  : 'bg-[#1A1A1A] hover:bg-[#2C2C2C] text-[#FAF9F6] hover:scale-[1.01]'
              }`}
            >
              {isLoadingFeedback ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Gemini AI 원문 심층 분석 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Request AI Critique</span>
                </>
              )}
            </button>
          </div>

        </div>

        {/* 우측: AI 피드백 결과 및 포트폴리오 저장 패널 */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* 초기 안내 대기 상태 */}
          {!feedback && !isLoadingFeedback && (
            <div className="bg-white p-8 rounded-sm border border-[#E5E1D8] text-center min-h-[460px] flex flex-col items-center justify-center text-[#8C887D] shadow-2xs">
              <div className="w-14 h-14 rounded-full border border-[#E5E1D8] bg-[#FAF9F6] text-[#2C4A3E] flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-serif italic font-bold text-[#1A1A1A] mb-1">
                Editorial Review Ready
              </h3>
              <p className="text-xs text-[#8C887D] max-w-xs leading-relaxed mb-6 font-serif">
                좌측 에디터에 원고를 작성하고 AI 비평을 요청하시면 문맥 맞춤법, 표현력, 논리 구성, 발전 과제를 정밀 진단합니다.
              </p>
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm text-[11px] text-[#2C2C2C] text-left max-w-xs space-y-1.5">
                <div className="font-bold text-[#1A1A1A] flex items-center text-[10px] uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2C4A3E] mr-1.5" /> 4대 핵심 비평 지표
                </div>
                <div className="text-[#8C887D]">• 맞춤법 · 어법 규범 및 교정안</div>
                <div className="text-[#8C887D]">• 어휘 다양성 및 문장 업그레이드</div>
                <div className="text-[#8C887D]">• 논리 구조 및 독창성 지수</div>
              </div>
            </div>
          )}

          {/* 로딩 상태 */}
          {isLoadingFeedback && (
            <div className="bg-white p-8 rounded-sm border border-[#E5E1D8] text-center min-h-[460px] flex flex-col items-center justify-center space-y-4 shadow-2xs">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-2 border-[#E5E1D8] border-t-[#2C4A3E] animate-spin"></div>
                <Sparkles className="w-5 h-5 text-[#2C4A3E] absolute inset-0 m-auto" />
              </div>
              <div>
                <h4 className="font-serif italic font-bold text-[#1A1A1A] text-base mb-1">
                  Gemini Critique Engine 가동 중...
                </h4>
                <p className="text-xs text-[#8C887D]">문장 구조와 표현력을 심층 분석하고 있습니다.</p>
              </div>
            </div>
          )}

          {/* 에러 상태 */}
          {feedbackError && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-sm text-xs text-rose-800 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">비평 생성 오류</strong>
                <p>{feedbackError}</p>
              </div>
            </div>
          )}

          {/* 피드백 결과 카드 (Editorial Accent Cards) */}
          {feedback && !isLoadingFeedback && (
            <div className="space-y-4 animate-in fade-in duration-300">
              
              {/* 상단 Gemini Insights 카드 (Deep Forest Green Accent) */}
              <div className="bg-[#2C4A3E] text-[#FAF9F6] p-6 rounded-sm shadow-md">
                <div className="flex items-center justify-between mb-3 border-b border-white/15 pb-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold opacity-70 block">
                      Gemini Insights
                    </span>
                    <span className="text-xs font-serif italic font-semibold text-white/90">
                      {feedback.rubricGrade}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-serif italic font-bold">{feedback.scores.total}</span>
                    <span className="text-[10px] opacity-70 font-mono"> / 100</span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed opacity-90 font-serif">
                  "{feedback.summary}"
                </p>
              </div>

              {/* 4대 영역별 점수 미니 그리드 */}
              <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
                <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#8C887D]">
                  Rubric Assessment
                </h4>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 bg-[#FAF9F6] rounded-sm border border-[#F0EEE9]">
                    <div className="flex justify-between items-center text-[#2C2C2C] mb-1.5">
                      <span className="text-[11px] font-medium">맞춤법/어법</span>
                      <strong className="font-mono font-bold text-[#1A1A1A]">{feedback.scores.grammar}점</strong>
                    </div>
                    <div className="w-full bg-[#E5E1D8] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#1A1A1A] h-full" style={{ width: `${feedback.scores.grammar}%` }}></div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#FAF9F6] rounded-sm border border-[#F0EEE9]">
                    <div className="flex justify-between items-center text-[#2C2C2C] mb-1.5">
                      <span className="text-[11px] font-medium">어휘/표현력</span>
                      <strong className="font-mono font-bold text-[#2C4A3E]">{feedback.scores.vocabulary}점</strong>
                    </div>
                    <div className="w-full bg-[#E5E1D8] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#2C4A3E] h-full" style={{ width: `${feedback.scores.vocabulary}%` }}></div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#FAF9F6] rounded-sm border border-[#F0EEE9]">
                    <div className="flex justify-between items-center text-[#2C2C2C] mb-1.5">
                      <span className="text-[11px] font-medium">구성/논리력</span>
                      <strong className="font-mono font-bold text-[#1A1A1A]">{feedback.scores.structure}점</strong>
                    </div>
                    <div className="w-full bg-[#E5E1D8] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#1A1A1A] h-full" style={{ width: `${feedback.scores.structure}%` }}></div>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#FAF9F6] rounded-sm border border-[#F0EEE9]">
                    <div className="flex justify-between items-center text-[#2C2C2C] mb-1.5">
                      <span className="text-[11px] font-medium">독창성/진정성</span>
                      <strong className="font-mono font-bold text-[#2C4A3E]">{feedback.scores.creativity}점</strong>
                    </div>
                    <div className="w-full bg-[#E5E1D8] h-1 rounded-full overflow-hidden">
                      <div className="bg-[#2C4A3E] h-full" style={{ width: `${feedback.scores.creativity}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 칭찬 포인트 (Editorial Blockquote Style) */}
              {feedback.strengths && feedback.strengths.length > 0 && (
                <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
                  <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#2C4A3E] flex items-center">
                    <ThumbsUp className="w-3.5 h-3.5 mr-1.5" />
                    <span>Editorial Strengths</span>
                  </h4>
                  <div className="space-y-2">
                    {feedback.strengths.map((str, idx) => (
                      <div key={idx} className="border-l-2 border-[#2C4A3E] pl-3 py-1 text-xs text-[#2C2C2C] italic font-serif leading-relaxed">
                        "{str}"
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 맞춤법 및 띄어쓰기 교정 */}
              {feedback.corrections && feedback.corrections.length > 0 ? (
                <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
                  <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#8C887D] flex items-center">
                    <BookCheck className="w-3.5 h-3.5 text-[#1A1A1A] mr-1.5" />
                    <span>Proofreading & Corrections ({feedback.corrections.length})</span>
                  </h4>
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {feedback.corrections.map((cor, idx) => (
                      <div key={idx} className="bg-[#FAF9F6] border border-[#E5E1D8] p-3 rounded-sm text-xs space-y-1.5">
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className="line-through text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded-xs font-mono text-[11px]">{cor.original}</span>
                          <ArrowRight className="w-3 h-3 text-[#8C887D] shrink-0" />
                          <span className="font-bold text-[#2C4A3E] bg-emerald-50 px-1.5 py-0.2 rounded-xs font-mono text-[11px]">{cor.correction}</span>
                          <span className="px-1.5 py-0.2 rounded-xs bg-[#E5E1D8] text-[#1A1A1A] text-[9px] uppercase tracking-wider font-semibold">{cor.type}</span>
                        </div>
                        <p className="text-[11px] text-[#8C887D] font-serif">{cor.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-[#E5E1D8] p-4 rounded-sm text-xs text-[#2C4A3E] flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2C4A3E]" />
                  <span className="font-serif italic">맞춤법과 문장 규범이 정확하게 준수되었습니다.</span>
                </div>
              )}

              {/* 문장 표현 업그레이드 팁 */}
              {feedback.betterSentences && feedback.betterSentences.length > 0 && (
                <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
                  <h4 className="text-[10px] uppercase tracking-widest font-bold text-[#1A1A1A] flex items-center">
                    <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
                    <span>Stylistic Enhancements</span>
                  </h4>
                  <div className="space-y-3">
                    {feedback.betterSentences.map((bs, idx) => (
                      <div key={idx} className="bg-[#FAF9F6] border border-[#E5E1D8] p-3.5 rounded-sm text-xs space-y-2">
                        <div className="text-[#8C887D] line-through text-[11px] font-serif">"{bs.original}"</div>
                        <div className="text-[#1A1A1A] font-serif font-bold text-sm">✦ "{bs.enhanced}"</div>
                        <p className="text-[11px] text-[#2C4A3E] bg-white p-2 rounded-xs border border-[#E5E1D8] font-serif italic">
                          <strong>작문 조언:</strong> {bs.tip}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 다음 도전 과제 */}
              <div className="bg-[#F5F3EF] border border-[#E5E1D8] p-4 rounded-sm text-xs text-[#2C2C2C]">
                <div className="font-bold flex items-center mb-1 text-[#1A1A1A] text-[10px] uppercase tracking-widest">
                  <Award className="w-3.5 h-3.5 text-[#D4AF37] mr-1.5" />
                  <span>Next Challenge Mission</span>
                </div>
                <p className="leading-relaxed font-serif text-[12px]">{feedback.nextChallenge}</p>
              </div>

              {/* 포트폴리오 저장 섹션 */}
              <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1.5">
                    Self Reflection Memo
                  </label>
                  <input
                    type="text"
                    value={selfReflection}
                    onChange={(e) => setSelfReflection(e.target.value)}
                    placeholder="피드백을 읽고 느낀 점이나 다음 글에 반영할 다짐을 적어보세요"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A] font-serif"
                  />
                </div>

                {/* 태그 편집 */}
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1.5">Portfolio Tags</label>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center px-2.5 py-1 rounded-sm text-[10px] uppercase tracking-wider bg-[#FAF9F6] text-[#1A1A1A] border border-[#E5E1D8] font-medium"
                      >
                        #{t}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(t)}
                          className="ml-1.5 text-[#8C887D] hover:text-[#1A1A1A]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="태그 입력 후 Enter"
                      className="px-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm flex-1 focus:outline-none focus:border-[#1A1A1A]"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-3 py-1.5 bg-[#FAF9F6] border border-[#E5E1D8] text-[#1A1A1A] text-xs font-semibold rounded-sm hover:bg-[#E5E1D8]"
                    >
                      추가
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveToPortfolio}
                  className="w-full py-3.5 bg-[#2C4A3E] hover:bg-[#20362D] text-[#FAF9F6] font-bold rounded-sm text-xs uppercase tracking-[0.2em] shadow-xs transition flex items-center justify-center space-x-2 mt-2"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  <span>Save to Growth Portfolio</span>
                </button>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* 3. AI 글감 및 주제 추천 모달 */}
      {topicModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm max-w-2xl w-full shadow-2xl border border-[#E5E1D8] overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-6 border-b border-[#E5E1D8] flex items-center justify-between bg-[#FAF9F6]">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-sm bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div>
                  <h3 className="font-serif italic font-bold text-[#1A1A1A] text-base">
                    Editorial Prompts & Themes
                  </h3>
                  <p className="text-xs text-[#8C887D]">
                    {WRITING_CATEGORY_CONFIG[category]?.label} 갈래에 적합한 발상 질문입니다.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTopicModalOpen(false)}
                className="text-[#8C887D] hover:text-[#1A1A1A] p-2 rounded-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {loadingTopics ? (
                <div className="py-12 text-center text-[#8C887D] space-y-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-[#1A1A1A] mx-auto" />
                  <p className="text-xs font-serif">깊이 있는 글쓰기 주제를 구성 중입니다...</p>
                </div>
              ) : (
                suggestedTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="p-5 rounded-sm border border-[#E5E1D8] hover:border-[#1A1A1A] hover:bg-[#FAF9F6] transition group flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-baseline justify-between mb-1.5">
                        <h4 className="font-serif italic font-bold text-[#1A1A1A] text-base group-hover:text-[#2C4A3E] transition">
                          {topic.title}
                        </h4>
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#F0EEE9] rounded-sm text-[#2C2C2C] font-mono">
                          권장 {topic.recommendedLength}자
                        </span>
                      </div>
                      <p className="text-xs text-[#2C2C2C] leading-relaxed font-serif">{topic.description}</p>
                      
                      {topic.guidingQuestions && topic.guidingQuestions.length > 0 && (
                        <div className="mt-3 p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-[11px] text-[#2C2C2C] space-y-1">
                          <strong className="block font-serif italic text-[#1A1A1A]">생각을 여는 탐구 질문:</strong>
                          {topic.guidingQuestions.map((q, i) => (
                            <div key={i} className="flex items-start space-x-1.5 font-serif">
                              <span className="text-[#2C4A3E] font-bold">•</span>
                              <span>{q}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApplyTopic(topic)}
                      className="self-end px-4 py-2 bg-[#1A1A1A] hover:bg-[#2C2C2C] text-[#FAF9F6] text-[10px] uppercase tracking-widest font-bold rounded-sm transition"
                    >
                      이 주제로 시작하기
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 bg-[#FAF9F6] border-t border-[#E5E1D8] flex justify-end">
              <button
                type="button"
                onClick={() => setTopicModalOpen(false)}
                className="px-4 py-2 bg-white border border-[#E5E1D8] hover:bg-[#E5E1D8] text-[#2C2C2C] text-xs font-semibold rounded-sm"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
