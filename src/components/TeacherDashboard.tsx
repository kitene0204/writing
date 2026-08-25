import React, { useState, useMemo } from 'react';
import { User, PortfolioItem } from '../types';
import {
  GraduationCap,
  Users,
  CheckCircle2,
  Clock,
  Award,
  Search,
  MessageSquare,
  Sparkles,
  TrendingUp,
  FileSpreadsheet,
  ExternalLink,
} from 'lucide-react';
import { SPREADSHEET_ID } from '../data/gasTemplates';

interface TeacherDashboardProps {
  currentUser: User | null;
  portfolios: PortfolioItem[];
  onSelectPortfolio: (item: PortfolioItem) => void;
  onUpdateTeacherComment: (id: string, comment: string, teacherName: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  currentUser,
  portfolios,
  onSelectPortfolio,
  onUpdateTeacherComment,
}) => {
  const [selectedStudent, setSelectedStudent] = useState<string>('all');
  const [searchStudent, setSearchStudent] = useState('');
  const [commentModalItem, setCommentModalItem] = useState<PortfolioItem | null>(null);
  const [commentInput, setCommentInput] = useState('');

  // 고유 학생 목록 추출
  const studentList = useMemo(() => {
    const map = new Map<string, { email: string; name: string; grade: string; count: number; avgScore: number }>();
    portfolios.forEach((p) => {
      const existing = map.get(p.userEmail);
      const score = p.feedback?.scores.total || 80;
      if (existing) {
        existing.count += 1;
        existing.avgScore = Math.round((existing.avgScore + score) / 2);
      } else {
        map.set(p.userEmail, {
          email: p.userEmail,
          name: p.authorName,
          grade: p.grade || '2학년 3반',
          count: 1,
          avgScore: score,
        });
      }
    });
    return Array.from(map.values());
  }, [portfolios]);

  // 필터링된 포트폴리오 목록
  const displayedPortfolios = useMemo(() => {
    return portfolios.filter((p) => {
      const matchStudent = selectedStudent === 'all' || p.userEmail === selectedStudent;
      const matchSearch =
        !searchStudent ||
        p.authorName.includes(searchStudent) ||
        p.title.includes(searchStudent) ||
        p.content.includes(searchStudent);
      return matchStudent && matchSearch;
    });
  }, [portfolios, selectedStudent, searchStudent]);

  // 미첨삭 글 수
  const pendingCommentsCount = portfolios.filter((p) => !p.teacherComment).length;

  const handleOpenCommentModal = (item: PortfolioItem) => {
    setCommentModalItem(item);
    setCommentInput(item.teacherComment || '');
  };

  const handleSaveCommentModal = () => {
    if (!commentModalItem) return;
    const author = currentUser ? currentUser.name : '담당 교사';
    onUpdateTeacherComment(commentModalItem.id, commentInput.trim(), author);
    setCommentModalItem(null);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. 교사용 상단 헤더 & 구글 시트 연동 안내 (Editorial Ink Header) */}
      <div className="bg-[#1A1A1A] text-[#FAF9F6] rounded-sm p-6 sm:p-7 border border-[#E5E1D8] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2.5">
            <span className="p-1.5 bg-white/10 rounded-sm text-[#D4AF37] border border-white/10">
              <GraduationCap className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-serif italic font-bold tracking-wide">Instructor Portfolio & Critique Hub</h2>
          </div>
          <p className="text-xs text-[#8C887D] font-serif">
            학생들의 작문 진단 결과와 AI 평가 데이터를 검토하고, 지도 교사의 전문적인 첨삭 피드백을 전달하세요.
          </p>
        </div>

        <a
          href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2.5 bg-[#2C4A3E] hover:bg-[#20362D] text-[#FAF9F6] rounded-sm text-xs font-serif italic font-semibold border border-white/10 shadow-xs flex items-center space-x-2 transition shrink-0"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
          <span>구글 스프레드시트 원장 열기</span>
          <ExternalLink className="w-3 h-3 opacity-70" />
        </a>
      </div>

      {/* 2. 교사 핵심 지표 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#1A1A1A] flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">참여 학생 수</span>
            <div className="text-2xl font-serif italic font-bold text-[#1A1A1A]">{studentList.length}<span className="text-xs font-sans not-italic text-[#8C887D] ml-1">명</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#2C4A3E] flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">제출된 총 작문</span>
            <div className="text-2xl font-serif italic font-bold text-[#2C4A3E]">{portfolios.length}<span className="text-xs font-sans not-italic text-[#8C887D] ml-1">편</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#D4AF37] flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">첨삭 대기 작문</span>
            <div className="text-2xl font-serif italic font-bold text-[#1A1A1A]">{pendingCommentsCount}<span className="text-xs font-sans not-italic text-[#8C887D] ml-1">편</span></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-sm border border-[#E5E1D8] shadow-2xs flex items-center space-x-4">
          <div className="w-11 h-11 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#1A1A1A] flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5 text-[#2C4A3E]" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-widest text-[#8C887D] font-medium block">첨삭 완료율</span>
            <div className="text-2xl font-serif italic font-bold text-[#2C4A3E]">
              {portfolios.length > 0
                ? Math.round(((portfolios.length - pendingCommentsCount) / portfolios.length) * 100)
                : 100}%
            </div>
          </div>
        </div>
      </div>

      {/* 3. 학생 명단 및 작문 목록 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 학생 목록 사이드바 */}
        <div className="lg:col-span-4 bg-white p-5 sm:p-6 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
          <div className="flex items-baseline justify-between pb-3 border-b border-[#F0EEE9]">
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm flex items-center">
              <Users className="w-3.5 h-3.5 mr-1.5 text-[#2C4A3E]" />
              <span>Student Roster ({studentList.length})</span>
            </h3>
            <button
              type="button"
              onClick={() => setSelectedStudent('all')}
              className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-sm ${
                selectedStudent === 'all' ? 'bg-[#1A1A1A] text-[#FAF9F6]' : 'text-[#8C887D] hover:text-[#1A1A1A]'
              }`}
            >
              전체 보기
            </button>
          </div>

          <div className="space-y-2">
            {studentList.map((stu) => {
              const isSelected = selectedStudent === stu.email;
              return (
                <div
                  key={stu.email}
                  onClick={() => setSelectedStudent(stu.email)}
                  className={`p-3 rounded-sm border text-left cursor-pointer transition flex items-center justify-between ${
                    isSelected
                      ? 'border-[#1A1A1A] bg-[#F5F3EF] text-[#1A1A1A] shadow-2xs'
                      : 'border-[#E5E1D8] bg-white hover:border-[#8C887D] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="w-8 h-8 rounded-sm bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center text-xs font-serif font-bold shrink-0">
                      {stu.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-xs font-serif font-bold text-[#1A1A1A]">{stu.name}</div>
                      <div className="text-[10px] font-mono text-[#8C887D]">{stu.grade}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-serif font-bold text-[#2C4A3E] block">{stu.count}편</span>
                    <span className="text-[10px] font-mono text-[#8C887D]">평균 {stu.avgScore}점</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 작문 목록 및 빠른 첨삭 피드 */}
        <div className="lg:col-span-8 bg-white p-5 sm:p-6 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-4">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-[#F0EEE9]">
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-base">
              {selectedStudent === 'all'
                ? '학급 전체 작문 제출 현황'
                : `${studentList.find((s) => s.email === selectedStudent)?.name || '학생'}의 작문 목록`}
            </h3>

            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8C887D]" />
              <input
                type="text"
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                placeholder="제목, 학생 이름 검색..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:outline-none focus:border-[#1A1A1A] font-serif"
              />
            </div>
          </div>

          <div className="space-y-3">
            {displayedPortfolios.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-sm border border-[#E5E1D8] hover:border-[#1A1A1A] transition bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 bg-[#FAF9F6] text-[#1A1A1A] border border-[#E5E1D8] rounded-sm">
                      {item.authorName} ({item.grade || '학생'})
                    </span>
                    <span className="text-xs font-serif italic px-2 py-0.5 bg-[#1A1A1A] text-[#FAF9F6] rounded-xs">
                      {item.feedback?.rubricGrade.split(' ')[0]} ({item.feedback?.scores.total}점)
                    </span>
                    <span className="text-[10px] font-mono text-[#8C887D]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h4 className="text-sm font-serif italic font-bold text-[#1A1A1A] group-hover:text-[#2C4A3E] transition">
                    {item.title}
                  </h4>

                  <p className="text-xs text-[#2C2C2C] line-clamp-1 font-serif">{item.content}</p>

                  {item.teacherComment ? (
                    <div className="text-[11px] text-[#2C2C2C] bg-[#FAF9F6] p-2 rounded-sm border-l-2 border-[#2C4A3E] flex items-center space-x-1.5 font-serif">
                      <GraduationCap className="w-3 h-3 text-[#2C4A3E] shrink-0" />
                      <span className="truncate">교사 총평: {item.teacherComment}</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-[#D4AF37] bg-[#FAF9F6] px-2 py-0.5 rounded-sm font-mono border border-[#E5E1D8] inline-block">
                      ⚠️ 교사 코멘트 미작성
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenCommentModal(item)}
                    className="px-3 py-1.5 bg-[#FAF9F6] hover:bg-[#F0EEE9] text-[#1A1A1A] border border-[#E5E1D8] text-xs font-serif italic font-semibold rounded-sm transition flex items-center space-x-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#2C4A3E]" />
                    <span>{item.teacherComment ? '코멘트 수정' : '첨삭 지도'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPortfolio(item)}
                    className="px-3 py-1.5 bg-white hover:bg-[#FAF9F6] text-[#2C2C2C] border border-[#E5E1D8] text-xs font-serif rounded-sm transition"
                  >
                    원문 검토
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* 4. 교사 첨삭 전용 팝업 모달 */}
      {commentModalItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-sm max-w-lg w-full shadow-2xl border border-[#E5E1D8] overflow-hidden">
            <div className="p-6 border-b border-[#E5E1D8] bg-[#FAF9F6] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-sm bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-[#D4AF37]" />
                </div>
                <div>
                  <h3 className="font-serif italic font-bold text-[#1A1A1A] text-sm">Instructor Endorsement</h3>
                  <p className="text-[11px] text-[#8C887D] font-serif">
                    {commentModalItem.authorName} 학생의 &lt;{commentModalItem.title}&gt;
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCommentModalItem(null)}
                className="text-[#8C887D] hover:text-[#1A1A1A] p-1.5 rounded-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E1D8] max-h-32 overflow-y-auto text-xs text-[#2C2C2C] font-serif leading-relaxed">
                {commentModalItem.content}
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1.5">
                  학생에게 전달할 지도 코멘트 및 격려 말씀
                </label>
                <textarea
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  rows={4}
                  placeholder="예: 논리 전개와 문장 표현력이 돋보이는 훌륭한 작문입니다. 특히 2문단의 비유가 인상적이었으며, 다음 글에서는 결론부의 제언을 조금 더 구체화해보세요."
                  className="w-full p-3 text-xs bg-white border border-[#E5E1D8] rounded-sm focus:outline-none focus:border-[#1A1A1A] font-serif"
                />
              </div>
            </div>

            <div className="p-4 bg-[#FAF9F6] border-t border-[#E5E1D8] flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setCommentModalItem(null)}
                className="px-4 py-2 bg-white border border-[#E5E1D8] hover:bg-[#E5E1D8] text-[#2C2C2C] text-xs font-semibold rounded-sm"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleSaveCommentModal}
                className="px-4 py-2 bg-[#2C4A3E] hover:bg-[#20362D] text-[#FAF9F6] text-xs font-bold rounded-sm uppercase tracking-wider"
              >
                코멘트 저장 및 등록
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
