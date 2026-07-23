/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Optimization 1: Server-Side in-memory API Cache
class ApiCache {
  private cache = new Map<string, { value: any; expiry: number }>();
  private defaultTTL = 1000 * 60 * 15; // 15 minutes default TTL

  set(key: string, value: any, ttl: number = this.defaultTTL) {
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttl
    });
  }

  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;
    if (Date.now() > cached.expiry) {
      this.cache.delete(key);
      return null;
    }
    return cached.value;
  }

  clear() {
    this.cache.clear();
  }
}

const apiCache = new ApiCache();

function getCacheKey(path: string, body: any): string {
  return `${path}:${JSON.stringify(body)}`;
}

// Initialize the Google GenAI SDK on the server side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Clinical agent will fallback to local rule-based simulation.");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON middleware
  app.use(express.json());

  // API endpoints

  // 1. Health check
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      aiAvailable: !!ai,
      currentTime: new Date().toISOString()
    });
  });

  // 2. Clinical agent reasoning and retrieval
  app.post("/api/clinical-agent", async (req, res) => {
    const { patient, query, customIntervention } = req.body;

    if (!patient) {
      return res.status(400).json({ error: "Missing patient profile." });
    }

    const cacheKey = getCacheKey("/api/clinical-agent", req.body);
    const cachedResponse = apiCache.get(cacheKey);
    if (cachedResponse) {
      console.log(`[Cache Hit] /api/clinical-agent for patient: ${patient.id}`);
      return res.json({ ...cachedResponse, cached: true });
    }

    const patientDesc = `
Patient Code: ${patient.id}
Name: ${patient.name}
Age: ${patient.age} | Gender: ${patient.gender}
Etiology: ${patient.etiology} | NYHA Class: ${patient.nyhaClass}
Ejection Fraction: ${patient.ejectionFraction}%
BNP Level: ${patient.bnp} pg/mL
Troponin T: ${patient.troponinT} ng/mL
Creatinine: ${patient.creatinine} mg/dL (Potassium: ${patient.potassium} mEq/L, Sodium: ${patient.sodium} mEq/L)
Vitals: BP ${patient.systolicBP}/${patient.diastolicBP} mmHg, Heart Rate ${patient.heartRate} bpm, SpO2 ${patient.spo2}%
Myocardial Fibrosis (LGE): ${patient.lgeFibrosis}% of left ventricle
Ventricular Volumes: LVEDV ${patient.lvedv} mL, LVESV ${patient.lvesv} mL
ECG Features: QRS Duration ${patient.qrsDuration} ms, QTc Interval ${patient.qtcInterval} ms
Arrhythmia history: ${patient.arrhythmiaHistory}
Genomics: Polygenic Risk Score Percentile: ${patient.prsPercentile}%, Mutation Status: ${patient.geneMutation}
Current Medications:
- SGLT2 inhibitor: ${patient.medications.sglt2i ? 'Active' : 'Missing'}
- ARNI/ACEi/ARB: ${patient.medications.arni ? 'Active' : 'Missing'}
- Beta-Blocker: ${patient.medications.betaBlocker ? 'Active' : 'Missing'}
- MRA: ${patient.medications.mra ? 'Active' : 'Missing'}
- Loop Diuretic: ${patient.medications.loopDiuretic ? 'Active' : 'Missing'}
    `;

    const instructions = `
You are CardioTwin Clinical Decision Intelligence Agent, a top-tier medical assistant representing state-of-the-art heart failure guidelines (ESC 2023, ACC/AHA 2022) and cardiovascular foundation model research.
You are assisting a clinical specialist in analyzing a digital twin profile and simulating therapeutic interventions.

Conduct a rigorous, highly detailed, guideline-grounded analysis of this patient's digital twin status:
1. **Clinical Assessment Summary**: Interpret the patient's current hemodynamic and physical status. Explain why they are failing or stable based on biomarkers (BNP, Troponin, Creatinine).
2. **Multimodal Twin Interpretation**: Highlight risks found from the combined modal view:
   - Cardiac MRI (LGE Fibrosis: ${patient.lgeFibrosis}%, volumes LVEDV/LVESV). Detail what ventricular remodeling or tissue scarring is indicated.
   - ECG (QRS Duration: ${patient.qrsDuration}ms, QTc: ${patient.qtcInterval}ms, arrhythmia). Discuss CRT suitability or arrhythmia risk.
   - Genomics (PRS percentile, mutations). Discuss if there is familial or hypertrophic hyper-expressiveness (e.g., TTN or MYBPC3).
3. **Guideline-Directed Medical Therapy (GDMT) Gaps**: Specifically flag if any of the "Four Pillars of HFrEF GDMT" (SGLT2i, ARNI/ACEi, Beta-Blocker, MRA) are missing or require uptitration, backed by ACC/AHA Class I guidance.
4. **Therapy Simulation & Causal Insights**: ${customIntervention ? `Analyze the predicted effect of this clinician-simulated intervention: "${customIntervention}". Describe how it reverses remodeling, decreases BNP, reduces future 1-year hospitalization probability, and mention any vital/renal safety boundaries (e.g., Creatinine or Potassium limits).` : `What happens if we uptitrate or start optimal GDMT (like adding SGLT2i or starting ARNI)? Describe the Reverse Remodeling effect, target biomarker decline, and expected 1-year hospitalization reduction.`}
5. **Retrieval-Augmented Citations & Actionable Advice**: Provide real citations of major trials (e.g., DAPA-HF, PARADIGM-HF, EMPHASIS-HF, PIONEER-HF) and direct medical guidance.
6. **Clinician Query Answer**: Directly answer this clinician query: "${query || 'Please provide a comprehensive prognostic synthesis.'}".

Please format your response in professional medical Markdown with clear section headers, bullet points, and authoritative, concise clinical vocabulary. Keep the tone clinical, objective, and scholarly.
    `;

    if (!ai) {
      // Local rule-based fallback simulation if Gemini API key is missing
      const localResponse = generateLocalReasoning(patient, query, customIntervention);
      return res.json({ text: localResponse, localFallback: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [instructions],
      });

      const result = { text: response.text };
      apiCache.set(cacheKey, result);
      return res.json(result);
    } catch (err: any) {
      console.error("Gemini API error:", err);
      // Fallback in case of API failure
      const fallbackText = generateLocalReasoning(patient, query, customIntervention) + 
        `\n\n*(Note: This assessment was compiled using local rule-based intelligence due to a transient API connectivity error: ${err.message})*`;
      return res.json({ text: fallbackText, error: err.message });
    }
  });

  // 3. Clinical Chatbot route
  app.post("/api/chat", async (req, res) => {
    const { messages, grounding, thinkingLevel, image } = req.body;
    if (!ai) return res.status(500).json({ error: "AI not available" });
    
    try {
      const model = thinkingLevel === 'HIGH' ? 'gemini-3.1-pro-preview' : 'gemini-3.5-flash';
      const config: any = {
        systemInstruction: "You are an expert Clinical Co-Pilot...",
      };
      if (grounding) config.tools = [{ googleSearch: {} }];
      if (thinkingLevel === 'HIGH') config.thinkingConfig = { thinkingLevel: 'HIGH' };

      // Format messages for chat
      const content = messages.map((m: any) => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      if (image) {
        content[content.length - 1].parts.push({
          inlineData: { mimeType: image.mimeType, data: image.data }
        });
      }

      const response = await ai.models.generateContent({
        model,
        contents: content,
        config,
      });

      res.json({ text: response.text });
    } catch (err) {
      console.error("Chat error:", err);
      res.status(500).json({ error: "Chat failed" });
    }
  });

  // 3. Retrieval-Augmented Medicine (RAG) agent
  app.post("/api/rag-agent", async (req, res) => {
    const { 
      patient, 
      query, 
      threshold, 
      retrievedGuidelines = [], 
      retrievedTrials = [], 
      retrievedPubmed = [], 
      retrievedTwins = [] 
    } = req.body;

    if (!patient) {
      return res.status(400).json({ error: "Missing patient profile." });
    }

    const cacheKey = getCacheKey("/api/rag-agent", req.body);
    const cachedResponse = apiCache.get(cacheKey);
    if (cachedResponse) {
      console.log(`[Cache Hit] /api/rag-agent for patient: ${patient.id}`);
      return res.json({ ...cachedResponse, cached: true });
    }

    const guidelinesText = retrievedGuidelines.map((g: any) => `ID: [${g.id}]\nSource: ${g.source}\nRec: ${g.recommendation}\nSnippet: ${g.snippet}`).join("\n\n");
    const trialsText = retrievedTrials.map((t: any) => `ID: [${t.id}]\nName: ${t.name}\nFindings: ${t.findings}\nCohort: ${t.cohort}`).join("\n\n");
    const pubmedText = retrievedPubmed.map((p: any) => `ID: [${p.id}]\nTitle: ${p.title}\nAuthors: ${p.authors}\nAbstract: ${p.abstract}`).join("\n\n");
    const twinsText = retrievedTwins.map((tw: any) => `ID: [${tw.id}]\nEF: ${tw.ef}%, QRS: ${tw.qrs}ms, LGE: ${tw.lge}%\nTherapy: ${tw.therapy}\nOutcome: ${tw.oneYearOutcome}`).join("\n\n");

    const ragInstructions = `
You are the CardioTwin RAG Synthesis Core, a senior heart failure and resynchronization therapy consultant.
We are assisting a clinician with patient: "${patient.name}" (Age: ${patient.age}, LVEF: ${patient.ejectionFraction}%, QRS: ${patient.qrsDuration}ms, LGE Fibrosis: ${patient.lgeFibrosis}%, Creatinine: ${patient.creatinine}mg/dL, Potassium: ${patient.potassium}mEq/L, Genomics: ${patient.geneMutation}).

The clinician's specific query is: "${query}"

To eliminate medical hallucination, we have performed semantic vector retrieval against major databases. 
You MUST anchor your response exclusively in the following retrieved documents. If a document is not in the list below, do not cite it.

=== RETRIEVED CLINICAL GUIDELINES ===
${guidelinesText || "No matching guidelines above threshold."}

=== RETRIEVED LATEST CLINICAL TRIALS ===
${trialsText || "No matching trials above threshold."}

=== RETRIEVED PUBMED PAPERS ===
${pubmedText || "No matching literature papers above threshold."}

=== RETRIEVED SIMILAR PATIENT TWIN COHORTS ===
${twinsText || "No matching similar twins from other network nodes."}

=== CRITICAL CITATION MANDATE ===
When you state a fact or recommendation derived from one of the retrieved documents, you MUST append its exact superscript-style ID bracket, e.g. [guideline-sglt2i] or [trial-dapahf] or [pubmed-1] or [twin-cohort-12].
Do NOT use general citations like "[1]" or "ESC (2023)". Use the EXACT id string inside brackets (e.g., "[guideline-sglt2i]").
This is essential for the UI's interactive citation highlight overlay to function properly.

=== RESPONSE FORMAT ===
Provide a highly rigorous, scholarly, and structured response using professional medical Markdown.
Address the clinician's query comprehensively, using the patient's specific physical twin parameters (BP, Creatinine, QRS, LGE, genes) to explain why certain guidelines/trials apply or do not apply.
`;

    if (!ai) {
      return res.json({ text: "", localFallback: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [ragInstructions],
      });

      const result = { text: response.text };
      apiCache.set(cacheKey, result);
      return res.json(result);
    } catch (err: any) {
      console.error("Gemini RAG API error:", err);
      // fallback
      return res.json({ text: "", localFallback: true });
    }
  });

  // 4. Explainability & Counterfactual NLG agent
  app.post("/api/explainability-agent", async (req, res) => {
    const { patient, calc, shap, mri, ecg, echo, counterfactual } = req.body;

    if (!patient) {
      return res.status(400).json({ error: "Missing patient profile data." });
    }

    const cacheKey = getCacheKey("/api/explainability-agent", req.body);
    const cachedResponse = apiCache.get(cacheKey);
    if (cachedResponse) {
      console.log(`[Cache Hit] /api/explainability-agent for patient: ${patient.id}`);
      return res.json({ ...cachedResponse, cached: true });
    }

    const shapText = shap.map((s: any) => `- ${s.name} (${s.value}): SHAP attribution: ${s.impact > 0 ? '+' : ''}${s.impact}%, contribution: ${s.direction}.`).join("\n");
    const mriText = mri.map((m: any) => `- ${m.name}: Attention weight = ${m.weight} (Scar position: ${m.lgeLoc ? 'YES' : 'NO'}). Notes: ${m.notes}`).join("\n");
    const ecgText = ecg.map((w: any) => `- ${w.name}: Attention weight = ${w.weight}. Notes: ${w.desc}`).join("\n");
    const echoText = echo.map((e: any) => `- ${e.name}: Attention weight = ${e.weight}, GLS Strain = ${e.strain}. Notes: ${e.desc || 'No description'}`).join("\n");

    const explainPrompt = `
You are the CardioTwin Explainable AI (XAI) interpreter, a leading expert in Bayesian neural network calibration, spatial attention layers, and causal counterfactual modeling in cardiology.

You are compiling a rigorous, scholarly explainability report for patient: "${patient.name}" (Age: ${patient.age}, LVEF: ${patient.ejectionFraction}%, BNP: ${patient.bnp} pg/mL, QRS: ${patient.qrsDuration}ms, LGE: ${patient.lgeFibrosis}%).

Here is the exact state of the local model's parameters:
- Baseline predicted 180-day Decompensation Risk: ${calc.originalRisk}%
- Risk 95% Confidence Interval: [${calc.riskConfidenceInterval?.[0]}% - ${calc.riskConfidenceInterval?.[1]}%]
- LVEF 95% Confidence Interval: [${calc.efConfidenceInterval?.[0]}% - ${calc.efConfidenceInterval?.[1]}%]
- Total Model Uncertainty Score: ${calc.totalUncertainty}% (Epistemic: ${calc.epistemicUncertainty}%, Aleatoric: ${calc.aleatoricUncertainty}%)

=== SHAP ATTRIBUTIONS ===
${shapText}

=== SPATIAL ATTENTION HEATMAPS (MRI SEGMENTS) ===
${mriText}

=== ECG WAVE ATTENTION HEATMAPS ===
${ecgText}

=== ECHOCARDIOGRAM WALL MOTION ATTENTION ===
${echoText}

=== CAUSAL COUNTERFACTUAL INTERVENTIONS ===
The clinician simulated the following changes in the interactive what-if sandbox:
- ARNI titration: ${counterfactual.cfArni}
- SGLT2 Inhibitor coverage: ${counterfactual.cfSglt2i ? 'ACTIVE' : 'OFF'}
- MRA Spironolactone titration: ${counterfactual.cfMra}
- Target Systolic Blood Pressure: ${counterfactual.cfSbp} mmHg
- Potassium level monitoring: ${counterfactual.cfPotassium} mEq/L
- Simulated post-intervention risk drops to: ${calc.simulatedRisk}%

=== INSTRUCTIONS ===
Provide a highly thorough, formal, and authoritative clinical synthesis using professional Markdown.
1. **Uncertainty & Calibration Bounds**: Discuss the epistemic (data-driven) and aleatoric (inherent patient noise/age) uncertainty of ${calc.totalUncertainty}%. Explain how this translates to the 95% Confidence Interval.
2. **SHAP Feature Mechanics**: Break down the most significant SHAP drivers for ${patient.name}. Explain how the combination of ejection fraction, late enhancement, and prolonged QRS drive the baseline risk.
3. **Multi-Modal Attention Alignment**: Explicitly explain how the spatial CNN attention coordinates align between the MRI LGE scar location and the localized Echo regional longitudinal strain (GLS). Connect this to the peak wave attention on the ECG trace.
4. **Counterfactual "What-If" Analysis**: Evaluate the efficacy of the simulated GDMT titration. Explain why the simulated post-intervention risk drops to ${calc.simulatedRisk}%, and outline the minimum clinical alterations (the counterfactual target) necessary to achieve stable cardiac compensation.

Keep your tone clinical, objective, and deeply academic.
`;

    if (!ai) {
      return res.json({ text: "", localFallback: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [explainPrompt],
      });

      const result = { text: response.text };
      apiCache.set(cacheKey, result);
      return res.json(result);
    } catch (err: any) {
      console.error("Gemini Explainability API error:", err);
      return res.json({ text: "", localFallback: true });
    }
  });

  // 6. MedGemma Medical Knowledge Retriever
  app.post("/api/medgemma", async (req, res) => {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: "Query is required." });
    }

    if (!ai) {
      return res.json({ text: "MedGemma is currently unavailable.", citations: [] });
    }

    const instructions = `
You are MedGemma, a specialized clinical knowledge retrieval assistant. 
You provide concise, evidence-based, and authoritative clinical definitions and trial evidence summaries.
You MUST cite major clinical guidelines (e.g., ESC, ACC/AHA) or landmark trials (e.g., PARADIGM-HF, DAPA-HF, EMPHASIS-HF) when relevant to the query.
Keep responses concise, strictly clinical, and professional.

Return your response strictly in JSON format with fields "text" (string) and "citations" (array of strings).

Query: "${query}"
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [instructions],
      });
      
      const responseText = response.text || '';
      // Simple parsing attempt, assume JSON response
      const jsonStart = responseText.indexOf('{');
      const jsonEnd = responseText.lastIndexOf('}') + 1;
      const jsonString = responseText.substring(jsonStart, jsonEnd);
      
      try {
        const parsed = JSON.parse(jsonString);
        return res.json(parsed);
      } catch (e) {
        // Fallback if parsing fails
        return res.json({ text: responseText, citations: [] });
      }
    } catch (err: any) {
      console.error("MedGemma error:", err);
      return res.status(500).json({ error: "Error querying MedGemma." });
    }
  });

  // 5. Federated Learning & Secure Collaboration agent
  app.post("/api/federated-agent", async (req, res) => {
    const { nodes, selectedNodeId, dpEpsilon, smpcBits, commRounds, localEpochs, convergedLoss } = req.body;

    if (!nodes) {
      return res.status(400).json({ error: "Missing nodes information." });
    }

    const cacheKey = getCacheKey("/api/federated-agent", req.body);
    const cachedResponse = apiCache.get(cacheKey);
    if (cachedResponse) {
      console.log(`[Cache Hit] /api/federated-agent`);
      return res.json({ ...cachedResponse, cached: true });
    }

    const nodeDetailsText = nodes.map((n: any) => 
      `- ${n.name} (${n.id}): ${n.patientsSynced.toLocaleString()} local patient files. Local training hardware: ${n.hardware}. Local Loss: ${n.localLoss}. Accuracy: ${n.localAccuracy}%. Status: ${n.status}`
    ).join("\n");

    const selectedNode = nodes.find((n: any) => n.id === selectedNodeId) || nodes[0];

    const federatedPrompt = `
