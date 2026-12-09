import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 3000;

// Initialize Google GenAI client if GEMINI_API_KEY is provided
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY') {
  try {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  } catch (err) {
    console.warn('Could not initialize GoogleGenAI client:', err);
  }
}

// AI Academic Assistant proxy endpoint
app.post('/api/ai-chat', async (req, res) => {
  try {
    const { message, studentContext } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Contextual system prompt for student academic & career guidance
    const systemPrompt = `You are EduPredict AI, an expert academic advisor and AI career mentor for Computer Science and Engineering (CSE/AIML) students under the VTU curriculum.
Current Student Context:
- USN: ${studentContext?.usn || 'N/A'}
- Name: ${studentContext?.name || 'Student'}
- Branch & Semester: ${studentContext?.branch || 'CSE'}, Semester ${studentContext?.semester || 5}
- Academic Performance: Predicted SGPA ${studentContext?.predictedSgpa || 'N/A'}, Risk Level: ${studentContext?.riskLevel || 'Low'}
- Strongest Subject: ${studentContext?.bestSubject || 'N/A'}
- Weakest Subject: ${studentContext?.weakestSubject || 'N/A'}
- Technical Skills: ${studentContext?.skills || 'Python, Data Structures'}
- Target Career Interest: ${studentContext?.interests || 'AI & Machine Learning'}

Guidelines:
1. Provide actionable, supportive, and precise academic guidance tailored specifically to their subjects and VTU assessment structure.
2. If asked about weak subjects (like Theory of Computation or Computer Networks), suggest concrete study strategies, textbook chapters, and conceptual breakdown.
3. If asked about career pathways, explain which industry skills (e.g. PyTorch, Docker, System Design, SQL) they need next.
4. Keep tone encouraging, professional, and well-structured with clear bullet points.
5. Max length 300-400 words.`;

    if (aiClient) {
      try {
        const response = await aiClient.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nStudent Query: "${message}"` }] },
          ],
        });

        const reply = response.text || 'I analyzed your academic trajectory. Keep focusing on continuous assessment improvements.';
        return res.json({ reply, source: 'gemini' });
      } catch (geminiError) {
        console.warn('Gemini API call failed, using intelligent fallback:', geminiError);
      }
    }

    // High-quality local heuristic fallback if API key is unconfigured
    const lower = message.toLowerCase();
    let fallbackReply = '';

    if (lower.includes('toc') || lower.includes('theory of computation') || lower.includes('weak')) {
      fallbackReply = `### Analysis & Action Plan for Theory of Computation (BCS502)
Based on your internal assessment analytics, TOC is currently your primary academic bottleneck:
1. **Focus Areas**: Concentrate on Finite Automata (DFA/NFA conversions), Regular Expressions, and CFG Simplification. These carry 40%+ marks in VTU Module 1 & 2.
2. **Daily Practice**: Spend 30 minutes solving 2 state transition diagrams daily. TOC is a mathematical subject, not pure theory!
3. **Recommended Resource**: Watch the NPTEL Theory of Computation series by IIT Kharagpur or Gate Smashers TOC playlist.
4. **Target for IA 3**: Aim to score at least 22/30 to elevate your overall subject percentage above 70%.`;
    } else if (lower.includes('ia') || lower.includes('marks') || lower.includes('improve')) {
      fallbackReply = `### Internal Assessment (IA) Optimization Strategy
Here is how to maximize your score in the upcoming IA:
- **Analyze Previous Question Papers**: VTU internal tests typically adapt 80% of questions from standard unit review banks.
- **Master Diagrams & Schematics**: In subjects like Computer Networks and Software Engineering, clean block diagrams and protocol sequences earn high partial marks even for brief descriptions.
- **Time Allocation**: Devote 60% of your prep time to your lowest-scoring subject (${studentContext?.weakestSubject || 'Theory of Computation'}) to minimize overall academic risk.`;
    } else if (lower.includes('career') || lower.includes('ai') || lower.includes('job') || lower.includes('skills')) {
      fallbackReply = `### AI Era Career Pathway: Becoming Industry-Ready
Your profile indicates a strong affinity for AI & Machine Learning:
- **Current Advantage**: High scores in foundational programming and algorithms.
- **Top 3 Skill Gaps to Close**:
  1. **Deep Learning Frameworks**: PyTorch or TensorFlow for neural network architectures.
  2. **Production MLOps**: Packaging models into REST APIs using FastAPI and containerizing with Docker.
  3. **SQL & Data Warehousing**: Query optimization and data pipeline design.
- **Recommended Milestone**: Build and deploy one end-to-end Machine Learning web application on GitHub with an interactive demo and clean README!`;
    } else if (lower.includes('30-day') || lower.includes('plan') || lower.includes('schedule')) {
      fallbackReply = `### 30-Day Personalized Academic & Career Roadmap
- **Week 1 (Diagnostic)**: Revisit core concepts of ${studentContext?.weakestSubject || 'Theory of Computation'}; solve past 3 years IA questions.
- **Week 2 (Core Bridge)**: Build 2 hands-on coding exercises in Python and Data Structures; complete Module 3 of weak subjects.
- **Week 3 (Applied Engineering)**: Develop a mini-project showcasing your primary career interest; take a full timed mock IA test.
- **Week 4 (Placement & Exam Prep)**: Rapid syllabus revision; refine resume with completed skill badges and GitHub links.`;
    } else {
      fallbackReply = `### Academic Insight for ${studentContext?.name || 'Student'} (${studentContext?.usn || 'VTU Candidate'})
Your current projected SGPA is **${studentContext?.predictedSgpa || '8.2'}** with a **${studentContext?.riskLevel || 'Low'} Risk** academic status.
- **Key Strength**: ${studentContext?.bestSubject || 'Artificial Intelligence'}
- **Focus Area**: ${studentContext?.weakestSubject || 'Theory of Computation'}
- **Recommendation**: Maintain your current assessment momentum. For technical career readiness, continue bridging missing skills in your target career domain. Feel free to ask about specific subjects, learning plans, or placement preparation!`;
    }

    return res.json({ reply: fallbackReply, source: 'advisor_engine' });
  } catch (error: any) {
    console.error('AI chat endpoint error:', error);
    res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Vite dev server mounting or static production serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduPredict AI server running at http://localhost:${PORT}`);
  });
}

startServer();
