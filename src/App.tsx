import React, { useState } from "react";
import { 
  Calendar, 
  Sparkles, 
  Download, 
  Trash2, 
  Smile, 
  FileCheck, 
  MapPin, 
  Clock, 
  MessageSquare,
  Users,
  Briefcase,
  Layers,
  HelpCircle
} from "lucide-react";
import UploadPanel from "./components/UploadPanel";
import StakeholdersList from "./components/StakeholdersList";
import TimelineView, { addMinutesToTimeString } from "./components/TimelineView";
import AdvisorChat from "./components/AdvisorChat";
import { MeetingAgenda, Stakeholder } from "./types";
import { translations } from "./translations";

export default function App() {
  const [lang, setLang] = useState<'en' | 'kh'>('kh');
  const [showRightSidebar, setShowRightSidebar] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [agenda, setAgenda] = useState<MeetingAgenda | null>(null);

  const t = (key: keyof typeof translations['en']) => translations[lang][key];

  const handleAgendaGenerated = (newAgenda: MeetingAgenda) => {
    setAgenda(newAgenda);
  };

  // Add individual stakeholder
  const handleAddStakeholder = (st: Omit<Stakeholder, "id">) => {
    const fresh: Stakeholder = {
      id: `stakeholder-${Date.now()}`,
      ...st
    };

    setAgenda((prev) => {
      if (!prev) {
        return {
          title: "New Board Alignment",
          duration: 30,
          stakeholders: [fresh],
          topics: []
        };
      }
      return {
        ...prev,
        stakeholders: [...prev.stakeholders, fresh]
      };
    });
  };

  // Update individual stakeholder
  const handleUpdateStakeholder = (id: string, updated: Omit<Stakeholder, "id">) => {
    setAgenda((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        stakeholders: prev.stakeholders.map((s) => (s.id === id ? { ...s, ...updated } : s))
      };
    });
  };

  // Remove individual stakeholder
  const handleRemoveStakeholder = (id: string) => {
    setAgenda((prev) => {
      if (!prev) return null;
      // Also reset any topics assigned to this user to "Unassigned"
      const target = prev.stakeholders.find((s) => s.id === id);
      const name = target ? target.name : "";
      
      const cleanedTopics = prev.topics.map((t) => {
        if (t.owner === name) {
          return { ...t, owner: "Unassigned" };
        }
        return t;
      });

      return {
        ...prev,
        stakeholders: prev.stakeholders.filter((s) => s.id !== id),
        topics: cleanedTopics
      };
    });
  };

  // Export Agenda text / copy code helper
  const handleDownloadMarkdown = () => {
    if (!agenda) return;

    // Generate beautifully grouped text representation of the meeting schedule
    let markdown = `# ${agenda.title}\n`;
    markdown += `*Estimated Total Duration:* ${agenda.duration} Minutes\n\n`;
    
    markdown += `## Stakeholders & Presenters:\n`;
    agenda.stakeholders.forEach((s) => {
      markdown += `- **${s.name}** (${s.role || "Participant"})\n`;
    });
    if (agenda.stakeholders.length === 0) markdown += `None registered.\n`;
    
    markdown += `\n## Timeline Agenda Segments:\n`;
    
    let cum = 0;
    agenda.topics.forEach((t, idx) => {
      const fromTime = addMinutesToTimeString("09:00", cum);
      cum += t.duration;
      const toTime = addMinutesToTimeString("09:00", cum);
      markdown += `### ${idx + 1}. [${fromTime} - ${toTime}] ${t.title} (${t.duration} min)\n`;
      markdown += `*Presenter:* **${t.owner || "Unassigned"}**\n`;
      if (t.description) {
        markdown += `*Objective:* ${t.description}\n`;
      }
      markdown += `\n`;
    });

    // Create virtual download file link
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${agenda.title.toLowerCase().replace(/\s+/g, "-")}-agenda.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearWholeState = () => {
    if (window.confirm("Are you sure you want to completely wipe the current workspace state?")) {
      setAgenda(null);
    }
  };

  return (
    <div id="application-root" className="min-h-screen text-slate-100 antialiased">
      
      {/* Top Main Navigation Banner */}
      <header id="application-header" className="glass border-b px-6 py-4 sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/10">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-md font-bold text-white tracking-tight flex items-center gap-1.5">
              {t('title')}
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                PRO Build
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">{t('description')}</p>
          </div>
        </div>

        {/* Global Toolbar and Download buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'en' ? 'kh' : 'en')}
            className="text-xs bg-slate-800 text-white font-bold py-2 px-3 rounded-lg"
          >
            {lang === 'en' ? 'KH 🇰🇭' : 'EN 🇬🇧'}
          </button>
          {agenda && (
            <>
              <button
                onClick={handleDownloadMarkdown}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-3.5 rounded-lg flex items-center gap-1.5 shadow-sm hover:shadow transition active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                {t('export')}
              </button>

              <button
                onClick={clearWholeState}
                className="text-xs bg-white/10 hover:bg-white/20 text-slate-200 font-semibold py-2 px-3.5 rounded-lg flex items-center gap-1.5 hover:text-white transition active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('clear')}
              </button>
            </>
          )}

          <button
            onClick={() => setShowRightSidebar(!showRightSidebar)}
            className={`text-xs font-semibold py-2 px-3 rounded-lg flex items-center gap-1.5 border transition ${
              showRightSidebar 
                ? "bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700" 
                : "glass text-slate-300 hover:text-white"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {t('toggleAdvisor')}
          </button>
        </div>
      </header>

      {/* Responsive Worksite Grid */}
      <div id="workspace-grid" className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
        
        {/* Leftmost panel: Document ingestion (col-span-3) */}
        <aside id="workspace-left-pane" className="glass md:col-span-3 border-r p-5 overflow-y-auto">
          <UploadPanel 
            onAgendaGenerated={handleAgendaGenerated} 
            isLoading={isLoading} 
            setIsLoading={setIsLoading}
            lang={lang}
            t={t}
          />
        </aside>

        {/* Center panel: Stakeholders & Sequence block (col-span-6 / col-span-9 depending on layout) */}
        <main 
          id="workspace-center-pane" 
          className={`p-6 overflow-y-auto ${
            showRightSidebar ? "md:col-span-6" : "md:col-span-9"
          } transition-all duration-300 flex flex-col gap-6`}
        >
          {agenda ? (
            <>
              {/* Stakeholder mapping section component */}
              <StakeholdersList 
                stakeholders={agenda.stakeholders} 
                onAdd={handleAddStakeholder}
                onUpdate={handleUpdateStakeholder}
                onRemove={handleRemoveStakeholder}
                lang={lang}
                t={t}
              />

              {/* Dynamic Timeline visualization + custom parameters */}
              <TimelineView 
                agenda={agenda}
                setAgenda={setAgenda}
                stakeholders={agenda.stakeholders}
                lang={lang}
              />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-xl mx-auto my-auto min-h-[400px]">
              <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mb-5 animate-pulse">
                <Layers className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-white tracking-tight">{t('noPlan')}</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {t('explain')}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mt-8">
                <div className="p-3.5 glass rounded-xl text-left">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Structuring
                  </div>
                  <span className="text-[11px] text-slate-400 leading-relaxed block">
                    Converts field notes & messy logs into sequential task lists instantly.
                  </span>
                </div>
                <div className="p-3.5 glass rounded-xl text-left">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    Interactive Seq
                  </div>
                  <span className="text-[11px] text-slate-400 leading-relaxed block">
                    Re-order field activities, alter duration, assign custom crew, and track total duration for tasks.
                  </span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Rightwards Advisor Chat panel (col-span-3) */}
        {showRightSidebar && (
          <aside id="workspace-right-pane" className="glass md:col-span-3 border-l p-5 overflow-y-auto">
            <AdvisorChat currentAgenda={agenda} lang={lang} t={t} />
          </aside>
        )}

      </div>

    </div>
  );
}