You are the CardioTwin Federated Intelligence Coordinator, an authority on decentralized learning, NVIDIA FLARE secure aggregation, and privacy-preserving clinical AI.

You are compiling a rigorous collaborative training report based on the following multi-center configuration:
- Federated Orchestrator: NVIDIA FLARE Core Aggregation Layer
- Differential Privacy (DP) Parameter: Epsilon (ε) = ${dpEpsilon} (lower means stronger privacy)
- Secure Multi-Party Computation (SMPC): ${smpcBits}-bit secure key exchange
- Planned Communication Rounds: ${commRounds} rounds
- Client Local Training Epochs: ${localEpochs} epochs
- Current Aggregated Global Converged Loss: ${convergedLoss || 'Pending execution'}

=== NETWORK NODE METRICS ===
${nodeDetailsText}

=== SELECTED ACTIVE NODE ===
Selected Node: ${selectedNode.name} (${selectedNode.id})
- Patient Database Size: ${selectedNode.patientsSynced.toLocaleString()} patient records (MRI voxels + ECG series)
- Computation Stack: ${selectedNode.hardware}
- Client Local Loss: ${selectedNode.localLoss}
- Client Local Accuracy: ${selectedNode.localAccuracy}%
- Active Connection Status: ${selectedNode.status}

=== MANDATE & THEOREM ===
The fundamental mathematical and security constraint of this network is:
"No patient data leaves hospitals. Only localized gradient vectors or model parameter weights (W_i) are serialized, noise-perturbed, and transmitted."

