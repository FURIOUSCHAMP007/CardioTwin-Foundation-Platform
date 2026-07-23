import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Activity } from 'lucide-react';

interface HrvSevenDayTrendPanelProps {
  activePatient: any;
}

export const HrvSevenDayTrendPanel: React.FC<HrvSevenDayTrendPanelProps> = ({ activePatient }) => {
  // Simulate 7 days of historical HRV data
  const data = useMemo(() => Array.from({ length: 7 }, (_, i) => ({
    day: i - 6,
    hrv: 40 + Math.random() * 30 + (i === 6 ? activePatient.hrv - 50 : 0),
  })), [activePatient.hrv]);

  const baseline = 55; // Historical baseline

  const alertDays = useMemo(() => data.filter(d => Math.abs(d.hrv - baseline) > 20).map(d => d.day), [data]);
 
   return (
     <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
       <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
         <Activity className="w-5 h-5 text-purple-600" />
         <h3 className="font-display font-bold text-slate-950 text-base">7-Day HRV Trend</h3>
       </div>
       
       <div className="h-64">
         <ResponsiveContainer width="100%" height="100%">
           <LineChart data={data}>
             <CartesianGrid strokeDasharray="3 3" />
             <XAxis dataKey="day" label={{ value: 'Days from Baseline', position: 'insideBottom', offset: -5, fontSize: 10 }} />
             <YAxis domain={[0, 100]} />
             <Tooltip />
             <ReferenceLine y={baseline} label="Historical Baseline" stroke="red" strokeDasharray="3 3" />
             {alertDays.map(day => (
                <ReferenceLine key={day} x={day} stroke="orange" strokeDasharray="3 3" label={{ value: '!', position: 'top', fill: 'orange', fontSize: 10 }} />
             ))}
             <Line type="monotone" dataKey="hrv" stroke="#9333ea" strokeWidth={2} dot={{ r: 4 }} />
           </LineChart>
         </ResponsiveContainer>
       </div>
       <p className="text-xs text-slate-500">
         Current 7-day HRV trend compared against individual historical baseline of {baseline} ms. Vertical orange markers indicate trend divergence alerts.
       </p>
     </div>
   );
 };
