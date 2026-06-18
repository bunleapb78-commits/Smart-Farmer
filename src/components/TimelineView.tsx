import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Clock, 
  User, 
  Eye, 
  FileEdit, 
  CalendarClock,
  Menu,
  ChevronDown,
  Info,
  X
} from "lucide-react";
import { Topic, Stakeholder, MeetingAgenda } from "../types";

interface TimelineViewProps {
  agenda: MeetingAgenda;
  setAgenda: React.Dispatch<React.SetStateAction<MeetingAgenda | null>>;
  stakeholders: Stakeholder[];
}

export function addMinutesToTimeString(startTime: string, minutes: number): string {
  const [hourStr, minStr] = startTime.split(":");
  let hours = parseInt(hourStr, 10) || 9;
  let mins = parseInt(minStr, 10) || 0;
  
  const totalMins = hours * 60 + mins + minutes;
  const newHours = Math.floor(totalMins / 60) % 24;
  const newMins = totalMins % 60;
  
  const ampm = newHours >= 12 ? "PM" : "AM";
  const displayHours = newHours % 12 || 12;
  const formattedHour = displayHours.toString().padStart(2, "0");
  const formattedMin = newMins.toString().padStart(2, "0");
  
  return `${formattedHour}:${formattedMin} ${ampm}`;
}