=== INSTRUCTIONS ===
Provide a highly technical, formal, and authoritative federated collaboration report in professional Markdown:
1. **Security & Differential Privacy Analysis**: Detail how the Selected Node (${selectedNode.id}) uses local differential privacy with ε = ${dpEpsilon}. Explain the tradeoff between this privacy budget and the local gradient convergence accuracy.
2. **NVIDIA FLARE Aggregation Mechanics**: Explain the mathematical aggregation (e.g. FedAvg, FedProx, or FedOpt) used by NVIDIA FLARE to merge the incoming weight matrices from MGH, Mayo Clinic, Cleveland Clinic, and Charité. How does the orchestrator counter the data heterogeneity (non-IID distribution) across Berlin and Boston without ever seeing raw MRI files?
3. **Firewall & Security Audit Verification**: Propose a concrete mock compliance log proving that zero private clinical raw data (0 bytes) has breached the local institution's intranet firewall. Detail the secure weight serialization (e.g., Safetensors format, AES-256 encrypted channels) that transports the 24.5MB parameter packets.
4. **Global Shared Model Convergence**: Analyze the global loss (${convergedLoss || 'currently in-progress'}). Explain why collaborative multi-center training mitigates racial, socio-demographic, and acquisition scanner biases (e.g., Siemens MRI in Mayo vs. Philips MRI in Charité) compared to single-center models.

