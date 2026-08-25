import React, { useState } from 'react';
import {
  CODE_GS_CONTENT as GAS_CODE_GS,
  INDEX_HTML_CONTENT as GAS_INDEX_HTML,
  GAS_DEPLOY_GUIDE_MARKDOWN as DEPLOYMENT_GUIDE_MD,
  SPREADSHEET_ID,
} from '../data/gasTemplates';
import {
  Code2,
  FileCode,
  FileSpreadsheet,
  Copy,
  Check,
  Download,
  ExternalLink,
  Sparkles,
  Layers,
  HelpCircle,
  Play,
  Key,
  Globe,
  Database,
} from 'lucide-react';

export const GasDeploymentView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'codegs' | 'indexhtml' | 'guide' | 'schema'>('guide');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. 구글 시트 연동 헤더 배너 (Editorial Ink Canvas) */}
      <div className="bg-[#1A1A1A] text-[#FAF9F6] rounded-sm p-6 sm:p-7 border border-[#E5E1D8] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-2.5">
            <span className="p-1.5 bg-white/10 rounded-sm text-[#D4AF37] border border-white/10">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-serif italic font-bold tracking-wide">Google Apps Script & Sheets Deployment Hub</h2>
          </div>
          <p className="text-xs text-[#8C887D] font-serif">
            구글 스프레드시트와 직접 연동되는 <code className="bg-white/10 text-[#FAF9F6] px-1.5 py-0.5 rounded-sm font-mono">Code.gs</code>와 <code className="bg-white/10 text-[#FAF9F6] px-1.5 py-0.5 rounded-sm font-mono">Index.html</code> 소스 코드 및 배포 지침입니다.
          </p>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <a
            href={`https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-[#2C4A3E] hover:bg-[#20362D] text-[#FAF9F6] rounded-sm text-xs font-serif italic font-semibold border border-white/10 shadow-xs flex items-center space-x-2 transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
            <span>지정 구글 시트 원장 열기</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>
      </div>

      {/* 2. 탭 바 */}
      <div className="bg-white p-2 rounded-sm border border-[#E5E1D8] shadow-2xs flex flex-wrap items-center gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('guide')}
          className={`px-4 py-2 rounded-sm transition flex items-center space-x-1.5 text-xs font-serif italic font-semibold ${
            activeTab === 'guide'
              ? 'bg-[#1A1A1A] text-[#FAF9F6] shadow-xs'
              : 'text-[#8C887D] hover:text-[#1A1A1A] hover:bg-[#FAF9F6]'
          }`}
        >
          <Play className="w-3.5 h-3.5" />
          <span>3분 빠른 배포 가이드</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('codegs')}
          className={`px-4 py-2 rounded-sm transition flex items-center space-x-1.5 text-xs font-serif italic font-semibold ${
            activeTab === 'codegs'
              ? 'bg-[#2C4A3E] text-[#FAF9F6] shadow-xs'
              : 'text-[#8C887D] hover:text-[#1A1A1A] hover:bg-[#FAF9F6]'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Code.gs (서버 백엔드)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('indexhtml')}
          className={`px-4 py-2 rounded-sm transition flex items-center space-x-1.5 text-xs font-serif italic font-semibold ${
            activeTab === 'indexhtml'
              ? 'bg-[#1A1A1A] text-[#FAF9F6] shadow-xs'
              : 'text-[#8C887D] hover:text-[#1A1A1A] hover:bg-[#FAF9F6]'
          }`}
        >
          <FileCode className="w-3.5 h-3.5" />
          <span>Index.html (웹앱 프론트엔드)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schema')}
          className={`px-4 py-2 rounded-sm transition flex items-center space-x-1.5 text-xs font-serif italic font-semibold ${
            activeTab === 'schema'
              ? 'bg-[#2C4A3E] text-[#FAF9F6] shadow-xs'
              : 'text-[#8C887D] hover:text-[#1A1A1A] hover:bg-[#FAF9F6]'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>시트 데이터베이스 구조</span>
        </button>
      </div>

      {/* 3. 탭별 컨텐츠 */}
      
      {/* 3-1. 빠른 배포 가이드 */}
      {activeTab === 'guide' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <div className="bg-white p-6 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
              <div className="w-8 h-8 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#1A1A1A] flex items-center justify-center font-serif font-bold text-sm">
                1
              </div>
              <h4 className="font-serif italic font-bold text-[#1A1A1A] text-sm">확장 프로그램 열기</h4>
              <p className="text-xs text-[#2C2C2C] leading-relaxed font-serif">
                해당 구글 시트 상단 메뉴에서 <strong>확장 프로그램 &gt; Apps Script</strong>를 클릭하여 스크립트 편집기를 엽니다.
              </p>
              <div className="pt-2">
                <span className="text-[10px] font-mono bg-[#FAF9F6] p-2 rounded-sm border border-[#E5E1D8] text-[#8C887D] block truncate">
                  ID: {SPREADSHEET_ID}
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
              <div className="w-8 h-8 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#2C4A3E] flex items-center justify-center font-serif font-bold text-sm">
                2
              </div>
              <h4 className="font-serif italic font-bold text-[#1A1A1A] text-sm">코드 파일 2개 붙여넣기</h4>
              <p className="text-xs text-[#2C2C2C] leading-relaxed font-serif">
                1) <strong className="text-[#2C4A3E] font-mono">Code.gs</strong> 내용을 복사하여 기본 파일에 덮어씁니다.<br />
                2) 좌측 <strong>+ &gt; HTML</strong> 클릭 후 파일명을 <strong className="text-[#1A1A1A] font-mono">Index.html</strong>로 만들고 코드를 복사합니다.
              </p>
            </div>

            <div className="bg-white p-6 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-3">
              <div className="w-8 h-8 rounded-sm bg-[#FAF9F6] border border-[#E5E1D8] text-[#D4AF37] flex items-center justify-center font-serif font-bold text-sm">
                3
              </div>
              <h4 className="font-serif italic font-bold text-[#1A1A1A] text-sm">API 키 & 웹앱 배포</h4>
              <p className="text-xs text-[#2C2C2C] leading-relaxed font-serif">
                1) <strong>프로젝트 설정 &gt; 스크립트 속성</strong>에 <code className="bg-[#FAF9F6] border border-[#E5E1D8] px-1 font-mono">GEMINI_API_KEY</code> 등록<br />
                2) <strong>setupSheets</strong> 함수 1회 실행<br />
                3) <strong>배포 &gt; 새 배포 &gt; 웹 앱</strong> (액세스: 모든 사용자)
              </p>
            </div>

          </div>

          <div className="bg-white p-6 sm:p-7 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-4">
            <h3 className="font-serif italic font-bold text-[#1A1A1A] text-base flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-[#2C4A3E]" />
              <span>Step-by-Step Deployment Protocol</span>
            </h3>
            
            <div className="text-xs text-[#2C2C2C] bg-[#FAF9F6] p-6 rounded-sm border border-[#E5E1D8] whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
              {DEPLOYMENT_GUIDE_MD}
            </div>
          </div>

        </div>
      )}

      {/* 3-2. Code.gs 뷰어 */}
      {activeTab === 'codegs' && (
        <div className="bg-white rounded-sm border border-[#E5E1D8] shadow-2xs overflow-hidden">
          <div className="p-4 bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-between border-b border-[#E5E1D8]">
            <div className="flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-[#D4AF37]" />
              <span className="font-mono text-xs font-bold">Code.gs (Apps Script Backend Engine)</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleCopy(GAS_CODE_GS)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs font-serif italic rounded-sm flex items-center space-x-1.5 transition text-[#FAF9F6]"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? '복사 완료' : '전체 복사'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownload('Code.gs', GAS_CODE_GS)}
                className="px-3.5 py-1.5 bg-[#2C4A3E] hover:bg-[#20362D] text-xs font-serif italic font-bold rounded-sm flex items-center space-x-1.5 transition text-[#FAF9F6]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Code.gs 다운로드</span>
              </button>
            </div>
          </div>

          <div className="p-5 bg-[#121212] text-[#A3E635] font-mono text-xs overflow-x-auto max-h-[600px] leading-relaxed">
            <pre>{GAS_CODE_GS}</pre>
          </div>
        </div>
      )}

      {/* 3-3. Index.html 뷰어 */}
      {activeTab === 'indexhtml' && (
        <div className="bg-white rounded-sm border border-[#E5E1D8] shadow-2xs overflow-hidden">
          <div className="p-4 bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-between border-b border-[#E5E1D8]">
            <div className="flex items-center space-x-2">
              <FileCode className="w-4 h-4 text-[#D4AF37]" />
              <span className="font-mono text-xs font-bold">Index.html (GAS Single-File Client Application)</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleCopy(GAS_INDEX_HTML)}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs font-serif italic rounded-sm flex items-center space-x-1.5 transition text-[#FAF9F6]"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? '복사 완료' : '전체 복사'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleDownload('Index.html', GAS_INDEX_HTML)}
                className="px-3.5 py-1.5 bg-[#2C4A3E] hover:bg-[#20362D] text-xs font-serif italic font-bold rounded-sm flex items-center space-x-1.5 transition text-[#FAF9F6]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Index.html 다운로드</span>
              </button>
            </div>
          </div>

          <div className="p-5 bg-[#121212] text-[#93C5FD] font-mono text-xs overflow-x-auto max-h-[600px] leading-relaxed">
            <pre>{GAS_INDEX_HTML}</pre>
          </div>
        </div>
      )}

      {/* 3-4. 시트 스키마 구조 안내 */}
      {activeTab === 'schema' && (
        <div className="space-y-4">
          
          <div className="bg-white p-6 sm:p-7 rounded-sm border border-[#E5E1D8] shadow-2xs space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-[#F0EEE9]">
              <Database className="w-5 h-5 text-[#2C4A3E]" />
              <h3 className="font-serif italic font-bold text-base text-[#1A1A1A]">
                Google Sheets Database Architecture (<code className="font-mono text-xs">{SPREADSHEET_ID}</code>)
              </h3>
            </div>
            <p className="text-xs text-[#8C887D] font-serif">
              <code className="bg-[#FAF9F6] text-[#2C4A3E] border border-[#E5E1D8] px-1.5 py-0.5 rounded-sm font-mono">setupSheets()</code> 함수를 최초 1회 실행하면 아래 워크시트들이 헤더 서식과 함께 자동 초기화됩니다.
            </p>

            <div className="space-y-4">
              
              {/* 1. Users */}
              <div className="border border-[#E5E1D8] rounded-sm overflow-hidden">
                <div className="p-3 bg-[#FAF9F6] border-b border-[#E5E1D8] flex items-center justify-between">
                  <span className="font-serif italic font-bold text-xs text-[#1A1A1A]">1. Users (회원/학생/교사 인증 원장)</span>
                  <span className="text-[10px] uppercase tracking-wider font-mono text-[#8C887D]">7 Columns</span>
                </div>
                <div className="p-3 text-xs bg-white font-mono text-[#2C2C2C] overflow-x-auto">
                  A: userId | B: email | C: password | D: name | E: role (student/teacher) | F: grade | G: joinedAt
                </div>
              </div>

              {/* 2. Portfolios */}
              <div className="border border-[#E5E1D8] rounded-sm overflow-hidden">
                <div className="p-3 bg-[#FAF9F6] border-b border-[#E5E1D8] flex items-center justify-between">
                  <span className="font-serif italic font-bold text-xs text-[#1A1A1A]">2. Portfolios (작문 본문 및 AI 평가 메인 데이터)</span>
                  <span className="text-[10px] uppercase tracking-wider font-mono text-[#8C887D]">18 Columns</span>
                </div>
                <div className="p-3 text-xs bg-white font-mono text-[#2C2C2C] overflow-x-auto whitespace-pre">
                  A: id | B: userId | C: userEmail | D: authorName | E: grade | F: title | G: category | H: targetLength | I: content | J: charCount | K: wordCount | L: totalScore | M: rubricGrade | N: feedbackJSON | O: selfReflection | P: teacherComment | Q: teacherName | R: createdAt
                </div>
              </div>

              {/* 3. FeedbackLogs */}
              <div className="border border-[#E5E1D8] rounded-sm overflow-hidden">
                <div className="p-3 bg-[#FAF9F6] border-b border-[#E5E1D8] flex items-center justify-between">
                  <span className="font-serif italic font-bold text-xs text-[#1A1A1A]">3. FeedbackLogs (Gemini AI 호출 및 감사 감사록)</span>
                  <span className="text-[10px] uppercase tracking-wider font-mono text-[#8C887D]">7 Columns</span>
                </div>
                <div className="p-3 text-xs bg-white font-mono text-[#2C2C2C] overflow-x-auto">
                  A: logId | B: userEmail | C: title | D: score | E: grade | F: rawJSON | G: timestamp
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
};
