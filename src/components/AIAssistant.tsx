/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, Loader2, ArrowRight } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

interface AIAssistantProps {
  token: string | null;
}

export default function AIAssistant({ token }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Halo! Saya adalah Asisten AI GenBI Connect. Saya siap membantu Anda dalam merancang program kerja, mendiskusikan edukasi tentang rupiah (CBP), QRIS digital, materi kebanksentralan, atau tips kepemimpinan di organisasi GenBI.\n\nAda yang ingin Anda tanyakan hari ini?',
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    'Bagaimana sosialisasi CBP Rupiah?',
    'Ide proker kewirausahaan GenBI',
    'Arti peran GenBI sebagai Change Agent',
    'Tips manajemen kepengurusan'
  ];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputVal('');
    setIsTyping(true);

    try {
      // Map message history to required model schema structure
      const historyPayload = messages.filter(m => m.id !== 'welcome').map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt: textToSend,
          history: historyPayload
        })
      });

      const data = await res.json();
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.reply || 'Maaf, saya tidak memperoleh respon. Silakan coba sesaat lagi.',
        timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (e) {
      console.error(e);
      const errMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Maaf, sambungan terputus. Pastikan koneksi server Anda aktif.',
        timestamp: new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[calc(100vh-13rem)] shadow-2xl relative overflow-hidden">
      
      {/* Glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Info */}
      <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center">
              Asisten Virtual GenBI
              <span className="ml-2 inline-flex items-center rounded bg-amber-550/10 px-1.5 py-0.5 text-[9px] font-mono text-amber-400 font-bold border border-amber-500/20">
                ★ ONLINE
              </span>
            </h3>
            <p className="text-xs text-slate-400">Model Gemini 3.5 AI Terpadu</p>
          </div>
        </div>
      </div>

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-slate-800 bg-slate-950/20">
        {messages.map((m) => (
          <div 
            key={m.id} 
            className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex space-x-3 max-w-[85%] ${m.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              
              {/* Profile Bubble */}
              <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center shrink-0 border ${
                m.sender === 'user' 
                  ? 'bg-amber-550/15 border-amber-500/20 text-amber-400' 
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}>
                {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Chat Text Card */}
              <div>
                <div className={`px-4 py-3 rounded-2xl whitespace-pre-line text-sm leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-amber-500 text-slate-955 rounded-tr-none font-medium'
                    : 'bg-slate-800 text-slate-200 border border-slate-750 rounded-tl-none font-normal shadow-md'
                }`}>
                  {m.text}
                </div>
                <span className="block text-[9px] text-slate-500 mt-1 font-mono tracking-wide px-1">
                  {m.timestamp}
                </span>
              </div>

            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="flex space-x-3 max-w-[85%]">
              <div className="w-8.5 h-8.5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-800 border border-slate-750 px-4 py-3 rounded-2xl rounded-tl-none flex items-center space-x-2 text-slate-400 text-sm">
                <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
                <span>Asisten sedang merumuskan gagasan...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggested Input Chips & Main Entry Bar */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 shrink-0">
        
        {/* Suggestion tags */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {suggestedQuestions.map((q) => (
            <button
              id={`suggested-chip-${q.toLowerCase().replace(/\s+/g, '-')}`}
              key={q}
              onClick={() => handleSend(q)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 hover:border-amber-500/40 hover:bg-amber-500/5 hover:text-amber-400 transition-all font-medium flex items-center space-x-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>{q}</span>
              <ArrowRight className="w-2.5 h-2.5 text-slate-500" />
            </button>
          ))}
        </div>

        {/* Input field */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(inputVal); }}
          className="flex space-x-2"
        >
          <input
            id="ai-chat-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Tanyakan proker, tips leadership, atau apa itu CBP Rupiah..."
            className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-slate-600"
          />
          <button
            id="ai-chat-send"
            type="submit"
            disabled={!inputVal.trim() || isTyping}
            className="px-3.5 py-2 rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 transition-all disabled:opacity-40 disabled:hover:bg-amber-500 shadow-md flex items-center justify-center cursor-pointer"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
