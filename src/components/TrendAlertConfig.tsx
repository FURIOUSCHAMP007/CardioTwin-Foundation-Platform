import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface TrendAlertConfigProps {
  metricAlerts: Record<string, {enabled: boolean, threshold: number}>;
  setMetricAlerts: React.Dispatch<React.SetStateAction<Record<string, {enabled: boolean, threshold: number}>>>;
}

export const TrendAlertConfig: React.FC<TrendAlertConfigProps> = ({ metricAlerts, setMetricAlerts }) => {
  return (
    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mt-4 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-2">
            <ShieldAlert className="w-3 h-3 text-red-500" /> Trend Alert Configuration
        </h4>
        <div className="grid grid-cols-3 gap-4">
            {['ef', 'bnp', 'kidney'].map(m => (
                <div key={m} className="flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={metricAlerts[m]?.enabled || false} onChange={e => setMetricAlerts(prev => ({...prev, [m]: {...prev[m], enabled: e.target.checked, threshold: prev[m]?.threshold || 5}}))} />
                    <span className="font-medium text-slate-700">{m.toUpperCase()}</span>
                    <input type="number" className="w-12 p-1 border rounded" value={metricAlerts[m]?.threshold || 5} onChange={e => setMetricAlerts(prev => ({...prev, [m]: {...prev[m], threshold: parseFloat(e.target.value)}}))} />
                </div>
            ))}
        </div>
    </div>
  );
};
