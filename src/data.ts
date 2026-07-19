/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PatientProfile, ResearchPaper, FederatedNode } from './types';

export const PATIENTS: PatientProfile[] = [
  {
    id: 'CT-9041',
    name: 'Arthur Pendelton',
    age: 68,
    gender: 'Male',
    nyhaClass: 'III',
    etiology: 'Ischemic Cardiomyopathy',
    ejectionFraction: 24,
    bnp: 1250,
    troponinT: 0.08,
    creatinine: 1.2,
    systolicBP: 110,
    diastolicBP: 68,
    heartRate: 78,
    peakVo2: 12.4,
    spo2: 94,
    sodium: 136,
    potassium: 4.2,
    lgeFibrosis: 18.5,
    lvedv: 210,
    lvesv: 160,
    massRatio: 125,
    qrsDuration: 142,
    qtcInterval: 465,
    arrhythmiaHistory: 'Nonsustained Ventricular Tachycardia (NSVT)',
    prsPercentile: 74,
    geneMutation: 'None detected',
    medications: {
      sglt2i: false,
      arni: false,
      betaBlocker: true, // Metoprolol Succinate 50mg QD
      mra: false,
      loopDiuretic: true, // Furosemide 40mg QD
    },
    milestones: [
      { date: '2025-01-15', event: 'Primary Myocardial Infarction' },
      { date: '2025-06-20', event: 'First Heart Failure Hospitalization' },
      { date: '2026-02-10', event: 'ICD Implantation' }
    ],
    medicationChanges: [
      { days: -10, medication: 'SGLT2i', change: 'started' },
      { days: 20, medication: 'ARNI', change: 'started' }
    ],
    reports: {
      radiology: 'Chest X-ray shows cardiomegaly with mild pulmonary vascular congestion and trace bilateral pleural effusions. No acute focal consolidations.',
      echoHighlight: 'Severe global left ventricular hypokinesis. LV ejection fraction estimated at 24%. Moderate-to-severe mitral regurgitation. Left atrial enlargement.',
      progressNote: 'Patient reports progressive dyspnea on minimal exertion (climbing 1 flight of stairs) and trace ankle edema. BP stable. Lungs with distant rales at bases.'
    },
    trajectory: {
      months: [-12, -6, 0, 1, 3, 12],
      ef: [28, 26, 24, 25, 27, 29],
      bnp: [850, 1050, 1250, 1150, 950, 800],
      lvedv: [195, 202, 210, 208, 204, 198],
      kidneyRisk: [15, 18, 22, 25, 23, 20]
    }
  },
  {
    id: 'CT-4109',
    name: 'Elena Rostova',
    age: 45,
    gender: 'Female',
    nyhaClass: 'II',
    etiology: 'Hypertrophic Cardiomyopathy',
    ejectionFraction: 62,
    bnp: 480,
    troponinT: 0.02,
    creatinine: 0.9,
    systolicBP: 125,
    diastolicBP: 76,
    heartRate: 64,
    peakVo2: 18.2,
    spo2: 98,
    sodium: 140,
    potassium: 4.5,
    lgeFibrosis: 8.2,
    lvedv: 115,
    lvesv: 44,
    massRatio: 165,
    qrsDuration: 98,
    qtcInterval: 430,
    arrhythmiaHistory: 'Paroxysmal Atrial Fibrillation',
    prsPercentile: 94,
    geneMutation: 'MYBPC3 Variant',
    medications: {
      sglt2i: false,
      arni: false,
      betaBlocker: true, // Bisoprolol 5mg QD
      mra: false,
      loopDiuretic: false
    },
    milestones: [
      { date: '2026-01-05', event: 'Hypertrophic Cardiomyopathy Diagnosis' },
      { date: '2026-05-12', event: 'Paroxysmal AFib Detection' }
    ],
    reports: {
      radiology: 'Lung fields clear. Cardiac silhouette is normal size on CXR, but with left contour rounding indicative of LV hypertrophy.',
      echoHighlight: 'Asymmetric septal hypertrophy with maximal wall thickness of 22mm. Hyperdynamic LV systolic function (EF 62%). Severe diastolic dysfunction (Grade II). Systolic anterior motion (SAM) of the mitral valve present.',
      progressNote: 'Palpitations reported twice weekly, self-terminating within minutes. Confirmed paroxysmal AFib on mobile Holter. Stable exercise tolerance but periodic chest tightness.'
    },
    trajectory: {
      months: [-12, -6, 0, 1, 3, 12],
      ef: [65, 63, 62, 62, 62, 61],
      bnp: [350, 410, 480, 460, 420, 390],
      lvedv: [120, 118, 115, 116, 117, 118],
      kidneyRisk: [10, 11, 12, 13, 12, 11]
    }
  },
  {
    id: 'CT-3382',
    name: 'Marcus Vance',
    age: 58,
    gender: 'Male',
    nyhaClass: 'III',
    etiology: 'Non-Ischemic Dilated Cardiomyopathy',
    ejectionFraction: 18,
    bnp: 1980,
    troponinT: 0.05,
    creatinine: 1.8,
    systolicBP: 102,
    diastolicBP: 62,
    heartRate: 85,
    peakVo2: 9.8,
    spo2: 92,
    sodium: 133,
    potassium: 5.1,
    lgeFibrosis: 12.1,
    lvedv: 245,
    lvesv: 201,
    massRatio: 138,
    qrsDuration: 158,
    qtcInterval: 480,
    arrhythmiaHistory: 'Frequent PVCs (15% burden)',
    prsPercentile: 82,
    geneMutation: 'TTN (Titin) Variant',
    medications: {
      sglt2i: true, // Dapagliflozin 10mg QD
      arni: true, // low dose Sacubitril/Valsartan 24/26mg BID
      betaBlocker: true, // Carvedilol 6.25mg BID
      mra: false,
      loopDiuretic: true, // Torsemide 20mg QD
    },
    milestones: [
      { date: '2025-08-20', event: 'Non-Ischemic Cardiomyopathy Diagnosis' },
      { date: '2026-03-15', event: 'Acute Decompensated Heart Failure' }
    ],
    reports: {
      radiology: 'Moderate cardiomegaly, diffuse interstitial markings consistent with pulmonary congestion. Left basilar atelectasis.',
      echoHighlight: 'Severe ventricular dilation with global hypokinesis. LVEF 18%. Severe mitral and tricuspid regurgitation. Right ventricular dysfunction noted.',
      progressNote: 'Patient reports persistent orthopnea and paroxysmal nocturnal dyspnea. Marginal renal perfusion (Creatinine elevated to 1.8). Potassium slightly high (5.1). Blood pressure low but tolerated.'
    },
    trajectory: {
      months: [-12, -6, 0, 1, 3, 12],
      ef: [22, 20, 18, 19, 21, 25],
      bnp: [1450, 1720, 1980, 1800, 1550, 1200],
      lvedv: [230, 238, 245, 242, 235, 222],
      kidneyRisk: [32, 40, 55, 58, 48, 38]
    }
  },
  {
    id: 'CT-0001', name: 'Patient 01 (HFrEF)', age: 60, gender: 'Male', nyhaClass: 'III', etiology: 'Ischemic Cardiomyopathy', ejectionFraction: 25, bnp: 1500, troponinT: 0.1, creatinine: 1.5, systolicBP: 100, diastolicBP: 60, heartRate: 80, peakVo2: 12, spo2: 95, sodium: 135, potassium: 4.0, lgeFibrosis: 20, lvedv: 220, lvesv: 180, massRatio: 130, qrsDuration: 140, qtcInterval: 470, arrhythmiaHistory: 'None', prsPercentile: 50, geneMutation: 'None detected', medications: { sglt2i: true, arni: true, betaBlocker: true, mra: true, loopDiuretic: true }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [20, 22, 25, 26, 28, 30], bnp: [1800, 1650, 1500, 1400, 1200, 1000], lvedv: [240, 230, 220, 215, 210, 200], kidneyRisk: [20, 25, 30, 25, 20, 15] }
  },
  {
    id: 'CT-0002', name: 'Patient 02 (HFpEF)', age: 70, gender: 'Female', nyhaClass: 'II', etiology: 'Hypertensive Heart Disease', ejectionFraction: 55, bnp: 300, troponinT: 0.01, creatinine: 1.0, systolicBP: 140, diastolicBP: 85, heartRate: 70, peakVo2: 15, spo2: 98, sodium: 140, potassium: 4.2, lgeFibrosis: 5, lvedv: 100, lvesv: 40, massRatio: 150, qrsDuration: 90, qtcInterval: 420, arrhythmiaHistory: 'None', prsPercentile: 60, geneMutation: 'None detected', medications: { sglt2i: true, arni: false, betaBlocker: true, mra: false, loopDiuretic: true }, milestones: [], reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [56, 55, 55, 55, 56, 57], bnp: [250, 280, 300, 290, 280, 270], lvedv: [95, 98, 100, 100, 99, 98], kidneyRisk: [5, 6, 7, 7, 6, 5] }
  },
  {
    id: 'CT-0003', name: 'Patient 03 (HFmrEF)', age: 55, gender: 'Male', nyhaClass: 'II', etiology: 'Ischemic Cardiomyopathy', ejectionFraction: 45, bnp: 600, troponinT: 0.05, creatinine: 1.1, systolicBP: 120, diastolicBP: 75, heartRate: 75, peakVo2: 17, spo2: 97, sodium: 138, potassium: 4.1, lgeFibrosis: 10, lvedv: 150, lvesv: 80, massRatio: 120, qrsDuration: 110, qtcInterval: 440, arrhythmiaHistory: 'None', prsPercentile: 55, geneMutation: 'None detected', medications: { sglt2i: true, arni: true, betaBlocker: true, mra: false, loopDiuretic: false }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [35, 40, 45, 47, 49, 51], bnp: [800, 700, 600, 550, 450, 350], lvedv: [170, 160, 150, 145, 140, 135], kidneyRisk: [10, 12, 14, 12, 10, 8] }
  },
  {
    id: 'CT-0004', name: 'Patient 04 (HCM)', age: 35, gender: 'Female', nyhaClass: 'I', etiology: 'Hypertrophic Cardiomyopathy', ejectionFraction: 65, bnp: 100, troponinT: 0.01, creatinine: 0.8, systolicBP: 115, diastolicBP: 70, heartRate: 60, peakVo2: 25, spo2: 99, sodium: 142, potassium: 4.3, lgeFibrosis: 2, lvedv: 90, lvesv: 30, massRatio: 200, qrsDuration: 85, qtcInterval: 410, arrhythmiaHistory: 'None', prsPercentile: 90, geneMutation: 'MYBPC3 Variant', medications: { sglt2i: false, arni: false, betaBlocker: true, mra: false, loopDiuretic: false }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [65, 65, 65, 65, 65, 65], bnp: [90, 95, 100, 100, 95, 90], lvedv: [90, 90, 90, 90, 90, 90], kidneyRisk: [1, 2, 2, 2, 2, 1] }
  },
  {
    id: 'CT-0005', name: 'Patient 05 (AS)', age: 75, gender: 'Male', nyhaClass: 'III', etiology: 'Non-Ischemic Dilated Cardiomyopathy', ejectionFraction: 50, bnp: 800, troponinT: 0.03, creatinine: 1.3, systolicBP: 130, diastolicBP: 70, heartRate: 72, peakVo2: 11, spo2: 94, sodium: 137, potassium: 4.0, lgeFibrosis: 15, lvedv: 130, lvesv: 65, massRatio: 180, qrsDuration: 120, qtcInterval: 450, arrhythmiaHistory: 'AFib', prsPercentile: 70, geneMutation: 'None detected', medications: { sglt2i: false, arni: false, betaBlocker: true, mra: false, loopDiuretic: true }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [55, 52, 50, 48, 45, 40], bnp: [500, 650, 800, 900, 1100, 1300], lvedv: [120, 125, 130, 135, 140, 150], kidneyRisk: [15, 20, 25, 30, 35, 40] }
  },
  {
    id: 'CT-0006', name: 'Patient 06 (MR)', age: 65, gender: 'Female', nyhaClass: 'III', etiology: 'Non-Ischemic Dilated Cardiomyopathy', ejectionFraction: 35, bnp: 1100, troponinT: 0.04, creatinine: 1.2, systolicBP: 105, diastolicBP: 65, heartRate: 82, peakVo2: 10, spo2: 93, sodium: 136, potassium: 4.1, lgeFibrosis: 12, lvedv: 200, lvesv: 130, massRatio: 140, qrsDuration: 135, qtcInterval: 460, arrhythmiaHistory: 'None', prsPercentile: 65, geneMutation: 'None detected', medications: { sglt2i: true, arni: true, betaBlocker: true, mra: true, loopDiuretic: true }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [40, 37, 35, 34, 33, 32], bnp: [900, 1000, 1100, 1150, 1200, 1250], lvedv: [180, 190, 200, 205, 210, 215], kidneyRisk: [20, 25, 30, 35, 40, 45] }
  },
  {
    id: 'CT-0007', name: 'Patient 07 (Amyloid)', age: 72, gender: 'Male', nyhaClass: 'IV', etiology: 'Non-Ischemic Dilated Cardiomyopathy', ejectionFraction: 40, bnp: 2000, troponinT: 0.15, creatinine: 1.6, systolicBP: 95, diastolicBP: 55, heartRate: 90, peakVo2: 8, spo2: 90, sodium: 134, potassium: 4.5, lgeFibrosis: 30, lvedv: 110, lvesv: 70, massRatio: 220, qrsDuration: 100, qtcInterval: 480, arrhythmiaHistory: 'AFib', prsPercentile: 85, geneMutation: 'TTN (Titin) Variant', medications: { sglt2i: false, arni: false, betaBlocker: false, mra: false, loopDiuretic: true }, milestones: [], reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [45, 42, 40, 38, 35, 30], bnp: [1500, 1750, 2000, 2200, 2500, 3000], lvedv: [105, 108, 110, 112, 115, 120], kidneyRisk: [40, 50, 60, 70, 80, 90] }
  },
  {
    id: 'CT-0008', name: 'Patient 08 (Tachy)', age: 25, gender: 'Male', nyhaClass: 'II', etiology: 'Non-Ischemic Dilated Cardiomyopathy', ejectionFraction: 30, bnp: 500, troponinT: 0.02, creatinine: 0.9, systolicBP: 110, diastolicBP: 60, heartRate: 120, peakVo2: 20, spo2: 98, sodium: 140, potassium: 4.2, lgeFibrosis: 5, lvedv: 180, lvesv: 120, massRatio: 110, qrsDuration: 100, qtcInterval: 430, arrhythmiaHistory: 'SVT', prsPercentile: 40, geneMutation: 'None detected', medications: { sglt2i: false, arni: false, betaBlocker: true, mra: false, loopDiuretic: false }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [20, 25, 30, 35, 45, 55], bnp: [800, 650, 500, 400, 300, 200], lvedv: [200, 190, 180, 170, 150, 130], kidneyRisk: [10, 8, 6, 5, 4, 3] }
  },
  {
    id: 'CT-0009', name: 'Patient 09 (Viral)', age: 40, gender: 'Female', nyhaClass: 'III', etiology: 'Non-Ischemic Dilated Cardiomyopathy', ejectionFraction: 20, bnp: 1600, troponinT: 0.5, creatinine: 1.0, systolicBP: 105, diastolicBP: 65, heartRate: 95, peakVo2: 11, spo2: 96, sodium: 137, potassium: 4.1, lgeFibrosis: 15, lvedv: 230, lvesv: 180, massRatio: 120, qrsDuration: 130, qtcInterval: 460, arrhythmiaHistory: 'PVCs', prsPercentile: 50, geneMutation: 'None detected', medications: { sglt2i: true, arni: true, betaBlocker: true, mra: true, loopDiuretic: true }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [10, 15, 20, 25, 35, 50], bnp: [2500, 2000, 1600, 1200, 800, 400], lvedv: [250, 240, 230, 220, 200, 170], kidneyRisk: [30, 25, 20, 15, 10, 5] }
  },
  {
    id: 'CT-0010', name: 'Patient 10 (Stable)', age: 60, gender: 'Male', nyhaClass: 'II', etiology: 'Ischemic Cardiomyopathy', ejectionFraction: 40, bnp: 200, troponinT: 0.01, creatinine: 1.1, systolicBP: 125, diastolicBP: 75, heartRate: 65, peakVo2: 18, spo2: 98, sodium: 140, potassium: 4.2, lgeFibrosis: 10, lvedv: 140, lvesv: 80, massRatio: 130, qrsDuration: 110, qtcInterval: 440, arrhythmiaHistory: 'None', prsPercentile: 45, geneMutation: 'None detected', medications: { sglt2i: true, arni: true, betaBlocker: true, mra: false, loopDiuretic: false }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [40, 40, 40, 40, 40, 40], bnp: [200, 200, 200, 200, 200, 200], lvedv: [140, 140, 140, 140, 140, 140], kidneyRisk: [5, 5, 5, 5, 5, 5] }
  },
  {
    id: 'CT-0011', name: 'Patient 11 (Unstable)', age: 65, gender: 'Male', nyhaClass: 'IV', etiology: 'Ischemic Cardiomyopathy', ejectionFraction: 15, bnp: 2500, troponinT: 0.2, creatinine: 2.0, systolicBP: 90, diastolicBP: 50, heartRate: 100, peakVo2: 7, spo2: 90, sodium: 130, potassium: 5.5, lgeFibrosis: 25, lvedv: 260, lvesv: 220, massRatio: 150, qrsDuration: 160, qtcInterval: 500, arrhythmiaHistory: 'VT', prsPercentile: 95, geneMutation: 'None detected', medications: { sglt2i: false, arni: false, betaBlocker: true, mra: false, loopDiuretic: true }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [20, 18, 15, 12, 10, 5], bnp: [1500, 2000, 2500, 3000, 3500, 4000], lvedv: [230, 245, 260, 275, 290, 305], kidneyRisk: [40, 50, 60, 70, 80, 90] }
  },
  {
    id: 'CT-0012', name: 'Patient 12 (RV)', age: 50, gender: 'Female', nyhaClass: 'III', etiology: 'Non-Ischemic Dilated Cardiomyopathy', ejectionFraction: 45, bnp: 900, troponinT: 0.04, creatinine: 1.0, systolicBP: 105, diastolicBP: 65, heartRate: 85, peakVo2: 12, spo2: 92, sodium: 138, potassium: 4.1, lgeFibrosis: 5, lvedv: 120, lvesv: 60, massRatio: 110, qrsDuration: 120, qtcInterval: 430, arrhythmiaHistory: 'None', prsPercentile: 50, geneMutation: 'None detected', medications: { sglt2i: false, arni: false, betaBlocker: true, mra: false, loopDiuretic: true }, reports: { radiology: '', echoHighlight: '', progressNote: '' }, trajectory: { months: [-12, -6, 0, 1, 3, 12], ef: [50, 48, 45, 43, 40, 35], bnp: [600, 750, 900, 1000, 1150, 1300], lvedv: [110, 115, 120, 125, 130, 135], kidneyRisk: [10, 15, 20, 25, 30, 35] }
  }
];

