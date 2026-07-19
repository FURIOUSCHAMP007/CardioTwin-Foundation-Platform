import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Activity, TrendingUp } from 'lucide-react';
import { D3MultiLineChart } from './D3MultiLineChart';

interface ComparisonModalProps {
  allPatients: any[];
  onClose: () => void;
}

export function ComparisonModal({ allPatients, onClose }: ComparisonModalProps) {
  const [patient1Id, setPatient1Id] = useState<string>(allPatients[0]?.id || '');
  const [patient2Id, setPatient2Id] = useState<string>(allPatients[1]?.id || '');

  const patient1 = allPatients.find(p => p.id === patient1Id);
  const patient2 = allPatients.find(p => p.id === patient2Id);

  const patients = [
    { data: patient1, color: '#3b82f6', name: patient1?.name },
    { data: patient2, color: '#10b981', dash: '4,4', name: patient2?.name }
  ];

  const metrics = [
    { id: 'ef', title: 'Ejection Fraction', unit: '%' },
    { id: 'bnp', title: 'BNP', unit: 'pg/mL' },
    { id: 'lvedv', title: 'LVEDV', unit: 'mL' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white rounded-3xl shadow-2xl p-8 max-w-5xl w-full max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-8 border-b pb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-3 rounded-xl"><Activity className="text-blue-600 w-6 h-6" /></div>
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-950">Trajectory Contrast</h2>
              <p className="text-slate-500">Comparing forecasted clinical markers</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="text-slate-500" /></button>
        </div>
        
        <div className="flex gap-6 mb-10 bg-slate-50 p-4 rounded-2xl items-center">
          <div className="flex-1 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient 1 (Reference)</label>
            <select value={patient1Id} onChange={(e) => setPatient1Id(e.target.value)} className="w-full p-3 border-2 border-blue-200 rounded-xl bg-white text-blue-900 font-bold">
              {allPatients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <TrendingUp className="text-slate-300 w-8 h-8 mt-6" />
          <div className="flex-1 space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patient 2 (Comparison)</label>
            <select value={patient2Id} onChange={(e) => setPatient2Id(e.target.value)} className="w-full p-3 border-2 border-emerald-200 rounded-xl bg-white text-emerald-900 font-bold">
              {allPatients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-bold text-center text-blue-600">{patient1?.name}</h3>
            {metrics.map(m => (
              <D3MultiLineChart key={`p1-${m.id}`} patients={[patients[0]]} metric={m} />
            ))}
          </div>
          <div className="space-y-4">
            <h3 className="font-bold text-center text-emerald-600">{patient2?.name}</h3>
            {metrics.map(m => (
              <D3MultiLineChart key={`p2-${m.id}`} patients={[patients[1]]} metric={m} />
            ))}
          </div>
        </div>

        <div className="mt-8 pt-6 border-t flex items-center justify-center gap-8 text-sm">
          <div className="flex items-center gap-2 font-mono text-blue-600"><span className="w-4 h-1 bg-blue-600"></span> {patient1?.name}</div>
          <div className="flex items-center gap-2 font-mono text-emerald-600"><span className="w-4 h-1 bg-emerald-600 border-t-2 border-dashed border-emerald-600"></span> {patient2?.name}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}
