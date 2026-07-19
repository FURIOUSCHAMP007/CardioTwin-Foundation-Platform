import React, { useState, useMemo } from 'react';
import { Calendar, Stethoscope, AlertTriangle, X, Search, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Milestone } from '../types';

const RiskHeatmap = ({ zoomRange }: { zoomRange: [number, number] }) => {
  const years = Array.from({ length: zoomRange[1] - zoomRange[0] + 1 }, (_, i) => zoomRange[0] + i);
  return (
    <div className="flex h-2 w-full rounded-full overflow-hidden border border-slate-200 my-2">
      {years.map((year) => {
        const risk = Math.random(); // Mock risk data
        const color = risk > 0.7 ? 'bg-red-500' : risk > 0.4 ? 'bg-orange-400' : 'bg-green-500';
        return <div key={year} className={`flex-1 ${color}`} title={`Risk: ${(risk * 100).toFixed(0)}%`} />;
      })}
    </div>
  );
};

export const MedicalHistoryTimeline = ({ milestones = [] }: { milestones: Milestone[] }) => {
  const [filter, setFilter] = useState<'all' | 'Surgical' | 'Event' | 'Medication'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);
  const [collapsedSpecialties, setCollapsedSpecialties] = useState<Record<string, boolean>>({});
  const [addedMilestones, setAddedMilestones] = useState<Milestone[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newEvent, setNewEvent] = useState<Partial<Milestone>>({ date: '', event: '', category: 'Event', specialty: 'General Medicine' });

  const allMilestones = useMemo(() => [...milestones, ...addedMilestones], [milestones, addedMilestones]);

  const years = useMemo(() => {
    const y = allMilestones.map(m => parseInt(m.date.split('-')[0])).filter(y => !isNaN(y));
    return y.length > 0 ? [Math.min(...y), Math.max(...y)] : [2000, 2026];
  }, [allMilestones]);

  const [zoomRange, setZoomRange] = useState<[number, number]>(years as [number, number]);

  const categoryColors = {
    Surgical: 'bg-red-500',
    Event: 'bg-blue-500',
    Medication: 'bg-green-500',
  };

  const filteredMilestones = allMilestones.filter(m => {
    const year = parseInt(m.date.split('-')[0]);
    if (isNaN(year) || year < zoomRange[0] || year > zoomRange[1]) return false;
    if (searchTerm && !m.event.toLowerCase().includes(searchTerm.toLowerCase()) && !m.date.includes(searchTerm)) return false;
    if (filter === 'all') return true;
    return m.category === filter;
  });

  const groupedMilestones = useMemo(() => {
    const groups: Record<string, Milestone[]> = {};
    filteredMilestones.forEach(m => {
      const specialty = m.specialty || 'General Medicine';
      if (!groups[specialty]) groups[specialty] = [];
      groups[specialty].push(m);
    });
    return groups;
  }, [filteredMilestones]);

  const toggleSpecialty = (specialty: string) => {
    setCollapsedSpecialties(prev => ({ ...prev, [specialty]: !prev[specialty] }));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 relative">
      <div className="flex justify-between items-center border-b border-slate-100 pb-3">
        <h3 className="font-display font-bold text-slate-950 text-base flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span>Medical History Timeline</span>
        </h3>
        <button onClick={() => setIsAdding(!isAdding)} className="text-xs p-2 bg-slate-100 rounded-full hover:bg-slate-200">
          <Plus className="w-4 h-4" />
        </button>
        <div className="flex gap-2">
          <button onClick={() => setFilter('all')} className={`text-xs px-2 py-1 rounded ${filter === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100'}`}>All</button>
          <button onClick={() => setFilter('Surgical')} className={`text-xs px-2 py-1 rounded ${filter === 'Surgical' ? 'bg-red-100 text-red-700' : 'bg-slate-100'}`}>Surgical</button>
          <button onClick={() => setFilter('Event')} className={`text-xs px-2 py-1 rounded ${filter === 'Event' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100'}`}>Event</button>
          <button onClick={() => setFilter('Medication')} className={`text-xs px-2 py-1 rounded ${filter === 'Medication' ? 'bg-green-100 text-green-700' : 'bg-slate-100'}`}>Medication</button>
        </div>
      </div>
      
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-2 top-2 w-4 h-4 text-slate-400" />
        <input 
            type="text" 
            placeholder="Search events, years, or descriptions..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg"
        />
      </div>

      {isAdding && (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 shadow-inner">
            <input type="text" placeholder="Date (YYYY-MM-DD)" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} className="w-full p-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
            <input type="text" placeholder="Event Description" value={newEvent.event} onChange={e => setNewEvent({...newEvent, event: e.target.value})} className="w-full p-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
            <select value={newEvent.category} onChange={e => setNewEvent({...newEvent, category: e.target.value as any})} className="w-full p-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <option value="Event">Event</option>
                <option value="Surgical">Surgical</option>
                <option value="Medication">Medication</option>
            </select>
            <input type="text" placeholder="Specialty" value={newEvent.specialty} onChange={e => setNewEvent({...newEvent, specialty: e.target.value})} className="w-full p-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"/>
            <button onClick={() => {
                if(newEvent.date && newEvent.event) {
                    setAddedMilestones([...addedMilestones, newEvent as Milestone]);
                    setIsAdding(false);
                    setNewEvent({ date: '', event: '', category: 'Event', specialty: 'General Medicine' });
                }
            }} className="w-full bg-blue-600 text-white p-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">Add Event</button>
        </div>
      )}

      {/* Zoom Controls */}
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>{zoomRange[0]}</span>
            <span>{zoomRange[1]}</span>
        </div>
        <div className="flex gap-2 items-center">
            <input type="range" min={years[0]} max={years[1]} value={zoomRange[0]} onChange={(e) => setZoomRange([parseInt(e.target.value), zoomRange[1]])} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
            <input type="range" min={years[0]} max={years[1]} value={zoomRange[1]} onChange={(e) => setZoomRange([zoomRange[0], parseInt(e.target.value)])} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer" />
        </div>
      </div>

      <RiskHeatmap zoomRange={zoomRange} />

      {/* Grouped Milestones */}
      <div className="space-y-3">
        {Object.entries(groupedMilestones).map(([specialty, items]: [string, Milestone[]]) => (
          <div key={specialty} className="border border-slate-100 rounded-lg overflow-hidden">
            <button 
              onClick={() => toggleSpecialty(specialty)}
              className="flex items-center justify-between w-full p-2 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              {specialty}
              {collapsedSpecialties[specialty] ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            <AnimatePresence>
              {!collapsedSpecialties[specialty] && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="p-1 space-y-1"
                >
                  {items.map((m, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.02, boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)" }}
                      className="flex gap-3 text-xs cursor-pointer bg-white hover:bg-slate-50 p-1 rounded border border-transparent hover:border-slate-100 items-center"
                      onClick={() => setSelectedMilestone(m)}
                    >
                      <div className={`w-2 h-2 rounded-full ${m.category ? categoryColors[m.category] : 'bg-slate-300'}`} />
                      <span className="font-mono font-bold text-slate-400 shrink-0">{m.date}</span>
                      <span className="text-slate-700">{m.event}</span>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {selectedMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20" onClick={() => setSelectedMilestone(null)}>
          <div className="bg-white p-6 rounded-xl shadow-xl w-96" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <h4 className="font-bold text-lg">{selectedMilestone.event}</h4>
              <button onClick={() => setSelectedMilestone(null)} className="p-1 hover:bg-slate-100 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-4">{selectedMilestone.date}</p>
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-1">Outcome:</p>
                <p className="text-sm text-slate-700">{selectedMilestone.outcome || 'No outcome recorded.'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 mb-1">Digital Twin Impact:</p>
                <p className="text-sm text-slate-700">{selectedMilestone.impact || 'No impact recorded.'}</p>
              </div>
            </div>
            <button onClick={() => setSelectedMilestone(null)} className="mt-6 w-full bg-slate-900 text-white py-2 rounded-lg text-sm font-semibold">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};
