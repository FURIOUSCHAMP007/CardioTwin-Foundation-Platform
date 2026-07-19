import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ClinicalAlertsProps {
  allPatients: any[];
}

export function ClinicalAlerts({ allPatients }: ClinicalAlertsProps) {
  const criticalPatients = allPatients.filter(patient => 
    patient.bnp > 1500 || 
    patient.ejectionFraction < 20 || 
    patient.nyhaClass === 'IV'
  );

  if (criticalPatients.length === 0) return null;

  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center space-x-2">
        <AlertTriangle className="w-5 h-5 text-red-600" />
        <h3 className="font-display font-bold text-red-950 text-base">Clinical Alerts</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {criticalPatients.map(patient => (
          <div key={patient.id} className="bg-white p-4 rounded-xl border border-red-100 shadow-sm flex items-center justify-between">
            <div>
              <p className="font-bold text-sm text-red-900">{patient.name}</p>
              <p className="text-xs text-red-700">Needs immediate attention</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] bg-red-100 text-red-800 font-mono px-2 py-1 rounded-full font-bold">
                {patient.nyhaClass === 'IV' ? 'NYHA IV' : patient.bnp > 1500 ? 'BNP High' : 'Low EF'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