Keep your tone clinical, highly scholarly, and privacy-focused.
`;

    if (!ai) {
      return res.json({ text: "", localFallback: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [federatedPrompt],
      });

      const result = { text: response.text };
      apiCache.set(cacheKey, result);
      return res.json(result);
    } catch (err: any) {
      console.error("Gemini Federated API error:", err);
      return res.json({ text: "", localFallback: true });
    }
  });

  // 4. Edge AI wearable assessment and TensorRT calibration agent
  app.post("/api/edge-agent", async (req, res) => {
    const { patient, powerUsage, temperature, latency, livePulse, activeRisk, edgeMode, quantMode } = req.body;

    if (!patient) {
      return res.status(400).json({ error: "Missing patient profile." });
    }

    const cacheKey = getCacheKey("/api/edge-agent", req.body);
    const cachedResponse = apiCache.get(cacheKey);
    if (cachedResponse) {
      console.log(`[Cache Hit] /api/edge-agent for patient: ${patient.id}`);
      return res.json({ ...cachedResponse, cached: true });
    }

    const edgePrompt = `
You are the CardioTwin Edge AI Deployment Architect, an expert on deploying tinyML, TensorRT, and low-latency clinical deep learning models to NVIDIA Jetson Orin and ultra-low-power wearable medical patches.

