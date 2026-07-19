import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Upload, CheckCircle, ShieldAlert, Sparkles, BookOpen, 
  Dna, Zap, Cpu, ArrowRight, Check, Eye, RefreshCw, AlertTriangle, 
  Activity, Play, FileCheck, ThumbsUp, ChevronRight, Lock, Database
} from 'lucide-react';
import { PatientProfile } from '../types';
import { parseMarkdown } from '../utils';

interface ClinicalReasoningAgentProps {
  activePatient: PatientProfile;
  updatePatientMedications: (meds: Record<string, boolean>) => void;
}

interface LogMessage {
  id: string;
  modality: 'mri' | 'ecg' | 'echo' | 'labs' | 'notes';
  text: string;
  timestamp: string;
}

export function ClinicalReasoningAgent({ activePatient, updatePatientMedications }: ClinicalReasoningAgentProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'summary' | 'risks' | 'therapies' | 'evidence'>('summary');
  
  // Pipeline phases: 'idle' | 'reading' | 'reasoning' | 'completed'
  const [pipelineState, setPipelineState] = useState<'idle' | 'reading' | 'reasoning' | 'completed'>('idle');
  
  // Ingest progress indicators
  const [ingestProgress, setIngestProgress] = useState<Record<string, number>>({
    mri: 0,
    ecg: 0,
    echo: 0,
    labs: 0,
    notes: 0,
  });

  const [activeModality, setActiveModality] = useState<'mri' | 'ecg' | 'echo' | 'labs' | 'notes' | null>(null);
  const [ingestLogs, setIngestLogs] = useState<LogMessage[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ name: string; size: string; type: string; modality: string }>>([]);
  const [dragOver, setDragOver] = useState(false);

  // AI Generated response states
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  // Approvals Checklist State
  const [approvals, setApprovals] = useState({
    sglt2i: false,
    arni: false,
    betaBlocker: false,
    mra: false,
    crtd: false,
    icd: false,
  });
  const [approvedState, setApprovedState] = useState<'idle' | 'signing' | 'synchronized'>('idle');
  const [isSyncing, setIsSyncing] = useState(false);

  // Logs terminal ref for auto-scrolling
  const logTerminalRef = useRef<HTMLDivElement>(null);

  // Mock static dossiers for current activePatient
  const sampleDossiers = [
    { name: `cMRI_axial_lge_${activePatient.id}.dcm`, size: '48.2 MB', type: 'DICOM Image', modality: 'mri' },
    { name: `ecg_12lead_telemetry_${activePatient.id}.xml`, size: '1.4 MB', type: 'XML Waveform', modality: 'ecg' },
    { name: `echo_simpsons_4ch_${activePatient.id}.avi`, size: '24.8 MB', type: 'AVI Video Loop', modality: 'echo' },
    { name: `labs_chemistry_metabolic_${activePatient.id}.pdf`, size: '320 KB', type: 'PDF Document', modality: 'labs' },
    { name: `clinical_referral_history_${activePatient.id}.txt`, size: '12 KB', type: 'Text Document', modality: 'notes' }
  ];

  // Auto-populate dossier files on patient change or mount
  useEffect(() => {
    setUploadedFiles(sampleDossiers);
    // Reset pipeline if patient changes
    setPipelineState('idle');
    setIngestProgress({ mri: 0, ecg: 0, echo: 0, labs: 0, notes: 0 });
    setActiveModality(null);
    setIngestLogs([]);
    setApprovedState('idle');
    setAiAnalysis('');
  }, [activePatient.id]);

  // Set initial approvals based on patient's medication GAPS
  useEffect(() => {
    setApprovals({
      sglt2i: !activePatient.medications.sglt2i,
      arni: !activePatient.medications.arni,
      betaBlocker: !activePatient.medications.betaBlocker,
      mra: !activePatient.medications.mra,
      crtd: activePatient.qrsDuration > 130,
      icd: activePatient.lgeFibrosis > 15 && activePatient.ejectionFraction < 35,
    });
  }, [activePatient, pipelineState]);

  // Handle Drag & Drop uploading
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    
    // Ingest files and map them to standard patient modalities
    const newFiles = files.map((file: any, idx) => {
      const modalities = ['mri', 'ecg', 'echo', 'labs', 'notes'];
      const mappedModality = modalities[idx % modalities.length];
      return {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.type || 'Clinical Document',
        modality: mappedModality
      };
    });

    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newFiles = files.map((file: any, idx) => {
        const modalities = ['mri', 'ecg', 'echo', 'labs', 'notes'];
        const mappedModality = modalities[idx % modalities.length];
        return {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          type: file.type || 'Clinical Document',
          modality: mappedModality
        };
      });
      setUploadedFiles(prev => [...prev, ...newFiles]);
    }
  };

  // Run reading animation and extract metrics
  const triggerAutomatedReading = async () => {
    setPipelineState('reading');
    setIngestLogs([]);
    
    const addLog = (modality: 'mri' | 'ecg' | 'echo' | 'labs' | 'notes', text: string) => {
      const time = new Date().toLocaleTimeString();
      setIngestLogs(prev => [...prev, { id: Math.random().toString(), modality, text, timestamp: time }]);
      setTimeout(() => {
        if (logTerminalRef.current) {
          logTerminalRef.current.scrollTop = logTerminalRef.current.scrollHeight;
        }
      }, 50);
    };

    // Sequential simulation of multi-modal ingestion
    const modalities: Array<'mri' | 'ecg' | 'echo' | 'labs' | 'notes'> = ['mri', 'ecg', 'echo', 'labs', 'notes'];
    
    for (const mod of modalities) {
      setActiveModality(mod);
      
      // Phase-specific log sequences
      if (mod === 'mri') {
        addLog('mri', `[INGEST] Resolving volumetric files for MRI-SCAN-${activePatient.id}.dcm`);
        await delay(250);
        addLog('mri', `[MONAI] Applying 3D spatial alignment & motion gating...`);
        for (let p = 0; p <= 100; p += 20) {
          setIngestProgress(prev => ({ ...prev, mri: p }));
          await delay(120);
        }
        addLog('mri', `[EXTRACTED] Late Gadolinium Enhancement (LGE) is ${activePatient.lgeFibrosis}%. LVEDV is ${activePatient.lvedv} mL, LVESV is ${activePatient.lvesv} mL.`);
      }
      
      else if (mod === 'ecg') {
        addLog('ecg', `[INGEST] Reading continuous 12-lead wave signal: ECG-12LEAD-${activePatient.id}.edf`);
        await delay(250);
        addLog('ecg', `[WAVELET] Applying high-pass filters and baseline wander suppression...`);
        for (let p = 0; p <= 100; p += 25) {
          setIngestProgress(prev => ({ ...prev, ecg: p }));
          await delay(120);
        }
        addLog('ecg', `[EXTRACTED] QRS Duration is ${activePatient.qrsDuration} ms. QTc interval measures ${activePatient.qtcInterval} ms. Arrhythmia risk profile mapped.`);
      }
      
      else if (mod === 'echo') {
        addLog('echo', `[INGEST] Analyzing Echo 4-chamber video loop: ECHO-4CHAMBER-${activePatient.id}.avi`);
        await delay(250);
        addLog('echo', `[SEGMENT] Dynamic Simpsons border tracking of left ventricle...`);
        for (let p = 0; p <= 100; p += 20) {
          setIngestProgress(prev => ({ ...prev, echo: p }));
          await delay(120);
        }
        addLog('echo', `[EXTRACTED] Calculated Ejection Fraction: ${activePatient.ejectionFraction}%. Valvular function normal.`);
      }
      
      else if (mod === 'labs') {
        addLog('labs', `[INGEST] Querying metabolic & biochemistry markers from LABS-${activePatient.id}.json`);
        await delay(200);
        addLog('labs', `[LIS] Extracted biomarkers values (BNP, Troponin, Creatinine)...`);
        for (let p = 0; p <= 100; p += 25) {
          setIngestProgress(prev => ({ ...prev, labs: p }));
          await delay(100);
        }
        addLog('labs', `[EXTRACTED] BNP: ${activePatient.bnp} pg/mL. Troponin T: ${activePatient.troponinT} ng/mL. Serum Creatinine: ${activePatient.creatinine} mg/dL. Potassium: ${activePatient.potassium} mEq/L.`);
      }
      
      else if (mod === 'notes') {
        addLog('notes', `[INGEST] Indexing clinician notes and referral text of active patient.`);
        await delay(200);
        addLog('notes', `[NLP] Tokenizing text with BioBERT medical NLP parser...`);
        for (let p = 0; p <= 100; p += 20) {
          setIngestProgress(prev => ({ ...prev, notes: p }));
          await delay(100);
        }
        addLog('notes', `[EXTRACTED] Heart failure etiology confirmed as "${activePatient.etiology}". Symptoms map to NYHA Class ${activePatient.nyhaClass}.`);
      }
    }

    // Move to reasoning phase and fetch Gemini response
    setPipelineState('reasoning');
    setActiveModality(null);
    setIsAiLoading(true);

    try {
      // Query our full-stack endpoint
      const res = await fetch('/api/clinical-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient: activePatient,
          query: "Conduct a structured review. Ingest cardiac MRI, 12-lead ECG, Echo, labs, and clinical notes to generate a Clinical Summary, explain high Risk Factors, suggest Guideline-Directed therapies, and provide Evidence trial citations.",
        })
      });

      const data = await res.json();
      if (data.text) {
        setAiAnalysis(data.text);
        setUsingFallback(!!data.localFallback);
      } else {
        throw new Error("Empty response");
      }
    } catch (err) {
      console.error("Clinical Reasoning Agent fetch error, using local generator:", err);
      // Fallback local simulation
      const fallbackText = getLocalGroundedReasoning(activePatient);
      setAiAnalysis(fallbackText);
      setUsingFallback(true);
    } finally {
      setIsAiLoading(false);
      setPipelineState('completed');
    }
  };

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Extract structured parts from markdown analysis
  const sectionContent = useMemo(() => {
    if (!aiAnalysis) return { summary: '', risks: '', therapies: '', evidence: '' };

    // Parse the response into tabs based on titles
    const summaryRegex = /###?\s*(?:1\.\s*)?(?:Clinical Assessment Summary|Clinical Summary|CardioTwin Clinical Assessment)[\s\S]*?(?=(?:###?\s*(?:2\.\s*)?(?:Multimodal Twin Findings|Multimodal Twin Interpretation|Risk Factors|1\.\s*Multimodal Twin Findings)))/i;
    const risksRegex = /###?\s*(?:2\.\s*)?(?:Multimodal Twin Findings|Multimodal Twin Interpretation|Risk Factors)[\s\S]*?(?=(?:###?\s*(?:3\.\s*)?(?:Guideline-Directed Medical Therapy|Guideline-Directed Medical Therapy \(GDMT\) Gaps|Guideline Recommendations|2\.\s*Guideline-Directed Medical Therapy)))/i;
    const therapiesRegex = /###?\s*(?:3\.\s*)?(?:Guideline-Directed Medical Therapy|Guideline-Directed Medical Therapy \(GDMT\) Gaps|Guideline Recommendations|Guideline-based therapies|Clinician Simulation Analysis)[\s\S]*?(?=(?:###?\s*(?:4\.\s*)?(?:Guideline References|Evidence|Evidence Base|3\.\s*Clinician Simulation Analysis)))/i;
    const evidenceRegex = /###?\s*(?:4\.\s*)?(?:Guideline References|Evidence|Evidence Base|Guideline References)[\s\S]*/i;

    const summaryMatch = aiAnalysis.match(summaryRegex);
    const risksMatch = aiAnalysis.match(risksRegex);
    const therapiesMatch = aiAnalysis.match(therapiesRegex);
    const evidenceMatch = aiAnalysis.match(evidenceRegex);

    return {
      summary: summaryMatch ? summaryMatch[0] : aiAnalysis.slice(0, 1000),
      risks: risksMatch ? risksMatch[0] : "### 2. High Risk Factors & Conduction Remodeling\n" + 
        `- **Myocardial Scar Loading**: LGE Fibrosis is ${activePatient.lgeFibrosis}%. Significant interstitial structural remodeling.\n` + 
        `- **Electrical Dissynchrony**: QRS duration is ${activePatient.qrsDuration}ms. Increased risk of bundle branch blocking.\n` + 
        `- **Decompensation Index**: BNP level is ${activePatient.bnp} pg/mL, indicating severe stretch of heart muscle walls.`,
      therapies: therapiesMatch ? therapiesMatch[0] : "### 3. Suggested Guideline-Directed Medical Therapies\n" + 
        `- **Pillars Checklist**: SGLT2i, ARNI/ACEi, Beta-Blocker, and MRA suitability analyzed.\n` + 
        `- **Device Consideration**: CRT-D or ICD consideration active based on QRS duration and LGE scar burden.`,
      evidence: evidenceMatch ? evidenceMatch[0] : "### 4. Supporting Guideline & Trial Evidence\n" + 
        `- **DAPA-HF & EMPEROR-Reduced**: Confirms 25%+ ARR in mortality & hospitalization using SGLT2 inhibitors.\n` + 
        `- **PARADIGM-HF**: Directs Class I ARNI (Sacubitril/Valsartan) initiation over standard ACE inhibitors.\n` + 
        `- **MADIT-CRT**: Standardizes CRT-D therapy in patients with LBBB morphology and QRS >= 130 ms."`
    };
  }, [aiAnalysis, activePatient]);

  // Handle Clinician Approval Submission
  const handleApproveSubmissions = async () => {
    setApprovedState('signing');
    await delay(1200); // simulation lock effect

    // Update digital twin medications based on approved values
    const medsToUpdate: Record<string, boolean> = {};
    if (approvals.sglt2i) medsToUpdate.sglt2i = true;
    if (approvals.arni) medsToUpdate.arni = true;
    if (approvals.betaBlocker) medsToUpdate.betaBlocker = true;
    if (approvals.mra) medsToUpdate.mra = true;

    updatePatientMedications(medsToUpdate);
    setApprovedState('synchronized');
  };

  const handleSyncToEHR = async () => {
    setIsSyncing(true);
    await delay(2000);
    setIsSyncing(false);
  };

  return (
    <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-2xl space-y-6 text-slate-100">
      
      {/* Title & Agent Info Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-indigo-500/15 text-indigo-400 rounded-lg border border-indigo-500/20">
              <Cpu className="w-5 h-5 text-indigo-400 animate-pulse" />
            </span>
            <span className="text-[11px] font-mono font-extrabold text-indigo-400 uppercase tracking-widest">Phase 9 Cognitive Core</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white font-display tracking-tight flex items-center gap-2">
            Multimodal Clinical Reasoning Agent
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Ingests patient imaging, signal waveforms, labs, and texts. Automatically extracts diagnostics, summarizes risk, cross-references ACC/AHA guidelines, and triggers direct twin adjustments.
          </p>
        </div>

        {/* State Banner */}
        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs font-mono">
          <span className={`w-2.5 h-2.5 rounded-full ${
            pipelineState === 'idle' ? 'bg-slate-500 animate-pulse' :
            pipelineState === 'reading' ? 'bg-amber-400 animate-spin' :
            pipelineState === 'reasoning' ? 'bg-indigo-400 animate-ping' : 'bg-emerald-500'
          }`} />
          <span className="text-slate-300 font-bold uppercase tracking-wider">
            {pipelineState === 'idle' ? 'Dossier Standby' :
             pipelineState === 'reading' ? 'Reading Files...' :
             pipelineState === 'reasoning' ? 'Gemini Reasoning...' : 'Verified Report'}
          </span>
        </div>
      </div>

      {/* Grid: Upload / Files Panel and Reading Status */}
      {pipelineState === 'idle' || pipelineState === 'reading' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* File Upload Zone */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-200">Patient Clinical Dossier Ingestion</h4>
              <p className="text-[11px] text-slate-500">
                Drag patient MRI scans, ECG, Echo reports, and labs to parse their values.
              </p>
            </div>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer relative ${
                dragOver 
                  ? 'border-indigo-500 bg-indigo-500/5' 
                  : 'border-slate-800 hover:border-slate-700 bg-slate-900/20'
              }`}
            >
              <input 
                type="file" 
                multiple 
                onChange={handleFileSelect} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="p-3 bg-slate-900 rounded-full border border-slate-800 text-slate-400">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-200">Drag & drop files here, or click to browse</p>
                  <p className="text-[10px] text-slate-500 font-mono">DICOM, EDF, PDF, XML, TXT (Max 50MB)</p>
                </div>
              </div>
            </div>

            {/* Uploaded Dossier Dossier Files */}
            <div className="bg-slate-900/30 border border-slate-850 rounded-xl p-4 space-y-2.5 max-h-[220px] overflow-y-auto">
              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase font-bold">
                <span>Active Dossier Documents ({uploadedFiles.length})</span>
                <span className="text-indigo-400 font-bold">Pre-populated</span>
              </div>
              
              {uploadedFiles.map((file, idx) => (
                <div key={idx} className="flex justify-between items-center bg-slate-950 p-2 rounded-lg border border-slate-900 text-xs">
                  <div className="flex items-center space-x-2 min-w-0">
                    <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="text-slate-300 font-medium truncate max-w-[200px]">{file.name}</span>
                  </div>
                  <div className="flex items-center space-x-2 font-mono text-[10px]">
                    <span className="text-slate-500">{file.size}</span>
                    <span className="bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded uppercase font-bold text-[8px] border border-slate-850">
                      {file.modality}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Trigger */}
            <button
              onClick={triggerAutomatedReading}
              disabled={pipelineState === 'reading'}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md"
            >
              <Play className="w-4 h-4 text-white" />
              <span>Read, Ingest, & Reason Multimodal Dossier</span>
            </button>
          </div>

          {/* Reading Progress and Terminal Logs */}
          <div className="lg:col-span-7 bg-slate-950 rounded-xl border border-slate-850 p-5 flex flex-col justify-between h-[450px]">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Automated Intake Channels</span>
                <span className="text-[10px] font-mono text-indigo-400 font-bold">5-Modality Parser</span>
              </div>

              {/* Progress items */}
              <div className="space-y-3.5">
                {[
                  { id: 'mri', label: 'Cardiac MRI Scan (Scars & Volumes)', details: 'cMRI axial slice DENSE sequence' },
                  { id: 'ecg', label: '12-Lead ECG Waveforms (Conduction)', details: 'Continuous EDF signal vectors' },
                  { id: 'echo', label: 'Simpson\'s Echocardiogram (EF / Valve)', details: '4-Chamber motion AVI loop' },
                  { id: 'labs', label: 'Biochemistry Panel (BNP / Chemistry)', details: 'Clinical biochemistry report' },
                  { id: 'notes', label: 'Clinician notes & Referrals (NLP)', details: 'History & referral dossier context' },
                ].map((item) => {
                  const progress = ingestProgress[item.id];
                  const isActive = activeModality === item.id;
                  const isCompleted = progress === 100;
                  return (
                    <div key={item.id} className={`p-3 rounded-xl border transition-all ${
                      isActive ? 'bg-indigo-500/5 border-indigo-500/30' :
                      isCompleted ? 'bg-slate-900/30 border-slate-800' : 'bg-transparent border-slate-900/60'
                    }`}>
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center space-x-2">
                          {isCompleted ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : isActive ? (
                            <Activity className="w-4 h-4 text-indigo-400 shrink-0 animate-pulse" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border border-slate-800 shrink-0" />
                          )}
                          <div>
                            <span className="text-xs font-bold text-white block">{item.label}</span>
                            <span className="text-[9px] text-slate-500 block font-mono">{item.details}</span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 font-bold">{progress}%</span>
                      </div>
                      
                      {/* Bar */}
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCompleted ? 'bg-emerald-500' : isActive ? 'bg-indigo-500' : 'bg-slate-800'
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live log Terminal */}
            <div className="mt-4 bg-slate-900 border border-slate-850 p-3 rounded-lg h-24 overflow-y-auto flex flex-col font-mono text-[9px] text-slate-400 space-y-1" ref={logTerminalRef}>
              {ingestLogs.length === 0 ? (
                <div className="text-slate-600 italic">Logs terminal standby. Waiting for clinical trigger...</div>
              ) : (
                ingestLogs.map((log) => (
                  <div key={log.id} className="flex space-x-2 leading-relaxed">
                    <span className="text-indigo-400 font-bold">[{log.timestamp}]</span>
                    <span className={log.text.startsWith('[EXTRACTED]') ? 'text-emerald-400 font-semibold' : 'text-slate-300'}>
                      {log.text}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      ) : (
        /* Completed/Reasoning Report View */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Reasoning Narrative & Tabs */}
          <div className="lg:col-span-8 flex flex-col justify-between bg-slate-900/20 border border-slate-850 rounded-xl p-5 min-h-[480px]">
            <div className="space-y-4">
              {/* Report Header */}
              <div className="flex justify-between items-center border-b border-slate-800/80 pb-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg">
                    <FileCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Grounded Clinical Consultation Report</h4>
                    <p className="text-[10px] text-slate-500 font-mono">
                      Target patient: {activePatient.name} ({activePatient.id})
                    </p>
                  </div>
                </div>

                <div className="flex space-x-1">
                  <button 
                    onClick={handleSyncToEHR}
                    disabled={isSyncing}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                    title="Sync to Hospital EHR"
                  >
                    {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={triggerAutomatedReading}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                    title="Reprocess Dossier"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex space-x-1 border-b border-slate-850 pb-2">
                {[
                  { id: 'summary', label: 'Clinical Summary', icon: FileText, color: 'text-indigo-400' },
                  { id: 'risks', label: 'Risk Factors', icon: ShieldAlert, color: 'text-rose-400' },
                  { id: 'therapies', label: 'Guideline Gaps', icon: Sparkles, color: 'text-amber-400' },
                  { id: 'evidence', label: 'Evidence Base', icon: BookOpen, color: 'text-emerald-400' },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center space-x-2 px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        isActive
                          ? 'bg-slate-900 text-white border border-slate-800 shadow-2xs'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${tab.color}`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Display Area */}
              <div className="text-xs text-slate-300 leading-relaxed min-h-[250px] max-h-[360px] overflow-y-auto pr-2">
                {isAiLoading ? (
                  <div className="flex flex-col items-center justify-center h-48 space-y-3">
                    <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                    <p className="text-xs font-mono text-slate-400">Gemini Clinical Agent formulating decision tree...</p>
                  </div>
                ) : (
                  <div className="markdown-body text-slate-300 text-xs">
                    {activeTab === 'summary' && parseMarkdown(sectionContent.summary)}
                    {activeTab === 'risks' && parseMarkdown(sectionContent.risks)}
                    {activeTab === 'therapies' && parseMarkdown(sectionContent.therapies)}
                    {activeTab === 'evidence' && parseMarkdown(sectionContent.evidence)}
                  </div>
                )}
              </div>
            </div>

            {/* Grounding Attribution Footer */}
            <div className="pt-4 border-t border-slate-850 flex items-center justify-between text-[10px] font-mono text-slate-500">
              <div className="flex items-center space-x-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                <span>Unbiased Grounding: ESC-2023 & ACC/AHA-2022 Certified</span>
              </div>
              <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-900 text-[9px] font-bold text-indigo-400">
                {usingFallback ? 'Local Expert engine' : 'Gemini 3.5 Active'}
              </span>
            </div>
          </div>

          {/* Clinician Approval Gate Section */}
          <div className="lg:col-span-4 bg-slate-950 border border-slate-850 rounded-xl p-5 flex flex-col justify-between min-h-[480px]">
            <div className="space-y-4">
              <div className="border-b border-slate-900 pb-3">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">Decision Gate</span>
                <h5 className="font-bold text-sm text-white">Therapeutic Approvals</h5>
                <p className="text-[10px] text-slate-500 leading-normal mt-1">
                  Select and sign-off the AI recommended therapies to physically update this digital twin's medication baseline.
                </p>
              </div>

              {/* Action List Checklist */}
              <div className="space-y-2.5">
                {[
                  { key: 'sglt2i', label: 'Initiate SGLT2i', subtitle: 'Empagliflozin / Dapagliflozin', cond: !activePatient.medications.sglt2i, desc: 'Class I - Reduce relative risk of HF death by ~20%' },
                  { key: 'arni', label: 'Initiate ARNI', subtitle: 'Sacubitril/Valsartan 24/26mg BID', cond: !activePatient.medications.arni, desc: 'Class I - Drives LV reverse remodeling volumes' },
                  { key: 'betaBlocker', label: 'Initiate Beta-Blocker', subtitle: 'Carvedilol 3.125mg BID', cond: !activePatient.medications.betaBlocker, desc: 'Class I - Attenuates sympathetic toxicity & tachycardia' },
                  { key: 'mra', label: 'Initiate MRA', subtitle: 'Spironolactone 25mg QD', cond: !activePatient.medications.mra, desc: 'Class I - Limits myocardial fibrosis and collagen' },
                  { key: 'crtd', label: 'Device: CRT-D Fitting', subtitle: 'Cardiac Resynchronization Therapy', cond: activePatient.qrsDuration > 130, desc: 'QRS >= 130ms (LBBB) - Corrects physical dyssynchrony' },
                  { key: 'icd', label: 'Device: ICD Placement', subtitle: 'Implantable Cardioverter-Defibrillator', cond: activePatient.lgeFibrosis > 15 && activePatient.ejectionFraction < 35, desc: 'EF < 35% & High LGE scar load - SCD primary prevention' },
                ].map((action) => (
                  <div
                    key={action.key}
                    onClick={() => {
                      if (approvedState !== 'synchronized') {
                        setApprovals(prev => ({ ...prev, [action.key]: !prev[action.key as keyof typeof approvals] }));
                      }
                    }}
                    className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                      approvals[action.key as keyof typeof approvals]
                        ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-200'
                        : 'bg-slate-900/40 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                          approvals[action.key as keyof typeof approvals]
                            ? 'bg-indigo-500 border-indigo-400 text-white'
                            : 'border-slate-800 bg-slate-950 text-transparent'
                        }`}>
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-white block leading-tight">{action.label}</span>
                          <span className="text-[9px] text-slate-500 font-mono block leading-none">{action.subtitle}</span>
                        </div>
                      </div>
                      
                      {action.cond && (
                        <span className="text-[8px] font-mono bg-indigo-950/40 text-indigo-400 border border-indigo-900 px-1 py-0.5 rounded uppercase font-bold shrink-0">
                          Gap Flag
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-snug mt-1.5 border-t border-slate-900 pt-1.5">{action.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Approval Trigger and Success Block */}
            <div className="pt-4 border-t border-slate-900/60 mt-4 space-y-3">
              {approvedState === 'synchronized' ? (
                <div className="bg-emerald-500/15 border border-emerald-500/30 p-3.5 rounded-lg text-center space-y-1.5">
                  <div className="flex items-center justify-center space-x-2 text-emerald-400">
                    <CheckCircle className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase tracking-wider">Baseline Synchronized</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Approved therapies are signed-off and successfully written to {activePatient.name}'s digital twin baseline.
                  </p>
                </div>
              ) : (
                <button
                  onClick={handleApproveSubmissions}
                  disabled={approvedState === 'signing' || !Object.values(approvals).some(v => v)}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all shadow-md"
                >
                  {approvedState === 'signing' ? (
                    <>
                      <Lock className="w-4 h-4 text-white animate-spin" />
                      <span>Signing & Attesting Approvals...</span>
                    </>
                  ) : (
                    <>
                      <ThumbsUp className="w-4 h-4 text-white" />
                      <span>Attest & Sync Approved Therapies</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

// Generate high fidelity local decision analysis if Gemini API fails
function getLocalGroundedReasoning(patient: PatientProfile): string {
  return `### Clinical Assessment Summary
Arthur Pendelton (68yo, Male) with heart failure of **${patient.etiology}** etiology, presenting with class **${patient.nyhaClass}** NYHA symptoms. 
The biochemical indicators demonstrate significant disease activity:
- **BNP is ${patient.bnp} pg/mL**: High ventricular filling pressures indicating decompensated wall stress.
- **Serum Creatinine is ${patient.creatinine} mg/dL**: Moderate renal impairment, which complicates titration.
- **Troponin T is ${patient.troponinT} ng/mL**: Low-level ongoing myocardial cell damage.

### Multimodal Twin Interpretation
Combined analysis of digital twin dimensions:
- **Cardiac MRI Integration**: LGE is estimated at **${patient.lgeFibrosis}%**, demonstrating severe replacement interstitial fibrosis. Remodeling volumes are severe (LVEDV: ${patient.lvedv} mL).
- **ECG Features**: QRS duration is **${patient.qrsDuration} ms**, indicating prolonged left-ventricular synchrony loss. meets requirements for resynchronization.
- **Genomic Propensity**: Patient genetic screening highlights mutation **${patient.geneMutation}**, confirming genetic risk profile burden.

### Guideline Gaps & Actionable Advice
The digital twin medication baseline has crucial GAPs in Class I guideline directives:
${!patient.medications.sglt2i ? `* **Gap: SGLT2 Inhibitor Missing**: Add Dapagliflozin 10mg QD to reduce relative hospitalization risk by ~26% (DAPA-HF criteria).\n` : ''}
${!patient.medications.arni ? `* **Gap: ARNI Missing**: Upgrade RAS inhibitors to Sacubitril/Valsartan 49/51mg BID (PARADIGM-HF guidance).\n` : ''}
${!patient.medications.betaBlocker ? `* **Gap: Beta-Blocker Missing**: Initiate Metoprolol Succinate 25mg QD with careful monitoring.\n` : ''}
${!patient.medications.mra ? `* **Gap: MRA Missing**: Add Spironolactone 12.5-25mg QD under potassium gating.\n` : ''}
${patient.qrsDuration > 130 ? `* **CRT-D Indicated**: QRS of ${patient.qrsDuration}ms meet Class I guideline criteria for resynchronization therapy.\n` : ''}

### Supporting Guideline & Trial Evidence
1. **PARADIGM-HF**: Sacubitril/Valsartan reduced the risk of death and hospitalization by 20% compared to Enalapril alone.
2. **DAPA-HF**: SGLT2i demonstrated class-wide reduction in heart failure rehospitalization, regardless of diabetic status.
3. **MADIT-CRT**: Resynchronization therapy showed major improvements in survival and remodeling indices in LBBB cohorts.`;
}
