import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MockPlatformApi } from '../../services/mockApi';
import { CopilotMessage } from '../../types';
import { Bot, X, Send, Sparkles, BookOpen } from 'lucide-react';

export const CopilotDrawer: React.FC = () => {
  const { isCopilotOpen, setIsCopilotOpen, role, selectedApplicationId, t } = useApp();
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'init-1',
      sender: 'copilot',
      text: role === 'APPLICANT' 
        ? "Hello! I am your Applicant Copilot. Ask me about document checklists, scheme eligibility, or tracking your application."
        : role === 'DEPARTMENT_ADMINISTRATOR'
        ? "Welcome! I am your Admin Copilot. Ask me operational queries like 'Show top rejected districts' or 'Model override rate statistics'."
        : "Greetings! I am your Reviewer Copilot. Ask me to explain score rationale, discover similar past cases, or summarize document anomalies.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isCopilotOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: CopilotMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);

    try {
      const responseMsg = await MockPlatformApi.queryCopilot(role, currentInput, selectedApplicationId || undefined);
      setMessages(prev => [...prev, responseMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const getCopilotTitle = () => {
    if (role === 'APPLICANT') return 'Applicant Copilot (FR-016)';
    if (role === 'DEPARTMENT_ADMINISTRATOR') return 'Admin Copilot (FR-018)';
    return 'Reviewer Copilot (FR-017)';
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 z-50 bg-white border-l border-emerald-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-emerald-100 flex items-center justify-between bg-emerald-50">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 font-heading">{getCopilotTitle()}</h3>
            <p className="text-[10px] text-emerald-700 font-semibold">Conversational AI Assistant</p>
          </div>
        </div>
        <button onClick={() => setIsCopilotOpen(false)} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Suggested Quick Prompts */}
      <div className="p-3 bg-emerald-50/50 border-b border-emerald-100 flex gap-2 overflow-x-auto text-[10px]">
        {role === 'APPLICANT' ? (
          <>
            <button onClick={() => setInput("What documents are required?")} className="px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 font-medium">
              📋 Document Checklist
            </button>
            <button onClick={() => setInput("Track my application.")} className="px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 font-medium">
              🔍 Track Application
            </button>
          </>
        ) : role === 'DEPARTMENT_ADMINISTRATOR' ? (
          <>
            <button onClick={() => setInput("Show top rejected districts.")} className="px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 font-medium">
              📊 Top Rejected Districts
            </button>
            <button onClick={() => setInput("Check model agreement rate.")} className="px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 font-medium">
              🤖 Agreement Rate
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setInput("Why was this score assigned?")} className="px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 font-medium">
              💡 Score Rationale
            </button>
            <button onClick={() => setInput("Discover similar cases.")} className="px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100 shrink-0 font-medium">
              🔗 Similar Cases
            </button>
          </>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
        {messages.map(m => (
          <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-xs space-y-1 ${
              m.sender === 'user'
                ? 'bg-emerald-600 text-white font-bold rounded-br-none shadow-sm'
                : 'bg-white border border-emerald-200 text-slate-800 rounded-bl-none shadow-sm font-medium'
            }`}>
              <p className="whitespace-pre-line">{m.text}</p>

              {m.references && m.references.length > 0 && (
                <div className="pt-2 mt-2 border-t border-emerald-100 text-[10px] text-emerald-700 font-semibold space-y-0.5">
                  <div className="font-bold uppercase tracking-wider text-[9px] text-slate-500">Context Source:</div>
                  {m.references.map((ref, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                      <BookOpen className="w-3 h-3 text-emerald-600" /> {ref}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <span className="text-[9px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-white border border-emerald-200 text-xs text-slate-600 w-fit animate-pulse font-medium shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> AI Copilot is thinking...
          </div>
        )}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} className="p-3 border-t border-emerald-100 bg-white flex items-center gap-2">
        <input
          type="text"
          placeholder={t('copilotPlaceholder')}
          value={input}
          onChange={e => setInput(e.target.value)}
          className="flex-1 p-2.5 rounded-xl glass-input text-xs border-emerald-200"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
