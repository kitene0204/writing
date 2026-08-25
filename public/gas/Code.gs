/**
 * ==============================================================================
 * 🌟 AI 글쓰기 피드백 & 성장 포트폴리오 웹앱 - Google Apps Script 백엔드 (Code.gs)
 * ==============================================================================
 * 
 * • 스프레드시트 ID: 1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90
 * • 주요 기능:
 *   1. 회원가입 및 로그인 (Users 시트)
 *   2. Gemini REST API를 활용한 맞춤형 작문 피드백 생성
 *   3. 포트폴리오 저장, 조회, 검색 및 교사 코멘트 관리 (Portfolios 시트)
 *   4. 시트 자동 초기화 함수 (setupSheets)
 *   5. 웹앱 HTML 서비스 호스팅 (doGet)
 */

// 1. 전역 설정
const SPREADSHEET_ID = "1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"; // 또는 "gemini-1.5-flash"

/**
 * Gemini API Key 가져오기
 * [권장] 스크립트 속성(Project Settings > Script Properties)에 GEMINI_API_KEY 를 등록하세요.
 */
function getGeminiApiKey() {
  const scriptProps = PropertiesService.getScriptProperties();
  const apiKey = scriptProps.getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    throw new Error('Gemini API 키가 설정되지 않았습니다. Apps Script [프로젝트 설정 > 스크립트 속성]에 "GEMINI_API_KEY"를 등록해주세요.');
  }
  return apiKey;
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
    let sheet = ss.getSheetByName('Users');
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName('Users');
    }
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
    let sheet = ss.getSheetByName('Users');
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName('Users');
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
아래 JSON 스키마를 엄격히 준수하여 순수 JSON 객체로 응답하세요:
{
  "summary": "학생에게 전하는 따뜻한 총평과 격려 (3~4문장)",
  "rubricGrade": "S (탁월)" | "A (우수)" | "B (양호)" | "C (발전가능)",
  "scores": {
    "grammar": 85,
    "vocabulary": 88,
    "structure": 90,
    "creativity": 92,
    "total": 89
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
      "type": "맞춤법"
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
    const cleanJsonText = rawFeedbackText.replace(/^\`\`\`json\n?/, '').replace(/\n?\`\`\`$/, '');
    const parsedFeedback = JSON.parse(cleanJsonText);
    parsedFeedback.evaluatedAt = new Date().toISOString();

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
    let sheet = ss.getSheetByName('Portfolios');
    if (!sheet) {
      setupSheets();
      sheet = ss.getSheetByName('Portfolios');
    }

    const portfolioId = data.id || ('p_' + Utilities.getUuid().substring(0, 10));
    const now = new Date().toISOString();
    const values = sheet.getDataRange().getValues();
    
    let existingRowIndex = -1;
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === portfolioId) {
        existingRowIndex = i + 1;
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
      sheet.getRange(existingRowIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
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
        sheet.getRange(rowNum, 14).setValue(comment);
        sheet.getRange(rowNum, 15).setValue(teacherName);
        sheet.getRange(rowNum, 17).setValue(new Date().toISOString());
        return { success: true, message: '교사 코멘트가 저장되었습니다.' };
      }
    }
    return { success: false, message: '해당 포트폴리오를 찾을 수 없습니다.' };
  } catch (error) {
    return { success: false, message: '코멘트 저장 오류: ' + error.message };
  }
}

/**
 * 로그 기록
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
