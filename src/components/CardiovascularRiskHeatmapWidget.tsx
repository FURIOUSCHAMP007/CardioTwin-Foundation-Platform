import React, { useState } from 'react';
import { AlertTriangle, Info, ArrowUp, ArrowDown, Minus, Settings } from 'lucide-react';

export const CardiovascularRiskHeatmapWidget: React.FC<{ activePatient: any }> = ({ activePatient }) => {
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [filterRisk, setFilterRisk] = useState<'All' | 'Low' | 'Moderate' | 'High'>('All');
  const [labelNames, setLabelNames] = useState({ low: 'Optimal', moderate: 'Moderate', high: 'Urgent' });
  const [labelColors, setLabelColors] = useState({ low: '#10b981', moderate: '#f59e0b', high: '#f43f5e' });
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const { trajectory } = activePatient;
  const latestIndex = trajectory.months.length - 1;
  const prevIndex = latestIndex > 0 ? latestIndex - 1 : latestIndex;
  
  const bnp = trajectory.bnp[latestIndex];
  const prevBnp = trajectory.bnp[prevIndex];
  
  const lvedv = trajectory.lvedv[latestIndex];
  const prevLvedv = trajectory.lvedv[prevIndex];
  
  const ef = trajectory.ef[latestIndex];
  const prevEf = trajectory.ef[prevIndex];

  // Simple risk calculation (in a real app, this would use a validated algorithm)
  const getNumericRisk = (val: number, type: 'bnp' | 'lvedv' | 'ef') => {
    if (type === 'bnp') {
      if (val < 100) return 1;
      if (val < 500) return 2;
      return 3;
    }
    if (type === 'lvedv') {
      if (val < 150) return 1;
      if (val < 250) return 2;
      return 3;
    }
    if (type === 'ef') {
      if (val > 50) return 1;
      if (val > 35) return 2;
      return 3;
    }
    return 1;
  };

  const calculateRisk = (val: number, type: 'bnp' | 'lvedv' | 'ef') => {
    const numeric = getNumericRisk(val, type);
    if (numeric === 1) return 'low';
    if (numeric === 2) return 'moderate';
    return 'high';
  };

  const riskMap = {
    bnp: calculateRisk(bnp, 'bnp'),
    lvedv: calculateRisk(lvedv, 'lvedv'),
    ef: calculateRisk(ef, 'ef'),
  };

  const numericRiskMap = {
    bnp: getNumericRisk(bnp, 'bnp'),
    lvedv: getNumericRisk(lvedv, 'lvedv'),
    ef: getNumericRisk(ef, 'ef'),
  };

  const totalScore = numericRiskMap.bnp + numericRiskMap.lvedv + numericRiskMap.ef;
  const contributions = {
      bnp: (numericRiskMap.bnp / totalScore) * 100,
      lvedv: (numericRiskMap.lvedv / totalScore) * 100,
      ef: (numericRiskMap.ef / totalScore) * 100,
  };

  // 6-Month Risk History for Trendline
  const historyCount = 6;
  const startIndex = Math.max(0, latestIndex - historyCount + 1);
  const riskHistory = trajectory.months.slice(startIndex, latestIndex + 1).map((_: any, i: number) => {
    const idx = startIndex + i;
    return getNumericRisk(trajectory.bnp[idx], 'bnp') + 
           getNumericRisk(trajectory.lvedv[idx], 'lvedv') + 
           getNumericRisk(trajectory.ef[idx], 'ef');
  });

  const TrendIndicator = ({ current, previous }: { current: number, previous: number }) => {
    if (current === previous) return <span className="text-[9px] text-white/70 flex items-center"><Minus className="w-3 h-3"/> 0%</span>;
    const diff = current - previous;
    const percent = Math.abs((diff / previous) * 100).toFixed(0);
    const Icon = diff > 0 ? ArrowUp : ArrowDown;
    return <span className="text-[9px] font-medium flex items-center text-white/90"><Icon className="w-3 h-3"/>{percent}%</span>;
  };

  return (
    <div id="CardiovascularRiskHeatmapWidget" className="CardiovascularRiskHeatmapWidget bg-slate-800 border border-slate-700 rounded-xl p-5 space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-700 pb-3">
        <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-slate-100 text-sm">Cardiovascular Risk Heatmap</h3>
        </div>
        <div className="flex items-center space-x-3">
            <button onClick={() => setIsConfigModalOpen(true)} className="text-slate-400 hover:text-white transition-colors" title="Widget Settings">
                <Settings className="w-4 h-4" />
            </button>
            <select value={filterRisk} onChange={(e) => setFilterRisk(e.target.value as any)} className="bg-slate-700 text-white text-[10px] p-1 rounded border border-slate-600 focus:outline-none">
                <option value="All">All Risks</option>
                <option value="Low">{labelNames.low} Risk</option>
                <option value="Moderate">{labelNames.moderate} Risk</option>
                <option value="High">{labelNames.high} Risk</option>
            </select>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-400">Alerts</span>
              <button 
                onClick={() => setAlertsEnabled(!alertsEnabled)}
                className={`w-8 h-4 rounded-full p-0.5 transition-colors ${alertsEnabled ? 'bg-indigo-500' : 'bg-slate-600'}`}
              >
                  <div className={`w-3 h-3 bg-white rounded-full transition-transform ${alertsEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>
            <div className="relative group">
                <Info className="w-4 h-4 text-slate-400 cursor-help" />
                <div className="absolute right-0 w-64 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-300 hidden group-hover:block z-10">
                    <p className="font-bold text-white mb-1">Risk Logic:</p>
                    <p>BNP: {labelNames.low} &lt;100, {labelNames.moderate} &lt;500, {labelNames.high} &ge;500</p>
                    <p>LVEDV: {labelNames.low} &lt;150, {labelNames.moderate} &lt;250, {labelNames.high} &ge;250</p>
                    <p>EF: {labelNames.low} &gt;50%, {labelNames.moderate} &gt;35%, {labelNames.high} &le;35%</p>
                </div>
            </div>
        </div>
      </div>
      {isConfigModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 w-80 shadow-2xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-white text-sm">Widget Configuration</h4>
                  <button onClick={() => setIsConfigModalOpen(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
                </div>
                <div className="space-y-3">
                    <div className="text-xs font-semibold text-slate-300">Risk Range Labels & Custom Colors</div>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400">Low Risk Range</label>
                      <div className="flex items-center gap-2">
                        <input type="color" value={labelColors.low} onChange={(e) => setLabelColors({...labelColors, low: e.target.value})} className="w-8 h-8 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 shrink-0" />
                        <input value={labelNames.low} onChange={(e) => setLabelNames({...labelNames, low: e.target.value})} className="flex-1 bg-slate-800 text-white text-xs p-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="Low" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400">Moderate Risk Range</label>
                      <div className="flex items-center gap-2">
                        <input type="color" value={labelColors.moderate} onChange={(e) => setLabelColors({...labelColors, moderate: e.target.value})} className="w-8 h-8 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 shrink-0" />
                        <input value={labelNames.moderate} onChange={(e) => setLabelNames({...labelNames, moderate: e.target.value})} className="flex-1 bg-slate-800 text-white text-xs p-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="Moderate" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400">High Risk Range</label>
                      <div className="flex items-center gap-2">
                        <input type="color" value={labelColors.high} onChange={(e) => setLabelColors({...labelColors, high: e.target.value})} className="w-8 h-8 rounded border border-slate-700 bg-slate-800 cursor-pointer p-0.5 shrink-0" />
                        <input value={labelNames.high} onChange={(e) => setLabelNames({...labelNames, high: e.target.value})} className="flex-1 bg-slate-800 text-white text-xs p-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500" placeholder="High" />
                      </div>
                    </div>
                </div>
                <button onClick={() => setIsConfigModalOpen(false)} className="bg-indigo-600 text-white w-full rounded-xl py-2 text-xs font-semibold hover:bg-indigo-700 transition-colors">Save Settings</button>
            </div>
        </div>
      )}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-lg transition-colors duration-300 shadow-sm" style={{ backgroundColor: labelColors[riskMap.bnp] }}>
            <div className="flex justify-between items-center mb-1">
                <div className="text-[10px] text-white/90 font-bold">BNP</div>
                <TrendIndicator current={bnp} previous={prevBnp} />
            </div>
            <div className="text-lg font-bold text-white">{bnp}</div>
        </div>
        <div className="p-3 rounded-lg transition-colors duration-300 shadow-sm" style={{ backgroundColor: labelColors[riskMap.lvedv] }}>
            <div className="flex justify-between items-center mb-1">
                <div className="text-[10px] text-white/90 font-bold">LVEDV</div>
                <TrendIndicator current={lvedv} previous={prevLvedv} />
            </div>
            <div className="text-lg font-bold text-white">{lvedv}</div>
        </div>
        <div className="p-3 rounded-lg transition-colors duration-300 shadow-sm" style={{ backgroundColor: labelColors[riskMap.ef] }}>
            <div className="flex justify-between items-center mb-1">
                <div className="text-[10px] text-white/90 font-bold">EF</div>
                <TrendIndicator current={ef} previous={prevEf} />
            </div>
            <div className="text-lg font-bold text-white">{ef}%</div>
        </div>
      </div>

      {/* 6-Month Risk Trendline Visualization */}
      <div className="bg-slate-900/50 rounded-lg p-3 space-y-2 border border-slate-700/50">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">6-Month Risk Trend</span>
          <span className="text-[9px] text-slate-500 italic">Score Range: 3-9</span>
        </div>
        <div className="h-12 w-full flex items-end justify-between px-1 relative">
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <path
              d={`M ${riskHistory.map((val: number, i: number) => {
                const x = (i / (riskHistory.length - 1)) * 100;
                // Normalize score (3-9) to percentage (0-100)
                const y = 100 - ((val - 3) / 6) * 100;
                return `${x}% ${y}%`;
              }).join(' L ')}`}
              fill="none"
              stroke="url(#riskGradient)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <defs>
              <linearGradient id="riskGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={labelColors.high} />
                <stop offset="50%" stopColor={labelColors.moderate} />
                <stop offset="100%" stopColor={labelColors.low} />
              </linearGradient>
            </defs>
          </svg>
          {riskHistory.map((val: number, i: number) => (
            <div key={i} className="group relative flex flex-col items-center">
              <div 
                className="w-1.5 h-1.5 rounded-full z-10 border border-slate-900"
                style={{ 
                  backgroundColor: val <= 4 ? labelColors.low : val <= 6 ? labelColors.moderate : labelColors.high,
                  marginBottom: `${((val - 3) / 6) * 100}%`
                }}
              />
              <div className="absolute -bottom-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-[8px] text-white px-1 rounded border border-slate-700 pointer-events-none z-20">
                {val}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-[8px] text-slate-500 uppercase px-1">
          <span>-6m</span>
          <span>Now</span>
        </div>
      </div>

      <div className="space-y-2 pt-2 border-t border-slate-700">
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Risk Contribution</div>
        {[
            { label: 'BNP', risk: riskMap.bnp, contribution: contributions.bnp },
            { label: 'LVEDV', risk: riskMap.lvedv, contribution: contributions.lvedv },
            { label: 'EF', risk: riskMap.ef, contribution: contributions.ef },
        ].filter(item => filterRisk === 'All' || item.risk === filterRisk.toLowerCase()).map(item => (
            <div key={item.label} className="flex items-center text-xs text-slate-300 gap-2">
                <span className="w-12 font-medium">{item.label}</span>
                <div className="flex-1 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full transition-all duration-300" style={{ width: `${item.contribution}%`, backgroundColor: labelColors[item.risk as 'low' | 'moderate' | 'high'] }} />
                </div>
                <span className="w-10 text-right">{item.contribution.toFixed(0)}%</span>
            </div>
        ))}
      </div>
    </div>
  );
};
