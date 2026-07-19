import React from 'react';
import { motion } from 'motion/react';
import { Heart, Droplet, Microscope } from 'lucide-react';

export const AttentionMatrixAnimation = () => {
  const modalities = [
    { icon: Heart, label: 'EKG', color: 'text-rose-400' },
    { icon: Droplet, label: 'Blood', color: 'text-sky-400' },
    { icon: Microscope, label: 'Imaging', color: 'text-amber-400' },
  ];

  return (
    <div className="relative h-64 w-full flex items-center justify-center bg-slate-950 rounded-lg border border-slate-800 shadow-inner">
      {/* Center Node */}
      <motion.div 
        className="w-20 h-20 rounded-full bg-indigo-500/10 border-2 border-indigo-500/50 flex items-center justify-center z-10"
        animate={{ scale: [1, 1.1, 1], boxShadow: ["0 0 0px rgba(99, 102, 241, 0)", "0 0 20px rgba(99, 102, 241, 0.5)", "0 0 0px rgba(99, 102, 241, 0)"] }}
        transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
      >
        <div className="w-10 h-10 bg-indigo-500 rounded-full blur-sm" />
      </motion.div>

      {/* Modalities */}
      {modalities.map((mod, i) => {
        const angle = (i / modalities.length) * 2 * Math.PI - Math.PI / 2;
        const r = 90;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;

        return (
          <React.Fragment key={mod.label}>
            <motion.div
              className={`absolute p-3 rounded-xl bg-slate-900 border border-slate-700 ${mod.color}`}
              style={{ left: `calc(50% + ${x}px - 24px)`, top: `calc(50% + ${y}px - 24px)` }}
            >
              <mod.icon className="w-6 h-6" />
            </motion.div>
            
            {/* Flowing Packets */}
            <motion.div
              className="absolute w-3 h-3 bg-indigo-400 rounded-full z-0 shadow-[0_0_8px_rgba(129,140,248,0.8)]"
              style={{ left: `calc(50% + ${x}px - 6px)`, top: `calc(50% + ${y}px - 6px)` }}
              animate={{
                left: [`calc(50% + ${x}px - 6px)`, '50%'],
                top: [`calc(50% + ${y}px - 6px)`, '50%'],
                opacity: [0, 1, 1, 0]
              }}
              transition={{ repeat: Infinity, duration: 2, delay: i * 0.6, ease: "linear" }}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
};
