import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PatientAlertNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  type: 'critical' | 'warning';
}

export const PatientAlertNotification: React.FC<PatientAlertNotificationProps> = ({ 
  isOpen, 
  onClose, 
  message, 
  type 
}) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(onClose, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.9 }}
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-2xl border flex items-start gap-3 w-80 ${
            type === 'critical' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
          }`}
        >
          <AlertTriangle className={`w-6 h-6 shrink-0 ${type === 'critical' ? 'text-red-600' : 'text-amber-600'}`} />
          <div className="flex-1">
            <h4 className={`font-bold text-sm ${type === 'critical' ? 'text-red-900' : 'text-amber-900'}`}>
              {type === 'critical' ? 'Critical Alert' : 'Warning'}
            </h4>
            <p className={`text-xs ${type === 'critical' ? 'text-red-700' : 'text-amber-700'}`}>{message}</p>
          </div>
          <button onClick={onClose} className="shrink-0 p-1 hover:bg-black/5 rounded-full">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
