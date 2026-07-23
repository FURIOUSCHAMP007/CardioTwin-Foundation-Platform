import React, { useState, useMemo, useRef } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceDot, Label } from 'recharts';
import { TrendingUp, AlertTriangle, MessageSquare, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

export const StrainBiomarkerCorrelationWidget: React.FC<{ activePatient: any }> = ({ activePatient }) => {
  const [biomarker, setBiomarker] = useState<'BNP' | 'Troponin' | 'Creatinine'>('BNP');
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [threshold, setThreshold] = useState(20);
  const [annotations, setAnnotations] = useState<{ gls: number; val: number; text: string }[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<{ gls: number; val: number } | null>(null);
  const [annotationText, setAnnotationText] = useState('');
  const widgetRef = useRef<HTMLDivElement>(null);

  // Use trajectory data for correlation
  const trajectory = activePatient.trajectory;
  const data = trajectory.months.map((month: number, index: number) => ({
    month,
    gls: (trajectory.ef[index] / 2) - 20, 
    bnp: trajectory.bnp[index],
    troponin: 0.02 + (12 - Math.abs(index - 6)) * 0.005, // Simulated Troponin
    creatinine: 0.8 + (Math.sin(index) * 0.2), // Simulated Creatinine
  }));

  const yValue = biomarker === 'BNP' ? 'bnp' : (biomarker === 'Troponin' ? 'troponin' : 'creatinine');
  const yLabel = biomarker === 'BNP' ? 'BNP (pg/mL)' : (biomarker === 'Troponin' ? 'Troponin T (ng/mL)' : 'Creatinine (mg/dL)');

  // Divergence check
  const isDiverging = useMemo(() => {
    if (!alertEnabled || data.length < 2) return false;
    const lastPoint = data[data.length - 1];
    const prevPoint = data[data.length - 2];
    
    // Simple divergence calculation: percentage change of biomarker vs gls change
    const biomarkerChange = Math.abs((lastPoint[yValue as keyof typeof lastPoint] - prevPoint[yValue as keyof typeof prevPoint]) / prevPoint[yValue as keyof typeof prevPoint]);
    const glsChange = Math.abs((lastPoint.gls - prevPoint.gls) / Math.abs(prevPoint.gls));
    
    return (biomarkerChange * 100) > threshold && glsChange < 0.05;
  }, [alertEnabled, data, threshold, yValue]);

  const handlePointClick = (data: any) => {
    if (data) {
        setSelectedPoint({ gls: data.gls, val: data[yValue] });
    }
  };

  const saveAnnotation = () => {
    if (selectedPoint && annotationText) {
      setAnnotations([...annotations, { ...selectedPoint, text: annotationText }]);
      setSelectedPoint(null);
      setAnnotationText('');
    }
  };

  const exportReport = async () => {
    if (!widgetRef.current) return;
    const doc = new jsPDF();
    doc.text('Clinical Analysis Report', 10, 10);
    
    // Capture correlation plot
    const canvas = await html2canvas(widgetRef.current);
    const imgData = canvas.toDataURL('image/png');
    doc.addImage(imgData, 'PNG', 10, 20, 180, 100);
    
    // Add Annotations
    if (annotations.length > 0) {
        doc.text('Recent Annotations:', 10, 130);
        autoTable(doc, {
            startY: 135,
            head: [['GLS (%)', 'Biomarker Value', 'Annotation']],
            body: annotations.map(a => [a.gls.toFixed(1), a.val.toFixed(1), a.text]),
        });
    }

    doc.save('Analysis_Report.pdf');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-2xs" ref={widgetRef}>
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h3 className="font-display font-bold text-slate-950 text-base">Strain-Biomarker Correlation</h3>
        </div>
        <div className="flex items-center space-x-2">
            <button 
                onClick={exportReport}
                className="text-xs text-blue-600 font-bold flex items-center space-x-1 hover:underline"
            >
                <Download className="w-3 h-3" />
                <span>Export Report</span>
            </button>
            <label className="flex items-center space-x-1">
                <input 
                    type="checkbox" 
                    checked={alertEnabled} 
                    onChange={(e) => setAlertEnabled(e.target.checked)} 
                />
                <span className="text-xs text-slate-600">Alert</span>
            </label>
            <label className="flex items-center space-x-1">
                <span className="text-xs text-slate-600">Thresh:</span>
                <input 
                    type="number"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="text-xs bg-slate-50 border border-slate-200 rounded-md p-1 w-12"
                />
            </label>
            <select 
                value={biomarker}
                onChange={(e) => setBiomarker(e.target.value as any)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-md p-1"
            >
                <option value="BNP">BNP</option>
                <option value="Troponin">Troponin</option>
                <option value="Creatinine">Creatinine</option>
            </select>
        </div>
      </div>
      
      {isDiverging && (
        <div className="flex items-center bg-red-50 text-red-700 p-2 rounded text-xs space-x-2">
          <AlertTriangle className="w-4 h-4" />
          <span>Divergence detected in {biomarker} trend!</span>
        </div>
      )}

      <p className="text-xs text-slate-500">Historical GLS vs {biomarker} correlation analysis. Click a point to annotate.</p>
      
      <div className="h-64 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 20 }} onClick={handlePointClick}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="gls" name="GLS (%)" unit="%" fontSize={10} label={{ value: 'GLS (%)', position: 'bottom', offset: 0, fontSize: 10 }} />
            <YAxis type="number" dataKey={yValue} name={biomarker} fontSize={10} label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 10 }} />
            <ZAxis type="number" dataKey="month" name="Month" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Legend fontSize={10} />
            <Scatter name={biomarker} data={data} fill="#4f46e5" onClick={(data) => handlePointClick(data)} />
            {annotations.map((ann, i) => (
                <ReferenceDot key={i} x={ann.gls} y={ann.val} r={4} fill="red" stroke="none">
                    <Label value={ann.text} position="top" fontSize={10} fill="red" />
                </ReferenceDot>
            ))}
          </ScatterChart>
        </ResponsiveContainer>

        {selectedPoint && (
            <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center p-4 border border-slate-200 rounded-2xl shadow-lg z-20">
                <h4 className="text-sm font-bold mb-2">Add Annotation</h4>
                <textarea 
                    className="w-full h-20 text-xs p-2 border rounded-md mb-2"
                    placeholder="Describe therapeutic shift..."
                    value={annotationText}
                    onChange={(e) => setAnnotationText(e.target.value)}
                />
                <div className="flex space-x-2">
                    <button onClick={() => setSelectedPoint(null)} className="text-xs text-slate-500 px-2">Cancel</button>
                    <button onClick={saveAnnotation} className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">Save</button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