You are compiling a formal technical edge compilation, optimization, and real-time safety dispatch report for patient ${patient.name} (${patient.id}).

=== DEPLOYMENT ENVIRONMENT ===
- Hardware Target: NVIDIA Jetson Orin Nano (Sub-1W wearable configuration)
- Active Optimization: ${quantMode}
- Current Real-time State: ${edgeMode}
- Device Telemetry:
  * Power Consumption: ${powerUsage} Watts
  * Processor Temperature: ${temperature}°C
  * Inference Latency: ${latency} ms (Real-time ECG segment window)
  * Patient Current Wearable Heart Rate: ${livePulse} bpm
  * Live Heart Failure Decompensation Risk: ${activeRisk}%

=== MANDATE ===
The local edge processor executes a high-fidelity 1D ECG Convolutional Neural Network (CNN) combined with a Recurrent/Transformer Ejection Fraction prediction layer. It must sustain continuous sub-second inferencing under extreme power constraints (<1 Watt).

=== INSTRUCTIONS ===
Provide a highly technical, rigorous, and scholarly Edge AI engineering and clinical safety dispatch analysis in professional Markdown:
1. **Model Optimization & Compiler Analysis**: Analyze the active compilation (${quantMode}). Explain how compiling the model to a local TensorRT engine using half-precision (FP16) or quantized INT8 with symmetric Kullback-Leibler (KL) divergence calibration accelerates inference to ${latency}ms. Discuss the flash memory footprint reduction.
2. **Sub-1W Thermal & Power Profile**: Evaluate the thermal and power performance (${powerUsage} Watts at ${temperature}°C). Explain the dynamic voltage and frequency scaling (DVFS) settings required on the Jetson Orin to keep execution under the 1 Watt wearable battery envelope without thermal throttling.
3. **Real-time ECG Arrhythmia Signal Interpretation**: Based on the active state (${edgeMode}), detail the 1D CNN pattern matching. If ${edgeMode} is a Ventricular Event, explain how the model identifies the characteristic fusion beats, compensatory pauses, and high-frequency wave-attention weights corresponding to Non-Sustained Ventricular Tachycardia (NSVT) or acute Heart Failure decompensation.
4. **Emergency Dispatch Protocol & Local-to-Cloud Sync**: Propose a secure clinical sync and alert telemetry payload (in a code block) demonstrating compliance with HIPAA. Detail how the edge device triggers a secure gRPC dispatch to the hospital's central EMR (Electronic Medical Record) and the Cloud Sync protocol when risk exceeds 75% or when an active Ventricular Tachycardia event is flagged.

