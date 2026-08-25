import React, { useState, useMemo } from 'react';
import { User, PortfolioItem, WritingCategory } from '../types';
import { WRITING_CATEGORY_CONFIG } from '../data/mockData';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from 'recharts';
import {
  Search,
  BookOpen,
  Calendar,
  Sparkles,
  TrendingUp,
  Award,
  Tag,
  MessageSquare,
  Share2,
  Trash2,
  Eye,
  CheckCircle2,
  GraduationCap,
  FileText,
  ThumbsUp,
  BookCheck,
  X,
  ExternalLink,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface PortfolioHubProps {
  currentUser: User | null;
  portfolios: PortfolioItem[];
  onDeletePortfolio: (id: string) => void;
  onUpdateTeacherComment: (id: string, comment: string, teacherName: string) => void;
  onOpenAuth: () => void;
  onNewWriting: () => void;
}

export const PortfolioHub: React.FC<PortfolioHubProps> = ({
  currentUser,
  portfolios,
  onDeletePortfolio,
  onUpdateTeacherComment,
  onOpenAuth,
  onNewWriting,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'score' | 'length'>('newest');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  // 교사 코멘트 입력 상태 (모달 내부)
  const [teacherCommentInput, setTeacherCommentInput] = useState('');
  const [isAddingComment, setIsAddingComment] = useState(false);

  // 필터링 및 정렬
  const filteredPortfolios = useMemo(() => {
    return portfolios
      .filter((item) => {
        // 교사는 전체 학생 조회 가능, 학생은 본인 글 우선 (또는 전체 둘러보기)
        const matchCategory = selectedCategory === 'all' || item.category === selectedCategory;
        const q = searchQuery.toLowerCase().trim();
        const matchSearch =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          item.authorName.toLowerCase().includes(q) ||
          item.tags?.some((t) => t.toLowerCase().includes(q));

        return matchCategory && matchSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        } else if (sortBy === 'score') {
          return (b.feedback?.scores.total || 0) - (a.feedback?.scores.total || 0);
        } else {
          return (b.charCount || 0) - (a.charCount || 0);
        }
      });
  }, [portfolios, selectedCategory, searchQuery, sortBy]);

  // 통계 계산
  const stats = useMemo(() => {
    if (portfolios.length === 0) {
      return {
        totalItems: 0,
        totalChars: 0,
        avgScore: 0,
        gradeCounts: { S: 0, A: 0, B: 0, C: 0 },
        growthData: [],
        radarData: [],
      };
    }

    const totalChars = portfolios.reduce((acc, p) => acc + (p.charCount || 0), 0);
    const avgScore = Math.round(
      portfolios.reduce((acc, p) => acc + (p.feedback?.scores.total || 80), 0) / portfolios.length
    );

    const gradeCounts = { S: 0, A: 0, B: 0, C: 0 };
    portfolios.forEach((p) => {
      const g = p.feedback?.rubricGrade.charAt(0) as 'S' | 'A' | 'B' | 'C';
      if (gradeCounts[g] !== undefined) {
        gradeCounts[g]++;
      }
    });

    // 시간 순 점수 추이
    const sortedByDate = [...portfolios].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    const growthData = sortedByDate.map((p, idx) => ({
      index: `#${idx + 1}`,
      title: p.title.length > 8 ? p.title.substring(0, 8) + '...' : p.title,
      score: p.feedback?.scores.total || 0,
      grammar: p.feedback?.scores.grammar || 0,
      vocabulary: p.feedback?.scores.vocabulary || 0,
      structure: p.feedback?.scores.structure || 0,
      creativity: p.feedback?.scores.creativity || 0,
    }));

    // 4대 영역 평균 점수 (레이더 차트)
    const avgGrammar = Math.round(
      portfolios.reduce((acc, p) => acc + (p.feedback?.scores.grammar || 0), 0) / portfolios.length
    );
    const avgVocab = Math.round(
      portfolios.reduce((acc, p) => acc + (p.feedback?.scores.vocabulary || 0), 0) / portfolios.length
    );
    const avgStruct = Math.round(
      portfolios.reduce((acc, p) => acc + (p.feedback?.scores.structure || 0), 0) / portfolios.length
    );
    const avgCreative = Math.round(
      portfolios.reduce((acc, p) => acc + (p.feedback?.scores.creativity || 0), 0) / portfolios.length
    );

    const radarData = [
      { subject: '맞춤법/어법', score: avgGrammar, fullMark: 100 },
      { subject: '어휘/표현력', score: avgVocab, fullMark: 100 },
      { subject: '구성/논리력', score: avgStruct, fullMark: 100 },
      { subject: '독창성/진정성', score: avgCreative, fullMark: 100 },
    ];

    return {
      totalItems: portfolios.length,
      totalChars,
      avgScore,
      gradeCounts,
      growthData,
      radarData,
    };
  }, [portfolios]);

  // 상세 모달 열기
  const handleOpenDetail = (item: PortfolioItem) => {
    setSelectedItem(item);
    setTeacherCommentInput(item.teacherComment || '');
  };

  // 교사 코멘트 저장
  const handleSaveComment = () => {
    if (!selectedItem) return;
    const author = currentUser ? currentUser.name : '지도 교사';
    onUpdateTeacherComment(selectedItem.id, teacherCommentInput.trim(), author);
    setSelectedItem({
      ...selectedItem,
      teacherComment: teacherCommentInput.trim(),
      teacherName: author,
      teacherCommentedAt: new Date().toISOString(),
    });
    setIsAddingComment(false);
  };

  const handleApplyQuickStamp = (stampText: string) => {
    const next = teacherCommentInput ? `${teacherCommentInput} ${stampText}` : stampText;
    setTeacherCommentInput(next);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. 상단 성장 대시보드 통계 카드 (Editorial Stat Tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#1A1A1A] flex items-center justify-center font-bold">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">누적 완성 작문</span>
            <div className="text-2xl font-serif italic font-bold text-[#1A1A1A]">{stats.totalItems}<span className="text-xs font-sans not-italic text-[#8C887D] ml-1">편</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#2C4A3E] flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">누적 작성 글자수</span>
            <div className="text-2xl font-serif italic font-bold text-[#2C4A3E]">{stats.totalChars.toLocaleString()}<span className="text-xs font-sans not-italic text-[#8C887D] ml-1">자</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#D4AF37] flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">작문 평균 점수</span>
            <div className="text-2xl font-serif italic font-bold text-[#1A1A1A]">{stats.avgScore}<span className="text-xs font-sans not-italic text-[#8C887D] ml-1">점</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#1A1A1A] flex items-center justify-center font-bold">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">S/A 우수 등급 비율</span>
            <div className="text-2xl font-serif italic font-bold text-[#1A1A1A]">
              {stats.totalItems > 0
                ? Math.round(((stats.gradeCounts.S + stats.gradeCounts.A) / stats.totalItems) * 100)
                : 0}%
            </div>
          </div>
        </div>

      </div>

      {/* 2. 성장 추이 및 역량 레이더 차트 (글이 1편 이상일 때 표시) */}
      {stats.growthData.length >= 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* 점수 성장 추이 라인 차트 */}
          <div className="lg:col-span-8 bg-white p-6 rounded-sm border border-[#E5E1D8] shadow-2xs">
            <div className="flex items-baseline justify-between mb-4 pb-2 border-b border-[#F0EEE9]">
              <div className="flex items-baseline space-x-2">
                <h3 className="font-serif italic font-bold text-[#1A1A1A] text-base">Growth Trajectory</h3>
                <span className="text-[10px] uppercase tracking-widest text-[#8C887D]">작문 역량 누적 추이</span>
              </div>
              <span className="text-xs text-[#8C887D] font-serif italic">시간의 흐름에 따른 글쓰기 성취도</span>
            </div>

            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.growthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EEE9" />
                  <XAxis dataKey="title" tick={{ fontSize: 10, fill: '#8C887D', fontFamily: 'serif' }} />
                  <YAxis domain={[60, 100]} tick={{ fontSize: 10, fill: '#8C887D', fontFamily: 'monospace' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF9F6',
                      borderRadius: '2px',
                      border: '1px solid #E5E1D8',
                      fontSize: '11px',
                      fontFamily: 'serif',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    name="종합 점수"
                    stroke="#1A1A1A"
                    strokeWidth={2}
                    dot={{ fill: '#2C4A3E', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 4대 역량 레이더 차트 */}
          <div className="lg:col-span-4 bg-white p-6 rounded-sm border border-[#E5E1D8] shadow-2xs flex flex-col justify-between">
            <div className="flex items-baseline justify-between mb-2 pb-2 border-b border-[#F0EEE9]">
              <h3 className="font-serif italic font-bold text-[#1A1A1A] text-base">Rubric Balance</h3>
              <span className="text-[10px] uppercase tracking-widest text-[#8C887D]">4대 역량 균형</span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={stats.radarData}>
                  <PolarGrid stroke="#E5E1D8" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#2C2C2C', fontFamily: 'serif' }} />
                  <Radar name="평균 점수" dataKey="score" stroke="#2C4A3E" fill="#2C4A3E" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="text-[10px] uppercase tracking-wider text-[#8C887D] text-center bg-[#FAF9F6] p-2 rounded-sm border border-[#F0EEE9] font-mono">
              맞춤법 • 어휘력 • 논리구성 • 독창성
            </div>
          </div>

        </div>
      )}

      {/* 3. 검색 및 필터 바 */}
      <div className="bg-white p-4 sm:p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* 검색 인풋 */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-[#8C887D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제목, 본문, 태그, 작성자 검색..."
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A] font-serif"
          />
        </div>

        {/* 갈래 필터 & 정렬 */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm text-xs font-serif text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
          >
            <option value="all">전체 갈래 보기</option>
            <option value="persuasive">주장/논설문</option>
            <option value="informative">설명/보고서</option>
            <option value="narrative">수필/일기/이야기</option>
            <option value="book_review">독서감상문</option>
            <option value="self_intro">자기소개서</option>
            <option value="free">자유 작문</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm text-xs font-serif text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
          >
            <option value="newest">최신 작성순</option>
            <option value="score">높은 점수순</option>
            <option value="length">글자수 많은순</option>
          </select>
        </div>

      </div>

      {/* 4. 포트폴리오 카드 그리드 (Editorial Card Deck) */}
      {filteredPortfolios.length === 0 ? (
        <div className="bg-white p-12 rounded-sm border border-[#E5E1D8] text-center space-y-4 shadow-2xs">
          <div className="w-14 h-14 bg-[#FAF9F6] border border-[#E5E1D8] text-[#8C887D] rounded-full flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h4 className="text-base font-serif italic font-bold text-[#1A1A1A]">기록된 포트폴리오가 없습니다</h4>
          <p className="text-xs text-[#8C887D] max-w-sm mx-auto font-serif">
            글쓰기 작성실에서 글을 작성하고 AI 비평을 받은 후 [포트폴리오에 저장]을 눌러보세요.
          </p>
          <button
            type="button"
            onClick={onNewWriting}
            className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#2C2C2C] text-[#FAF9F6] text-[10px] uppercase tracking-widest font-bold rounded-sm shadow-xs transition"
          >
            지금 첫 글 쓰러 가기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPortfolios.map((item) => {
            const catConfig = WRITING_CATEGORY_CONFIG[item.category];
            const dateFormatted = new Date(item.createdAt).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });

            return (
              <div
                key={item.id}
                onClick={() => handleOpenDetail(item)}
                className="bg-white rounded-sm border border-[#E5E1D8] hover:border-[#1A1A1A] hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer group"
              >
                <div className="p-6 space-y-3.5">
                  
                  {/* 상단 뱃지 라인 */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm bg-[#FAF9F6] text-[#1A1A1A] border border-[#E5E1D8] font-medium">
                      {catConfig?.label || item.category}
                    </span>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-serif italic px-2.5 py-0.5 rounded-xs bg-[#1A1A1A] text-[#FAF9F6]">
                        {item.feedback?.rubricGrade.split(' ')[0]} ({item.feedback?.scores.total}점)
                      </span>
                    </div>
                  </div>

                  {/* 제목 */}
                  <h4 className="text-base font-serif italic font-bold text-[#1A1A1A] line-clamp-1 group-hover:text-[#2C4A3E] transition">
                    {item.title}
                  </h4>

                  {/* 본문 미리보기 */}
                  <p className="text-xs text-[#2C2C2C] line-clamp-3 leading-relaxed font-serif text-justify">
                    {item.content}
                  </p>

                  {/* 피드백 요약 칩 */}
                  {item.feedback?.summary && (
                    <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-[11px] text-[#2C2C2C] line-clamp-2 leading-relaxed font-serif italic">
                      💡 "{item.feedback.summary}"
                    </div>
                  )}

                  {/* 교사 피드백 뱃지 */}
                  {item.teacherComment && (
                    <div className="p-2.5 bg-[#FAF9F6] border-l-2 border-[#2C4A3E] text-[11px] text-[#2C2C2C] flex items-center space-x-1.5 font-serif">
                      <GraduationCap className="w-3.5 h-3.5 text-[#2C4A3E] shrink-0" />
                      <span className="truncate">교사 총평: {item.teacherComment}</span>
                    </div>
                  )}

                </div>

                {/* 하단 메타 정보 */}
                <div className="px-6 py-3 bg-[#FAF9F6] border-t border-[#E5E1D8] flex items-center justify-between text-[11px] text-[#8C887D]">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-[#1A1A1A] font-serif">{item.authorName}</span>
                    <span className="text-[#E5E1D8]">•</span>
                    <span className="font-mono">{item.charCount}자</span>
                  </div>
                  <div className="flex items-center space-x-1 font-mono text-[10px]">
                    <Calendar className="w-3 h-3 text-[#8C887D]" />
                    <span>{dateFormatted}</span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 5. 포트폴리오 상세 보기 모달 */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm max-w-3xl w-full shadow-2xl border border-[#E5E1D8] overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            
            {/* 모달 헤더 */}
            <div className="p-6 border-b border-[#E5E1D8] bg-[#FAF9F6] flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2 mb-1.5">
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-white border border-[#E5E1D8] text-[#1A1A1A] rounded-sm font-semibold">
                    {WRITING_CATEGORY_CONFIG[selectedItem.category]?.label || selectedItem.category}
                  </span>
                  <span className="text-xs font-serif italic px-2.5 py-0.5 bg-[#2C4A3E] text-[#FAF9F6] rounded-xs font-bold">
                    {selectedItem.feedback?.rubricGrade} ({selectedItem.feedback?.scores.total}점)
                  </span>
                </div>
                <h3 className="text-xl font-serif italic font-bold text-[#1A1A1A]">{selectedItem.title}</h3>
                <div className="text-xs text-[#8C887D] flex items-center space-x-2 mt-1.5 font-serif">
                  <span>작성자: <strong className="text-[#1A1A1A]">{selectedItem.authorName}</strong> ({selectedItem.grade || '학생'})</span>
                  <span>•</span>
                  <span className="font-mono text-[11px]">{new Date(selectedItem.createdAt).toLocaleString('ko-KR')}</span>
                  <span>•</span>
                  <span className="font-mono text-[11px]">{selectedItem.charCount}자</span>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('이 포트폴리오 글을 삭제하시겠습니까?')) {
                      onDeletePortfolio(selectedItem.id);
                      setSelectedItem(null);
                    }
                  }}
                  title="삭제"
                  className="p-2 text-[#8C887D] hover:text-rose-700 hover:bg-rose-50 rounded-sm transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="p-2 text-[#8C887D] hover:text-[#1A1A1A] rounded-sm hover:bg-[#E5E1D8] transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 모달 본문 스크롤 영역 */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              
              {/* 본문 읽기 뷰 */}
              <div className="bg-[#FAF9F6] p-6 rounded-sm border border-[#E5E1D8]">
                <div className="text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-3 flex items-center justify-between border-b border-[#E5E1D8] pb-2">
                  <span>Original Manuscript</span>
                  <span className="font-mono">{selectedItem.charCount}자 / {selectedItem.wordCount}단어</span>
                </div>
                <div className="text-sm sm:text-base leading-relaxed text-[#2C2C2C] font-serif whitespace-pre-wrap text-justify">
                  {selectedItem.content}
                </div>
              </div>

              {/* 학생 성찰 메모 */}
              {selectedItem.selfReflection && (
                <div className="bg-[#F5F3EF] border-l-2 border-[#D4AF37] p-4 rounded-sm text-xs text-[#2C2C2C]">
                  <strong className="block font-serif italic text-[#1A1A1A] mb-1">🌱 Self-Reflection Memo</strong>
                  <p className="leading-relaxed font-serif">{selectedItem.selfReflection}</p>
                </div>
              )}

              {/* AI 피드백 상세 분석 섹션 */}
              {selectedItem.feedback && (
                <div className="space-y-4 pt-4 border-t border-[#E5E1D8]">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-[#2C4A3E]" />
                    <h4 className="font-serif italic font-bold text-[#1A1A1A] text-base">Gemini Critique Analysis</h4>
                  </div>

                  {/* 4대 점수 */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C887D] font-semibold block mb-1">맞춤법/어법</span>
                      <span className="text-base font-mono font-bold text-[#1A1A1A]">{selectedItem.feedback.scores.grammar}점</span>
                    </div>
                    <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C887D] font-semibold block mb-1">어휘/표현력</span>
                      <span className="text-base font-mono font-bold text-[#2C4A3E]">{selectedItem.feedback.scores.vocabulary}점</span>
                    </div>
                    <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C887D] font-semibold block mb-1">구성/논리력</span>
                      <span className="text-base font-mono font-bold text-[#1A1A1A]">{selectedItem.feedback.scores.structure}점</span>
                    </div>
                    <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E1D8] text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#8C887D] font-semibold block mb-1">독창성/진정성</span>
                      <span className="text-base font-mono font-bold text-[#2C4A3E]">{selectedItem.feedback.scores.creativity}점</span>
                    </div>
                  </div>

                  {/* 총평 */}
                  <div className="p-4 bg-[#2C4A3E] text-[#FAF9F6] rounded-sm text-xs leading-relaxed font-serif">
                    <strong className="block text-[10px] uppercase tracking-widest font-bold opacity-70 mb-1">Editorial Summary</strong>
                    "{selectedItem.feedback.summary}"
                  </div>

                  {/* 칭찬 포인트 */}
                  {selectedItem.feedback.strengths?.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-[#2C4A3E] block">Key Strengths</span>
                      {selectedItem.feedback.strengths.map((s, i) => (
                        <div key={i} className="text-xs text-[#2C2C2C] bg-[#FAF9F6] p-3 rounded-sm border-l-2 border-[#2C4A3E] font-serif italic">
                          "{s}"
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 표현 개선 제안 */}
                  {selectedItem.feedback.betterSentences?.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-[#1A1A1A] block">Stylistic Enhancements</span>
                      {selectedItem.feedback.betterSentences.map((bs, i) => (
                        <div key={i} className="text-xs bg-[#FAF9F6] p-3.5 rounded-sm border border-[#E5E1D8] space-y-1.5">
                          <div className="text-[#8C887D] line-through font-serif">"{bs.original}"</div>
                          <div className="text-[#1A1A1A] font-bold font-serif">✦ "{bs.enhanced}"</div>
                          <p className="text-[11px] text-[#2C4A3E] font-serif italic">{bs.tip}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 선생님 첨삭 및 격려 코멘트 섹션 */}
              <div className="pt-4 border-t border-[#E5E1D8] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <GraduationCap className="w-4 h-4 text-[#2C4A3E]" />
                    <h4 className="font-serif italic font-bold text-[#1A1A1A] text-base">Teacher's Critique & Endorsement</h4>
                  </div>
                  {selectedItem.teacherCommentedAt && (
                    <span className="text-[10px] font-mono text-[#8C887D]">
                      {new Date(selectedItem.teacherCommentedAt).toLocaleDateString()} 기록됨
                    </span>
                  )}
                </div>

                {selectedItem.teacherComment ? (
                  <div className="bg-[#FAF9F6] border-l-2 border-[#1A1A1A] p-4 rounded-sm text-xs text-[#2C2C2C] space-y-1">
                    <div className="font-bold flex items-center justify-between font-serif">
                      <span>{selectedItem.teacherName || '박서연 선생님'}의 지도 코멘트:</span>
                      <button
                        type="button"
                        onClick={() => setIsAddingComment(true)}
                        className="text-[11px] text-[#2C4A3E] hover:underline"
                      >
                        수정하기
                      </button>
                    </div>
                    <p className="leading-relaxed font-serif">{selectedItem.teacherComment}</p>
                  </div>
                ) : (
                  <div className="p-4 bg-[#FAF9F6] border border-dashed border-[#E5E1D8] rounded-sm text-xs text-[#8C887D] text-center font-serif">
                    아직 등록된 교사 지도 코멘트가 없습니다.
                  </div>
                )}

                {/* 코멘트 작성 폼 */}
                {(isAddingComment || !selectedItem.teacherComment) && (
                  <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E1D8] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-serif font-bold text-[#1A1A1A]">교사 피드백 입력:</span>
                      {/* 빠른 칭찬 도장 */}
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleApplyQuickStamp('🌟 훌륭한 통찰력과 논리가 돋보입니다!')}
                          className="px-2.5 py-1 bg-white border border-[#E5E1D8] rounded-sm text-[10px] text-[#1A1A1A] hover:bg-[#FAF9F6]"
                        >
                          🌟 칭찬 도장
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyQuickStamp('💡 창의적인 발상이 매우 인상적입니다.')}
                          className="px-2.5 py-1 bg-white border border-[#E5E1D8] rounded-sm text-[10px] text-[#1A1A1A] hover:bg-[#FAF9F6]"
                        >
                          💡 창의 도장
                        </button>
                      </div>
                    </div>
                    <textarea
                      value={teacherCommentInput}
                      onChange={(e) => setTeacherCommentInput(e.target.value)}
                      rows={3}
                      placeholder="학생의 성장을 응원하는 따뜻한 조언과 지도 코멘트를 남겨주세요..."
                      className="w-full p-3 text-xs bg-white border border-[#E5E1D8] rounded-sm focus:outline-none focus:border-[#1A1A1A] font-serif"
                    />
                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={handleSaveComment}
                        className="px-4 py-2 bg-[#2C4A3E] hover:bg-[#20362D] text-[#FAF9F6] text-xs font-bold rounded-sm uppercase tracking-wider"
                      >
                        선생님 코멘트 저장
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* 모달 풋터 */}
            <div className="p-4 bg-[#FAF9F6] border-t border-[#E5E1D8] flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                {selectedItem.tags?.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded-sm text-[10px] uppercase tracking-wider bg-white border border-[#E5E1D8] text-[#1A1A1A] font-mono">
                    #{t}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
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
