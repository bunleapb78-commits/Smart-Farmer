import React, { useRef, useState } from "react";
import { 
  Upload, 
  FileText, 
  Loader2, 
  CheckCircle2, 
  X, 
  Sparkles, 
  PlusCircle, 
  Trash2, 
  ClipboardPaste,
  HelpCircle
} from "lucide-react";
import { MeetingAgenda, Language } from "../types";
import { translations } from "../translations";

interface UploadPanelProps {
  onAgendaGenerated: (agenda: MeetingAgenda) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
  lang: Language;
  t: (key: keyof typeof translations['en']) => string;
}

export default function UploadPanel({ onAgendaGenerated, isLoading, setIsLoading, lang, t }: UploadPanelProps) {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>("");
  const [textContent, setTextContent] = useState<string>("");
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processText = (text: string, name: string) => {
    if (!text.trim()) {
      setError("The file appears to be empty.");
      return;
    }
    setTextContent(text);
    setFileName(name);
    setSuccess(true);
    setError("");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();

      // Read plaintext files
      if (file.type.startsWith("text/") || 
          file.name.endsWith(".md") || 
          file.name.endsWith(".json") || 
          file.name.endsWith(".csv") ||
          file.name.endsWith(".tsv") ||
          file.name.endsWith(".xml")) {
        reader.onload = (event) => {
          const text = event.target?.result as string;
          processText(text, file.name);
        };
        reader.readAsText(file);
      } else {
        setError("Please drop a readable text file (.txt, .md, .csv, etc.) or paste its content manually below.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        processText(text, file.name);
      };
      reader.readAsText(file);
    }
  };

  const handleClearFile = () => {
    setFileName("");
    setTextContent("");
    setSuccess(false);
    setError("");
  };

  const sampleAgendas = [
    {
      label: "Crop Planting Schedule",
      content: "Spring Planting Plan. Key members: Sarah Lin (Farm Manager), Alex Chen (Lead Agronomist), Maria Torres (Field Supervisor). We need to discuss the planting requirements for Corn and Soybeans, align on equipment, establish milestone targets (Soil Prep by April 1, Planting Finish by May 15), and resolve labor scheduling."
    },
    {
      label: "Harvest Review Session",
      content: "Autumn Harvest Review. Attendees: Robert Cole (Ops Lead), Emily Watson (Supply Chain), David Kim (Logistics Manager). Agenda points to plan: Yield performance review (Robert - 15m), Storage capacity assessment (Emily - 20m), Equipment maintenance strategy for winter (David - 15m)."
    }
  ];

  const triggerGenerate = async () => {
    if (!textContent.trim()) {
      setError("Please write, paste, or upload source farm documents first.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate-agenda", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ textContent, customPrompt })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData?.error || "Generation request failed");
      }

      const agenda: any = await res.json();
      
      // Map generated items with unique random clientside IDs to support edits
      const formattedStakeholders = (agenda.stakeholders || []).map((s, idx) => ({
        id: `stakeholder-${idx}-${Math.random().toString(36).substr(2, 4)}`,
        name: s.name,
        role: s.role
      }));

      const formattedTopics = (agenda.topics || []).map((t, idx) => ({
        id: `topic-${idx}-${Math.random().toString(36).substr(2, 4)}`,
        title: t.title,
        duration: Number(t.duration) || 10,
        owner: t.owner || (formattedStakeholders[0]?.name || "Unassigned"),
        description: t.description || ""
      }));

      onAgendaGenerated({
        title: agenda.title || agenda.suggestedTitle || "Generated Farm Task Schedule",
        duration: Number(agenda.duration || agenda.suggestedDuration) || formattedTopics.reduce((acc, t) => acc + t.duration, 0),
        stakeholders: formattedStakeholders,
        topics: formattedTopics
      });
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected error occurred while parsing. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="upload-panel-container" className="flex flex-col gap-5 h-full overflow-y-auto">
      <div>
        <h2 id="upload-panel-title" className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
          <Upload className="w-5 h-5 text-emerald-400" />
          {t('uploadTitle')}
        </h2>
        <p id="upload-panel-subtitle" className="text-xs text-slate-400 mt-1">
          {t('uploadSubtitle')}
        </p>
      </div>

      {/* Drag & Drop File Zone */}
      <div
        id="drag-file-zone"
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-5 text-center transition-all ${
          dragActive 
            ? "border-emerald-500 bg-emerald-500/10 scale-[0.99]" 
            : "border-slate-700 hover:border-slate-600 bg-white/5"
        }`}
      >
        <input
          type="file"
          id="file-upload-input"
          className="hidden"
          accept=".txt,.md,.json,.csv,.tsv,.xml"
          onChange={handleFileChange}
        />
        
        {!fileName ? (
          <label htmlFor="file-upload-input" className="cursor-pointer flex flex-col items-center gap-2">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-full">
              <Upload className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-300 font-medium">
              Drag file here or <span className="text-emerald-400 underline">browse</span>
            </span>
            <span className="text-[10px] text-slate-500">
              Supports .txt, .md, .csv, .json (max 15MB)
            </span>
          </label>
        ) : (
          <div className="flex items-center justify-between bg-slate-900/50 p-2.5 rounded-lg border border-slate-700 text-left">
            <div className="flex items-center gap-2 overflow-hidden mr-2">
              <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-xs font-semibold text-slate-200 truncate">{fileName}</span>
            </div>
            <button
              onClick={handleClearFile}
              className="p-1 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-md transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Manual Content Area */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
          <span>Manual Input or Copied Document Notes</span>
          {textContent && (
            <button
              onClick={() => setTextContent("")}
              className="text-[10px] text-red-400 hover:text-red-300 hover:underline font-normal"
            >
              {t('clearText')}
            </button>
          )}
        </label>
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={5}
            className="w-full text-xs p-3 rounded-lg border border-slate-700 bg-white/5 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder-slate-500 text-slate-100 font-sans resize-none transition"
            placeholder="No files? Just copy and paste the email chain, raw minutes, or chat transcripts here..."
            value={textContent}
            onChange={(e) => {
              setTextContent(e.target.value);
              if (e.target.value && !fileName) {
                setFileName("copied-text.txt");
                setSuccess(true);
              }
            }}
          />
          {!textContent && (
            <div className="absolute right-2 bottom-2">
              <button 
                onClick={async () => {
                  try {
                    const text = await navigator.clipboard.readText();
                    if(text) {
                      setTextContent(text);
                      setFileName("clipboard-text.txt");
                      setSuccess(true);
                    }
                  } catch (e) {
                    // Clipboard API sandbox blocks maybe, let them type
                  }
                }}
                className="p-1 text-[10px] bg-slate-800 border border-slate-700 rounded text-slate-300 hover:bg-slate-700 flex items-center gap-1 active:scale-95 transition"
                title="Paste from system clipboard"
              >
                <ClipboardPaste className="w-3 h-3" />
                {t('paste')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preset Suggestions for Fast Play */}
      {!textContent && (
        <div className="bg-white/5 p-3 rounded-lg border border-slate-700">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">
            {t('needSample')}
          </span>
          <div className="flex flex-col gap-2">
            {sampleAgendas.map((item, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setTextContent(item.content);
                  setFileName(`${item.label.toLowerCase().replace(/\s+/g, "-")}.txt`);
                  setSuccess(true);
                }}
                className="w-full text-left text-[11px] p-2 hover:bg-emerald-500/10 hover:text-emerald-300 border border-slate-700 hover:border-emerald-500/50 rounded-md bg-white/5 transition truncate font-medium text-slate-400"
              >
                📝 {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Framing / Facilitator Guidelines Options */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          {t('aiFraming')} <span className="text-[10px] font-normal text-slate-500">(Optional)</span>
        </label>
        <input
          type="text"
          className="w-full text-xs px-3 py-2 rounded-lg border border-slate-700 bg-white/5 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder-slate-500 text-slate-100 transition"
          placeholder={t('framingPlaceholder')}
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
        />
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-lg text-xs font-medium leading-relaxed">
          ⚠️ {error}
        </div>
      )}

      {/* Action Trigger Button */}
      <button
        onClick={triggerGenerate}
        disabled={isLoading || !textContent.trim()}
        className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/30 ${
          isLoading
            ? "bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700"
            : textContent.trim()
              ? "bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-[0.98]"
              : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
            {t('parsing')}
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-white fill-white/10" />
            {t('generateAgenda')}
          </>
        )}
      </button>

      {/* Instructions card */}
      <div className="mt-auto bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-[11px] leading-relaxed text-emerald-100/70">
        <div className="flex gap-1.5">
          <HelpCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-emerald-200 mb-0.5">{t('howItWorks')}</span>
            Gemini reads your loaded document or notes, extracts roles into <strong className="text-white font-semibold">Stakeholders</strong>, breaks discussions down to individual sequential slots, and drafts a chronological <strong className="text-white font-semibold">Timeline block</strong> in the center. Use the advisor on the right to critique it!
          </div>
        </div>
      </div>
    </div>
  );
}
