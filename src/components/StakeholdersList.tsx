import React, { useState } from "react";
import { Plus, Trash2, Edit2, Check, X, Users, Briefcase, UserPlus } from "lucide-react";
import { Stakeholder, Language } from "../types";
import { translations } from "../translations";

interface StakeholdersListProps {
  stakeholders: Stakeholder[];
  onAdd: (stakeholder: Omit<Stakeholder, "id">) => void;
  onUpdate: (id: string, updated: Omit<Stakeholder, "id">) => void;
  onRemove: (id: string) => void;
  lang: Language;
  t: (key: keyof typeof translations['en']) => string;
}

export default function StakeholdersList({ stakeholders, onAdd, onUpdate, onRemove, t }: StakeholdersListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("");
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAdd({
      name: newName.trim(),
      role: newRole.trim() || t('participant')
    });
    setNewName("");
    setNewRole("");
    setIsAdding(false);
  };

  const startEdit = (st: Stakeholder) => {
    setEditingId(st.id);
    setEditName(st.name);
    setEditRole(st.role);
  };

  const saveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdate(id, { name: editName.trim(), role: editRole.trim() });
    setEditingId(null);
  };

  // Generate simple matching clean colored avatars
  const getInitialsColor = (name: string) => {
    const colors = [
      "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
      "bg-sky-500/10 text-sky-300 border-sky-500/20",
      "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
      "bg-purple-500/10 text-purple-300 border-purple-500/20",
      "bg-amber-500/10 text-amber-300 border-amber-500/20",
      "bg-rose-500/10 text-rose-300 border-rose-500/20",
    ];
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return colors[sum % colors.length];
  };

  const getInitials = (name: string) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name[0].toUpperCase();
  };

  return (
    <div id="stakeholders-section" className="glass rounded-xl border p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{t('stakeholders')}</h3>
            <p className="text-[10px] text-slate-400">{t('stakeholdersSub')}</p>
          </div>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="text-xs bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-medium px-2 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {t('add')}
          </button>
        )}
      </div>

      {/* Add New Form */}
      {isAdding && (
        <form onSubmit={handleAddSubmit} className="mb-4 p-3 bg-white/5 border border-slate-700 rounded-lg">
          <span className="text-[10px] uppercase font-bold text-slate-500 block mb-2">{t('newStakeholder')}</span>
          <div className="grid grid-cols-2 gap-2 mb-2">
            <input
              type="text"
              placeholder={t('namePlaceholder')}
              className="text-xs p-2 rounded border border-slate-700 bg-white/5 text-white outline-none focus:border-emerald-500 transition"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder={t('rolePlaceholder')}
              className="text-xs p-2 rounded border border-slate-700 bg-white/5 text-white outline-none focus:border-emerald-500 transition"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-slate-400 hover:bg-white/10 px-2 py-1 rounded"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-2.5 py-1 rounded shadow-sm"
            >
              {t('addMember')}
            </button>
          </div>
        </form>
      )}

      {/* Stakeholders Horizontal Badges / Flex Box */}
      {stakeholders.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-slate-700 rounded-lg bg-white/5">
          <p className="text-xs text-slate-500">{t('noStakeholders')}</p>
          <button
            onClick={() => setIsAdding(true)}
            className="text-[11px] text-emerald-400 hover:underline mt-1 font-semibold"
          >
            {t('addManually')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {stakeholders.map((st) => {
            const isEditing = editingId === st.id;
            return (
              <div
                key={st.id}
                className="group relative flex items-center justify-between p-2.5 rounded-xl border border-slate-700 bg-white/5 hover:bg-white/10 hover:border-emerald-500/50 hover:shadow-sm transition"
              >
                {isEditing ? (
                  <div className="flex flex-col gap-1.5 w-full mr-8">
                    <input
                      type="text"
                      className="text-xs p-1 rounded border border-slate-700 bg-white/5 text-white w-full font-bold outline-none"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      className="text-[10px] p-1 rounded border border-slate-700 bg-white/5 text-white w-full outline-none"
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      placeholder="Role"
                    />
                    <div className="flex gap-1 justify-end mt-1">
                      <button
                        onClick={() => setEditingId(null)}
                        className="p-1 hover:bg-slate-700 rounded text-slate-400"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => saveEdit(st.id)}
                        className="p-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded"
                        title="Save Changes"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs ${getInitialsColor(st.name)}`}>
                      {getInitials(st.name)}
                    </div>
                    <div className="overflow-hidden">
                      <span className="text-xs font-bold text-white block truncate">{st.name}</span>
                      <span className="text-[10px] text-slate-400 truncate block flex items-center gap-0.5">
                        <Briefcase className="w-2.5 h-2.5 flex-shrink-0" />
                        {st.role || t('participant')}
                      </span>
                    </div>
                  </div>
                )}

                {/* Hover actions */}
                {!isEditing && (
                  <div className="absolute right-2 top-2.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => startEdit(st)}
                      className="p-1 hover:bg-slate-100 hover:text-slate-600 text-slate-400 rounded transition"
                      title="Edit member"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onRemove(st.id)}
                      className="p-1 hover:bg-red-50 hover:text-red-500 text-slate-400 rounded transition"
                      title="Remove member"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
