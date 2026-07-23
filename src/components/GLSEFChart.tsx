import React, { useMemo } from 'react';
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Activity } from 'lucide-react';

export const GLSEFChart: React.FC<{ activePatient: any }> = ({ activePatient }) => {
  const trajectory = activePatient.trajectory;
  const data = trajectory.months.map((month: number, index: number) => ({
    month,
    ef: trajectory.ef[index],
    gls: (trajectory.ef[index] / 2) - 20, 
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-2xs">
        <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Activity className="w-5 h-5 text-indigo-600" />
            <h3 className="font-display font-bold text-slate-950 text-base">GLS vs Ejection Fraction (EF) Trend</h3>
        </div>
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" label={{ value: 'Month', position: 'insideBottom', offset: -5, fontSize: 10 }} />
                <YAxis yAxisId="left" label={{ value: 'EF (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'GLS (%)', angle: 90, position: 'insideRight', fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="ef" name="Ejection Fraction (%)" fill="#8884d8" />
                <Line yAxisId="right" type="monotone" dataKey="gls" name="GLS (%)" stroke="#ff7300" strokeWidth={2} />
            </ComposedChart>
            </ResponsiveContainer>
        </div>
    </div>
  );
};
