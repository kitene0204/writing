export const SPREADSHEET_ID = '1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90';

export const CODE_GS_CONTENT = `/**
 * ==============================================================================
 * 🌟 AI 글쓰기 피드백 & 성장 포트폴리오 웹앱 - Google Apps Script 백엔드 (Code.gs)
 * ==============================================================================
 * 
 * • 스프레드시트 ID: ${SPREADSHEET_ID}
 * • 주요 기능:
 *   1. 회원가입 및 로그인 (Users 시트)
 *   2. Gemini REST API를 활용한 맞춤형 작문 피드백 생성
 *   3. 포트폴리오 저장, 조회, 검색 및 교사 코멘트 관리 (Portfolios 시트)
 *   4. 시트 자동 초기화 함수 (setupSheets)
 *   5. 웹앱 HTML 서비스 호스팅 (doGet)
 */

// 1. 전역 설정
const SPREADSHEET_ID = "${SPREADSHEET_ID}";
const GEMINI_API_KEY_FALLBACK = "YOUR_GEMINI_API_KEY_HERE";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"; // 또는 "gemini-1.5-flash"

/**
 * Gemini API Key 가져오기
 * 1) 스크립트 속성에 등록된 값이 있으면 우선 사용
 * 2) 없으면 코드 내 기본 키(GEMINI_API_KEY_FALLBACK)를 즉시 사용
 */
function getGeminiApiKey() {
  try {
    const scriptProps = PropertiesService.getScriptProperties();
    const apiKey = scriptProps.getProperty('GEMINI_API_KEY');
    if (apiKey && apiKey.trim().length > 0) {
      return apiKey.trim();
    }
  } catch (e) {
    console.warn('스크립트 속성 조회 실패, 기본 키를 사용합니다:', e);
  }
  return GEMINI_API_KEY_FALLBACK;
}

/**
 * 웹앱 진입점 (GET 요청 처리)
 */
function doGet(e) {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('AI 글쓰기 피드백 & 성장 포트폴리오')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * 스프레드시트 초기 설정 (최초 1회 실행)
 * Users, Portfolios, FeedbackLogs 시트 생성 및 헤더 서식 지정
 */
function setupSheets() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    // 1) Users 시트
    let userSheet = ss.getSheetByName('Users');
    if (!userSheet) {
      userSheet = ss.insertSheet('Users');
    }
    userSheet.clear();
    userSheet.appendRow(['ID', '이메일', '이름', '비밀번호', '역할(student/teacher)', '학년/반', '가입일시']);
    userSheet.getRange(1, 1, 1, 7).setBackground('#4F46E5').setFontColor('#FFFFFF').setFontWeight('bold');
    userSheet.setFrozenRows(1);
    
    // 샘플 유저 추가
    userSheet.appendRow(['u_1', 'student@school.kr', '김민지', '1234', 'student', '중2-3반', new Date().toISOString()]);
    userSheet.appendRow(['u_2', 'teacher@school.kr', '박선생님', '1234', 'teacher', '국어교사', new Date().toISOString()]);

    // 2) Portfolios 시트
    let portfolioSheet = ss.getSheetByName('Portfolios');
    if (!portfolioSheet) {
      portfolioSheet = ss.insertSheet('Portfolios');
    }
    portfolioSheet.clear();
    portfolioSheet.appendRow([
      '포트폴리오ID', '작성자이메일', '작성자이름', '학년', '글유형', '글제목', 
      '목표글자수', '실제글자수', '본문내용', '종합점수', '평가등급', '피드백JSON', 
      '학생자기성찰', '교사피드백', '교사이름', '작성일시', '수정일시'
    ]);
    portfolioSheet.getRange(1, 1, 1, 17).setBackground('#10B981').setFontColor('#FFFFFF').setFontWeight('bold');
    portfolioSheet.setFrozenRows(1);

    // 3) FeedbackLogs 시트
    let logSheet = ss.getSheetByName('FeedbackLogs');
    if (!logSheet) {
      logSheet = ss.insertSheet('FeedbackLogs');
    }
    logSheet.clear();
    logSheet.appendRow(['로그ID', '사용자이메일', '글유형', '글자수', '요청일시', '소요시간(ms)', '성공여부']);
    logSheet.getRange(1, 1, 1, 7).setBackground('#64748B').setFontColor('#FFFFFF').setFontWeight('bold');
    logSheet.setFrozenRows(1);

    return { success: true, message: '스프레드시트("Users", "Portfolios", "FeedbackLogs") 초기화가 완료되었습니다!' };
  } catch (error) {
    return { success: false, message: '초기화 실패: ' + error.message };
  }
}

/**
 * 사용자 회원가입
 */
function registerUser(data) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName('Users') || setupAndGetSheet(ss, 'Users');
    const values = sheet.getDataRange().getValues();
    
    // 이메일 중복 체크
    for (let i = 1; i < values.length; i++) {
      if (values[i][1] === data.email) {
        return { success: false, message: '이미 등록된 이메일 주소입니다.' };
      }
    }
    
    const userId = 'u_' + Utilities.getUuid().substring(0, 8);
    const now = new Date().toISOString();
    sheet.appendRow([
      userId,
      data.email.trim(),
      data.name.trim(),
      data.password,
      data.role || 'student',
      data.grade || '',
      now
    ]);
    
    return {
      success: true,
      user: {
        id: userId,
        email: data.email,
        name: data.name,
        role: data.role || 'student',
        grade: data.grade || '',
        joinedAt: now
      }
    };
  } catch (err) {
    return { success: false, message: '회원가입 오류: ' + err.message };
  }
}

/**
 * 사용자 로그인
 */
function loginUser(email, password) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName('Users');
    if (!sheet) {
      return { success: false, message: '사용자 데이터베이스가 설정되지 않았습니다. setupSheets()를 먼저 실행해주세요.' };
    }
    const values = sheet.getDataRange().getValues();
    
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      if (row[1] === email.trim() && String(row[3]) === String(password)) {
        return {
          success: true,
          user: {
            id: row[0],
            email: row[1],
            name: row[2],
            role: row[4],
            grade: row[5],
            joinedAt: row[6]
          }
        };
      }
    }
    return { success: false, message: '이메일 또는 비밀번호가 일치하지 않습니다.' };
  } catch (err) {
    return { success: false, message: '로그인 오류: ' + err.message };
  }
}

/**
 * Gemini REST API를 활용한 글쓰기 AI 피드백 생성
 * 공식 REST API 규격 사용: models/{model}:generateContent
 */
function generateGeminiFeedback(payload) {
  const startTime = new Date().getTime();
  try {
    const apiKey = getGeminiApiKey();
    const { title, category, content, targetLength, authorName } = payload;
    
    if (!content || content.trim().length < 20) {
      return { success: false, message: '피드백을 받으려면 최소 20자 이상 입력해주세요.' };
    }

    const systemInstruction = \`당신은 따뜻하고 전문적인 초·중·고 국어 및 작문 전문 교사 '글벗 AI'입니다.
학생들이 작문에 흥미를 느끼고 자신감을 키울 수 있도록 친절하고 구체적이며 건설적인 피드백을 제공합니다.
글의 유형(\${category}), 제목(\${title}), 분량을 고려하여 꼼꼼하게 분석하고 반드시 정해진 JSON 형식으로만 응답하세요.\`;

    const userPrompt = \`
[학생 작문 정보]
- 작성자: \${authorName || '학생'}
- 글 제목: \${title || '무제'}
- 글 유형: \${category || '자유글'}
- 목표 분량: \${targetLength || 500}자 내외
- 본문 내용:
"""
\${content}
"""

[피드백 요청 사항]
아래 JSON 스키마를 엄격히 준수하여 순수 JSON 객체(마크다운 백틱 없이)로만 응답하세요:
{
  "summary": "학생에게 전하는 따뜻한 총평과 격려 (3~4문장)",
  "rubricGrade": "S (탁월)" | "A (우수)" | "B (양호)" | "C (발전가능)",
  "scores": {
    "grammar": 85, // 0~100 맞춤법 및 띄어쓰기
    "vocabulary": 88, // 0~100 어휘 및 표현의 다양성
    "structure": 90, // 0~100 글의 구조 및 논리적 흐름
    "creativity": 92, // 0~100 독창성 및 진정성
    "total": 89 // 종합 점수 (평균)
  },
  "strengths": [
    "이 글에서 특히 훌륭했던 점 1 (구체적 문장 예시 포함)",
    "이 글에서 특히 훌륭했던 점 2",
    "이 글에서 특히 훌륭했던 점 3"
  ],
  "improvements": [
    "더 발전시킬 수 있는 구체적인 개선점 1",
    "더 발전시킬 수 있는 구체적인 개선점 2"
  ],
  "corrections": [
    {
      "original": "틀린 부분",
      "correction": "올바른 표현",
      "reason": "맞춤법/띄어쓰기 규칙 설명",
      "type": "맞춤법" // "맞춤법" | "띄어쓰기" | "문장부호" | "어법"
    }
  ],
  "betterSentences": [
    {
      "original": "개선 전 학생 문장",
      "enhanced": "더 생생하고 문맥에 맞는 표현으로 다듬은 문장",
      "tip": "왜 이렇게 바꾸면 좋은지에 대한 작문 팁"
    }
  ],
  "nextChallenge": "다음 글쓰기에서 도전해볼 한 가지 실천 미션"
}
\`;

    const url = \`https://generativelanguage.googleapis.com/v1beta/models/\${DEFAULT_GEMINI_MODEL}:generateContent?key=\${apiKey}\`;
    
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }]
        }
      ],
      systemInstruction: {
        parts: [{ text: systemInstruction }]
      },
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        responseMimeType: "application/json"
      }
    };

    const options = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(requestBody),
      muteHttpExceptions: true
    };

    const response = UrlFetchApp.fetch(url, options);
    const responseCode = response.getResponseCode();
    const responseText = response.getContentText();

    if (responseCode !== 200) {
      throw new Error(\`Gemini API 오류 (상태 코드 \${responseCode}): \${responseText}\`);
    }

    const responseJson = JSON.parse(responseText);
    const candidates = responseJson.candidates;
    if (!candidates || candidates.length === 0 || !candidates[0].content?.parts?.[0]?.text) {
      throw new Error('Gemini API로부터 유효한 피드백을 받지 못했습니다.');
    }

    const rawFeedbackText = candidates[0].content.parts[0].text.trim();
    // JSON 파싱 (혹시 백틱 마크다운이 들어있을 경우 제거)
    const cleanJsonText = rawFeedbackText.replace(/^\`\`\`json\n?/, '').replace(/\n?\`\`\`$/, '');
    const parsedFeedback = JSON.parse(cleanJsonText);
    parsedFeedback.evaluatedAt = new Date().toISOString();

    // 로그 기록
    logFeedbackRequest(payload.userEmail || 'anonymous', category, content.length, new Date().getTime() - startTime, true);

    return {
      success: true,
      feedback: parsedFeedback
    };

  } catch (error) {
    logFeedbackRequest(payload.userEmail || 'anonymous', payload.category || 'unknown', (payload.content || '').length, new Date().getTime() - startTime, false);
    return {
      success: false,
      message: 'AI 피드백 생성 실패: ' + error.message
    };
  }
}

/**
 * 포트폴리오 저장
 */
function savePortfolio(data) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName('Portfolios');
    if (!sheet) {
      return { success: false, message: 'Portfolios 시트를 찾을 수 없습니다. setupSheets()를 실행해주세요.' };
    }

    const portfolioId = data.id || ('p_' + Utilities.getUuid().substring(0, 10));
    const now = new Date().toISOString();
    const values = sheet.getDataRange().getValues();
    
    let existingRowIndex = -1;
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === portfolioId) {
        existingRowIndex = i + 1; // 1-based index
        break;
      }
    }

    const rowData = [
      portfolioId,
      data.userEmail || '',
      data.authorName || '',
      data.grade || '',
      data.category || '',
      data.title || '',
      data.targetLength || 500,
      (data.content || '').length,
      data.content || '',
      data.feedback?.scores?.total || 0,
      data.feedback?.rubricGrade || '',
      JSON.stringify(data.feedback || {}),
      data.selfReflection || '',
      data.teacherComment || '',
      data.teacherName || '',
      data.createdAt || now,
      now
    ];

    if (existingRowIndex > 0) {
      // 기존 포트폴리오 업데이트
      sheet.getRange(existingRowIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
      // 새 포트폴리오 추가
      sheet.appendRow(rowData);
    }

    return { success: true, id: portfolioId, message: '포트폴리오가 구글 시트에 안전하게 저장되었습니다!' };
  } catch (error) {
    return { success: false, message: '포트폴리오 저장 오류: ' + error.message };
  }
}

/**
 * 포트폴리오 목록 조회
 */
function getPortfolios(userEmail, role) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName('Portfolios');
    if (!sheet) return { success: true, items: [] };

    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) return { success: true, items: [] };

    const items = [];
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      // 학생인 경우 자신의 포트폴리오만, 교사인 경우 전체 학생 포트폴리오 조회
      if (role === 'teacher' || !userEmail || row[1] === userEmail) {
        let parsedFeedback = {};
        try {
          parsedFeedback = JSON.parse(row[11] || '{}');
        } catch (e) {
          parsedFeedback = {};
        }

        items.push({
          id: row[0],
          userEmail: row[1],
          authorName: row[2],
          grade: row[3],
          category: row[4],
          title: row[5],
          targetLength: Number(row[6]) || 500,
          charCount: Number(row[7]) || (row[8] || '').length,
          content: row[8],
          totalScore: Number(row[9]) || 0,
          rubricGrade: row[10],
          feedback: parsedFeedback,
          selfReflection: row[12] || '',
          teacherComment: row[13] || '',
          teacherName: row[14] || '',
          createdAt: row[15] instanceof Date ? row[15].toISOString() : String(row[15]),
          updatedAt: row[16] instanceof Date ? row[16].toISOString() : String(row[16])
        });
      }
    }

    // 최신 작성일 기준 내림차순 정렬
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return { success: true, items: items };
  } catch (error) {
    return { success: false, message: '포트폴리오 목록 조회 오류: ' + error.message, items: [] };
  }
}

/**
 * 교사 피드백 추가
 */
function addTeacherComment(portfolioId, teacherName, comment) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName('Portfolios');
    if (!sheet) return { success: false, message: '시트를 찾을 수 없습니다.' };

    const values = sheet.getDataRange().getValues();
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === portfolioId) {
        const rowNum = i + 1;
        sheet.getRange(rowNum, 14).setValue(comment); // 교사피드백
        sheet.getRange(rowNum, 15).setValue(teacherName); // 교사이름
        sheet.getRange(rowNum, 17).setValue(new Date().toISOString()); // 수정일시
        return { success: true, message: '교사 코멘트가 저장되었습니다.' };
      }
    }
    return { success: false, message: '해당 포트폴리오를 찾을 수 없습니다.' };
  } catch (error) {
    return { success: false, message: '코멘트 저장 오류: ' + error.message };
  }
}

/**
 * 요청 로그 기록 헬퍼
 */
function logFeedbackRequest(email, category, charCount, durationMs, isSuccess) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const logSheet = ss.getSheetByName('FeedbackLogs');
    if (logSheet) {
      const logId = 'log_' + Utilities.getUuid().substring(0, 8);
      logSheet.appendRow([
        logId,
        email,
        category,
        charCount,
        new Date().toISOString(),
        durationMs,
        isSuccess ? '성공' : '실패'
      ]);
    }
  } catch (e) {
    console.error('로그 저장 실패:', e);
  }
}
`;

