import React, { useState } from 'react';
import { Plus, Trash2, Play } from 'lucide-react';
import { Scenario, ScenarioEvent } from '../types';

export const ScenarioBuilder = ({ onRunScenario }: { onRunScenario: (scenario: Scenario) => void }) => {
  const [name, setName] = useState('');
  const [events, setEvents] = useState<ScenarioEvent[]>([]);
  const [newEventDesc, setNewEventDesc] = useState('');

  const addEvent = () => {
    if (!newEventDesc) return;
    setEvents([...events, { id: Date.now().toString(), description: newEventDesc, type: 'Acute' }]);
    setNewEventDesc('');
  };

  const removeEvent = (id: string) => {
    setEvents(events.filter(e => e.id !== id));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
      <h3 className="font-display font-bold text-slate-950 text-base">Scenario Builder</h3>
      <input
        type="text"
        placeholder="Scenario Name (e.g., Acute HF + Hypotension)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all outline-none"
      />
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Add event (e.g., Acute HF onset)"
          value={newEventDesc}
          onChange={(e) => setNewEventDesc(e.target.value)}
          className="flex-grow px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-100 focus:border-indigo-400 transition-all outline-none"
        />
        <button onClick={addEvent} className="p-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors"><Plus className="w-5 h-5" /></button>
      </div>
      <div className="space-y-2">
        {events.map(e => (
          <div key={e.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl text-xs border border-slate-100">
            <span className="font-medium text-slate-700">{e.description}</span>
            <button onClick={() => removeEvent(e.id)} className="text-red-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
      <button 
        onClick={() => onRunScenario({ id: Date.now().toString(), name, events })}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
      >
        <Play className="w-4 h-4" /> Run Simulation
      </button>
    </div>
  );
};
