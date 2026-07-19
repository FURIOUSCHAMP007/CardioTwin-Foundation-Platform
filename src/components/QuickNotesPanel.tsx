import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { PatientProfile } from '../types';

interface QuickNotesPanelProps {
  patient: PatientProfile;
  notes: string[];
  setNotes: (notes: string[]) => void;
}

export const QuickNotesPanel: React.FC<QuickNotesPanelProps> = ({ patient, notes, setNotes }) => {
  const [newNote, setNewNote] = useState('');

  const addNote = () => {
    if (newNote.trim()) {
      setNotes([...notes, newNote.trim()]);
      setNewNote('');
    }
  };

  const deleteNote = (index: number) => {
    setNotes(notes.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
      <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-widest block">Quick Notes</span>
      <div className="flex gap-2">
        <input
          type="text"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          className="flex-1 px-3 py-1.5 text-xs font-mono border rounded-lg"
          placeholder="New note..."
        />
        <button onClick={addNote} className="px-3 bg-slate-900 text-white rounded-lg"><Plus className="w-4 h-4" /></button>
      </div>
      <ul className="space-y-1">
        {notes.map((note, i) => (
          <li key={i} className="flex justify-between items-center text-xs text-slate-600 bg-slate-50 p-2 rounded">
            {note}
            <button onClick={() => deleteNote(i)}><Trash2 className="w-3 h-3 text-red-500" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
};
