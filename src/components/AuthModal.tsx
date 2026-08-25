import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { DEMO_USERS } from '../data/mockData';
import { X, UserCheck, Sparkles, GraduationCap, ShieldCheck, Mail, Lock, User as UserIcon } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [grade, setGrade] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    if (isRegister) {
      if (!name) {
        setErrorMessage('이름을 입력해주세요.');
        return;
      }
      const newUser: User = {
        id: `u_${Date.now()}`,
        email: email.trim(),
        name: name.trim(),
        role: role,
        grade: grade.trim() || (role === 'student' ? '2학년 3반' : '국어교사'),
        avatarColor: role === 'teacher' ? 'bg-purple-600' : 'bg-indigo-600',
        joinedAt: new Date().toISOString(),
      };
      onLogin(newUser);
      onClose();
    } else {
      // 기존 데모 유저 확인
      const matched = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (matched) {
        onLogin(matched);
        onClose();
      } else {
        // 새 유저로 간편 로그인
        const isTeacher = email.includes('teacher');
        const user: User = {
          id: `u_${Date.now()}`,
          email: email.trim(),
          name: email.split('@')[0],
          role: isTeacher ? 'teacher' : 'student',
          grade: isTeacher ? '담당 교사' : '중학교 2학년',
          avatarColor: isTeacher ? 'bg-purple-600' : 'bg-indigo-600',
          joinedAt: new Date().toISOString(),
        };
        onLogin(user);
        onClose();
      }
    }
  };

  const handleQuickDemo = (demoUser: User) => {
    onLogin(demoUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-2xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-sm max-w-md w-full shadow-2xl border border-[#E5E1D8] overflow-hidden relative animate-in fade-in zoom-in-95 duration-150">
        
        {/* 모달 닫기 버튼 */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[#8C887D] hover:text-[#1A1A1A] p-2 rounded-sm hover:bg-[#FAF9F6] transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8">
          
          {/* 헤더 */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3 bg-[#FAF9F6] text-[#1A1A1A] border border-[#E5E1D8] rounded-sm mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-serif italic font-bold text-[#1A1A1A]">
              {isRegister ? 'New Member Registration' : 'Reader & Writer Authentication'}
            </h3>
            <p className="text-xs text-[#8C887D] mt-1 font-serif">
              {isRegister
                ? '학생 또는 교사 계정을 등록하고 포트폴리오를 관리하세요.'
                : '언제 어디서든 부담 없이 AI 글쓰기 비평과 첨삭을 받아보세요.'}
            </p>
          </div>

          {/* 원클릭 테스트 빠른 로그인 칩 */}
          <div className="mb-6 bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm p-3.5">
            <div className="text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-2.5 flex items-center justify-between">
              <span>⚡ One-Click Demo Profiles</span>
              <span className="text-[#8C887D] font-normal normal-case font-serif italic">암호 불필요</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo(DEMO_USERS[0])}
                className="flex items-center space-x-2.5 p-2 bg-white hover:bg-[#FAF9F6] border border-[#E5E1D8] hover:border-[#1A1A1A] rounded-sm text-left transition group"
              >
                <div className="w-7 h-7 rounded-sm bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center text-xs font-serif font-bold shrink-0">
                  민
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-serif font-bold text-[#1A1A1A] truncate group-hover:text-[#2C4A3E]">김민지 학생</div>
                  <div className="text-[10px] text-[#8C887D] font-mono truncate">중2-3반 (2편)</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo(DEMO_USERS[2])}
                className="flex items-center space-x-2.5 p-2 bg-white hover:bg-[#FAF9F6] border border-[#E5E1D8] hover:border-[#1A1A1A] rounded-sm text-left transition group"
              >
                <div className="w-7 h-7 rounded-sm bg-[#2C4A3E] text-[#FAF9F6] flex items-center justify-center text-xs font-serif font-bold shrink-0">
                  선
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-serif font-bold text-[#1A1A1A] truncate group-hover:text-[#2C4A3E]">박서연 교사</div>
                  <div className="text-[10px] text-[#8C887D] font-mono truncate">국어 교사 (지도)</div>
                </div>
              </button>
            </div>
          </div>

          {/* 에러 메시지 */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-sm font-serif">
              {errorMessage}
            </div>
          )}

          {/* 폼 */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isRegister && (
              <>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1">성명</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 absolute left-3.5 top-3 text-[#8C887D]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="예: 홍길동"
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A] font-serif"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1">사용자 구분</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={`py-2 px-3 rounded-sm border text-xs font-serif italic flex items-center justify-center space-x-1.5 transition ${
                        role === 'student'
                          ? 'border-[#1A1A1A] bg-[#1A1A1A] text-[#FAF9F6] font-bold'
                          : 'border-[#E5E1D8] text-[#8C887D] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>학생 (작문/성장)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('teacher')}
                      className={`py-2 px-3 rounded-sm border text-xs font-serif italic flex items-center justify-center space-x-1.5 transition ${
                        role === 'teacher'
                          ? 'border-[#2C4A3E] bg-[#2C4A3E] text-[#FAF9F6] font-bold'
                          : 'border-[#E5E1D8] text-[#8C887D] hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>교사 (학급지도)</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1">학년/반 또는 소속 과목</label>
                  <input
                    type="text"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder={role === 'student' ? '예: 2학년 3반' : '예: 2학년 국어교사'}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A] font-serif"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1">이메일 계정</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-[#8C887D]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@school.kr"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A] font-serif"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-[#8C887D] mb-1">비밀번호</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-[#8C887D]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호 입력"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-[#FAF9F6] border border-[#E5E1D8] rounded-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A] font-serif"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-3 bg-[#1A1A1A] hover:bg-[#2C2C2C] text-[#FAF9F6] font-serif italic font-bold rounded-sm text-xs uppercase tracking-widest shadow-xs transition"
            >
              {isRegister ? '회원가입 완료 및 시작하기' : '로그인'}
            </button>
          </form>

          {/* 전환 링크 */}
          <div className="mt-4 text-center text-xs text-[#8C887D] font-serif">
            {isRegister ? '이미 계정이 있으신가요?' : '아직 계정이 없으신가요?'}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setErrorMessage('');
              }}
              className="ml-1 text-[#2C4A3E] font-bold hover:underline"
            >
              {isRegister ? '로그인하기' : '새로 등록하기'}
            </button>
          </div>

        </div>

        {/* 보안 안내 풋터 */}
        <div className="bg-[#FAF9F6] px-6 py-3 border-t border-[#E5E1D8] flex items-center justify-center space-x-1.5 text-[10px] text-[#8C887D] font-serif">
          <ShieldCheck className="w-3.5 h-3.5 text-[#2C4A3E]" />
          <span>모든 작문 및 평가 기록은 지정 구글 시트 ID와 안전하게 보존됩니다.</span>
        </div>

      </div>
    </div>
  );
};
