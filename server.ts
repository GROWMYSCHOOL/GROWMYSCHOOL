import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in Settings > Secrets and try again.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'Gemini quota reached. Check Settings > Secrets for billing or retry shortly.',
    };
  }
  return { status: 500, message: raw || 'Unable to generate AI response.' };
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'grow-my-school',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

app.post('/api/ai/assistant', async (req, res) => {
  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  const role = typeof req.body?.role === 'string' ? req.body.role : 'school_admin';
  const schoolName = typeof req.body?.schoolName === 'string' ? req.body.schoolName : 'Grow My School';
  const context = typeof req.body?.context === 'string' ? req.body.context.slice(0, 1200) : '';

  if (!message) {
    return res.status(400).json({ error: 'Please provide a question or prompt.' });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `You are the Grow My School AI Assistant serving ${schoolName}. The current user role is "${role}". Give practical, concise, well-structured answers grounded in the supplied school context. Never invent live payment receipts or private student records. ${context ? `Context: ${context}` : ''}`,
      input: message.slice(0, 2000),
      store: false,
    });
    return res.json({ reply: interaction.output_text ?? 'No response generated.' });
  } catch (error) {
    const formatted = formatGeminiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/insights', async (req, res) => {
  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  const metricsSummary =
    typeof req.body?.metricsSummary === 'string' ? req.body.metricsSummary.slice(0, 2000) : '';
  const focus = typeof req.body?.focus === 'string' ? req.body.focus : 'academic and operational health';

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You analyze school metrics for Grow My School leaders and return sharp, realistic operational insights without hype.',
      input: `Analyze this school snapshot focusing on ${focus}:\n${metricsSummary}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            highlights: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  metric: { type: 'string' },
                  recommendation: { type: 'string' },
                  priority: { type: 'string' },
                },
                required: ['title', 'metric', 'recommendation', 'priority'],
              },
            },
            actionPlan: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['headline', 'highlights', 'actionPlan'],
        },
      },
    });
    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    return res.json(parsed);
  } catch (error) {
    const formatted = formatGeminiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/homework', async (req, res) => {
  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : 'Science';
  const grade = typeof req.body?.grade === 'string' ? req.body.grade.trim() : 'Grade 8';
  const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';

  if (!topic) {
    return res.status(400).json({ error: 'Please enter a lesson topic.' });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You design creative, age-appropriate school homework tasks and quick quiz questions for teachers.',
      input: `Create a creative homework pack for ${grade} ${subject} on "${topic}".`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            objective: { type: 'string' },
            instructions: { type: 'array', items: { type: 'string' } },
            quizQuestions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  answerIndex: { type: 'integer' },
                },
                required: ['question', 'options', 'answerIndex'],
              },
            },
          },
          required: ['title', 'objective', 'instructions', 'quizQuestions'],
        },
      },
    });
    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    return res.json(parsed);
  } catch (error) {
    const formatted = formatGeminiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/school-intelligence', async (req, res) => {
  const ai = getAiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured yet. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  const scope = req.body?.scope === 'super_admin' ? 'super_admin' : 'principal';
  const schoolName = typeof req.body?.schoolName === 'string' ? req.body.schoolName.slice(0, 120) : 'Grow My School';
  const focusPrompt = typeof req.body?.focusPrompt === 'string' ? req.body.focusPrompt.trim().slice(0, 600) : '';
  const attendanceThreshold = Number.isFinite(Number(req.body?.attendanceThreshold))
    ? Number(req.body.attendanceThreshold)
    : 93;
  const gpaThreshold = Number.isFinite(Number(req.body?.gpaThreshold))
    ? Number(req.body.gpaThreshold)
    : 8.6;
  const students = Array.isArray(req.body?.students) ? req.body.students.slice(0, 60) : [];
  const schools = Array.isArray(req.body?.schools) ? req.body.schools.slice(0, 20) : [];
  const trends = Array.isArray(req.body?.trends) ? req.body.trends.slice(0, 12) : [];

  if (students.length === 0 && schools.length === 0) {
    return res.status(400).json({ error: 'Provide at least one student or school cohort to analyze.' });
  }

  const datasetPayload = JSON.stringify({
    scope,
    schoolName,
    thresholds: { attendancePct: attendanceThreshold, gpa: gpaThreshold },
    schools: schools.map((s: Record<string, unknown>) => ({
      name: s.name,
      city: s.city,
      plan: s.plan,
      studentCount: s.studentCount,
      teacherCount: s.teacherCount,
    })),
    students: students.map((s: Record<string, unknown>) => ({
      name: s.name,
      grade: s.grade,
      section: s.section,
      attendancePct: s.attendancePct,
      gpa: s.gpa,
      feeStatus: s.feeStatus,
      riskLevel: s.riskLevel,
    })),
    monthlyTrends: trends,
  });

  const systemInstruction =
    scope === 'super_admin'
      ? 'You are a multi-campus education intelligence analyst for Grow My School Super Admins. Analyze cross-campus performance trends, attendance risks, staffing ratios, and equity gaps strictly from the supplied JSON data. Keep insights realistic, concrete, non-hyped, and concise.'
      : 'You are an academic and student-support intelligence analyst for a school Principal. Analyze student performance trends and attendance risks strictly from the supplied JSON data. Prioritize compassionate, early, practical interventions without inventing missing records.';

  const userPrompt = `Analyze this live cohort snapshot for ${schoolName} (scope: ${scope}). Thresholds: attendance risk below ${attendanceThreshold}%, academic GPA watch below ${gpaThreshold}.${focusPrompt ? ` Specific leadership focus: "${focusPrompt}".` : ''}\n\nData:\n${datasetPayload}`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: userPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            executiveSummary: { type: 'string' },
            riskIndex: {
              type: 'object',
              properties: {
                score: { type: 'integer' },
                level: { type: 'string' },
                rationale: { type: 'string' },
              },
              required: ['score', 'level', 'rationale'],
            },
            performanceTrends: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  segment: { type: 'string' },
                  trend: { type: 'string' },
                  insight: { type: 'string' },
                  action: { type: 'string' },
                },
                required: ['segment', 'trend', 'insight', 'action'],
              },
            },
            attendanceRiskAlerts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  studentName: { type: 'string' },
                  grade: { type: 'string' },
                  riskLevel: { type: 'string' },
                  primaryFactor: { type: 'string' },
                  intervention: { type: 'string' },
                },
                required: ['studentName', 'grade', 'riskLevel', 'primaryFactor', 'intervention'],
              },
            },
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  impact: { type: 'string' },
                  timeframe: { type: 'string' },
                  owner: { type: 'string' },
                  steps: { type: 'array', items: { type: 'string' } },
                },
                required: ['title', 'impact', 'timeframe', 'owner', 'steps'],
              },
            },
            parentOutreachDraft: { type: 'string' },
          },
          required: [
            'headline',
            'executiveSummary',
            'riskIndex',
            'performanceTrends',
            'attendanceRiskAlerts',
            'recommendations',
            'parentOutreachDraft',
          ],
        },
      },
    });
    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    return res.json(parsed);
  } catch (error) {
    const formatted = formatGeminiError(error);
    return res.status(formatted.status).json({ error: formatted.message });
  }
});


async function startServer() {
  const port = Number(process.env.PORT || 3000);
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Grow My School listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
