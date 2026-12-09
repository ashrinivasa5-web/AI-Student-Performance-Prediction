import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Sparkles,
  Send,
  Bot,
  User,
  Trash2,
  Copy,
  Check,
  Brain,
  Lightbulb,
} from 'lucide-react';
import { ChatMessage, StudentProfile, PredictionResult, SubjectMarks } from '../types';
import { getStudentChatHistory, saveStudentChatHistory } from '../utils/storage';

interface AIAcademicAssistantProps {
  student: StudentProfile;
  prediction: PredictionResult;
  subjects: SubjectMarks[];
  targetCareer: string;
}

export const AIAcademicAssistant: React.FC<AIAcademicAssistantProps> = ({
  student,
  prediction,
  subjects,
  targetCareer,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const history = getStudentChatHistory(student.usn);
    if (history.length > 0) return history;
    return [
      {
        id: 'msg_welcome',
        sender: 'assistant',
        text: `Hello ${student.name} (${student.usn})! I am your EduPredict AI Academic & Career Advisor. I have reviewed your VTU semester performance, internal assessments, and career target (${targetCareer}).\n\nHow can I help you excel today? You can ask me about weak subjects, IA score optimization, industry skills, or a custom study schedule.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const cleanWeakSubject =
    prediction.weakestSubject && !prediction.weakestSubject.includes('N/A')
      ? prediction.weakestSubject.split('(')[0].trim()
      : 'Theory of Computation';

  const quickPrompts = [
    `Why am I weak in ${cleanWeakSubject} and how do I fix it?`,
    'How can I improve my IA marks before the next internal test?',
    `Which skills should I master next for an ${targetCareer} role?`,
    'Give me a focused 30-day study & project preparation plan.',
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const prompt = (textToSend || inputPrompt).trim();
    if (!prompt || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    saveStudentChatHistory(student.usn, newMessages);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: prompt,
          studentContext: {
            usn: student.usn,
            name: student.name,
            branch: student.branch,
            semester: student.semester,
            predictedSgpa: prediction.predictedSgpa,
            riskLevel: prediction.riskLevel,
            bestSubject: prediction.bestSubject,
            weakestSubject: prediction.weakestSubject,
            skills: 'Python, Machine Learning, Data Structures, SQL',
            interests: targetCareer,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to get AI advisor response');

      const data = await response.json();
      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'I analyzed your performance metrics. Maintain consistency in your assessments.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const updatedWithBot = [...newMessages, botMsg];
      setMessages(updatedWithBot);
      saveStudentChatHistory(student.usn, updatedWithBot);
    } catch (err: any) {
      const fallbackMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: `I've analyzed your academic profile. For your weakest subject (${prediction.weakestSubject}), I recommend daily 30-minute practice of core module diagrams and solved VTU past papers. Keep focusing on ${targetCareer} core competencies!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      const updatedWithFallback = [...newMessages, fallbackMsg];
      setMessages(updatedWithFallback);
      saveStudentChatHistory(student.usn, updatedWithFallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    const fresh: ChatMessage[] = [
      {
        id: 'msg_welcome_fresh',
        sender: 'assistant',
        text: `Chat cleared. Ask me any question about your VTU coursework or career goals!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
    setMessages(fresh);
    saveStudentChatHistory(student.usn, fresh);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white">AI Academic & Career Advisor</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Context-aware mentoring powered by Gemini & EduPredict ML Engine for VTU Engineering Students
          </p>
        </div>

        <button
          onClick={handleClearChat}
          className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 transition-all self-start sm:self-auto"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
          <span>Recommended Queries for your Profile:</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((qp, qpIdx) => (
            <button
              key={qpIdx}
              onClick={() => handleSendMessage(qp)}
              className="px-3 py-1.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 text-slate-200 text-xs font-medium transition-all text-left"
            >
              "{qp}"
            </button>
          ))}
        </div>
      </div>

      {/* Chat Container */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden flex flex-col h-[520px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map(msg => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 text-xs ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shrink-0 shadow-md">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-1.5 relative group ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-500/20'
                      : 'bg-slate-800/80 text-slate-200 border border-slate-700/80 rounded-tl-none shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-[10px] opacity-70">
                    <span className="font-semibold">{isUser ? student.name : 'EduPredict Advisor'}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  <div className="whitespace-pre-line leading-relaxed text-xs sm:text-[13px]">
                    {msg.text}
                  </div>

                  {!isUser && (
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded bg-slate-700/60 text-slate-300 hover:text-white transition-opacity"
                      title="Copy advice"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>

                {isUser && (
                  <div
                    className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-md"
                    style={{ backgroundColor: student.avatarColor || '#4f46e5' }}
                  >
                    {student.name.charAt(0)}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 text-xs justify-start items-center">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center text-white shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 rounded-tl-none flex items-center gap-2 text-slate-400">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                <span>EduPredict AI Advisor is analyzing your query...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 bg-slate-900 border-t border-slate-800">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputPrompt}
              onChange={e => setInputPrompt(e.target.value)}
              placeholder="Ask about your syllabus, weak subjects, exam strategies, or AI careers..."
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputPrompt.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-500/20 disabled:opacity-50 transition-all shrink-0"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
