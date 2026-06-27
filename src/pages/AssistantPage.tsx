/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Sparkles, User, HelpCircle, Bot, AlertCircle } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export default function AssistantPage() {
  const { currentEmployee, activeRole, dbState } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: `Welcome to PeopleDesk AI virtual assistant! I am here to help you review holiday calendars, leave balances, bank records, and general HR policies. Ask me anything!` }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      // Formulate employeeContext payload securely
      const empContext = currentEmployee ? {
        fullName: `${currentEmployee.firstName} ${currentEmployee.lastName}`,
        employeeId: currentEmployee.employeeId,
        designation: currentEmployee.designation,
        joiningDate: currentEmployee.joiningDate,
        basicSalary: currentEmployee.basicSalary,
        bankName: currentEmployee.bankName,
        bankAccount: currentEmployee.bankAccount,
        leaveBalance: {
          annual: 15,
          casual: 11,
          sick: 8
        }
      } : null;

      const res = await fetch('/api/gemini/hr-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          chatHistory: messages,
          employeeContext: empContext
        })
      });

      const data = await res.json();
      if (data.text) {
        setMessages(prev => [...prev, { role: 'model', text: data.text }]);
      } else if (data.error) {
        setMessages(prev => [...prev, { role: 'model', text: `Error: ${data.error}` }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', text: 'Error: Failed to fetch response from Gemini virtual agent.' }]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    "What is my bank account number on file?",
    "When is Easter and Labour Day?",
    "How much annual leave do I have left?"
  ];

  const handleSampleClick = (prompt: string) => {
    setInputText(prompt);
  };

  return (
    <div id="ai_assistant_module" className="h-[78vh] flex flex-col md:flex-row gap-6 text-xs">
      {/* Left Chat Frame */}
      <div className="flex-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-sm">
        {/* Chat header */}
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/20 flex justify-between items-center shrink-0">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 rounded-lg">
              <Bot className="h-4 w-4" />
            </span>
            <div>
              <h4 className="font-bold text-gray-800 dark:text-slate-200 font-display">Virtual Assistant Desk</h4>
              <p className="text-[10px] text-emerald-500 font-bold uppercase mt-0.5">● Connected to Gemini 3.5</p>
            </div>
          </div>
        </div>

        {/* Conversation Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 font-medium text-gray-700 dark:text-slate-300">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex items-start space-x-2.5 max-w-[85%] ${m.role === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : ''}`}>
              <div className={`p-1.5 rounded-full shrink-0 ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300'}`}>
                {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </div>
              
              <div className={`p-3 rounded-2xl leading-relaxed text-[11px] whitespace-pre-wrap shadow-sm ${
                m.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-gray-50 dark:bg-slate-850 border border-gray-100 dark:border-slate-800/60 text-gray-800 dark:text-slate-200 rounded-tl-none'
              }`}>
                {m.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-start space-x-2.5 max-w-[85%]">
              <div className="p-1.5 rounded-full shrink-0 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300">
                <Bot className="h-3.5 w-3.5" />
              </div>
              <div className="p-3 bg-gray-50 dark:bg-slate-850 border border-gray-100 dark:border-slate-800 rounded-2xl rounded-tl-none flex items-center space-x-1">
                <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat input form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/25 flex gap-2 shrink-0">
          <input
            id="assistant_chat_input_field"
            type="text"
            required
            placeholder={currentEmployee ? `Ask me about leave balances, salary on file, routing IFS, holidays...` : `Log in with an employee account for secure personalized help...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-2 text-xs border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500 text-gray-850 dark:text-slate-100"
          />
          <button
            id="btn_send_assistant_msg"
            type="submit"
            disabled={loading}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md smooth-transition flex items-center justify-center shrink-0 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Right Guide Panel */}
      <div className="w-full md:w-64 space-y-4 shrink-0 flex flex-col justify-between md:h-full">
        <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h4 className="font-bold text-gray-800 dark:text-slate-200 flex items-center space-x-1">
            <HelpCircle className="h-4 w-4 text-blue-500" />
            <span>Frequent Employee Queries</span>
          </h4>
          <p className="text-[10px] text-gray-400">Click a sample prompt below to ask your smart human resource virtual companion:</p>
          
          <div className="space-y-2">
            {samplePrompts.map(p => (
              <button
                key={p}
                onClick={() => handleSampleClick(p)}
                className="w-full text-left p-2.5 border border-gray-100 dark:border-slate-800 hover:bg-blue-50/50 dark:hover:bg-slate-800/30 text-[10px] font-semibold text-gray-600 dark:text-slate-300 rounded-xl transition-all leading-normal"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {currentEmployee ? (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 p-4 rounded-xl flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-emerald-800 dark:text-emerald-400">Context active</p>
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 leading-normal mt-0.5">
                Answers regarding salary brackets, holidays, routing, and balances are personalized to <strong>{currentEmployee.firstName}'s</strong> profile.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900 p-4 rounded-xl flex items-start space-x-2">
            <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-800 dark:text-amber-400">Guest mode active</p>
              <p className="text-[10px] text-amber-600 dark:text-amber-400 leading-normal mt-0.5">
                Anonymous state active. Log in with a demo employee account from the header to enable personalized contextual replies.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
