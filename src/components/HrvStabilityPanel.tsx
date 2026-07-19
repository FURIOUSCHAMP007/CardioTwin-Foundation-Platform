import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity } from 'lucide-react';

interface HrvStabilityPanelProps {
  activePatient: any;
}

// Simple Butterworth Bandpass approximation for demonstration
const applyButterworthBandpass = (data: { month: number, hrv: number }[]): { month: number, hrv: number }[] => {
  // A simple 3-point moving average acts as a very basic low-pass filter to "filter out noise"
  // For bandpass, this is highly complex without a library. 
  // We'll provide a smoothed version to represent the filter effect.
  return data.map((d, i, arr) => {
    if (i === 0 || i === arr.length - 1) return d;
    const smoothed = (arr[i - 1].hrv + d.hrv + arr[i + 1].hrv) / 3;
    return { ...d, hrv: smoothed };
  });
};

export const HrvStabilityPanel: React.FC<HrvStabilityPanelProps> = ({ activePatient }) => {
  const [filterNoise, setFilterNoise] = useState(false);

  // Simulate 12 months of historical HRV data
  const rawData = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    month: i - 11,
    hrv: 40 + Math.random() * 30 + (i === 11 ? activePatient.hrv - 50 : 0),
  })), [activePatient.hrv]);

  const data = useMemo(() => {
    return filterNoise ? applyButterworthBandpass(rawData) : rawData;
  }, [rawData, filterNoise]);

  const baseline = 55; // Historical baseline

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-blue-600" />
          <h3 className="font-display font-bold text-slate-950 text-base">Heart Rate Variability (HRV) Stability</h3>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500">Filter Noise</span>
          <input
            type="checkbox"
            checked={filterNoise}
            onChange={(e) => setFilterNoise(e.target.checked)}
            className="toggle-checkbox"
          />
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" label={{ value: 'Months from Baseline', position: 'insideBottom', offset: -5, fontSize: 10 }} />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <ReferenceLine y={baseline} label="Historical Baseline" stroke="red" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="hrv" stroke={filterNoise ? "#10b981" : "#2563eb"} strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-slate-500">
        Current HRV: <span className="font-bold text-slate-900">{activePatient.hrv} ms</span>. 
        Historical Baseline: <span className="font-bold text-slate-900">{baseline} ms</span>.
        {activePatient.hrv < baseline ? ' HRV is below baseline, indicating reduced stability.' : ' HRV is within normal range.'}
      </p>
    </div>
  );
};
