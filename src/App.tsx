import React, { useState, useEffect } from 'react';
import { User, PortfolioItem } from './types';
import { DEMO_USERS, INITIAL_PORTFOLIOS } from './data/mockData';
import { SPREADSHEET_ID } from './data/gasTemplates';
import { Header } from './components/Header';
import { WritingStudio } from './components/WritingStudio';
import { PortfolioHub } from './components/PortfolioHub';
import { TeacherDashboard } from './components/TeacherDashboard';
import { GasDeploymentView } from './components/GasDeploymentView';
import { AuthModal } from './components/AuthModal';
import {
  Sparkles,
  FileSpreadsheet,
  GraduationCap,
  BookOpen,
  Code2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

const STORAGE_KEY_USER = 'gas_writing_current_user';
const STORAGE_KEY_PORTFOLIOS = 'gas_writing_portfolios';

export default function App() {
  // 1. 유저 상태 (기본값: 김민지 학생 - 즉시 테스트 가능)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_USER);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEMO_USERS[0];
  });

  // 2. 포트폴리오 상태
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PORTFOLIOS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_PORTFOLIOS;
  });

  // 3. 네비게이션 탭
  const [activeTab, setActiveTab] = useState<'write' | 'portfolio' | 'teacher' | 'gas'>('write');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // 로컬 스토리지 동기화
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PORTFOLIOS, JSON.stringify(portfolios));
  }, [portfolios]);

  // 포트폴리오 추가
  const handleSavePortfolio = (item: PortfolioItem) => {
    setPortfolios((prev) => [item, ...prev]);
    setActiveTab('portfolio');
  };

  // 포트폴리오 삭제
  const handleDeletePortfolio = (id: string) => {
    setPortfolios((prev) => prev.filter((p) => p.id !== id));
  };

  // 교사 코멘트 업데이트
  const handleUpdateTeacherComment = (id: string, comment: string, teacherName: string) => {
    setPortfolios((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          return {
            ...p,
            teacherComment: comment,
            teacherName: teacherName,
            teacherCommentedAt: new Date().toISOString(),
          };
        }
        return p;
      })
    );
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'teacher') {
      setActiveTab('teacher');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2C2C2C] flex flex-col font-sans selection:bg-[#2C4A3E] selection:text-[#FAF9F6]">
      
      {/* 1. 글로벌 네비게이션 헤더 */}
      <Header
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        portfolioCount={portfolios.length}
      />

      {/* 2. 상단 스프레드시트 연동 상태 알림 바 (Editorial Dark Bar) */}
      <div className="bg-[#1A1A1A] text-[#FAF9F6] py-2 px-4 sm:px-6 text-[11px] border-b border-[#2C2C2C]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A3E635]"></span>
            <span className="font-serif italic text-xs tracking-wide">
              연동 시트 ID:
            </span>
            <code className="font-mono bg-white/10 px-2 py-0.5 rounded text-[11px] text-[#FAF9F6] border border-white/15 tracking-wider">
              {SPREADSHEET_ID}
            </code>
            <span className="hidden md:inline text-[#8C887D] text-[10px] uppercase tracking-widest pl-2 border-l border-white/20">
              Gemini 2.5/3.7 Flash AI Critique Engine
            </span>
          </div>

          <div className="flex items-center space-x-4 text-[11px] tracking-wider uppercase font-medium">
            <button
              onClick={() => setActiveTab('gas')}
              className="text-[#D4AF37] hover:text-white transition flex items-center space-x-1.5 underline decoration-[#D4AF37]/50 underline-offset-4"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Apps Script 배포 소스</span>
            </button>
            <a
              href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8C887D] hover:text-[#FAF9F6] flex items-center space-x-1 transition"
            >
              <span>시트 열기</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* 3. 메인 컨텐츠 영역 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full">
        {activeTab === 'write' && (
          <WritingStudio
            currentUser={currentUser}
            onSavePortfolio={handleSavePortfolio}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'portfolio' && (
          <PortfolioHub
            currentUser={currentUser}
            portfolios={portfolios}
            onDeletePortfolio={handleDeletePortfolio}
            onUpdateTeacherComment={handleUpdateTeacherComment}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onNewWriting={() => setActiveTab('write')}
          />
        )}

        {activeTab === 'teacher' && (
          <TeacherDashboard
            currentUser={currentUser}
            portfolios={portfolios}
            onSelectPortfolio={() => setActiveTab('portfolio')}
            onUpdateTeacherComment={handleUpdateTeacherComment}
          />
        )}

        {activeTab === 'gas' && <GasDeploymentView />}
      </main>

      {/* 4. 풋터 (Editorial Minimal Footer) */}
      <footer className="border-t border-[#E5E1D8] bg-white py-6 text-center text-xs text-[#8C887D]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <span className="font-serif italic font-bold text-sm text-[#1A1A1A]">글벗 AI</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C887D]">
              Editorial Writing & Portfolio Hub
            </span>
          </div>
          <div className="text-[10px] uppercase tracking-widest text-[#8C887D]">
            Google Sheet: <span className="font-mono text-[#1A1A1A]">{SPREADSHEET_ID.slice(0, 12)}...</span> • Powered by Gemini AI
          </div>
        </div>
      </footer>

      {/* 5. 로그인 / 회원가입 모달 */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
      />

    </div>
  );
}
