import React from 'react';
import { AlertTriangle, TrendingUp, TrendingDown, Info, Download } from 'lucide-react';

interface TrajectoryData {
  ef: number[];
  bnp: number[];
  lvedv: number[];
}

interface SafetyMonitorProps {
  trajectory: TrajectoryData;
  activePatient: any;
  hrThreshold: number;
  setHrThreshold: (threshold: number) => void;
  hrvThreshold: number;
  setHrvThreshold: (threshold: number) => void;
  efThreshold: number;
  setEfThreshold: (threshold: number) => void;
  bnpThreshold: number;
  setBnpThreshold: (threshold: number) => void;
  lvedvThreshold: number;
  setLvedvThreshold: (threshold: number) => void;
  onDownloadCsv: () => void;
}

export const SafetyMonitor: React.FC<SafetyMonitorProps> = ({ trajectory, activePatient, hrThreshold, setHrThreshold, hrvThreshold, setHrvThreshold, efThreshold, setEfThreshold, bnpThreshold, setBnpThreshold, lvedvThreshold, setLvedvThreshold, onDownloadCsv }) => {
  if (!trajectory) return null;

  // Assuming months: [-12, -6, 0, 1, 3, 12]
  // Index 2 is month 0, Index 5 is month 12. Let's look at index 2 (t=0) vs index 3 (t=1 month).
  const t0 = { ef: trajectory.ef[2], bnp: trajectory.bnp[2], lvedv: trajectory.lvedv[2] };
  const t30 = { ef: trajectory.ef[3], bnp: trajectory.bnp[3], lvedv: trajectory.lvedv[3] };

  const alerts = [];
  
  // Custom threshold-based alerts
  if (t30.ef < efThreshold) alerts.push({ label: 'Ejection Fraction', dir: 'decreasing', val: `Proj: ${t30.ef}% < Thresh: ${efThreshold}%` });
  if (t30.bnp > bnpThreshold) alerts.push({ label: 'BNP', dir: 'increasing', val: `Proj: ${t30.bnp} > Thresh: ${bnpThreshold}` });
  if (t30.lvedv > lvedvThreshold) alerts.push({ label: 'LVEDV', dir: 'increasing', val: `Proj: ${t30.lvedv} > Thresh: ${lvedvThreshold}` });

  // HRV Warning
  const hrvWarning = activePatient.hrv < hrvThreshold;
  const hrWarning = activePatient.heartRate > hrThreshold;

  if (alerts.length === 0 && !hrvWarning && !hrWarning) return null;

  return (
    <div className={`${hrvWarning || hrWarning ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'} border rounded-2xl p-6 shadow-sm space-y-4`}>
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-2 ${hrvWarning || hrWarning ? 'text-amber-900' : 'text-red-900'}`}>
          <AlertTriangle className="w-5 h-5" />
          <h3 className="font-display font-bold text-base">
            Safety Monitor: Alerts Detected
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={onDownloadCsv}
            className={`flex items-center gap-1 px-3 py-1 bg-white border rounded text-xs font-bold transition-colors ${hrvWarning || hrWarning ? 'text-amber-900 border-amber-300 hover:bg-amber-100' : 'text-red-900 border-red-300 hover:bg-red-100'}`}
          >
            <Download className="w-3 h-3" />
            CSV
          </button>
          {[
            { label: 'HR', value: hrThreshold, setter: setHrThreshold },
            { label: 'HRV', value: hrvThreshold, setter: setHrvThreshold },
            { label: 'EF', value: efThreshold, setter: setEfThreshold },
            { label: 'BNP', value: bnpThreshold, setter: setBnpThreshold },
            { label: 'LVEDV', value: lvedvThreshold, setter: setLvedvThreshold },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-1">
              <span className={`text-[10px] font-bold ${hrvWarning || hrWarning ? 'text-amber-900' : 'text-red-900'}`}>{item.label}:</span>
              <input 
                type="number" 
                value={item.value}
                onChange={(e) => item.setter(Number(e.target.value))}
                className={`w-16 px-2 py-1 text-[10px] font-mono font-bold border rounded-md shadow-sm outline-none ring-offset-1 focus:ring-2 ${hrvWarning || hrWarning ? 'text-amber-900 border-amber-300 focus:ring-amber-200' : 'text-red-900 border-red-300 focus:ring-red-200'}`}
              />
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-red-800">
        Clinical alerts triggered based on projected thresholds and current metrics:
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {alerts.map((alert, i) => (
          <div key={i} className="bg-white p-3 rounded-lg border border-red-100 flex flex-col gap-1">
            <span className="text-xs font-bold text-red-900 uppercase">{alert.label}</span>
            <span className="text-sm font-mono font-bold text-red-700">{alert.val}</span>
            <span className="text-[10px] text-red-500 font-semibold uppercase flex items-center gap-1">
              {alert.dir === 'decreasing' ? <TrendingDown className="w-3 h-3" /> : <TrendingUp className="w-3 h-3" />}
              {alert.dir}
            </span>
          </div>
        ))}
        {hrWarning && (
          <div className="bg-white p-3 rounded-lg border border-amber-100 flex flex-col gap-1">
            <span className="text-xs font-bold text-amber-900 uppercase">Heart Rate</span>
            <span className="text-sm font-mono font-bold text-amber-700">{activePatient.heartRate} bpm &gt; {hrThreshold} bpm</span>
          </div>
        )}
        {hrvWarning && (
          <div className="bg-white p-3 rounded-lg border border-amber-100 flex flex-col gap-1">
            <span className="text-xs font-bold text-amber-900 uppercase">HRV</span>
            <span className="text-sm font-mono font-bold text-amber-700">{activePatient.hrv} &lt; {hrvThreshold}</span>
          </div>
        )}
      </div>
    </div>
  );
};
