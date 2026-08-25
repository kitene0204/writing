import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const SPREADSHEET_ID = "1Q_CxfW9Q_vgQyZ1LfGBwpsQCDtVmZbmiC_wZ-_9YX90";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Lazy Gemini client getter
  function getGeminiClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;
    return new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", spreadsheetId: SPREADSHEET_ID, timestamp: new Date().toISOString() });
  });

  // 1. AI 작문 피드백 생성 엔드포인트
  app.post("/api/feedback", async (req, res) => {
    try {
      const { title, category, content, targetLength, authorName, grade } = req.body;

      if (!content || typeof content !== "string" || content.trim().length < 10) {
        return res.status(400).json({
          success: false,
          message: "피드백을 생성하려면 최소 10자 이상의 글을 작성해주세요.",
        });
      }

      const ai = getGeminiClient();

      const systemInstruction = `당신은 대한민국 최고의 작문 교육 전문가이자 친절하고 따뜻한 국어 선생님 '글벗 AI'입니다.
학생들이 작문에 대한 두려움을 없애고 성취감을 느끼며 스스로 고쳐 쓰기(Revision)를 즐길 수 있도록 돕는 것이 당신의 사명입니다.

[피드백 원칙]
1. 격려 우선: 글의 장점과 반짝이는 표현, 진정성을 먼저 적극적으로 칭찬합니다.
2. 구체성: 두루뭉술한 칭찬 대신 본문 속 실제 문장과 표현을 인용하여 왜 좋은지 설명합니다.
3. 실질적 개선 제안: 맞춤법/띄어쓰기 교정뿐 아니라, 문장의 호응과 어휘 선택, 논리적 연결을 다듬는 구체적인 전/후 예시를 제공합니다.
4. 교육적 도전 과제: 다음 글쓰기에서 한 단계 도약할 수 있는 명확하고 달성 가능한 미션을 제시합니다.`;

      const prompt = `
[학생 작문 정보]
- 작성자: ${authorName || "학생"}
- 학년/구분: ${grade || "초·중·고등학생"}
- 글 갈래(유형): ${category || "자유 작문"}
- 글 제목: ${title || "무제"}
- 목표 글자수: ${targetLength || 500}자 내외
- 본문 (${content.length}자):
"""
${content}
"""

위 작문을 꼼꼼히 검토하고, 아래 규격에 맞추어 상세하고 교육적인 JSON 피드백을 생성해주세요.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
          topP: 0.95,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "학생에게 보내는 따뜻하고 통찰력 있는 총평 (3-4문장)",
              },
              rubricGrade: {
                type: Type.STRING,
                description: "평가 등급: 'S (탁월)', 'A (우수)', 'B (양호)', 'C (발전가능)' 중 하나",
              },
              scores: {
                type: Type.OBJECT,
                properties: {
                  grammar: { type: Type.INTEGER, description: "맞춤법, 띄어쓰기, 문장부호 및 어법 (0-100)" },
                  vocabulary: { type: Type.INTEGER, description: "어휘력 및 생생한 표현의 다양성 (0-100)" },
                  structure: { type: Type.INTEGER, description: "글의 구조, 논리적 흐름 및 문단 연결 (0-100)" },
                  creativity: { type: Type.INTEGER, description: "독창성, 진정성 및 주제의 통찰 (0-100)" },
                  total: { type: Type.INTEGER, description: "종합 점수 (0-100)" },
                },
                required: ["grammar", "vocabulary", "structure", "creativity", "total"],
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "본문에서 특히 잘 쓴 부분 3가지 (구체적인 문장 인용 포함)",
              },
              improvements: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "글의 완성도를 더 높일 수 있는 구체적인 조언 2-3가지",
              },
              corrections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING, description: "원문의 어색하거나 틀린 부분" },
                    correction: { type: Type.STRING, description: "올바르게 교정된 표현" },
                    reason: { type: Type.STRING, description: "맞춤법 규정 또는 교정 이유 설명" },
                    type: { type: Type.STRING, description: "'맞춤법' | '띄어쓰기' | '문장부호' | '어법'" },
                  },
                  required: ["original", "correction", "reason", "type"],
                },
                description: "맞춤법 및 문법 교정 리스트",
              },
              betterSentences: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING, description: "원문의 문장" },
                    enhanced: { type: Type.STRING, description: "더 문학적이거나 명확하게 다듬은 문장" },
                    tip: { type: Type.STRING, description: "문장 개선 팁" },
                  },
                  required: ["original", "enhanced", "tip"],
                },
                description: "문장 표현력 업그레이드 제안 (1-2개)",
              },
              nextChallenge: {
                type: Type.STRING,
                description: "다음 글쓰기에서 도전해볼 한 가지 실천 미션",
              },
            },
            required: [
              "summary",
              "rubricGrade",
              "scores",
              "strengths",
              "improvements",
              "corrections",
              "betterSentences",
              "nextChallenge",
            ],
          },
        },
      });

      const responseText = response.text || "{}";
      const parsed = JSON.parse(responseText);
      parsed.evaluatedAt = new Date().toISOString();

      return res.json({
        success: true,
        feedback: parsed,
      });
    } catch (error: any) {
      console.error("AI Feedback Error:", error);
      return res.status(500).json({
        success: false,
        message: "피드백 생성 중 오류가 발생했습니다: " + (error.message || error),
      });
    }
  });

  // 2. 글쓰기 주제 및 발상 질문 추천 엔드포인트
  app.post("/api/suggest-topics", async (req, res) => {
    try {
      const { category, grade } = req.body;
      const ai = getGeminiClient();

      const prompt = `학생들이 즐겁게 작문할 수 있는 흥미진진하고 생각을 넓혀주는 글쓰기 주제 4개를 추천해주세요.
- 글 갈래: ${category || "주장하는 글"}
- 학생 대상: ${grade || "중학생"}

각 주제마다 제목, 간략한 설명, 생각을 여는 질문 2가지, 권장 글자수를 JSON으로 작성하세요.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          temperature: 0.8,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                guidingQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                recommendedLength: { type: Type.INTEGER },
              },
              required: ["id", "title", "description", "guidingQuestions", "recommendedLength"],
            },
          },
        },
      });

      const topics = JSON.parse(response.text || "[]");
      return res.json({ success: true, topics });
    } catch (err: any) {
      console.error("Suggest topics error:", err);
      // Fallback topics
      return res.json({
        success: true,
        topics: [
          {
            id: "t1",
            title: "인공지능(AI)과 함께 살아갈 우리들의 미래",
            description: "AI 기술이 일상화되는 미래에 인간다운 가치와 바람직한 태도를 논하는 글입니다.",
            guidingQuestions: ["AI가 대신할 수 없는 인간만의 고유한 능력은 무엇일까요?", "우리는 AI를 어떻게 지혜롭게 사용해야 할까요?"],
            recommendedLength: 600,
          },
          {
            id: "t2",
            title: "내가 바라는 가장 따뜻하고 행복한 학교의 모습",
            description: "서로를 존중하고 배려하며 배우는 이상적인 학교의 하루를 그려보는 글입니다.",
            guidingQuestions: ["내가 학교에서 가장 위로받았던 순간은 언제였나요?", "어떤 공간이나 규칙이 있으면 친구들과 더 돈독해질까요?"],
            recommendedLength: 500,
          },
          {
            id: "t3",
            title: "나를 가장 크게 성장시킨 작은 실패의 경험",
            description: "실패와 실수를 딛고 한 단계 더 성장했던 나만의 경험을 솔직하게 풀어내는 수필입니다.",
            guidingQuestions: ["처음 실패했을 때 어떤 마음이었나요?", "그 과정에서 새롭게 깨달은 교훈은 무엇인가요?"],
            recommendedLength: 600,
          },
        ],
      });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Writing Feedback & Portfolio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(console.error);
