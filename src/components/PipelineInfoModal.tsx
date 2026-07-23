import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Info } from 'lucide-react';

interface PipelineInfoModalProps {
  phase: any;
  onClose: () => void;
}

export function PipelineInfoModal({ phase, onClose }: PipelineInfoModalProps) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 p-2 rounded-xl"><Info className="text-blue-600 w-5 h-5" /></div>
            <h2 className="text-xl font-bold text-slate-950">Phase {phase.num}: {phase.name}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X className="text-slate-500" /></button>
        </div>
        
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-700">Objective</h3>
          <p className="text-slate-600">{phase.desc}</p>
          
          <h3 className="font-semibold text-slate-700 pt-2">Key Metrics</h3>
          <ul className="list-disc pl-5 text-slate-600 space-y-1">
            <li>Pipeline latency contribution</li>
            <li>Computational resource utilization</li>
            <li>Data fidelity score</li>
          </ul>
        </div>
      </motion.div>
    </motion.div>
  );
}