export default function TimelineView({ agenda, setAgenda, stakeholders }: TimelineViewProps) {
  const [startTime, setStartTime] = useState<string>("09:30");
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  // Form states for currently selected topic
  const [editTitle, setEditTitle] = useState("");
  const [editDuration, setEditDuration] = useState<number>(10);
  const [editOwner, setEditOwner] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const updateAgendaTitle = (newTitle: string) => {
    setAgenda((prev) => {
      if (!prev) return null;
      return { ...prev, title: newTitle };
    });
  };

  const handleSelectTopic = (topic: Topic) => {
    setSelectedTopicId(topic.id);
    setEditTitle(topic.title);
    setEditDuration(topic.duration);
    setEditOwner(topic.owner);
    setEditDesc(topic.description || "");
  };

  const handleUpdateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopicId) return;

    setAgenda((prev) => {
      if (!prev) return null;
      const updatedTopics = prev.topics.map((t) => {
        if (t.id === selectedTopicId) {
          return {
            ...t,
            title: editTitle,
            duration: Number(editDuration) || 5,
            owner: editOwner,
            description: editDesc
          };
        }
        return t;
      });

      const totalDuration = updatedTopics.reduce((acc, t) => acc + t.duration, 0);

      return {
        ...prev,
        topics: updatedTopics,
        duration: totalDuration
      };
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === agenda.topics.length - 1) return;
    setAgenda((prev) => {
      if (!prev) return null;
      const list = [...prev.topics];
      const temp = list[index];
      list[index] = list[index + 1];
      list[index + 1] = temp;
      return { ...prev, topics: list };
    });
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setAgenda((prev) => {
      if (!prev) return null;
      const list = [...prev.topics];
      const temp = list[index];
      list[index] = list[index - 1];
      list[index - 1] = temp;
      return { ...prev, topics: list };
    });
  };

  const handleDeleteTopic = (id: string) => {
    setAgenda((prev) => {
      if (!prev) return null;
      const filtered = prev.topics.filter((t) => t.id !== id);
      const totalDuration = filtered.reduce((acc, t) => acc + t.duration, 0);
      return {
        ...prev,
        topics: filtered,
        duration: totalDuration
      };
    });
    if (selectedTopicId === id) {
      setSelectedTopicId(null);
    }
  };

  const handleCreateTopic = () => {
    const defaultOwner = stakeholders[0]?.name || "Unassigned";
    const newTopic: Topic = {
      id: `topic-${Date.now()}`,
      title: "New Discussion Segment",
      duration: 15,
      owner: defaultOwner,
      description: "Enter topics objectives, outcomes, and materials here."
    };

    setAgenda((prev) => {
      if (!prev) {
        return {
          title: "New Custom Session",
          duration: 15,
          stakeholders: [],
          topics: [newTopic]
        };
      }
      const updatedTopics = [...prev.topics, newTopic];
      const totalDuration = updatedTopics.reduce((acc, t) => acc + t.duration, 0);
      return {
        ...prev,
        topics: updatedTopics,
        duration: totalDuration
      };
    });

    handleSelectTopic(newTopic);
  };

  // Compile sequential times starting from startTime
  let cumulativeMinutes = 0;
  const processedTopics = agenda.topics.map((topic, index) => {
    const start = addMinutesToTimeString(startTime, cumulativeMinutes);
    cumulativeMinutes += topic.duration;
    const end = addMinutesToTimeString(startTime, cumulativeMinutes);
    return {
      ...topic,
      startTimeFormatted: start,
      endTimeFormatted: end,
      index
    };
  });

  const totalTime = cumulativeMinutes;
  const selectedTopic = agenda.topics.find((t) => t.id === selectedTopicId);

  return (
    <div id="timeline-component" className="flex flex-col gap-6 h-full">
      
      {/* Compilation Title & Timing Configuration */}
      <div className="glass rounded-xl border p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <input
            type="text"
            className="w-full text-base font-bold text-white bg-transparent hover:bg-white/5 border border-transparent hover:border-slate-700 rounded px-2 py-1 outline-none focus:border-emerald-500 transition"
            value={agenda.title}
            onChange={(e) => updateAgendaTitle(e.target.value)}
            placeholder="Farm Plan Title"
          />
          <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 pl-2">
            <span>Dynamic Farming Timeline View</span>
            <span>•</span>
            <span className="font-semibold text-emerald-400">{agenda.topics.length} Segments</span>
          </div>
        </div>

        {/* Start Time Config */}
        <div className="flex items-center gap-2 glass p-2 rounded-xl flex-shrink-0 self-start md:self-auto">
          <CalendarClock className="w-4 h-4 text-slate-400" />
          <div className="flex flex-col">
            <span className="text-[9px] uppercase font-bold text-slate-500">Baseline Start</span>
            <input
              type="time"
              className="text-xs font-bold text-white bg-transparent outline-none cursor-pointer"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value || "09:00")}
            />
          </div>
        </div>
      </div>

      {/* Aggregate Statistics Header */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="glass rounded-xl p-3 border flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Sum Length</span>
            <span className="text-sm font-extrabold text-white">{totalTime} mins</span>
          </div>
        </div>

        <div className="glass rounded-xl p-3 border flex items-center gap-3">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <User className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Session End</span>
            <span className="text-sm font-extrabold text-white">
              {addMinutesToTimeString(startTime, totalTime)}
            </span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-emerald-600 rounded-xl p-3 border border-emerald-500 flex items-center justify-between shadow-lg shadow-emerald-900/20">
          <button
            onClick={handleCreateTopic}
            className="w-full text-xs font-semibold text-white py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 shadow-sm transition active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            Add Activity Slot
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
        
        {/* Timeline visualization column */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          {processedTopics.length === 0 ? (
            <div className="text-center py-16 glass rounded-2xl border border-dashed border-slate-700">
              <Clock className="w-10 h-10 text-slate-500 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-300">No Farm Plan Segments Available</p>
              <p className="text-xs text-slate-500 mt-1">Upload a plan document to parse or manually add activity slots using the creator above.</p>
            </div>
          ) : (
            <div className="relative pl-6 flex flex-col gap-4 border-l-2 border-slate-700 ml-4 py-2">
              {processedTopics.map((item, idx) => {
                const isSelected = selectedTopicId === item.id;
                
                return (
                  <div 
                    key={item.id} 
                    className="relative group transition-transform duration-200"
                  >
                    {/* Visual Node Pin */}
                    <div className={`absolute -left-[33px] top-4 w-4 h-4 rounded-full border-4 ${
                      isSelected 
                        ? "border-emerald-500 bg-white ring-4 ring-emerald-500/20" 
                        : "border-slate-600 bg-slate-900 group-hover:border-slate-500"
                    }`} />

                    {/* Timeline Node Block */}
                    <div
                      onClick={() => handleSelectTopic(item)}
                      className={`cursor-pointer rounded-xl p-4 border text-left transition-all ${
                        isSelected
                          ? "glass border-emerald-500/50 shadow-md"
                          : "glass border-slate-700 hover:border-slate-600"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        {/* Time stamp display */}
                        <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-emerald-400 tracking-tight">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{item.startTimeFormatted} - {item.endTimeFormatted}</span>
                          <span className="bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded text-[10px]">
                            {item.duration} Min
                          </span>
                        </div>

                        {/* Interactive up/down selectors */}
                        <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveUp(idx);
                            }}
                            disabled={idx === 0}
                            className="p-1 hover:bg-white/10 disabled:opacity-35 rounded text-slate-400"
                            title="Move topic up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveDown(idx);
                            }}
                            disabled={idx === agenda.topics.length - 1}
                            className="p-1 hover:bg-white/10 disabled:opacity-35 rounded text-slate-400"
                            title="Move topic down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Main Info */}
                      <h4 className="text-xs font-bold text-white mt-2 tracking-tight">
                        {item.title}
                      </h4>
                      {item.description && (
                        <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                          {item.description}
                        </p>
                      )}

                      {/* Leader/Presenter stamp */}
                      <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-700/50">
                        <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-300">
                          {item.owner ? item.owner[0].toUpperCase() : "?"}
                        </div>
                        <span className="text-[11px] text-slate-300 font-medium truncate">
                          Responsible: <strong className="font-semibold text-white">{item.owner || "Unassigned"}</strong>
                        </span>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTopic(item.id);
                          }}
                          className="ml-auto p-1 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition"
                          title="Delete this activity slot"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected topic editor panel */}
        <div className="lg:col-span-2">
          {selectedTopic ? (
            <div className="glass rounded-xl border border-emerald-500/30 p-5 shadow-sm sticky top-5">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700">
                <div className="flex items-center gap-2 text-emerald-400">
                  <FileEdit className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Inspect Farm Activity Slot</span>
                </div>
                <button
                  onClick={() => setSelectedTopicId(null)}
                  className="p-1 hover:bg-white/10 text-slate-400 hover:text-white rounded-md transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <form onSubmit={handleUpdateTopic} className="flex flex-col gap-4">
                {/* Segment Title Input */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Activity Slot Title</label>
                  <input
                    type="text"
                    className="text-xs p-2.5 rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:border-emerald-500 transition"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                  />
                </div>

                {/* Duration & Speaker Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase">Duration (mins)</label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      className="text-xs p-2.5 rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:border-emerald-500 transition"
                      value={editDuration}
                      onChange={(e) => setEditDuration(Number(e.target.value))}
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-slate-500 uppercase">Responsible Crew</label>
                    <select
                      className="text-xs p-2.5 rounded-lg border border-slate-700 bg-slate-900 text-white outline-none focus:border-emerald-500 transition cursor-pointer appearance-none"
                      value={editOwner}
                      onChange={(e) => setEditOwner(e.target.value)}
                    >
                      <option value="Unassigned">Unassigned</option>
                      {stakeholders.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name} ({s.role || "Participant"})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Broad Description text field */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase font-sans">Objective & Goals</label>
                  <textarea
                    rows={4}
                    className="text-xs p-2.5 rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:border-emerald-500 transition resize-none font-sans"
                    placeholder="Describe main talking points, objectives, or instructions for the presenter to align with details of notes..."
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                  />
                </div>

                {/* Submit application */}
                <button
                  type="submit"
                  className="w-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-lg shadow-md transition-colors flex items-center justify-center gap-1.5"
                >
                  Apply Structural Edits
                </button>
              </form>
            </div>
          ) : (
            <div className="glass rounded-xl p-5 border border-dashed border-slate-700 text-center sticky top-5 py-12">
              <Info className="w-7 h-7 text-slate-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-400">No Item Selected</p>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Click any agenda segment block in the timeline to edit parameters, allocate custom presenters, or alter durations.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
