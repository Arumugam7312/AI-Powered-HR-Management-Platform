/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with size limits for resume upload base64/text
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Initialize Gemini Client safely
// Set the User-Agent header to 'aistudio-build' as required for telemetry
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey 
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    aiEnabled: !!ai,
    timestamp: new Date().toISOString()
  });
});

// 1. AI Resume Screening
app.post('/api/gemini/resume-screening', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'Gemini API key is missing. Please add it to Secrets.' });
  }

  const { resumeText, jobTitle, requiredSkills } = req.body;
  if (!resumeText || !jobTitle) {
    return res.status(400).json({ error: 'resumeText and jobTitle are required' });
  }

  try {
    const prompt = `
      Screen and parse this candidate's resume for the role: "${jobTitle}".
      Required Skills specified by HR: [${(requiredSkills || []).join(', ')}].

      Resume Text:
      """
      ${resumeText}
      """

      Provide a match analysis. Evaluate:
      1. Overall match score (from 0 to 100 based on alignment).
      2. Strengths matching the role.
      3. Missing skills from the required list.
      4. A structured matching report summarizing recommendations.

      You MUST respond with a valid JSON object matching this schema:
      {
        "matchScore": number,
        "strengths": string[],
        "missingSkills": string[],
        "report": string
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER, description: 'Alignment score between 0 and 100.' },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Main candidate strengths.' },
            missingSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Required skills from HR missing on the resume.' },
            report: { type: Type.STRING, description: 'Short candidate summary and recommendation.' }
          },
          required: ['matchScore', 'strengths', 'missingSkills', 'report']
        }
      }
    });

    const data = JSON.parse(response.text?.trim() || '{}');
    res.json(data);
  } catch (error: any) {
    console.error('Error in resume screening:', error);
    res.status(500).json({ error: error.message || 'Failed to screen resume' });
  }
});

// 2. AI Job Description Generator
app.post('/api/gemini/job-description', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'Gemini API key is missing. Please add it to Secrets.' });
  }

  const { jobTitle, department, experienceLevel, requiredSkills } = req.body;
  if (!jobTitle) {
    return res.status(400).json({ error: 'jobTitle is required' });
  }

  try {
    const prompt = `
      Generate a professional, highly appealing, and modern Job Description.
      Role Details:
      - Title: ${jobTitle}
      - Department: ${department || 'General'}
      - Experience Level: ${experienceLevel || 'Mid-Senior'}
      - Key Required Skills: [${(requiredSkills || []).join(', ')}]

      Please structure your response with:
      - Job Brief / Overview
      - Key Responsibilities
      - Minimum Requirements & Qualifications
      - Preferred Skills & Technologies
      - Company Perks & Culture (Creative, enterprise, wellness-oriented)

      Provide the response in beautiful clean Markdown format.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt
    });

    res.json({ markdown: response.text });
  } catch (error: any) {
    console.error('Error in job description generation:', error);
    res.status(500).json({ error: error.message || 'Failed to generate job description' });
  }
});

// 3. AI Interview Question Generator
app.post('/api/gemini/interview-questions', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'Gemini API key is missing. Please add it to Secrets.' });
  }

  const { role, skills, experience, difficulty } = req.body;
  if (!role) {
    return res.status(400).json({ error: 'role is required' });
  }

  try {
    const prompt = `
      Generate a list of custom, sharp, and highly relevant technical and behavioral interview questions.
      Candidate & Role Profile:
      - Job Role: ${role}
      - Core Skills: [${(skills || []).join(', ')}]
      - Experience Level: ${experience || 'Mid'}
      - Interview Difficulty Level: ${difficulty || 'Medium'}

      You MUST respond with a valid JSON array of objects representing questions. Each question must include:
      - The question itself
      - Expected answer / target keywords
      - Suggested rating guideline/hints for the interviewer.

      JSON schema:
      [
        {
          "question": "string",
          "expectedKeywords": "string",
          "hints": "string"
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              expectedKeywords: { type: Type.STRING, description: 'What to look for in the candidate\'s reply.' },
              hints: { type: Type.STRING, description: 'Helper notes for the interviewer.' }
            },
            required: ['question', 'expectedKeywords', 'hints']
          }
        }
      }
    });

    const data = JSON.parse(response.text?.trim() || '[]');
    res.json(data);
  } catch (error: any) {
    console.error('Error in interview question generation:', error);
    res.status(500).json({ error: error.message || 'Failed to generate interview questions' });
  }
});

// 4. AI Performance Insights
app.post('/api/gemini/performance-insights', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'Gemini API key is missing. Please add it to Secrets.' });
  }

  const { employeeName, designation, attendanceRate, managerRating, kpiProgress, feedbackText } = req.body;

  try {
    const prompt = `
      Analyze this employee's annual performance indicators and generate professional, developmental HR performance insights.
      Employee: ${employeeName || 'Employee'}
      Designation: ${designation || 'Staff'}
      Attendance Rate: ${attendanceRate || '95%'}
      Manager Performance Rating: ${managerRating || '4'}/5
      KPI Progress Status: ${kpiProgress || 'Completed 90% of goals'}
      Manager & Team Qualitative Feedback: "${feedbackText || 'Shows excellent execution but can improve mentoring others'}"

      Create a structured evaluation highlighting:
      1. Key Professional Strengths (based on stats and feedback)
      2. Areas of Development/Weaknesses
      3. Direct, practical actionable suggestions for skills improvement
      4. Promotion Readiness (evaluate if ready for the next level: 'Highly Ready', 'Developing', or 'Not Ready Yet' with justification)

      Respond in clean, executive-ready Markdown format with bullet points.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt
    });

    res.json({ insights: response.text });
  } catch (error: any) {
    console.error('Error in performance insights:', error);
    res.status(500).json({ error: error.message || 'Failed to generate performance insights' });
  }
});

