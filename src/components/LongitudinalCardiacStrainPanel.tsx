import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend, ReferenceArea } from 'recharts';
import { Activity, History, Download } from 'lucide-react';

interface GLSDataPoint {
  segment: string;
  strain: number;
}

interface HistoricalGLSDataPoint {
  month: number;
  basal: number;
  mid: number;
  apical: number;
  deformation: number;
}

export const LongitudinalCardiacStrainPanel: React.FC<{ activePatient: any }> = ({ activePatient }) => {
  const [showDeformation, setShowDeformation] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [highlights, setHighlights] = useState<{ start: number, end: number, text: string }[]>([]);
  const [highlightMode, setHighlightMode] = useState(false);
  const [highlightRange, setHighlightRange] = useState<{ start: number | null, end: number | null }>({ start: null, end: null });
  const [hoveredSegment, setHoveredSegment] = useState<any>(null);

  const handleChartClick = (e: any) => {
    if (!highlightMode || !e || e.activeLabel === undefined) return;
    
    if (highlightRange.start === null) {
        setHighlightRange({ start: e.activeLabel, end: null });
    } else if (highlightRange.end === null) {
        const start = Math.min(highlightRange.start, e.activeLabel);
        const end = Math.max(highlightRange.start, e.activeLabel);
        setHighlights([...highlights, { start, end, text: 'Clinical Event' }]);
        setHighlightRange({ start: null, end: null });
    }
  };

  // Simulate GLS data based on patient metrics (e.g. EF)
  const simulatedGLSData: GLSDataPoint[] = [
    { segment: 'Basal Septum', strain: -18.2 + (activePatient.ejectionFraction / 10) },
    { segment: 'Mid Septum', strain: -16.5 + (activePatient.ejectionFraction / 10) },
    { segment: 'Apical Septum', strain: -8.4 + (activePatient.ejectionFraction / 10) },
    { segment: 'Basal Lateral', strain: -17.8 + (activePatient.ejectionFraction / 10) },
    { segment: 'Mid Lateral', strain: -11.2 + (activePatient.ejectionFraction / 10) },
    { segment: 'Apical Lateral', strain: -9.5 + (activePatient.ejectionFraction / 10) },
  ];

  // Simulate historical data
  const historicalData: HistoricalGLSDataPoint[] = Array.from({ length: 12 }, (_, i) => ({
    month: i - 11,
    basal: -18 + Math.sin(i / 2) * 2,
    mid: -15 + Math.sin(i / 2) * 2,
    apical: -10 + Math.sin(i / 2) * 2,
    deformation: -14 + Math.cos(i / 2) * 3,
  }));

  const exportStrainData = () => {
    const dataStr = JSON.stringify({ current: simulatedGLSData, historical: historicalData }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `strain_data_${activePatient.id || 'patient'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 text-indigo-600" />
          <h3 className="font-display font-bold text-slate-950 text-base">Longitudinal Cardiac Strain (GLS)</h3>
        </div>
        <button 
            onClick={exportStrainData}
            className="flex items-center text-xs text-indigo-600 hover:text-indigo-800 font-medium"
        >
            <Download className="w-4 h-4 mr-1" />
            Export
        </button>
      </div>
      
      <div>
        <p className="text-xs text-slate-500 mb-4">Current segmental myocardial strain patterns.</p>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={simulatedGLSData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="segment" fontSize={10} />
              <YAxis domain={[-30, 0]} fontSize={10} label={{ value: 'Strain (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
              <Tooltip />
              <ReferenceLine y={-16} label="Normal" stroke="green" strokeDasharray="3 3" />
              <Line type="monotone" dataKey="strain" stroke="#4f46e5" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-6">
        <div className="flex items-center justify-between pb-3">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-indigo-600" />
            <h3 className="font-display font-bold text-slate-950 text-base">Historical Trends</h3>
          </div>
          <label className="flex items-center cursor-pointer">
            <span className="text-xs text-slate-600 mr-2">Highlight</span>
            <input
              type="checkbox"
              checked={highlightMode}
              onChange={() => setHighlightMode(!highlightMode)}
              className="toggle toggle-primary toggle-xs mr-4"
            />
            <span className="text-xs text-slate-600 mr-2">Labels</span>
            <input
              type="checkbox"
              checked={showLabels}
              onChange={() => setShowLabels(!showLabels)}
              className="toggle toggle-primary toggle-xs mr-4"
            />
            <span className="text-xs text-slate-600 mr-2">Heatmap</span>
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={() => setShowHeatmap(!showHeatmap)}
              className="toggle toggle-primary toggle-xs mr-4"
            />
            <span className="text-xs text-slate-600 mr-2">Deformation</span>
            <input
              type="checkbox"
              checked={showDeformation}
              onChange={() => setShowDeformation(!showDeformation)}
              className="toggle toggle-primary toggle-xs"
            />
          </label>
        </div>
        
        {showHeatmap && (
          <>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {simulatedGLSData.map((d, i) => (
                <div 
                  key={i} 
                  className="h-16 flex items-center justify-center rounded text-xs font-bold text-white relative cursor-pointer"
                  style={{ backgroundColor: d.strain < -16 ? '#22c55e' : '#ef4444', opacity: 0.8 }}
                  onMouseEnter={() => setHoveredSegment(d)}
                  onMouseLeave={() => setHoveredSegment(null)}
                >
                  {showLabels ? d.segment : null}
                  {hoveredSegment === d && (
                     <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded shadow-lg z-10 whitespace-nowrap">
                       {d.strain.toFixed(1)}%
                     </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center space-x-4 mb-4 text-xs text-slate-600">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-sm mr-1"></div>
                <span>Normal (&lt; -16%)</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-sm mr-1"></div>
                <span>Impaired (≥ -16%)</span>
              </div>
            </div>
          </>
        )}
        <p className="text-xs text-slate-500 mb-4">12-month longitudinal strain tracking.</p>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historicalData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }} onClick={handleChartClick}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" fontSize={10} label={{ value: 'Month', position: 'insideBottom', offset: -5, fontSize: 10 }} />
              <YAxis domain={[-30, 0]} fontSize={10} label={{ value: 'Strain (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
              <Tooltip />
              <Legend fontSize={10} />
              {highlights.map((h, i) => (
                <ReferenceArea key={i} x1={h.start} x2={h.end} {...{ fill: 'blue', fillOpacity: 0.1 } as any} />
              ))}
              <Line type="monotone" dataKey="basal" stroke="#8884d8" name="Basal" strokeWidth={2} />
              <Line type="monotone" dataKey="mid" stroke="#82ca9d" name="Mid" strokeWidth={2} />
              <Line type="monotone" dataKey="apical" stroke="#ff7300" name="Apical" strokeWidth={2} />
              {showDeformation && (
                <Line type="monotone" dataKey="deformation" stroke="#e11d48" name="Deformation" strokeWidth={2} strokeDasharray="5 5" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
