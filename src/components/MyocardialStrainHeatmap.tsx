import React from 'react';
import { Info } from 'lucide-react';

interface HeatmapProps {
  ef: number;
  selectedSegment?: string;
}

export const MyocardialStrainHeatmap: React.FC<HeatmapProps> = ({ ef, selectedSegment }) => {
  // Simulate GLS data based on EF
  const simulatedGLSData = [
    { segment: 'Basal Septum', strain: -18.2 + (ef / 10) },
    { segment: 'Mid Septum', strain: -16.5 + (ef / 10) },
    { segment: 'Apical Septum', strain: -8.4 + (ef / 10) },
    { segment: 'Basal Lateral', strain: -17.8 + (ef / 10) },
    { segment: 'Mid Lateral', strain: -11.2 + (ef / 10) },
    { segment: 'Apical Lateral', strain: -9.5 + (ef / 10) },
  ];

  const filteredData = selectedSegment && selectedSegment !== 'All' 
    ? simulatedGLSData.filter(d => d.segment.includes(selectedSegment))
    : simulatedGLSData;

  const getColor = (strain: number) => {
    // Refined clinical medical color ramp
    if (strain < -18) return '#115e59'; // Sophisticated Teal
    if (strain < -14) return '#92400e'; // Muted Amber
    if (strain < -10) return '#991b1b'; // Clinical Red
    return '#7f1d1d'; // Deep Clinical Red
  };

  return (
    <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                Regional Strain Heatmap {selectedSegment && selectedSegment !== 'All' ? `(${selectedSegment})` : ''}
            </h4>
            <Info className="w-4 h-4 text-slate-500" />
        </div>
        
        <div className="grid grid-cols-2 gap-3">
            {filteredData.map((d, i) => (
                <div 
                  key={i} 
                  className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-700/50 transition-colors hover:border-slate-600"
                  style={{ backgroundColor: `${getColor(d.strain)}15` }}
                >
                    <span className="text-[10px] text-slate-400 font-medium mb-1">{d.segment}</span>
                    <span className="text-sm font-bold text-white font-mono" style={{ color: getColor(d.strain) }}>
                        {d.strain.toFixed(1)}%
                    </span>
                </div>
            ))}
        </div>
        
        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-800">
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-teal-800"></div>Normal</span>
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-800"></div>Borderline</span>
            <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-900"></div>Impaired</span>
        </div>
    </div>
  );
};