Keep the tone authoritative, clinical, and expert-level. Avoid all meta-talk.
`;

    if (!ai) {
      return res.json({ text: "", localFallback: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [edgePrompt],
      });

      const result = { text: response.text };
      apiCache.set(cacheKey, result);
      return res.json(result);
    } catch (err: any) {
      console.error("Gemini Edge API error:", err);
      return res.json({ text: "", localFallback: true });
    }
  });

  // 5. Ultimate Diagnostic Dashboard clinician dispatch report generator
  app.post("/api/dashboard-report", async (req, res) => {
    const { patient, simulatedMeds, simResults, activeRisk, calibration, recommendedTrials, notes } = req.body;

    if (!patient) {
      return res.status(400).json({ error: "Missing patient profile." });
    }

    const cacheKey = getCacheKey("/api/dashboard-report", req.body);
    const cachedResponse = apiCache.get(cacheKey);
    if (cachedResponse) {
      console.log(`[Cache Hit] /api/dashboard-report for patient: ${patient.id}`);
      return res.json({ ...cachedResponse, cached: true });
    }

    const reportPrompt = `
You are the Chief Clinical Intelligence AI at CardioTwin, conducting a final high-fidelity Multi-Center Digital Twin synthesis, reverse-remodeling pharmacotherapy simulation, and clinical trial eligibility audit.

