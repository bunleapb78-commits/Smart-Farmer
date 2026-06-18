import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Loader2, Sparkles, RefreshCw, AlertCircle, HelpCircle } from "lucide-react";
import { ChatMessage, MeetingAgenda, Language } from "../types";
import { translations } from "../translations";

interface AdvisorChatProps {
  currentAgenda: MeetingAgenda | null;
  lang: Language;
  t: (key: keyof typeof translations['en']) => string;
}

export default function AdvisorChat({ currentAgenda, lang, t }: AdvisorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: t('welcomeMsg'),
      timestamp: new Date()
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorStr, setErrorStr] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = (customText || inputVal).trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsLoading(true);
    setErrorStr("");

    try {
      const chatPayload = {
        messages: [...messages, userMsg].map(m => ({
          role: m.role,
          content: m.content
        })),
        currentAgenda: currentAgenda ? {
          title: currentAgenda.title,
          duration: currentAgenda.duration,
          stakeholders: currentAgenda.stakeholders,
          topics: currentAgenda.topics
        } : null
      };

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(chatPayload)
      });

      if (!response.ok) {
        throw new Error("Chat endpoint offline or returned an error");
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        role: "assistant",
        content: data.content || "I apologize, I didn't get that. Let's try again.",
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorStr(err?.message || "Failed to communicate with AI Advisor.");
    } finally {
      setIsLoading(false);
    }
  };

  const starterQuestions = [
    "Critique my farming task priorities.",
    "Propose a timeline check for harvest.",
    "Suggest activity duration adjustments.",
  ];

  const clearHistory = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content: t('resetMsg'),
        timestamp: new Date()
      }
    ]);
    setErrorStr("");
  };

  return (
    <div id="ai-advisor-container" className="glass rounded-xl border p-0 shadow-sm flex flex-col h-full overflow-hidden">
      
      {/* Header element */}
      <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-900/50">
        <div className="flex items-center gap-2">
          <div className="p-1 text-emerald-400 bg-emerald-500/10 rounded-lg">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-wider uppercase text-white">{t('farmCopilot')}</h3>
            <span className="text-[9px] text-slate-400 block">{t('multiturnAssistant')}</span>
          </div>
        </div>

        <button
          onClick={clearHistory}
          className="p-1.5 hover:bg-white/10 text-slate-400 hover:text-white rounded-md transition"
          title={t('resetHistoryTitle')}
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages bubble body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-[250px]">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                isUser ? "self-end items-end" : "self-start items-start"
              }`}
            >
              <div
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  isUser
                    ? "bg-emerald-600/20 text-emerald-100 rounded-tr-none border border-emerald-500/20"
                    : "bg-white/5 text-slate-200 rounded-tl-none border border-slate-700"
                }`}
              >
                {/* Safe multi-paragraph lines formatting with bullets detection */}
                <div className="space-y-1.5 whitespace-pre-wrap font-sans">
                  {msg.content}
                </div>
              </div>
              <span className="text-[9px] text-slate-500 mt-1 px-1">
                {isUser ? t('you') : t('advisor')} • {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}

        {isLoading && (
          <div className="self-start flex items-center gap-2 bg-white/5 border border-slate-700 p-3 rounded-2xl rounded-tl-none text-xs text-slate-300">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
            <span>{t('advisoryAdvice')}</span>
          </div>
        )}

        {errorStr && (
          <div className="p-2.5 bg-red-900/20 text-red-300 text-xs rounded-lg border border-red-500/20 flex items-start gap-1.5">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">{t('error')}:</span> {errorStr}
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested initial queries */}
      {messages.length <= 2 && (
        <div className="p-3 bg-white/5 border-t border-slate-700">
          <span className="text-[9px] uppercase font-bold text-slate-400 flex items-center gap-1 mb-2">
            <Sparkles className="w-3 h-3 text-emerald-500" /> Quick Ask ideas
          </span>
          <div className="flex flex-col gap-1.5">
            {starterQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(undefined, q)}
                className="text-left text-[11px] p-1.5 bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-300 rounded-lg border border-slate-700 hover:border-emerald-500/50 transition truncate font-medium text-slate-400"
              >
                💡 {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat bottom forms */}
      <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-700 bg-white/5 flex gap-2">
        <input
          type="text"
          className="flex-1 text-xs px-3 py-2 border border-slate-700 bg-white/5 rounded-lg outline-none focus:border-emerald-500 transition text-white placeholder-slate-500"
          placeholder="Ask copilot to adjust timing/stages..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          disabled={isLoading}
        />
        <button
          type="submit"
          className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm font-semibold transition active:scale-95 disabled:opacity-40 disabled:hover:bg-emerald-600"
          disabled={!inputVal.trim() || isLoading}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
}