export const PAPERS: ResearchPaper[] = [
  {
    id: 'PUB-1',
    title: 'CardioFM: Pretraining a Multimodal Foundation Model Across Electrocardiography, Cardiac MRI, and EHR Text',
    journal: 'Nature Medicine (Under Review)',
    targetVenue: 'Nature Medicine',
    contributions: [
      'Pretrained on 450,000 paired patients across 12-lead ECG, 3D Cardiac MRI, and clinical notes.',
      'Achieves state-of-the-art zero-shot heart failure diagnosis accuracy (AUC: 0.942).',
      'Unified transformer embedding space representing complex temporal and morphological phenotypes.'
    ],
    status: 'Under Review',
    content: 'Cardiovascular AI is historically fragmented across single-modality architectures (e.g., CNNs for MRI segmentations, 1D ResNets for ECG). We introduce CardioFM, a multimodal foundation model pre-trained via self-supervised contrastive learning on over 450,000 matched cardiac records. By aligning spatial MRI, temporal ECG patterns, and dense clinical EHR text, CardioFM produces a unified 512-dimensional embedding that captures dynamic organ-level and functional physiology.'
  },
  {
    id: 'PUB-2',
    title: 'CardioTwin: Dynamic Heart Failure Digital Twins for Longitudinal Progression Modeling and Causal Guideline Emulation',
    journal: 'Nature Digital Medicine',
    targetVenue: 'Nature Digital Medicine',
    contributions: [
      'Proposes longitudinal patient trajectory modeling with attention-based disease progression kernels.',
      'Employs causal treatment effect estimation to simulate the clinical impact of drug combinations.',
      'Validation across four independent global cohorts (UK Biobank, MIMIC-IV-ECG, and multi-center systems).'
    ],
    status: 'Published',
    content: 'Standard heart failure prognosis relies on static models predicting 30-day outcomes. CardioTwin constructs a continuous-time digital twin from initial multimodal embeddings. By feeding daily wearable telemetry and serial labs, CardioTwin dynamically projects EF, BNP, and LVEDV up to 365 days. We incorporate causal inference networks trained on historical trial data to simulate pharmacological adjustments, offering clinician-guided counterfactual treatment pathways.'
  },
  {
    id: 'PUB-3',
    title: 'Federated CardioTwin: Multi-Center Privacy-Preserving Optimization of Deep Generative Cardiac Models',
    journal: 'Medical Image Analysis (MICCAI Selected)',
    targetVenue: 'MICCAI',
    contributions: [
      'Decentralized model optimization across 4 major medical centers using NVIDIA FLARE.',
      'No raw DICOM or ECG data ever leaves individual hospital secure firewalls.',
      'Proves robust performance under high domain-shift and varying medical hardware scanners.'
    ],
    status: 'Drafting',
    content: 'Multi-center training is critical to eliminate racial and socio-demographic biases in clinical AI. However, patient privacy and security regulations severely restrict clinical data sharing. We deploy Federated CardioTwin across four clinical networks. Using differential privacy and secure aggregation, our federated network converges to 98.4% of the centralized performance baseline without transmitting an individual voxel.'
  }
];

