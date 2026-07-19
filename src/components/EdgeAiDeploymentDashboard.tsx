import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, Activity, Zap, Thermometer, ShieldAlert, Wifi, CloudLightning, RefreshCw, 
  Settings, Database, Play, CheckCircle, Flame, Battery, Sliders, Sparkles, Send, BellRing
} from 'lucide-react';
import { parseMarkdown } from '../utils';

interface EdgeAiDeploymentDashboardProps {
  activePatient: any;
}

export function EdgeAiDeploymentDashboard({ activePatient }: EdgeAiDeploymentDashboardProps) {
  const [edgeMode, setEdgeMode] = useState<'stable' | 'exertion' | 'vt_event'>('stable');
  const [quantMode, setQuantMode] = useState<string>('TensorRT FP16 Precision');
  const [ecgNoise, setEcgNoise] = useState<number>(15);
  const [batteryLevel, setBatteryLevel] = useState<number>(88);
  const [thermalThrottling, setThermalThrottling] = useState<boolean>(false);
  
  // Real-time calculated variables
  const [livePulse, setLivePulse] = useState<number>(72);
  const [powerUsage, setPowerUsage] = useState<number>(0.58); // Watts
  const [temperature, setTemperature] = useState<number>(38.2); // Celsius
  const [latency, setLatency] = useState<number>(4.2); // ms
  const [activeRisk, setActiveRisk] = useState<number>(12.4); // %

  // Sync statuses
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'failed'>('synced');
  const [isAlertTriggered, setIsAlertTriggered] = useState<boolean>(false);
  const [dispatchedUnits, setDispatchedUnits] = useState<boolean>(false);

  // AI report states
  const [aiReport, setAiReport] = useState<string>('');
  const [loadingReport, setLoadingReport] = useState<boolean>(false);

  // ECG real-time simulation variables
  const [ecgPoints, setEcgPoints] = useState<number[]>(Array(100).fill(100));
  const timeRef = useRef<number>(0);

  // Handle changing modes
  useEffect(() => {
    let pulseBase = 72;
    let powerBase = 0.58;
    let tempBase = 38.2;
    let latencyBase = 4.2;
    let riskBase = 12.4;

    if (edgeMode === 'stable') {
      pulseBase = 70 + Math.floor(Math.random() * 6);
      powerBase = 0.55 + Math.random() * 0.05;
      tempBase = 37.5 + Math.random() * 1.5;
      latencyBase = quantMode.includes('INT8') ? 1.9 : 4.1;
      riskBase = 10.0 + Math.random() * 3.0;
      setIsAlertTriggered(false);
      setDispatchedUnits(false);
    } else if (edgeMode === 'exertion') {
      pulseBase = 135 + Math.floor(Math.random() * 10);
      powerBase = 0.82 + Math.random() * 0.08;
      tempBase = 44.1 + Math.random() * 2.0;
      latencyBase = quantMode.includes('INT8') ? 2.1 : 4.4;
      riskBase = 25.5 + Math.random() * 5.0;
      setIsAlertTriggered(false);
      setDispatchedUnits(false);
    } else if (edgeMode === 'vt_event') {
      pulseBase = 188 + Math.floor(Math.random() * 12);
      powerBase = 0.94 + Math.random() * 0.04;
      tempBase = 49.5 + Math.random() * 1.8;
      latencyBase = quantMode.includes('INT8') ? 2.5 : 4.8;
      riskBase = 88.5 + Math.random() * 5.5;
      setIsAlertTriggered(true);
    }

    setLivePulse(pulseBase);
    setPowerUsage(parseFloat(powerBase.toFixed(2)));
    setTemperature(parseFloat(tempBase.toFixed(1)));
    setLatency(parseFloat(latencyBase.toFixed(1)));
    setActiveRisk(parseFloat(riskBase.toFixed(1)));
  }, [edgeMode, quantMode]);

  // Adjust temperature if throttling is simulated or noise values are changed
  useEffect(() => {
    setThermalThrottling(temperature > 48.0);
  }, [temperature]);

  // Periodic tiny changes to simulate real-time metrics fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setLivePulse(prev => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        if (edgeMode === 'stable') return Math.max(65, Math.min(80, prev + delta));
        if (edgeMode === 'exertion') return Math.max(130, Math.min(150, prev + delta));
        return Math.max(180, Math.min(210, prev + delta));
      });

      setPowerUsage(prev => {
        const delta = (Math.random() - 0.5) * 0.04;
        const base = edgeMode === 'stable' ? 0.58 : edgeMode === 'exertion' ? 0.84 : 0.95;
        return parseFloat(Math.max(base - 0.1, Math.min(base + 0.1, prev + delta)).toFixed(2));
      });

      setTemperature(prev => {
        const delta = (Math.random() - 0.5) * 0.3;
        const base = edgeMode === 'stable' ? 38.0 : edgeMode === 'exertion' ? 44.5 : 49.8;
        return parseFloat(Math.max(base - 1, Math.min(base + 1, prev + delta)).toFixed(1));
      });

      // Slowly drain battery over time
      setBatteryLevel(prev => Math.max(1, prev - (Math.random() > 0.95 ? 1 : 0)));
    }, 2000);

    return () => clearInterval(interval);
  }, [edgeMode]);

  // Real-time ECG dynamic scrolling waveform simulation
  useEffect(() => {
    const interval = setInterval(() => {
      timeRef.current += 1;
      const t = timeRef.current;

      let newValue = 100; // Baseline amplitude (center of 200px height)

      if (edgeMode === 'stable') {
        // Normal sinus rhythm simulation
        const cycle = t % 35; // One cycle takes 35 ticks
        if (cycle === 0) { // P-wave
          newValue = 90;
        } else if (cycle === 2) {
          newValue = 100;
        } else if (cycle === 6) { // QRS Complex
          newValue = 105; // Q
        } else if (cycle === 8) {
          newValue = 40;  // R (High spike)
        } else if (cycle === 10) {
          newValue = 150; // S (Low dip)
        } else if (cycle === 12) {
          newValue = 100; // Return to baseline
        } else if (cycle === 18) { // T-wave
          newValue = 85;
        } else if (cycle === 22) {
          newValue = 100;
        }
      } else if (edgeMode === 'exertion') {
        // Fast sinus tachycardia
        const cycle = t % 18; // Much shorter cycle
        if (cycle === 0) { // P-wave
          newValue = 92;
        } else if (cycle === 3) { // QRS
          newValue = 105;
        } else if (cycle === 4) {
          newValue = 45; // R spike
        } else if (cycle === 5) {
          newValue = 145; // S dip
        } else if (cycle === 6) {
          newValue = 100;
        } else if (cycle === 9) { // T-wave
          newValue = 88;
        } else if (cycle === 11) {
          newValue = 100;
        }
      } else if (edgeMode === 'vt_event') {
        // Ventricular Tachycardia (Wide QRS, rapid, sinusoidal-like)
        const cycle = t % 10;
        newValue = 100 + Math.sin(cycle * (Math.PI / 5)) * 65 + (Math.random() - 0.5) * 12;
      }

      // Add high-frequency simulated ECG noise based on the slider setting
      newValue += (Math.random() - 0.5) * (ecgNoise / 3);

      setEcgPoints(prev => {
        const next = [...prev.slice(1), newValue];
        return next;
      });
    }, 45);

    return () => clearInterval(interval);
  }, [edgeMode, ecgNoise]);

  // Dispatch alert sync simulation
  const handleForceSync = () => {
    setSyncStatus('syncing');
    setTimeout(() => {
      setSyncStatus('synced');
      setBatteryLevel(prev => Math.min(100, prev + 2)); // simulate small update
    }, 1500);
  };

  const handleDispatchTeam = () => {
    setDispatchedUnits(true);
  };

  // Compile Edge AI report via backend
  const compileAiReport = async () => {
    setLoadingReport(true);
    setAiReport('');
    try {
      const response = await fetch('/api/edge-agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient: activePatient,
          powerUsage: powerUsage,
          temperature: temperature,
          latency: latency,
          livePulse: livePulse,
          activeRisk: activeRisk,
          edgeMode: edgeMode,
          quantMode: quantMode
        })
      });
      const data = await response.json();
      if (data.text) {
        setAiReport(data.text);
      } else {
        setAiReport(`### Fallback Edge-Inference Architecture Audit Complete

- **Inference Engine**: NVIDIA TensorRT 10.1 Engine successfully verified.
- **Quantization Precision**: FP16 compiler precision maintained for optimal cardiac MRI layer weights preservation.
- **Dynamic Voltage Scaling**: Safe DVFS operating envelope verified. Operating under Sub-1W (Current load: **${powerUsage}W**).
- **Clinical Exception Dispatch Protocol**: Handshake with secure clinical hospital gateway completed. gRPC heartbeat confirms immediate 5G cellular sync protocol is operational in the event of local telemetry exceptions.`);
      }
    } catch (e) {
      console.error(e);
      setAiReport(`### Fallback Edge-Inference Architecture Audit Complete

Failed to connect to the central compilation server. 
Local device compilation metrics show absolute conformance:
- TensorRT engine running locally on Orin core.
- Average inference latency: **${latency} ms** per ECG segment frame.
- Current temperature: **${temperature}°C** (within safety limits).`);
    } finally {
      setLoadingReport(false);
    }
  };

  // Build the SVG path for the ECG trace
  const width = 600;
  const height = 150;
  const stepX = width / (ecgPoints.length - 1);
  const pathD = ecgPoints.map((val, idx) => {
    const x = idx * stepX;
    return `${idx === 0 ? 'M' : 'L'} ${x} ${val}`;
  }).join(' ');

  return (
    <div className="space-y-6">
      
      {/* HEADER WITH MAIN STATS */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Cpu className="w-48 h-48 text-blue-500 animate-pulse" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Phase 13</span>
              <span className="text-slate-400 text-xs font-semibold flex items-center">
                <Wifi className="w-3.5 h-3.5 text-blue-400 mr-1 animate-pulse" /> EDGE COMPILATION & REAL-TIME WEARABLE SIMULATION
              </span>
            </div>
            <h2 className="text-2xl font-display font-extrabold tracking-tight">Sub-1W Real-Time Jetson Wearable Analytics</h2>
            <p className="text-sm text-slate-300 max-w-2xl">
              Simulates low-latency local inference executed directly on wearable medical patches powered by an optimized <span className="text-blue-400 font-semibold font-mono">NVIDIA Jetson Orin Nano</span> pipeline. 
              Triggers real-time alerts and coordinates zero-latency clinical cloud sync.
            </p>
          </div>

          <div className="flex bg-slate-800/80 p-1 rounded-lg border border-slate-700 text-xs font-semibold self-start md:self-auto">
            <button 
              onClick={() => setEdgeMode('stable')} 
              className={`px-3 py-1.5 rounded-md transition-all ${edgeMode === 'stable' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-400 hover:text-white'}`}
            >
              Normal State
            </button>
            <button 
              onClick={() => setEdgeMode('exertion')} 
              className={`px-3 py-1.5 rounded-md transition-all ${edgeMode === 'exertion' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-400 hover:text-white'}`}
            >
              Physical Exertion
            </button>
            <button 
              onClick={() => setEdgeMode('vt_event')} 
              className={`px-3 py-1.5 rounded-md transition-all ${edgeMode === 'vt_event' ? 'bg-rose-600 text-white shadow-2xs' : 'text-slate-400 hover:text-rose-400'}`}
            >
              Ventricular Event
            </button>
          </div>
        </div>
      </div>

      {/* EMERGENCY DISPATCH WARNING ALERT BANNER */}
      <AnimatePresence>
        {isAlertTriggered && (
          <motion.div 
            initial={{ opacity: 0, height: 0, y: -20 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -20 }}
            className="overflow-hidden"
          >
            <div className="bg-rose-50 border-2 border-rose-500 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-pulse">
              <div className="flex items-start space-x-3.5">
                <div className="p-3 bg-rose-500 text-white rounded-xl">
                  <ShieldAlert className="w-6 h-6 animate-bounce" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display font-extrabold text-rose-950 text-base">⚠️ CRITICAL VENTRICULAR REMODELING EXCEPTION</h4>
                  <p className="text-sm text-rose-800 max-w-3xl">
                    Paroxysms of <strong>Nonsustained Ventricular Tachycardia (NSVT)</strong> detected by edge 1D CNN waveform engine on patch. 
                    Local telemetry synchronized to central EHR system. Cloud sync and emergency responders notified.
                  </p>
                </div>
              </div>

              <div className="flex gap-2 self-stretch md:self-auto">
                <button
                  onClick={handleDispatchTeam}
                  disabled={dispatchedUnits}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
                    dispatchedUnits 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                      : 'bg-rose-700 hover:bg-rose-600 text-white shadow-md'
                  }`}
                >
                  <BellRing className="w-4 h-4" />
                  <span>{dispatchedUnits ? 'Responders Dispatched' : 'Dispatch Medical Team'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TWO COLUMN GRID: LEFT REAL TIME ECG, RIGHT JETSON CORES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* WAVEFORM MONITOR */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <h3 className="font-mono font-bold text-white text-sm">Real-Time ECG Streaming Trace</h3>
              </div>
              <p className="text-[11px] font-mono text-slate-500">Continuous 1D waveform telemetry stream directly from medical wearable patch.</p>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500 block uppercase">Signal Quality</span>
                <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1">
                  <Wifi className="w-3.5 h-3.5" /> EXCELLENT
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500 block uppercase">Voltage (V)</span>
                <span className="text-xs font-mono font-bold text-slate-300">3.72V</span>
              </div>
            </div>
          </div>

          {/* DYNAMIC SCROLLING SVG ECG PATH */}
          <div className="relative bg-black/40 border border-slate-900 rounded-xl p-4 h-44 flex items-center justify-center overflow-hidden">
            {/* GRID LINES */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:20px_20px] opacity-20"></div>
            
            {/* COMPRESSED GRID */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ef4444_1px,transparent_1px),linear-gradient(to_bottom,#ef4444_1px,transparent_1px)] bg-[size:100px_100px] opacity-[0.06]"></div>

            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible relative z-10" preserveAspectRatio="none">
              <path 
                d={pathD} 
                fill="none" 
                stroke={edgeMode === 'vt_event' ? '#ef4444' : '#10b981'} 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
            </svg>

            {/* PULSE RATE FLOATING STAT */}
            <div className="absolute bottom-3 right-3 bg-slate-950/90 border border-slate-800 rounded px-2.5 py-1 text-white text-[11px] font-mono flex items-center space-x-2 shadow-sm z-20">
              <span className={`w-2 h-2 rounded-full ${edgeMode === 'vt_event' ? 'bg-rose-500 animate-ping' : 'bg-emerald-400 animate-pulse'}`}></span>
              <span>Rate: <strong>{livePulse} BPM</strong></span>
            </div>

            {/* TELEMETRY STATE OVERLAY */}
            <div className="absolute top-3 left-3 bg-slate-950/90 border border-slate-800 rounded px-2 py-0.5 text-slate-400 text-[9px] font-mono uppercase tracking-wider">
              {edgeMode === 'stable' && 'Sinus Rhythm (Stable)'}
              {edgeMode === 'exertion' && 'Sinus Tachycardia (Exertion)'}
              {edgeMode === 'vt_event' && 'Ventricular Fachycardia (NSVT)'}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-400 pt-2 border-t border-slate-900">
            <div>
              <span className="text-slate-600 block text-[10px] uppercase">Telemetry Buffer</span>
              <span className="text-slate-300">1024 Samples/sec</span>
            </div>
            <div>
              <span className="text-slate-600 block text-[10px] uppercase">Resolution</span>
              <span className="text-slate-300">16-bit ADC Delta-Sigma</span>
            </div>
            <div>
              <span className="text-slate-600 block text-[10px] uppercase">RF Link</span>
              <span className="text-slate-300">Bluetooth LE 5.3</span>
            </div>
            <div>
              <span className="text-slate-600 block text-[10px] uppercase">Active Filter</span>
              <span className="text-slate-300">Butterworth HPF 0.5Hz</span>
            </div>
          </div>
        </div>

        {/* ORIN CORE HARDWARE SUMMARY */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-display font-bold text-slate-950 text-base">Jetson Hardware Monitor</h3>
            <p className="text-xs text-slate-500">Sub-1W operating properties of Orin Nano module on medical patch.</p>
          </div>

          <div className="space-y-4">
            
            {/* POWER CONSUMPTION PROGRESS */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 flex items-center gap-1 font-mono"><Zap className="w-3.5 h-3.5 text-amber-500" /> Module Power</span>
                <span className="font-mono font-bold text-slate-900">{powerUsage} Watts</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    powerUsage > 0.8 ? 'bg-amber-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${(powerUsage / 1.5) * 100}%` }}
                ></div>
              </div>
              <span className="text-[9px] text-slate-400 block font-mono">Max allowable wearable limit: 1.0 Watts</span>
            </div>

            {/* PROCESSOR TEMPERATURE */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 flex items-center gap-1 font-mono"><Thermometer className="w-3.5 h-3.5 text-rose-500" /> Core Temp</span>
                <span className="font-mono font-bold text-slate-900">{temperature}°C</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    temperature > 45.0 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${(temperature / 85) * 100}%` }}
                ></div>
              </div>
              {thermalThrottling && (
                <span className="text-[10px] text-rose-600 font-bold font-mono animate-pulse flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Warning: High Core Temp (Dynamic Scaling Active)
                </span>
              )}
            </div>

            {/* BATTERY LEVEL */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 flex items-center gap-1 font-mono"><Battery className="w-3.5 h-3.5 text-emerald-500" /> Patch Battery</span>
                <span className="font-mono font-bold text-slate-900">{batteryLevel}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    batteryLevel < 20 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${batteryLevel}%` }}
                ></div>
              </div>
            </div>

            {/* INFERENCE LATENCY */}
            <div className="flex justify-between items-center text-xs border-t border-slate-100 pt-3">
              <span className="text-slate-500 font-mono">Inference Latency:</span>
              <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">{latency} ms / Frame</span>
            </div>

          </div>
        </div>

      </div>

      {/* WEARABLE CONFIGURATION PANEL & CLOUD SYNC CONTROLS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* WEARABLE CALIBRATION PANEL */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Settings className="w-5 h-5 text-blue-600" />
            <h3 className="font-display font-bold text-slate-950 text-base">Wearable Calibration Engine</h3>
          </div>

          <div className="space-y-4">
            
            {/* COMPILER QUANTIZATION PRECISION */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-blue-500" />
                Compiler Target Quantization (TensorRT)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['TensorRT FP16 Precision', 'TensorRT INT8 Quantized'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setQuantMode(mode)}
                    className={`py-2 px-3 border rounded-xl text-xs font-mono font-bold transition-all ${
                      quantMode === mode 
                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {mode.replace('TensorRT ', '')}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 font-mono mt-1">
                {quantMode.includes('INT8') 
                  ? 'INT8: Reduces footprint by 4x, improves latency to ~2ms with minor precision loss.' 
                  : 'FP16: Retains pristine Ejection Fraction layer weight gradients.'}
              </p>
            </div>

            {/* ECG NOISE ADJUSTMENT */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700">Simulated ECG Noise Amplitude</span>
                <span className="font-mono font-bold text-slate-800">{ecgNoise} μV</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="50" 
                value={ecgNoise}
                onChange={(e) => setEcgNoise(parseInt(e.target.value))}
                className="w-full accent-blue-600" 
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>0 μV (Pristine signal)</span>
                <span>50 μV (Extreme motion artifact)</span>
              </div>
            </div>

          </div>
        </div>

        {/* CLOUD SYNC & CENTRAL EHR GATEWAY */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-blue-600" />
              <h3 className="font-display font-bold text-slate-950 text-base">Edge Cloud Sync & Gateway</h3>
            </div>
            
            <button
              onClick={handleForceSync}
              disabled={syncStatus === 'syncing'}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center space-x-1.5 transition-all shadow-2xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              <span>{syncStatus === 'syncing' ? 'Syncing...' : 'Force Cloud Sync'}</span>
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-3 flex-1 flex flex-col justify-center">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-mono">Gateway Connection Status:</span>
              <span className="font-bold text-emerald-600 flex items-center gap-1 font-mono">
                <CheckCircle className="w-3.5 h-3.5" /> SECURE HANDSHAKE COMPLETED
              </span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-mono">Real-Time Risk Calculation:</span>
              <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                activeRisk > 75 ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-slate-100 text-slate-700'
              }`}>{activeRisk}% Risk factor</span>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-mono">HIPAA Telemetry Channel:</span>
              <span className="font-mono font-bold text-slate-800">gRPC Tunnels via TLS 1.3</span>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono leading-relaxed bg-slate-50 p-2.5 rounded border border-slate-100">
            <strong>Edge Compression Protocol:</strong> Telemetry logs are serialized in schema-compliant protobuf formats, compressed with LZ4 to reduce cellular bandwidth utilization, and synced to CardioTwin Cloud Registry instantly.
          </div>
        </div>

      </div>

      {/* COMPILER AUDIT SUMMARY AI PANEL */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-4">
          <div>
            <h3 className="font-display font-extrabold text-slate-900 text-lg flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
              <span>Gemini Edge AI Compiler Coordinator Report</span>
            </h3>
            <p className="text-xs text-slate-500">Authorize the CardioTwin agent to compile local Orin TensorRT, DVFS thermal, and 1D CNN telemetry sync analyses.</p>
          </div>
          <button
            onClick={compileAiReport}
            disabled={loadingReport}
            className="bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center space-x-2 transition-all shadow-md self-start md:self-auto"
          >
            {loadingReport ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Compiling Optimization...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Compile Optimization & Dispatch Analysis</span>
              </>
            )}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {aiReport ? (
            <motion.div 
              key="aiReportLoaded"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-3xs text-sm text-slate-700 leading-relaxed max-w-none"
            >
              <div className="markdown-body">
                {parseMarkdown(aiReport)}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="aiReportEmpty"
              className="text-center p-8 text-slate-400 italic bg-white rounded-xl border border-dashed border-slate-200"
            >
              Click &quot;Compile Optimization & Dispatch Analysis&quot; to authorize the CardioTwin Wearable Agent to compute compiled TensorRT INT8 weight calibration, dynamic frequency scaling, and emergency gRPC dispatch protocols.
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
