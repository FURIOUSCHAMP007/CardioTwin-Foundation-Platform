import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Command } from 'lucide-react';

interface VoiceCommandManagerProps {
  onPhaseNavigate: (phaseIndex: number) => void;
  onUpdateMedication: (medication: string, action: 'increase' | 'decrease') => void;
  onAnalyzeLabs: () => void;
}

export const VoiceCommandManager: React.FC<VoiceCommandManagerProps> = ({ 
  onPhaseNavigate, 
  onUpdateMedication,
  onAnalyzeLabs
}) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onresult = (event: any) => {
        const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
        console.log('Voice Command Detected:', command);

        if (command.includes('show trajectory')) {
          onPhaseNavigate(5); // Phase 6: Trajectory Forecasting
        } else if (command.includes('analyze labs')) {
          onAnalyzeLabs();
        } else if (command.includes('increase beta-blocker')) {
          onUpdateMedication('betaBlocker', 'increase');
        } else if (command.includes('decrease beta-blocker')) {
          onUpdateMedication('betaBlocker', 'decrease');
        }
      };
    }
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [onPhaseNavigate, onUpdateMedication, onAnalyzeLabs]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
    setIsListening(!isListening);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={toggleListening}
        className={`p-4 rounded-full shadow-lg transition-all ${
          isListening ? 'bg-indigo-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
        title="Voice Command Mode"
      >
        {isListening ? <MicOff className="w-6 h-6" /> : <Command className="w-6 h-6" />}
      </button>
    </div>
  );
};