export const FEDERATED_NODES: FederatedNode[] = [
  {
    id: 'NODE-A',
    name: 'Massachusetts General Hospital (MGH)',
    patientsSynced: 124500,
    localLoss: 0.084,
    localAccuracy: 94.2,
    status: 'Syncing',
    hardware: '8x NVIDIA DGX H100'
  },
  {
    id: 'NODE-B',
    name: 'Mayo Clinic Cardiovascular Center',
    patientsSynced: 98100,
    localLoss: 0.092,
    localAccuracy: 93.8,
    status: 'Idle',
    hardware: '4x NVIDIA DGX A100'
  },
  {
    id: 'NODE-C',
    name: 'Cleveland Clinic Foundation',
    patientsSynced: 142300,
    localLoss: 0.076,
    localAccuracy: 95.1,
    status: 'Syncing',
    hardware: '16x NVIDIA DGX H100'
  },
  {
    id: 'NODE-D',
    name: 'Charité - Universitätsmedizin Berlin',
    patientsSynced: 85200,
    localLoss: 0.105,
    localAccuracy: 92.4,
    status: 'Offline',
    hardware: '2x NVIDIA DGX A100'
  }
];

export const REFRENCED_GUIDELINES = [
  {
    source: 'ESC 2023 Heart Failure Guidelines',
    recommendation: 'SGLT2 inhibitors (Dapagliflozin/Empagliflozin) are strongly recommended (Class I, Level A) for all patients with HFrEF to reduce heart failure hospitalization and cardiovascular mortality, regardless of the presence of Type 2 Diabetes.',
    targetClass: 'HFrEF (EF < 40%)'
  },
  {
    source: 'ACC/AHA 2022 HF Guidelines',
    recommendation: 'ARNI (Sacubitril/Valsartan) is designated as a Class 1 Class-of-Recommendation to replace ACEi or ARB in patients with HFrEF and NYHA class II-III symptoms to optimize survival and reverse remodel ventricular volumes.',
    targetClass: 'NYHA Class II-III, HFrEF'
  },
  {
    source: 'ACC/AHA 2022 Guideline-Directed Medical Therapy',
    recommendation: 'Beta-blockers (proven: Bisoprolol, Carvedilol, Metoprolol Succinate) are Class I indications for HFrEF. Doses should be uptitrated to maximum tolerated target doses as evaluated in major RCTs.',
    targetClass: 'All stable HFrEF'
  },
  {
    source: 'MRA Clinical Evidence (EMPHASIS-HF)',
    recommendation: 'MRA (Spironolactone/Eplerenone) reduces mortality by 30% in mild-to-severe HFrEF. Closely monitor Serum Creatinine (must be < 2.5mg/dL) and Potassium (must be < 5.0mEq/L) to prevent hyperkalemia.',
    targetClass: 'NYHA Class II-IV, EF <= 35%'
  }
];
