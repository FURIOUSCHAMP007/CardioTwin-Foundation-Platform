/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PatientProfile {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  nyhaClass: 'I' | 'II' | 'III' | 'IV';
  etiology: 'Ischemic Cardiomyopathy' | 'Non-Ischemic Dilated Cardiomyopathy' | 'Hypertrophic Cardiomyopathy' | 'Hypertensive Heart Disease';
  
  // Vital metrics
  ejectionFraction: number; // %
  bnp: number; // pg/mL (Brain Natriuretic Peptide)
  troponinT: number; // ng/mL
  creatinine: number; // mg/dL
  systolicBP: number; // mmHg
  diastolicBP: number; // mmHg
  heartRate: number; // bpm
  peakVo2: number; // ml/kg/min
  spo2: number; // %
  sodium: number; // mEq/L
  potassium: number; // mEq/L

  // Imaging / Structural (Phase 1)
  lgeFibrosis: number; // % of myocardium (Late Gadolinium Enhancement)
  lvedv: number; // mL (LV End-Diastolic Volume)
  lvesv: number; // mL (LV End-Systolic Volume)
  massRatio: number; // g/m2

  // ECG metrics
  qrsDuration: number; // ms
  qtcInterval: number; // ms
  arrhythmiaHistory: string; // e.g., "Atrial Fibrillation", "Frequent PVCs", "None"

  // Genomics (Phase 1)
  prsPercentile: number; // Polygenic Risk Score percentile
  geneMutation: 'TTN (Titin) Variant' | 'MYBPC3 Variant' | 'LMNA Variant' | 'None detected';

  // Current Medications
  medications: {
    sglt2i: boolean; // SGLT2 Inhibitor (Dapagliflozin / Empagliflozin)
    arni: boolean; // ARNI (Sacubitril / Valsartan) or ACEi/ARB
    betaBlocker: boolean; // e.g., Carvedilol, Metoprolol Succinate
    mra: boolean; // Mineralocorticoid Receptor Antagonist (Spironolactone)
    loopDiuretic: boolean; // Furosemide / Bumetanide
  };

  // Clinical Text Reports
  reports: {
    radiology: string;
    echoHighlight: string;
    progressNote: string;
  };

  // True/Historic trajectory logs (over past year) and predictions (Phase 5 & 6)
  trajectory: {
    months: number[]; // -12, -6, 0 (current), 1, 3, 12 (predictions)
    ef: number[];
    bnp: number[];
    lvedv: number[];
    kidneyRisk: number[]; // scale 0-100
  };

  // Clinical Milestones/Hospitalization Events
  milestones?: Milestone[];

  // Medication History/Changes
  medicationChanges?: {
    days: number;
    medication: string;
    change: 'started' | 'stopped';
  }[];

  // Clinician Notes
  notes?: string[];
}

export interface ScenarioEvent {
  id: string;
  description: string;
  type: 'Acute' | 'Chronic' | 'Intervention';
}

export interface Scenario {
  id: string;
  name: string;
  events: ScenarioEvent[];
}

export interface Milestone {
  date: string;
  event: string;
  category?: 'Surgical' | 'Event' | 'Medication';
  specialty?: string;
  outcome?: string;
  impact?: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  journal: string;
  targetVenue: string;
  contributions: string[];
  status: 'In Prep' | 'Drafting' | 'Under Review' | 'Published';
  content: string;
}

export interface FederatedNode {
  id: string;
  name: string;
  patientsSynced: number;
  localLoss: number;
  localAccuracy: number;
  status: 'Syncing' | 'Idle' | 'Offline';
  hardware: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: Date;
  guidelinesGrounding?: string[];
  suggestedTherapies?: {
    intervention: string;
    rationale: string;
    benefit: string;
  }[];
}

export interface EventMarker {
  time: number;
  duration?: number;
  type: 'medication' | 'exercise' | 'hospitalization';
  label: string;
  note?: string;
}
