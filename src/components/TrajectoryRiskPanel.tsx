import React from 'react';
import { ShieldAlert, Info } from 'lucide-react';
import { PatientProfile } from '../types';

interface TrajectoryRiskPanelProps {
  patient: PatientProfile;
}

export const TrajectoryRiskPanel: React.FC<TrajectoryRiskPanelProps> = ({ patient }) => {
  const traj = patient.trajectory;
  const ef12m = traj?.ef[5] || 0; // 12-month projection

  let riskLevel: 'High' | 'Intermediate' | 'Low' = 'Low';
  let guideline = '';

  if (ef12m < 35) {
    riskLevel = 'High';
    guideline = 'Initiate/optimize Guideline-Directed Medical Therapy (GDMT) including SGLT2i, ARNI, MRA, and beta-blockers. Assess for ICD/CRT placement. Close clinical monitoring within 1-2 weeks of titration.';
  } else if (ef12m < 50) {
    riskLevel = 'Intermediate';
    guideline = 'Optimize GDMT dosage to target doses. Lifestyle modification, smoking cessation, cardiac rehab referral. Reassess ejection fraction in 3 months.';
  } else {
    riskLevel = 'Low';
    guideline = 'Continue maintenance therapy. Focus on prevention, healthy lifestyle maintenance, and annual clinical evaluation with echocardiography.';
  }

  const riskColor = riskLevel === 'High' ? 'text-red-500 bg-red-50 border-red-200' : 
                    riskLevel === 'Intermediate' ? 'text-amber-500 bg-amber-50 border-amber-200' : 
                    'text-emerald-500 bg-emerald-50 border-emerald-200';

  return (
    <div className="p-4.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-widest">
          Risk Profile: {riskLevel} Risk
        </span>
        <ShieldAlert className={`w-5 h-5 ${riskLevel === 'High' ? 'text-red-500' : riskLevel === 'Intermediate' ? 'text-amber-500' : 'text-emerald-500'}`} />
      </div>
      <div className={`p-3 rounded-lg border ${riskColor}`}>
        <div className="flex items-start space-x-2">
            <Info className="w-4 h-4 mt-0.5" />
            <p className="text-xs font-medium">{guideline}</p>
        </div>
      </div>
    </div>
  );
};
