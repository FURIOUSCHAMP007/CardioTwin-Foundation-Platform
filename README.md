# CardioTwin

> An Explainable Multimodal Foundation Model and Dynamic Cardiovascular Digital Twin for Heart Failure Prognostication and Therapy Optimization

---

## 🚀 Key Features

### 📊 Cardiovascular Analytics & Visualization
- **Longitudinal Cardiac Strain (GLS) Panel**:
    - Tracks historical myocardial strain trends.
    - Interactive 2D spatial heatmap overlay.
    - Advanced controls: deformation zones, heatmap toggles, segment labels.
    - Tooltips for exact strain values & data export (JSON).
    - Free-form annotation for clinical events.
- **Strain-Biomarker Correlation**:
    - Multi-biomarker analysis (BNP, Troponin, Creatinine).
    - Dynamic filter dropdown & trend divergence alerts.
    - Interactive scatter plots with point annotation.
- **Heart & HRV Analytics**:
    - Schematic heart visualization.
    - HRV stability, distribution histograms, and 7-day trend panels.

### 🧠 Clinical Reasoning & Decision Support
- **Explainable AI & Causal Analysis**: 
    - Transparent insights into model prognostication.
    - Causal AI simulator for testing intervention outcomes.
    - Causal and clinical benefit charts.
    - Attention matrix animations for model interpretability.
- **Clinical Reasoning Agent**: Intelligent synthesis of clinical data for therapy optimization.
- **Patient Management & Notes**: 
    - Medical history timeline, note management, and side-by-side comparison.
- **EHR Integration**: Secure, simulated clinical data synchronization.
- **RAM & Voice**: Retrieval Augmented Medicine and hands-free voice command interaction.

### 🛡️ Safety & Population Analytics
- **Alerts & Safety**: Clinical safety monitoring and patient-specific alerts.
- **Population & Federated Analytics**: 
    - Population Health View & Federated Learning dashboard.
    - Edge AI deployment monitoring.
- **Scenario Builder**: Clinical trajectory simulation tool.

---

## ⚙️ Core AI Pipeline & Workflow

CardioTwin operates through an integrated clinical AI pipeline:

1. 📥 **Data Acquisition**: Ingest patient data + Retrieval Augmented Medicine (RAM).
2. 🤖 **Reasoning**: Multimodal foundation models analyze data via the Clinical Reasoning Agent.
3. 🧪 **Simulation**: Causal AI Simulator tests "what-if" therapeutic scenarios.
4. 🔔 **Monitoring**: Real-time alerts detect trend divergences.
5. 🌐 **Optimization**: Federated Learning & Edge AI Deployment.

---

## 📈 Visualization
CardioTwin pipeline workflow and data flow:

```mermaid
graph TD
    A[1. Data Ingestion] --> B[2. Data Preprocessing]
    B --> C[3. RAM Retrieval]
    C --> D[4. Encoding: Strain]
    C --> E[5. Encoding: Biomarkers]
    C --> F[6. Encoding: Clinical Notes]
    D --> G[7. Multimodal Fusion]
    E --> G
    F --> G
    G --> H[8. Reasoning Agent]
    H --> I[9. Explainability - SHAPley]
    H --> J[10. Causal Simulation]
    J --> K[11. Monitoring/Safety]
    K --> L[12. Alert Generation]
    L --> M[13. Federated Learning]
    M --> N[14. Edge Deployment]
```

---

## 🛠️ Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Visualization**: Recharts, D3
- **Icons**: Lucide React
- **Build System**: Vite

---

## 🏁 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
```bash
npm install
```

### Running the Application
```bash
npm run dev
```
*Open your browser to `http://localhost:3000`.*

---

## ℹ️ Metadata
*This application utilizes server-side Gemini API integration for advanced medical reasoning.*