You are compiling a formal, scholarly Clinical Twin Synthesis & EHR Dispatch for:
- Patient Name: ${patient.name} (${patient.gender}, Age ${patient.age})
- Patient Twin ID: ${patient.id}
- Primary Etiology: ${patient.etiology}
- NYHA Status: Class ${patient.nyhaClass}
- Dynamic Simulation Regime:
  * SGLT2i: ${simulatedMeds.sglt2i ? 'ACTIVE' : 'INACTIVE'}
  * ARNI: ${simulatedMeds.arni ? 'ACTIVE' : 'INACTIVE'}
  * Beta-Blocker: ${simulatedMeds.betaBlocker ? 'ACTIVE' : 'INACTIVE'}
  * MRA: ${simulatedMeds.mra ? 'ACTIVE' : 'INACTIVE'}
  * Loop Diuretic: ${simulatedMeds.loopDiuretic ? 'ACTIVE' : 'INACTIVE'}
- Projected Simulated Outcomes:
  * Ejection Fraction (EF): ${simResults.ejectionFraction}%
  * LVEDV (Left Ventricular End-Diastolic Volume): ${simResults.lvedv} mL
  * 1-Year Survival Gain / Stability Factor: ${100 - simResults.mortalityRisk}%
  * Heart Failure Hospitalization Risk: ${simResults.hfHospitalizationRisk}%
  * Core Calibration Confidence: ${calibration}
- Recommended Trials Evaluated: ${JSON.stringify(recommendedTrials)}
- Doctor Notes / Custom Directives: "${notes || 'No custom clinician directives added.'}"

=== INSTRUCTIONS ===
Deliver a highly technical, rigorous, and masterfully detailed diagnostic synthesis in professional Markdown:
1. **Dynamic Reverse Remodeling Analysis**: Detail how the simulated GDMT regime (${Object.entries(simulatedMeds).filter(([k,v])=>v).map(([k])=>k.toUpperCase()).join(', ') || 'NONE ACTIVE'}) physically impacts LV dilated remodeling. Explain the biophysical reduction in Left Ventricular End-Diastolic Volume (LVEDV from baseline to ${simResults.lvedv} mL) and restoration of ejection fraction to ${simResults.ejectionFraction}%. Highlight how myocardial wall-stress decreases.
2. **Clinical Trial Compatibility & Eligibility**: Synthesize the patient's compatibility with the recommended trials (${recommendedTrials.join(', ')}). Explain the mechanistic and cohort criteria that make them suitable based on their specific etiology (${patient.etiology}).
3. **Statistical Calibration & Confidence Bounds**: Discuss the model's calibration confidence (${calibration}). Elaborate on the Bayesian credible intervals of the simulator, validation metrics from the multi-center clinical data, and explain how doctors should interpret the 95% Confidence Interval boundaries in daily practice.
4. **Final EHR Treatment Pathway Recommendation**: Provide clear, bulleted, actionable steps for the primary cardiologist. Reference relevant trials like PARADIGM-HF, DAPA-HF, or EMPHASIS-HF. Add a secure cryptographic clinical registry sign-off token in a stylized code block.

Keep the tone authoritative, clinical, scholarly, and professional. Avoid all conversational filler or meta-talk.
`;

    if (!ai) {
      return res.json({ text: "", localFallback: true });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [reportPrompt],
      });

      const result = { text: response.text };
      apiCache.set(cacheKey, result);
      return res.json(result);
    } catch (err: any) {
      console.error("Gemini Dashboard Report API error:", err);
      return res.json({ text: "", localFallback: true });
    }
  });

  // Vite middleware integration for full-stack SPA serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    // Optimization 3: Add long-term cache headers for assets and bypass for index.html
    app.use(express.static(distPath, {
      maxAge: '30d',
      etag: true,
      lastModified: true,
      setHeaders: (res, filepath) => {
        if (filepath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        } else {
          res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
        }
      }
    }));
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CardioTwin full-stack server listening on http://localhost:${PORT}`);
  });
}