// 5. AI Employee Sentiment Analysis
app.post('/api/gemini/sentiment-analysis', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'Gemini API key is missing. Please add it to Secrets.' });
  }

  const { feedbackList } = req.body; // Array of anonymous text strings
  if (!feedbackList || !Array.isArray(feedbackList) || feedbackList.length === 0) {
    return res.status(400).json({ error: 'A non-empty feedbackList array is required' });
  }

  try {
    const prompt = `
      Analyze this array of anonymous employee feedback comments gathered from the company poll.
      Feedback Comments:
      ${feedbackList.map((f, idx) => `Comment #${idx + 1}: "${f}"`).join('\n')}

      Perform an executive-grade organizational sentiment analysis. Calculate:
      1. Overall Employee Satisfaction Score (0 to 100).
      2. Team Morale Index (High, Moderate, Low).
      3. Burnout Risks assessment (Critical, Moderate, Low) with explanation.
      4. Key Positive Themes identified.
      5. Pain Points & Concerns.
      6. Strategic Engagement Suggestions for HR leaders.

      Respond with a valid JSON object matching this schema:
      {
        "satisfactionScore": number,
        "teamMorale": "High" | "Moderate" | "Low",
        "burnoutRisk": "Critical" | "Moderate" | "Low",
        "riskExplanation": "string",
        "positiveThemes": ["string"],
        "painPoints": ["string"],
        "strategicSuggestions": ["string"]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            satisfactionScore: { type: Type.INTEGER },
            teamMorale: { type: Type.STRING },
            burnoutRisk: { type: Type.STRING },
            riskExplanation: { type: Type.STRING },
            positiveThemes: { type: Type.ARRAY, items: { type: Type.STRING } },
            painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            strategicSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['satisfactionScore', 'teamMorale', 'burnoutRisk', 'riskExplanation', 'positiveThemes', 'painPoints', 'strategicSuggestions']
        }
      }
    });

    const data = JSON.parse(response.text?.trim() || '{}');
    res.json(data);
  } catch (error: any) {
    console.error('Error in sentiment analysis:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze sentiment' });
  }
});

// 6. AI Conversational HR Assistant
app.post('/api/gemini/hr-assistant', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: 'Gemini API key is missing. Please add it to Secrets.' });
  }

  const { message, chatHistory, employeeContext } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    // Provide HR knowledge, holiday guidelines, plus private employee context if logged in
    const systemInstruction = `
      You are "PeopleDesk AI Assistant", the friendly, intelligent, and highly professional virtual HR assistant of PeopleDesk.
      Your goal is to answer employee queries regarding leave balance, attendance summary, salary information, holiday schedules, organizational rules, and HR FAQs.

      Guidelines:
      1. Always speak clearly, concisely, and with professional empathy.
      2. If private employee context is provided (e.g. current leave balance, bank details, current salary), personalize your answers securely!
      3. If they ask about holiday calendar, list standard holidays: New Year's, Easter, Good Friday, Labour Day, Independence Day, Thanksgiving, Christmas.
      4. Always use literal, humble human labels. Do not invent simulated terminal codes or "Chronos Meter" sci-fi text.
      5. If they ask about salary or bank accounts, confirm the specific figures present in their employeeContext.

      Employee Profile Context (Personalised secure state):
      ${employeeContext ? JSON.stringify(employeeContext, null, 2) : 'No authenticated employee context logged. Give general company FAQs.'}
    `;

    // Reconstruct conversation using historical entries
    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach(h => {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      });
    }
    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents,
      config: {
        systemInstruction
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Error in HR assistant:', error);
    res.status(500).json({ error: error.message || 'Failed to process AI chat query' });
  }
});

// Setup Vite Development Server or Static Serving in Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite's dev middlewares
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PeopleDesk AI custom server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
