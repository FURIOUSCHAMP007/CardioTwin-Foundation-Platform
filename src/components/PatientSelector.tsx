import React, { useState } from 'react';
import { Sparkline } from './Sparkline';
import { ChevronDown } from 'lucide-react';
import { PatientProfile } from '../types';

export const PatientSelector = ({
  patients,
  selectedId,
  onSelect
}: {
  patients: PatientProfile[];
  selectedId: string;
  onSelect: (id: string) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedPatient = patients.find(p => p.id === selectedId) || patients[0];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 bg-slate-700 text-white text-xs p-1.5 rounded border border-slate-600 focus:outline-none w-40 justify-between"
      >
        <span>{selectedPatient.name}</span>
        <ChevronDown className="w-3 h-3" />
      </button>
      {isOpen && (
        <div className="absolute top-full right-0 mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-50 w-64 max-h-64 overflow-y-auto">
          {patients.map(p => (
            <button
              key={p.id}
              onClick={() => { onSelect(p.id); setIsOpen(false); }}
              className={`flex items-center justify-between w-full p-2 text-xs hover:bg-slate-700 text-white ${selectedId === p.id ? 'bg-slate-700' : ''}`}
            >
              <span>{p.name} ({p.age}y)</span>
              <Sparkline data={[20 + Math.random()*10, 15 + Math.random()*10, 25 + Math.random()*10]} color="#3b82f6" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
