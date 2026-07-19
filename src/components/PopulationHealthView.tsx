import React from 'react';
import { Users, AlertTriangle } from 'lucide-react';

export const PopulationHealthView: React.FC<{ patients: any[] }> = ({ patients }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center space-x-2 mb-6">
        <Users className="w-5 h-5 text-indigo-600" />
        <h3 className="font-display font-bold text-slate-950 text-lg">Population Health Summary</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">EF (%)</th>
              <th className="px-4 py-3">BNP</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {patients.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-slate-900">{p.name}</td>
                <td className="px-4 py-3">{p.ejectionFraction}</td>
                <td className="px-4 py-3">{p.bnp}</td>
                <td className="px-4 py-3">
                   {p.ejectionFraction < 35 ? (
                     <span className="px-2 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                        High Risk
                     </span>
                   ) : (
                     <span className="px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                        Stable
                     </span>
                   )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