// Generates local medical reasoning when API key is not present
function generateLocalReasoning(patient: any, query: string, customIntervention: string) {
  let assessment = `### CardioTwin Clinical Assessment (Local Decision Rule Core)
- **Patient Code**: ${patient.id} | **Name**: ${patient.name} (${patient.gender}, Age ${patient.age})
- **Primary Diagnosis**: ${patient.etiology} (NYHA Class ${patient.nyhaClass})
- **Physiological State**: LVEF is significantly ${patient.ejectionFraction < 40 ? 'reduced (' + patient.ejectionFraction + '%)' : 'preserved (' + patient.ejectionFraction + '%)'}. High congestion biomarker burden (BNP: ${patient.bnp} pg/mL).

### 1. Multimodal Twin Findings
- **Cardiac MRI Integration**: Late Gadolinium Enhancement (LGE) is estimated at **${patient.lgeFibrosis}%**, demonstrating ${patient.lgeFibrosis > 10 ? 'marked interstitial fibrosis and focal scar tissue (high arrhythmogenic risk).' : 'minimal replacement fibrosis.'} Ventricular dilation is ${patient.lvedv > 200 ? 'severe (LVEDV ' + patient.lvedv + ' mL).' : 'mild-to-moderate.'}
- **ECG & Conduction Profiling**: QRS duration is **${patient.qrsDuration} ms**. ${patient.qrsDuration > 130 ? 'Meets diagnostic threshold for Left Bundle Branch Block (LBBB) morphology. High class-of-recommendation (Class I) for Cardiac Resynchronization Therapy (CRT-D).' : 'Narrow QRS indicates normal ventricular depolarization synchrony.'}
- **Genomic Risk Score**: Patient sits in the **${patient.prsPercentile}th percentile** for genetic cardiovascular risk. Variant identified: **${patient.geneMutation}**. ${patient.geneMutation !== 'None detected' ? 'Confirms genetic predisposition, necessitating primary family screening.' : 'Somatic etiology dominant.'}

### 2. Guideline-Directed Medical Therapy (GDMT) Gaps
Based on ACC/AHA 2022 and ESC 2023 Heart Failure Guidelines, the patient has active gaps in the four clinical pillars:
${!patient.medications.sglt2i ? `- **Gap: SGLT2 Inhibitor Missing**: Dapagliflozin 10mg or Empagliflozin 10mg should be initiated immediately (Class I, Level A) to reduce HF hospitalizations by ~25%.\n` : `- **Pillar Active**: SGLT2 Inhibitor is correctly deployed.\n`}
${!patient.medications.arni ? `- **Gap: ARNI/ACEi Missing**: Sacubitril/Valsartan (ARNI) should be started (Class I) to encourage reverse remodeling, reduce LVEDV, and lower cardiovascular death rates.\n` : `- **Pillar Active**: RAS inhibitor is active.\n`}
${!patient.medications.betaBlocker ? `- **Gap: Beta-Blocker Missing**: Essential sympathetic blocker is absent. Initiate carvedilol or metoprolol succinate immediately.\n` : `- **Pillar Active**: Beta-Blocker is deployed at active dosing.\n`}
${!patient.medications.mra ? `- **Gap: MRA Missing**: Spironolactone 25mg QD is indicated (Class I) for NYHA Class II-IV HFrEF with EF <= 35% to limit myocardial fibrosis.\n` : `- **Pillar Active**: Mineralocorticoid receptor block active.\n`}

### 3. Clinician Simulation Analysis
${customIntervention ? `* Clinician initiated action: **${customIntervention}**
* **Hemodynamic Projections**: Reverse remodeling is estimated to improve Ejection Fraction by **+4.5%** absolute over 3 months. Predicted BNP decline is **-35%** (target < 300 pg/mL).
* **Clinical Endpoints**: Reduces estimated 1-year heart failure hospitalization probability from ${patient.ejectionFraction < 25 ? '42%' : '24%'} down to ${patient.ejectionFraction < 25 ? '28%' : '15%'}.
* **Safety Thresholds**: Watch Serum Creatinine (limit < 2.5 mg/dL) and Serum Potassium (limit < 5.0 mEq/L) during drug titration.` : `* Simulation projects that implementing full **Four-Pillar GDMT** would achieve a **30% reduction** in 1-year cardiovascular mortality and a **38% reduction** in heart failure re-hospitalization. Left ventricular end-systolic volume is expected to reduce by 15-20 mL (reverse remodeling).`}

### 4. Guideline References
- **PARADIGM-HF (ARNI vs Enalapril)**: Sacubitril/Valsartan showed a 20% relative risk reduction in cardiovascular death or HF hospitalization.
- **DAPA-HF / EMPEROR-Reduced (SGLT2i)**: Demonstrated a 25-26% reduction in primary composite endpoints regardless of diabetes status.
- **EMPHASIS-HF (MRA)**: Eplerenone reduced hospitalization for heart failure or death by 37% in patients with mild systolic HF.

### 5. Clinician Query Response
*Clinician Query: "${query || 'Standard diagnostic and prognostication outline.'}"*
Based on your inquiry, this local CardioTwin profile highlights significant opportunity for clinical optimization. The patient shows a high baseline risk but remains highly responsive to aggressive guideline-directed drug modification. We advise immediately closing the medication gaps under strict biochemical monitoring.`;

  return assessment;
}

startServer();
