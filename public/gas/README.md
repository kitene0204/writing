# 🌟 AI 글쓰기 피드백 & 성장 포트폴리오 (Google Apps Script + Google Sheet)

이 프로젝트는 학생들이 부담 없이 Gemini AI에게 실시간 작문 피드백을 받고, 성장 과정을 포트폴리오로 누적하여 성취감을 느낄 수 있도록 돕는 교육용 웹앱 시스템입니다.

## 📌 스프레드시트 정보
- **Sheet ID:** `1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90`
- **구글 시트 바로가기:** [https://docs.google.com/spreadsheets/d/1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90/edit](https://docs.google.com/spreadsheets/d/1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90/edit)

## 📁 구성 파일
1. **`Code.gs`**: Google Apps Script 백엔드 서버 로직
   - Gemini REST API 연동 (`models/gemini-2.5-flash:generateContent`)
   - Google Sheet CRUD 연동 (`Users`, `Portfolios`, `FeedbackLogs`)
   - 시트 자동 초기화 (`setupSheets()`)
   - 학생/교사 인증 및 권한 관리
2. **`Index.html`**: 단일 HTML/Tailwind CSS 반응형 클라이언트 웹앱
   - 회원가입 / 로그인
   - 작문 작성 및 실시간 글자수/목표 달성도 계산
   - 실시간 Gemini AI 맞춤 피드백 (맞춤법, 어휘, 구성, 독창성 4대 점수, 칭찬 포인트, 교정 제안)
   - 포트폴리오 저장, 검색, 필터링, 상세 보기 모달
   - 교사 전용 학생 코멘트 첨삭 기능

## 🚀 빠른 배포 방법 (3분 소요)
1. 구글 스프레드시트에서 **확장 프로그램 > Apps Script** 열기
2. `Code.gs`와 `Index.html` 복사하여 붙여넣기
3. **프로젝트 설정 > 스크립트 속성**에 `GEMINI_API_KEY` 등록
4. `setupSheets` 함수 1회 실행하여 시트 탭 자동 생성
5. **배포 > 새 배포 > 웹 앱** (액세스: 모든 사용자) 선택 후 생성된 URL을 학생들에게 전달!
