import React from 'react';
import { User } from '../types';
import { Feather, FileSpreadsheet, Code2, UserCircle2, LogOut, Sparkles, GraduationCap } from 'lucide-react';
import { SPREADSHEET_ID } from '../data/gasTemplates';

interface HeaderProps {
  currentUser: User | null;
  activeTab: 'write' | 'portfolio' | 'teacher' | 'gas';
  setActiveTab: (tab: 'write' | 'portfolio' | 'teacher' | 'gas') => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  portfolioCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onLogout,
  portfolioCount,
}) => {
  return (
    <header className="bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E5E1D8] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
        
        {/* 브랜드 로고 */}
        <div 
          onClick={() => setActiveTab('write')}
          className="flex items-baseline space-x-3 cursor-pointer group select-none"
        >
          <div className="w-9 h-9 rounded-sm bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center shadow-xs group-hover:bg-[#2C4A3E] transition">
            <Feather className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-baseline space-x-2.5">
              <span className="text-2xl sm:text-3xl font-serif italic font-bold text-[#1A1A1A] tracking-tight">글벗</span>
              <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C887D] border border-[#E5E1D8] bg-white px-2 py-0.5 rounded-sm">
                AI Editorial Studio
              </span>
            </div>
            <p className="text-[11px] text-[#8C887D] hidden sm:block font-serif italic mt-0.5">
              심층 작문 교정 & 성장 포트폴리오
            </p>
          </div>
        </div>

        {/* 메인 탭 네비게이션 */}
        <nav className="hidden md:flex items-center space-x-6 lg:space-x-8">
          <button
            onClick={() => setActiveTab('write')}
            className={`text-xs uppercase tracking-widest font-medium transition flex items-center space-x-1.5 py-1 ${
              activeTab === 'write'
                ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A] font-bold'
                : 'text-[#8C887D] hover:text-[#1A1A1A]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>작문 & AI 비평</span>
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`text-xs uppercase tracking-widest font-medium transition flex items-center space-x-2 py-1 ${
              activeTab === 'portfolio'
                ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A] font-bold'
                : 'text-[#8C887D] hover:text-[#1A1A1A]'
            }`}
          >
            <span>포트폴리오</span>
            <span className="px-1.5 py-0.2 rounded-sm text-[10px] bg-[#E5E1D8] text-[#1A1A1A] font-mono font-bold">
              {portfolioCount}
            </span>
          </button>

          {currentUser?.role === 'teacher' && (
            <button
              onClick={() => setActiveTab('teacher')}
              className={`text-xs uppercase tracking-widest font-medium transition flex items-center space-x-1.5 py-1 ${
                activeTab === 'teacher'
                  ? 'text-[#2C4A3E] border-b-2 border-[#2C4A3E] font-bold'
                  : 'text-[#8C887D] hover:text-[#2C4A3E]'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>교사 지도실</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('gas')}
            className={`text-xs uppercase tracking-widest font-medium transition flex items-center space-x-1.5 py-1 ${
              activeTab === 'gas'
                ? 'text-[#1A1A1A] border-b-2 border-[#1A1A1A] font-bold'
                : 'text-[#8C887D] hover:text-[#1A1A1A]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>GAS 소스 허브</span>
          </button>
        </nav>

        {/* 우측 연동 정보 & 유저 컨트롤 */}
        <div className="flex items-center space-x-3">
          
          {/* 구글 시트 바로가기 버튼 */}
          <a
            href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`}
            target="_blank"
            rel="noopener noreferrer"
            title={`구글 시트 열기 (ID: ${SPREADSHEET_ID})`}
            className="hidden xl:flex items-center space-x-1.5 px-3 py-1.5 bg-white hover:bg-[#F5F3EF] border border-[#E5E1D8] rounded-sm text-[#2C4A3E] text-xs font-medium transition shadow-2xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#2C4A3E]" />
            <span className="font-mono text-[11px] text-[#2C4A3E]">시트 {SPREADSHEET_ID.substring(0, 6)}...</span>
          </a>

          {currentUser ? (
            <div className="flex items-center space-x-3 pl-3 border-l border-[#E5E1D8]">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-full border border-[#E5E1D8] flex items-center justify-center bg-white text-[#1A1A1A] text-xs font-serif italic font-bold shadow-2xs">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-bold text-[#1A1A1A]">{currentUser.name}</span>
                    <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.2 rounded-xs font-bold ${
                      currentUser.role === 'teacher' ? 'bg-[#2C4A3E] text-[#FAF9F6]' : 'bg-[#E5E1D8] text-[#1A1A1A]'
                    }`}>
                      {currentUser.role === 'teacher' ? '교사' : '학생'}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#8C887D] block leading-tight font-serif italic">
                    {currentUser.grade || currentUser.email}
                  </span>
                </div>
              </div>

              <button
                onClick={onLogout}
                title="로그아웃"
                className="p-1.5 text-[#8C887D] hover:text-[#1A1A1A] hover:bg-[#E5E1D8]/50 rounded-sm transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="bg-[#1A1A1A] text-[#FAF9F6] text-[10px] uppercase tracking-[0.2em] px-5 py-2.5 rounded-sm font-bold hover:bg-[#2C2C2C] transition flex items-center space-x-1.5 shadow-xs"
            >
              <UserCircle2 className="w-3.5 h-3.5" />
              <span>로그인 / 계정</span>
            </button>
          )}
        </div>

      </div>

      {/* 모바일 하단 탭 바 */}
      <div className="md:hidden flex border-t border-[#E5E1D8] bg-[#FAF9F6] px-2 py-2 justify-around text-xs">
        <button
          onClick={() => setActiveTab('write')}
          className={`py-1.5 px-3 rounded-sm text-xs font-medium flex items-center space-x-1 uppercase tracking-wider ${
            activeTab === 'write' ? 'text-[#FAF9F6] font-bold bg-[#1A1A1A]' : 'text-[#8C887D]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>작문</span>
        </button>
        <button
          onClick={() => setActiveTab('portfolio')}
          className={`py-1.5 px-3 rounded-sm text-xs font-medium flex items-center space-x-1 uppercase tracking-wider ${
            activeTab === 'portfolio' ? 'text-[#FAF9F6] font-bold bg-[#1A1A1A]' : 'text-[#8C887D]'
          }`}
        >
          <span>포트폴리오 ({portfolioCount})</span>
        </button>
        {currentUser?.role === 'teacher' && (
          <button
            onClick={() => setActiveTab('teacher')}
            className={`py-1.5 px-3 rounded-sm text-xs font-medium flex items-center space-x-1 uppercase tracking-wider ${
              activeTab === 'teacher' ? 'text-[#FAF9F6] font-bold bg-[#2C4A3E]' : 'text-[#8C887D]'
            }`}
          >
            <span>교사</span>
          </button>
        )}
        <button
          onClick={() => setActiveTab('gas')}
          className={`py-1.5 px-3 rounded-sm text-xs font-medium flex items-center space-x-1 uppercase tracking-wider ${
            activeTab === 'gas' ? 'text-[#FAF9F6] font-bold bg-[#1A1A1A]' : 'text-[#8C887D]'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>GAS</span>
        </button>
      </div>
    </header>
  );
};