export const INDEX_HTML_CONTENT = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI 글쓰기 피드백 & 성장 포트폴리오</title>
  <!-- Tailwind CSS & FontAwesome -->
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Pretendard', sans-serif; background-color: #F8FAFC; color: #1E293B; }
    .tab-active { border-bottom: 3px solid #4F46E5; color: #4F46E5; font-weight: 700; }
  </style>
</head>
<body class="min-h-screen flex flex-col">

  <!-- 상단 네비게이션 -->
  <header class="bg-white border-b border-slate-200 sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
      <div class="flex items-center space-x-3">
        <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md">
          <i class="fa-solid fa-feather-pointed text-lg"></i>
        </div>
        <div>
          <h1 class="font-bold text-lg text-slate-900 leading-tight">글벗 AI 포트폴리오</h1>
          <p class="text-xs text-slate-500">부담 없는 작문 피드백 & 성장 기록장</p>
        </div>
      </div>

      <div id="authStatusArea" class="flex items-center space-x-3">
        <!-- 로그인 전/후 상태가 JS로 렌더링됩니다 -->
      </div>
    </div>
  </header>

  <!-- 메인 컨테이너 -->
  <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-6">

    <!-- 1. 인증 화면 (로그인 / 회원가입) -->
    <div id="authView" class="max-w-md mx-auto my-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
      <div class="text-center mb-6">
        <div class="inline-flex p-3 bg-indigo-50 text-indigo-600 rounded-full mb-3">
          <i class="fa-solid fa-user-pen text-2xl"></i>
        </div>
        <h2 class="text-2xl font-bold text-slate-900" id="authFormTitle">로그인</h2>
        <p class="text-sm text-slate-500 mt-1">글쓰기 피드백을 시작하고 포트폴리오를 관리하세요</p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">이메일 주소</label>
          <input type="email" id="inputEmail" placeholder="student@school.kr" class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">비밀번호</label>
          <input type="password" id="inputPassword" placeholder="비밀번호를 입력하세요" class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
        </div>

        <!-- 회원가입 전용 필드 -->
        <div id="registerFields" class="hidden space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">이름</label>
            <input type="text" id="inputName" placeholder="홍길동" class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">역할 선택</label>
            <select id="inputRole" class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
              <option value="student">학생 (글쓰기 & AI 피드백 받기)</option>
              <option value="teacher">교사 (학생 포트폴리오 검토 & 지도)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-1">학년/반 또는 과목</label>
            <input type="text" id="inputGrade" placeholder="예: 2학년 3반" class="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm">
          </div>
        </div>

        <button id="btnAuthSubmit" onclick="handleAuthSubmit()" class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow transition text-sm flex items-center justify-center space-x-2">
          <span>로그인</span>
        </button>

        <div class="pt-2 text-center text-xs text-slate-500">
          <span id="authToggleText">계정이 없으신가요?</span>
          <button onclick="toggleAuthMode()" class="text-indigo-600 font-semibold underline ml-1" id="authToggleBtn">회원가입하기</button>
        </div>

        <!-- 데모 빠른 로그인 -->
        <div class="pt-4 border-t border-slate-100 flex items-center justify-center space-x-2">
          <button onclick="fillDemo('student@school.kr', '1234')" class="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded">학생 데모 계정</button>
          <button onclick="fillDemo('teacher@school.kr', '1234')" class="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded">교사 데모 계정</button>
        </div>
      </div>
    </div>

    <!-- 2. 로그인 후 메인 대시보드 -->
    <div id="mainDashboard" class="hidden space-y-6">

      <!-- 메인 탭 전환 바 -->
      <div class="flex items-center justify-between border-b border-slate-200 pb-2">
        <div class="flex space-x-6">
          <button onclick="switchTab('write')" id="tabBtnWrite" class="py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 tab-active flex items-center space-x-2">
            <i class="fa-solid fa-pen-nib"></i>
            <span>새 글쓰기 & AI 피드백</span>
          </button>
          <button onclick="switchTab('portfolio')" id="tabBtnPortfolio" class="py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 flex items-center space-x-2">
            <i class="fa-solid fa-book-bookmark"></i>
            <span>포트폴리오 보관함 (<span id="portfolioCountBadge">0</span>)</span>
          </button>
        </div>

        <div id="teacherBadge" class="hidden px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-semibold">
          <i class="fa-solid fa-chalkboard-user mr-1"></i> 교사 지도 모드
        </div>
      </div>

      <!-- 2-A. 글쓰기 및 AI 피드백 뷰 -->
      <div id="viewWrite" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        <!-- 좌측 작문 입력창 -->
        <div class="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <span class="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
              <h3 class="font-bold text-slate-900">작문 작성실</h3>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-xs text-slate-400">목표 글자수:</span>
              <select id="targetLength" class="text-xs border border-slate-300 rounded px-2 py-1 bg-slate-50">
                <option value="300">300자 (짧은 글/일기)</option>
                <option value="500" selected>500자 (기본 작문)</option>
                <option value="800">800자 (심화 논설/독후감)</option>
                <option value="1200">1,200자 (장문 보고서)</option>
              </select>
            </div>
          </div>

          <!-- 글 유형 선택 칩 -->
          <div>
            <label class="block text-xs font-semibold text-slate-600 mb-2">글의 갈래</label>
            <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs" id="categoryChips">
              <button type="button" onclick="selectCategory('주장하는 글 / 논설문', this)" class="category-chip py-2 px-2.5 rounded-lg border border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold text-center">주장/논설</button>
              <button type="button" onclick="selectCategory('설명하는 글 / 보고서', this)" class="category-chip py-2 px-2.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 text-center">설명문</button>
              <button type="button" onclick="selectCategory('독서감상문', this)" class="category-chip py-2 px-2.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 text-center">독후감</button>
              <button type="button" onclick="selectCategory('수필 / 일기 / 이야기', this)" class="category-chip py-2 px-2.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 text-center">수필/일기</button>
              <button type="button" onclick="selectCategory('자기소개서', this)" class="category-chip py-2 px-2.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 text-center">자기소개</button>
              <button type="button" onclick="selectCategory('자유 작문', this)" class="category-chip py-2 px-2.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 text-center">자유글</button>
            </div>
          </div>

          <div>
            <input type="text" id="writingTitle" placeholder="글의 제목을 매력적으로 붙여보세요" class="w-full px-4 py-2.5 text-base font-semibold border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder:font-normal">
          </div>

          <div class="relative">
            <textarea id="writingContent" oninput="updateCharCount()" rows="14" placeholder="여기에 글을 작성해보세요. 문단 구분을 자유롭게 하고 생각을 솔직하게 표현해보세요.&#10;&#10;예시: 인공지능 기술이 발전함에 따라 학교 교육 현장에서도 큰 변화가 일어나고 있다. 하지만 우리가 AI를 활용할 때 고려해야 할 몇 가지 중요한 점들이 있다..." class="w-full p-4 text-sm leading-relaxed border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none font-normal"></textarea>
            
            <div class="flex items-center justify-between text-xs text-slate-500 pt-2 px-1">
              <div>
                <span>글자 수: <strong id="currentChars" class="text-indigo-600 font-bold">0</strong>자</span>
                <span class="mx-1 text-slate-300">|</span>
                <span>단어 수: <strong id="currentWords">0</strong>개</span>
              </div>
              <div id="lengthProgress" class="text-slate-400">목표 대비 0%</div>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2">
            <button onclick="insertSampleText()" class="text-xs text-indigo-600 hover:text-indigo-800 underline">
              <i class="fa-solid fa-wand-magic-sparkles mr-1"></i> 예시 글 불러오기
            </button>

            <button id="btnRequestFeedback" onclick="requestFeedback()" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md transition flex items-center space-x-2 text-sm">
              <i class="fa-solid fa-sparkles"></i>
              <span>Gemini AI 피드백 요청하기</span>
            </button>
          </div>
        </div>

        <!-- 우측 피드백 결과창 -->
        <div class="lg:col-span-5 space-y-4">
          <div id="feedbackPlaceholder" class="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center h-full flex flex-col items-center justify-center text-slate-400 min-h-[420px]">
            <div class="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3 text-2xl">
              <i class="fa-solid fa-robot"></i>
            </div>
            <h4 class="font-bold text-slate-700 text-base mb-1">AI 선생님이 피드백을 준비하고 있어요</h4>
            <p class="text-xs text-slate-500 max-w-xs leading-relaxed">
              왼쪽에서 글을 작성한 후 [Gemini AI 피드백 요청하기] 버튼을 누르면 맞춤법, 표현력, 구성력 분석과 따뜻한 조언이 실시간으로 제공됩니다.
            </p>
          </div>

          <!-- 로딩 스피너 -->
          <div id="feedbackLoading" class="hidden bg-white p-8 rounded-2xl border border-slate-200 text-center h-full flex flex-col items-center justify-center min-h-[420px]">
            <div class="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
            <h4 class="font-bold text-slate-800 text-base mb-1">Gemini AI가 글을 꼼꼼히 읽고 있어요...</h4>
            <p class="text-xs text-slate-500">맞춤법 검사, 문맥 분석 및 칭찬 포인트를 도출하는 중입니다.</p>
          </div>

          <!-- 피드백 결과 카드 -->
          <div id="feedbackResultCard" class="hidden bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            
            <!-- 상단 등급 및 총평 -->
            <div class="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
              <div class="flex items-center justify-between mb-2">
                <span class="px-2.5 py-0.5 bg-indigo-600 text-white rounded-full text-xs font-bold" id="resRubricGrade">A (우수)</span>
                <span class="text-xs font-bold text-indigo-700">종합 점수: <span id="resTotalScore" class="text-lg">89</span>점</span>
              </div>
              <p class="text-xs leading-relaxed text-indigo-950 font-medium" id="resSummary">총평 내용이 들어갑니다.</p>
            </div>

            <!-- 4대 영역 점수 미니 바 -->
            <div class="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
              <div>
                <div class="flex justify-between text-slate-600 mb-1">
                  <span>맞춤법/어법</span>
                  <strong id="scoreGrammar">85</strong>
                </div>
                <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div id="barGrammar" class="bg-indigo-600 h-full w-[85%]"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-slate-600 mb-1">
                  <span>어휘/표현력</span>
                  <strong id="scoreVocab">88</strong>
                </div>
                <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div id="barVocab" class="bg-emerald-500 h-full w-[88%]"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-slate-600 mb-1">
                  <span>구성/논리</span>
                  <strong id="scoreStructure">90</strong>
                </div>
                <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div id="barStructure" class="bg-amber-500 h-full w-[90%]"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-slate-600 mb-1">
                  <span>독창성/진정성</span>
                  <strong id="scoreCreativity">92</strong>
                </div>
                <div class="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div id="barCreativity" class="bg-purple-500 h-full w-[92%]"></div>
                </div>
              </div>
            </div>

            <!-- 칭찬 포인트 -->
            <div class="space-y-2">
              <h5 class="text-xs font-bold text-emerald-700 flex items-center">
                <i class="fa-solid fa-thumbs-up mr-1.5"></i> 특히 칭찬하고 싶은 점
              </h5>
              <ul id="resStrengths" class="text-xs text-slate-600 space-y-1 pl-4 list-disc"></ul>
            </div>

            <!-- 맞춤법 및 문장 교정 -->
            <div class="space-y-2">
              <h5 class="text-xs font-bold text-rose-700 flex items-center">
                <i class="fa-solid fa-spell-check mr-1.5"></i> 맞춤법 및 표현 교정 제안
              </h5>
              <div id="resCorrections" class="space-y-2 text-xs max-h-48 overflow-y-auto pr-1"></div>
            </div>

            <!-- 다음 도전 과제 -->
            <div class="bg-amber-50 border border-amber-100 p-3 rounded-xl text-xs text-amber-900">
              <strong class="block font-bold mb-1"><i class="fa-solid fa-bullseye mr-1"></i> 다음 글쓰기 도전 과제</strong>
              <p id="resNextChallenge">도전 과제 내용</p>
            </div>

            <!-- 자기 성찰 및 포트폴리오 저장 -->
            <div class="border-t border-slate-100 pt-4 space-y-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">나의 성찰 일기 & 다짐 (선택)</label>
                <input type="text" id="inputReflection" placeholder="피드백을 읽고 느낀 점이나 다음 글에 반영할 다짐을 적어보세요" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
              </div>

              <button onclick="saveCurrentPortfolio()" class="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow transition flex items-center justify-center space-x-1.5">
                <i class="fa-solid fa-floppy-disk"></i>
                <span>내 포트폴리오에 저장하기</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 2-B. 포트폴리오 보관함 뷰 -->
      <div id="viewPortfolio" class="hidden space-y-6">
        
        <!-- 검색 및 필터 헤더 -->
        <div class="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="relative w-full sm:w-80">
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-400 text-xs"></i>
            <input type="text" id="portfolioSearchInput" oninput="filterPortfolios()" placeholder="글 제목, 내용, 또는 태그 검색..." class="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <div class="flex items-center space-x-2 w-full sm:w-auto">
            <select id="portfolioCategoryFilter" onchange="filterPortfolios()" class="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white">
              <option value="ALL">모든 글 갈래</option>
              <option value="주장하는 글 / 논설문">주장/논설</option>
              <option value="설명하는 글 / 보고서">설명문</option>
              <option value="독서감상문">독후감</option>
              <option value="수필 / 일기 / 이야기">수필/일기</option>
              <option value="자기소개서">자기소개</option>
              <option value="자유 작문">자유글</option>
            </select>
            <button onclick="loadPortfolios()" class="p-2 border border-slate-300 hover:bg-slate-50 text-slate-600 rounded-lg text-xs" title="새로고침">
              <i class="fa-solid fa-rotate-right"></i>
            </button>
          </div>
        </div>

        <!-- 포트폴리오 카드 그리드 -->
        <div id="portfolioGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <!-- 포트폴리오 아이템들이 JS로 렌더링됩니다 -->
        </div>

        <div id="portfolioEmptyState" class="hidden bg-white p-12 rounded-2xl border border-dashed border-slate-300 text-center text-slate-400">
          <i class="fa-solid fa-folder-open text-4xl mb-3 text-slate-300"></i>
          <h4 class="text-base font-bold text-slate-700 mb-1">저장된 포트폴리오가 없습니다</h4>
          <p class="text-xs text-slate-500 mb-4">첫 번째 글을 작성하고 AI 피드백을 받아 포트폴리오를 만들어보세요!</p>
          <button onclick="switchTab('write')" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold">
            지금 글쓰기 시작하기
          </button>
        </div>
      </div>

    </div>

  </main>

  <!-- 상세 포트폴리오 모달 -->
  <div id="portfolioModal" class="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4">
    <div class="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl shadow-xl flex flex-col overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div>
          <span id="modalCategory" class="text-xs font-bold text-indigo-600 uppercase tracking-wider">주장하는 글</span>
          <h3 id="modalTitle" class="text-lg font-bold text-slate-900">글 제목</h3>
        </div>
        <button onclick="closeModal()" class="text-slate-400 hover:text-slate-600 text-lg p-1">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
        <div class="bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div class="flex justify-between items-center text-xs text-slate-500 mb-2">
            <span>작성자: <strong id="modalAuthor" class="text-slate-700">홍길동</strong></span>
            <span id="modalDate">2026. 08. 17</span>
          </div>
          <div id="modalContent" class="text-slate-800 leading-relaxed whitespace-pre-wrap font-serif text-sm">본문 내용</div>
        </div>

        <!-- AI 피드백 영역 -->
        <div id="modalFeedbackSection" class="border-t border-slate-200 pt-4 space-y-4">
          <!-- 피드백 상세가 렌더링됩니다 -->
        </div>

        <!-- 교사 코멘트 영역 -->
        <div id="modalTeacherSection" class="bg-emerald-50 border border-emerald-100 p-4 rounded-xl">
          <h5 class="font-bold text-xs text-emerald-800 mb-1 flex items-center">
            <i class="fa-solid fa-chalkboard-user mr-1.5"></i> 교사 지도 코멘트
          </h5>
          <p id="modalTeacherComment" class="text-xs text-emerald-950">아직 등록된 교사 코멘트가 없습니다.</p>
          
          <!-- 교사 로그인 상태일 때 입력 폼 -->
          <div id="teacherCommentInputArea" class="hidden mt-3 pt-3 border-t border-emerald-200/60 space-y-2">
            <input type="text" id="inputTeacherComment" placeholder="학생을 위한 따뜻한 칭찬과 조언을 남겨주세요" class="w-full px-3 py-1.5 text-xs bg-white border border-emerald-300 rounded-lg focus:outline-none">
            <button onclick="submitTeacherComment()" class="px-3 py-1 bg-emerald-600 text-white rounded text-xs font-semibold">코멘트 저장</button>
          </div>
        </div>
      </div>

      <div class="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
        <button onclick="closeModal()" class="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-semibold">닫기</button>
      </div>
    </div>
  </div>

  <script>
    // ==========================================
    // 클라이언트 애플리케이션 상태
    // ==========================================
    let currentUser = null;
    let currentCategory = '주장하는 글 / 논설문';
    let currentFeedback = null;
    let portfolioList = [];
    let activeModalPortfolioId = null;
    let isRegisterMode = false;

    // 초기화
    window.addEventListener('DOMContentLoaded', () => {
      // 로컬 스토리지에 캐시된 유저 복원
      const savedUser = localStorage.getItem('gas_writing_user');
      if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
      } else {
        showAuthView();
      }
    });

    // 1. 인증 관련 로직
    function toggleAuthMode() {
      isRegisterMode = !isRegisterMode;
      document.getElementById('authFormTitle').textContent = isRegisterMode ? '회원가입' : '로그인';
      document.getElementById('registerFields').classList.toggle('hidden', !isRegisterMode);
      document.getElementById('btnAuthSubmit').querySelector('span').textContent = isRegisterMode ? '회원가입 완료' : '로그인';
      document.getElementById('authToggleText').textContent = isRegisterMode ? '이미 계정이 있으신가요?' : '계정이 없으신가요?';
      document.getElementById('authToggleBtn').textContent = isRegisterMode ? '로그인하기' : '회원가입하기';
    }

    function fillDemo(email, pw) {
      document.getElementById('inputEmail').value = email;
      document.getElementById('inputPassword').value = pw;
      if (isRegisterMode) toggleAuthMode();
    }

    function handleAuthSubmit() {
      const email = document.getElementById('inputEmail').value.trim();
      const password = document.getElementById('inputPassword').value.trim();
      
      if (!email || !password) {
        alert('이메일과 비밀번호를 입력해주세요.');
        return;
      }

      if (isRegisterMode) {
        const name = document.getElementById('inputName').value.trim();
        const role = document.getElementById('inputRole').value;
        const grade = document.getElementById('inputGrade').value.trim();
        if (!name) {
          alert('이름을 입력해주세요.');
          return;
        }

        // Google Apps Script 서버 호출
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run
            .withSuccessHandler(onAuthSuccess)
            .withFailureHandler(onAuthFail)
            .registerUser({ email, password, name, role, grade });
        } else {
          // 로컬 테스트용 모의 로그인
          currentUser = { id: 'u_local', email, name, role, grade, joinedAt: new Date().toISOString() };
          onAuthSuccess({ success: true, user: currentUser });
        }
      } else {
        if (typeof google !== 'undefined' && google.script && google.script.run) {
          google.script.run
            .withSuccessHandler(onAuthSuccess)
            .withFailureHandler(onAuthFail)
            .loginUser(email, password);
        } else {
          // 로컬 데모
          const isTeacher = email.includes('teacher');
          currentUser = {
            id: 'u_demo',
            email,
            name: isTeacher ? '박선생님' : '김민지',
            role: isTeacher ? 'teacher' : 'student',
            grade: isTeacher ? '국어교사' : '중2-3반',
            joinedAt: new Date().toISOString()
          };
          onAuthSuccess({ success: true, user: currentUser });
        }
      }
    }

    function onAuthSuccess(res) {
      if (res.success && res.user) {
        currentUser = res.user;
        localStorage.setItem('gas_writing_user', JSON.stringify(currentUser));
        showDashboard();
      } else {
        alert(res.message || '인증에 실패했습니다.');
      }
    }

    function onAuthFail(err) {
      alert('서버 연결 오류: ' + (err.message || err));
    }

    function logout() {
      currentUser = null;
      localStorage.removeItem('gas_writing_user');
      showAuthView();
    }

    function showAuthView() {
      document.getElementById('authView').classList.remove('hidden');
      document.getElementById('mainDashboard').classList.add('hidden');
      document.getElementById('authStatusArea').innerHTML = '';
    }

    function showDashboard() {
      document.getElementById('authView').classList.add('hidden');
      document.getElementById('mainDashboard').classList.remove('hidden');
      
      // 상단 유저 헤더
      document.getElementById('authStatusArea').innerHTML = \`
        <div class="flex items-center space-x-3">
          <div class="text-right">
            <span class="block text-xs font-bold text-slate-800">\${currentUser.name} (\${currentUser.role === 'teacher' ? '교사' : '학생'})</span>
            <span class="block text-[11px] text-slate-400">\${currentUser.grade || currentUser.email}</span>
          </div>
          <button onclick="logout()" class="px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg">로그아웃</button>
        </div>
      \`;

      if (currentUser.role === 'teacher') {
        document.getElementById('teacherBadge').classList.remove('hidden');
      } else {
        document.getElementById('teacherBadge').classList.add('hidden');
      }

      loadPortfolios();
    }

    // 2. 탭 전환
    function switchTab(tab) {
      const isWrite = tab === 'write';
      document.getElementById('viewWrite').classList.toggle('hidden', !isWrite);
      document.getElementById('viewPortfolio').classList.toggle('hidden', isWrite);
      
      document.getElementById('tabBtnWrite').className = isWrite 
        ? 'py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 tab-active flex items-center space-x-2'
        : 'py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 flex items-center space-x-2';
      
      document.getElementById('tabBtnPortfolio').className = !isWrite
        ? 'py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 tab-active flex items-center space-x-2'
        : 'py-2 text-sm font-medium text-slate-600 hover:text-indigo-600 flex items-center space-x-2';

      if (!isWrite) {
        loadPortfolios();
      }
    }

    // 3. 작문 글자 수 및 카테고리 선택
    function selectCategory(cat, btn) {
      currentCategory = cat;
      document.querySelectorAll('.category-chip').forEach(b => {
        b.className = 'category-chip py-2 px-2.5 rounded-lg border border-slate-200 hover:border-slate-300 text-slate-700 text-center';
      });
      btn.className = 'category-chip py-2 px-2.5 rounded-lg border border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold text-center';
    }

    function updateCharCount() {
      const text = document.getElementById('writingContent').value;
      const charCount = text.length;
      const wordCount = text.trim() ? text.trim().split(/\\s+/).length : 0;
      const target = Number(document.getElementById('targetLength').value) || 500;
      
      document.getElementById('currentChars').textContent = charCount;
      document.getElementById('currentWords').textContent = wordCount;
      const pct = Math.min(100, Math.round((charCount / target) * 100));
      document.getElementById('lengthProgress').textContent = \`목표(\${target}자) 대비 \${pct}%\`;
    }

    function insertSampleText() {
      document.getElementById('writingTitle').value = '인공지능과 함께 살아갈 우리들의 미래';
      document.getElementById('writingContent').value = \`최근 생성형 인공지능 기술이 발전하면서 많은 사람들이 편리함을 누리고 있습니다. 
하지만 AI가 발전할수록 우리는 몇 가지 중요한 점을 잊지 말아야 합니다.

첫째, 비판적 사고력을 길러야 합니다. AI가 주는 답변을 무조건 믿기보다는 정보의 출처와 타당성을 스스로 검토해야 합니다.
둘째, 인간 고유의 감수성과 공감 능력을 발전시켜야 합니다. 따뜻한 마음과 윤리적 기준은 기술보다 더 중요합니다.

따라서 우리는 기술에 끌려다니지 않고, 주체적으로 AI를 도구로 활용하는 성숙한 디지털 시민이 되어야 할 것입니다.\`;
      updateCharCount();
    }

    // 4. Gemini AI 피드백 요청
    function requestFeedback() {
      const title = document.getElementById('writingTitle').value.trim();
      const content = document.getElementById('writingContent').value.trim();
      const targetLength = Number(document.getElementById('targetLength').value) || 500;

      if (!content || content.length < 20) {
        alert('피드백을 받으려면 글을 최소 20자 이상 작성해주세요!');
        return;
      }

      document.getElementById('feedbackPlaceholder').classList.add('hidden');
      document.getElementById('feedbackResultCard').classList.add('hidden');
      document.getElementById('feedbackLoading').classList.remove('hidden');

      const payload = {
        title,
        category: currentCategory,
        content,
        targetLength,
        authorName: currentUser ? currentUser.name : '학생',
        userEmail: currentUser ? currentUser.email : ''
      };

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler(onFeedbackSuccess)
          .withFailureHandler(onFeedbackFail)
          .generateGeminiFeedback(payload);
      } else {
        // 로컬 테스트용 시뮬레이션
        setTimeout(() => {
          onFeedbackSuccess({
            success: true,
            feedback: {
              summary: "글의 구조가 '서론-본론-결론'으로 명확하고, 주장을 뒷받침하는 2가지 근거가 매우 설득력 있습니다! 특히 '비판적 사고력'과 '공감 능력'을 언급한 부분이 훌륭합니다.",
              rubricGrade: "S (탁월)",
              scores: { grammar: 95, vocabulary: 90, structure: 94, creativity: 92, total: 93 },
              strengths: [
                "주장과 근거의 연결이 자연스럽고 논리적입니다.",
                "'성숙한 디지털 시민'이라는 마무리 표현이 매우 성숙합니다.",
                "문단 구분이 깔끔하여 가독성이 높습니다."
              ],
              improvements: [
                "본론에 구체적인 일상 사례(예: 학교 숙제에서의 AI 활용)를 1개 덧붙이면 더욱 생생해질 것입니다."
              ],
              corrections: [
                { original: "끌려다니지 않고", correction: "끌려다니지 않고", reason: "띄어쓰기가 바르게 잘 되었습니다.", type: "맞춤법" }
              ],
              nextChallenge: "다음 글에서는 자신의 실제 경험담을 본론의 예시로 녹여내보세요!",
              evaluatedAt: new Date().toISOString()
            }
          });
        }, 1500);
      }
    }

    function onFeedbackSuccess(res) {
      document.getElementById('feedbackLoading').classList.add('hidden');
      if (res.success && res.feedback) {
        currentFeedback = res.feedback;
        renderFeedbackUI(currentFeedback);
      } else {
        document.getElementById('feedbackPlaceholder').classList.remove('hidden');
        alert(res.message || '피드백을 생성하지 못했습니다.');
      }
    }

    function onFeedbackFail(err) {
      document.getElementById('feedbackLoading').classList.add('hidden');
      document.getElementById('feedbackPlaceholder').classList.remove('hidden');
      alert('피드백 생성 오류: ' + (err.message || err));
    }

    function renderFeedbackUI(fb) {
      document.getElementById('feedbackResultCard').classList.remove('hidden');
      document.getElementById('resRubricGrade').textContent = fb.rubricGrade || 'A (우수)';
      document.getElementById('resTotalScore').textContent = fb.scores?.total || 90;
      document.getElementById('resSummary').textContent = fb.summary || '';

      document.getElementById('scoreGrammar').textContent = fb.scores?.grammar || 0;
      document.getElementById('barGrammar').style.width = (fb.scores?.grammar || 0) + '%';

      document.getElementById('scoreVocab').textContent = fb.scores?.vocabulary || 0;
      document.getElementById('barVocab').style.width = (fb.scores?.vocabulary || 0) + '%';

      document.getElementById('scoreStructure').textContent = fb.scores?.structure || 0;
      document.getElementById('barStructure').style.width = (fb.scores?.structure || 0) + '%';

      document.getElementById('scoreCreativity').textContent = fb.scores?.creativity || 0;
      document.getElementById('barCreativity').style.width = (fb.scores?.creativity || 0) + '%';

      // 칭찬
      const strengthsUl = document.getElementById('resStrengths');
      strengthsUl.innerHTML = (fb.strengths || []).map(s => \`<li>\${s}</li>\`).join('');

      // 교정
      const corDiv = document.getElementById('resCorrections');
      if (fb.corrections && fb.corrections.length > 0) {
        corDiv.innerHTML = fb.corrections.map(c => \`
          <div class="bg-rose-50 border border-rose-100 p-2.5 rounded-lg">
            <div class="flex items-center space-x-2 mb-1">
              <span class="line-through text-rose-600">\${c.original}</span>
              <i class="fa-solid fa-arrow-right text-[10px] text-slate-400"></i>
              <span class="font-bold text-emerald-700">\${c.correction}</span>
              <span class="px-1.5 py-0.5 bg-rose-200 text-rose-800 rounded text-[10px]">\${c.type}</span>
            </div>
            <p class="text-[11px] text-slate-600">\${c.reason}</p>
          </div>
        \`).join('');
      } else {
        corDiv.innerHTML = '<p class="text-emerald-700 bg-emerald-50 p-2 rounded-lg text-xs">✨ 맞춤법과 띄어쓰기 오류가 발견되지 않았습니다. 훌륭합니다!</p>';
      }

      document.getElementById('resNextChallenge').textContent = fb.nextChallenge || '다음 글도 즐겁게 도전해보세요!';
    }

    // 5. 포트폴리오 저장 및 조회
    function saveCurrentPortfolio() {
      if (!currentFeedback) {
        alert('먼저 AI 피드백을 받아주세요.');
        return;
      }

      const title = document.getElementById('writingTitle').value.trim() || '무제 작문';
      const content = document.getElementById('writingContent').value.trim();
      const reflection = document.getElementById('inputReflection').value.trim();
      const targetLength = Number(document.getElementById('targetLength').value) || 500;

      const portfolioData = {
        userEmail: currentUser.email,
        authorName: currentUser.name,
        grade: currentUser.grade,
        title,
        category: currentCategory,
        content,
        targetLength,
        feedback: currentFeedback,
        selfReflection: reflection
      };

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler((res) => {
            if (res.success) {
              alert('🎉 포트폴리오에 성공적으로 저장되었습니다!');
              switchTab('portfolio');
            } else {
              alert(res.message);
            }
          })
          .withFailureHandler((err) => alert('저장 실패: ' + err))
          .savePortfolio(portfolioData);
      } else {
        // 로컬 저장
        portfolioData.id = 'p_' + Date.now();
        portfolioData.createdAt = new Date().toISOString();
        portfolioList.unshift(portfolioData);
        alert('🎉 포트폴리오에 성공적으로 저장되었습니다! (데모 모드)');
        switchTab('portfolio');
      }
    }

    function loadPortfolios() {
      if (!currentUser) return;

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler((res) => {
            if (res.success) {
              portfolioList = res.items || [];
              renderPortfolioList(portfolioList);
            }
          })
          .getPortfolios(currentUser.email, currentUser.role);
      } else {
        renderPortfolioList(portfolioList);
      }
    }

    function filterPortfolios() {
      const keyword = document.getElementById('portfolioSearchInput').value.toLowerCase();
      const cat = document.getElementById('portfolioCategoryFilter').value;

      const filtered = portfolioList.filter(item => {
        const matchesCat = cat === 'ALL' || item.category === cat;
        const matchesKey = !keyword || 
          (item.title && item.title.toLowerCase().includes(keyword)) ||
          (item.content && item.content.toLowerCase().includes(keyword)) ||
          (item.authorName && item.authorName.toLowerCase().includes(keyword));
        return matchesCat && matchesKey;
      });

      renderPortfolioList(filtered);
    }

    function renderPortfolioList(items) {
      document.getElementById('portfolioCountBadge').textContent = items.length;
      const grid = document.getElementById('portfolioGrid');
      const empty = document.getElementById('portfolioEmptyState');

      if (!items || items.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');
      grid.innerHTML = items.map(item => \`
        <div onclick="openPortfolioModal('\${item.id}')" class="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span class="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-semibold rounded">\${item.category}</span>
              <span>\${new Date(item.createdAt).toLocaleDateString('ko-KR')}</span>
            </div>
            <h4 class="font-bold text-slate-900 text-base line-clamp-1 mb-1.5">\${item.title}</h4>
            <p class="text-xs text-slate-500 line-clamp-3 leading-relaxed font-serif">\${item.content}</p>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <div class="flex items-center space-x-1.5">
              <span class="font-bold text-indigo-600">\${item.totalScore || item.feedback?.scores?.total || 90}점</span>
              <span class="text-slate-300">•</span>
              <span class="text-slate-500">\${item.charCount || item.content.length}자</span>
            </div>
            <div class="text-slate-400 text-xs flex items-center">
              \${item.teacherComment ? '<span class="text-emerald-600 font-semibold mr-1"><i class="fa-solid fa-comment-dots"></i> 피드백완료</span>' : ''}
              <i class="fa-solid fa-chevron-right text-[10px]"></i>
            </div>
          </div>
        </div>
      \`).join('');
    }

    function openPortfolioModal(id) {
      const item = portfolioList.find(p => p.id === id);
      if (!item) return;

      activeModalPortfolioId = id;
      document.getElementById('modalCategory').textContent = item.category;
      document.getElementById('modalTitle').textContent = item.title;
      document.getElementById('modalAuthor').textContent = \`\${item.authorName} (\${item.grade || '학생'})\`;
      document.getElementById('modalDate').textContent = new Date(item.createdAt).toLocaleString('ko-KR');
      document.getElementById('modalContent').textContent = item.content;

      // 피드백 렌더링
      const fb = item.feedback || {};
      const fbSection = document.getElementById('modalFeedbackSection');
      fbSection.innerHTML = \`
        <div class="bg-indigo-50/70 p-4 rounded-xl border border-indigo-100">
          <div class="flex items-center justify-between mb-1.5">
            <strong class="text-indigo-900 text-xs"><i class="fa-solid fa-robot mr-1"></i> AI 피드백 총평</strong>
            <span class="px-2 py-0.5 bg-indigo-600 text-white rounded text-xs font-bold">\${fb.rubricGrade || 'A (우수)'} (\${item.totalScore || fb.scores?.total || 90}점)</span>
          </div>
          <p class="text-xs text-indigo-950 leading-relaxed">\${fb.summary || '피드백 요약 정보가 없습니다.'}</p>
        </div>
      \`;

      // 교사 코멘트
      const teacherSec = document.getElementById('modalTeacherSection');
      const teacherText = document.getElementById('modalTeacherComment');
      const inputArea = document.getElementById('teacherCommentInputArea');
      
      if (item.teacherComment) {
        teacherText.innerHTML = \`<strong>\${item.teacherName || '담당 교사'}:</strong> \${item.teacherComment}\`;
      } else {
        teacherText.textContent = '아직 등록된 교사 코멘트가 없습니다.';
      }

      if (currentUser && currentUser.role === 'teacher') {
        inputArea.classList.remove('hidden');
        document.getElementById('inputTeacherComment').value = item.teacherComment || '';
      } else {
        inputArea.classList.add('hidden');
      }

      document.getElementById('portfolioModal').classList.remove('hidden');
    }

    function closeModal() {
      document.getElementById('portfolioModal').classList.add('hidden');
      activeModalPortfolioId = null;
    }

    function submitTeacherComment() {
      const comment = document.getElementById('inputTeacherComment').value.trim();
      if (!comment || !activeModalPortfolioId) return;

      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run
          .withSuccessHandler((res) => {
            alert('교사 코멘트가 저장되었습니다.');
            loadPortfolios();
            closeModal();
          })
          .addTeacherComment(activeModalPortfolioId, currentUser.name, comment);
      } else {
        const p = portfolioList.find(item => item.id === activeModalPortfolioId);
        if (p) {
          p.teacherComment = comment;
          p.teacherName = currentUser.name;
        }
        alert('교사 코멘트가 저장되었습니다. (데모)');
        loadPortfolios();
        closeModal();
      }
    }
  </script>
</body>
</html>
`;

export const GAS_DEPLOY_GUIDE_MARKDOWN = `# 🚀 Google Apps Script & Google Sheet 웹앱 배포 가이드

본 가이드는 제공된 **\`Code.gs\`** 와 **\`Index.html\`** 을 구글 스프레드시트(\`1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90\`)에 연결하여 독립적인 웹 애플리케이션으로 무료 배포하는 단계별 설명서입니다.

---

### 1단계: 구글 스프레드시트 열기
1. 대상 스프레드시트 열기:
   👉 [스프레드시트 열기 (ID: 1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90)](https://docs.google.com/spreadsheets/d/1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90/edit)
2. 상단 메뉴에서 **[확장 프로그램]** > **[Apps Script]** 를 클릭합니다.

---

### 2단계: 파일 작성
1. 좌측 파일 목록에서 \`코드.gs\` (또는 \`Code.gs\`)를 선택하고, 제공된 **\`Code.gs\`** 코드 전체를 붙여넣고 저장(\`Ctrl+S\`)합니다.
2. 좌측 상단의 **[+] 버튼** > **[HTML]** 을 클릭하고 파일 이름을 **\`Index\`** 로 지정합니다.
3. 제공된 **\`Index.html\`** 코드 전체를 붙여넣고 저장(\`Ctrl+S\`)합니다.

---

### 3단계: Gemini API 키 설정 (1회 등록)
1. Apps Script 좌측 메뉴의 **⚙️ 프로젝트 설정 (Project Settings)** 을 클릭합니다.
2. 아래로 스크롤하여 **스크립트 속성 (Script Properties)** 섹션에서 **[스크립트 속성 추가]** 를 클릭합니다.
   - **속성(Property):** \`GEMINI_API_KEY\`
   - **값(Value):** 발급받은 Gemini API 키 입력
3. **[스크립트 속성 저장]** 을 클릭합니다.

---

### 4단계: 스프레드시트 자동 초기화 (setupSheets 실행)
1. 좌측 **< > 편집기** 로 돌아옵니다.
2. 상단 도구 모음의 실행 함수 드롭다운에서 **\`setupSheets\`** 를 선택하고 **[실행]** 을 클릭합니다.
3. 최초 실행 시 '권한 검토' 팝업이 뜨면 계정 선택 > [고급] > [이동]을 눌러 권한을 승인합니다.
4. 스프레드시트에 \`Users\`, \`Portfolios\`, \`FeedbackLogs\` 시트가 자동 생성되고 헤더 서식이 적용됩니다.

---

### 5단계: 웹 앱으로 배포
1. 우측 상단의 파란색 **[배포]** > **[새 배포]** 를 클릭합니다.
2. 좌측 톱니바퀴 ⚙️ 유형 선택에서 **[웹 앱]** 을 선택합니다.
3. 배포 설정:
   - **설명:** \`AI 글쓰기 포트폴리오 v1.0\`
   - **다음 사용자로 실행:** \`나 (내 계정)\`
   - **액세스 권한이 있는 사용자:** \`모든 사용자 (Anyone)\` (학생들이 로그인 없이도 접근할 수 있도록)
4. **[배포]** 버튼을 클릭하면 생성되는 **웹 앱 URL** 을 복사하여 학생 및 교사에게 공유합니다!
`;
