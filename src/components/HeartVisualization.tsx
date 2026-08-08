import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, Info, Pin, RotateCw, PinOff } from 'lucide-react';

interface AnatomyRegion {
  id: string;
  name: string;
  path: string;
  description: string;
  offset?: { x: number; y: number };
}

const HEART_REGIONS: AnatomyRegion[] = [
  {
    id: 'la',
    name: 'Left Atrium',
    path: 'M 145,85 C 165,75 185,85 190,105 C 195,125 180,140 160,135 C 145,132 138,115 145,85',
    description: 'The superior posterior chamber receiving oxygenated pulmonary return.',
    offset: { x: 35, y: -25 }
  },
  {
    id: 'ra',
    name: 'Right Atrium',
    path: 'M 95,85 C 75,75 55,85 50,105 C 45,125 60,140 80,135 C 95,132 102,115 95,85',
    description: 'Receives systemic deoxygenated blood via the vena cava.',
    offset: { x: -35, y: -25 }
  },
  {
    id: 'lv',
    name: 'Left Ventricle',
    path: 'M 135,145 C 170,190 160,260 130,275 C 115,280 110,250 110,200 C 110,170 120,150 135,145',
    description: 'High-pressure chamber responsible for systemic circulation.',
    offset: { x: 40, y: 45 }
  },
  {
    id: 'rv',
    name: 'Right Ventricle',
    path: 'M 105,145 C 70,190 80,260 110,275 C 125,280 130,250 130,200 C 130,170 120,150 105,145',
    description: 'Lower pressure system pumping to the pulmonary artery.',
    offset: { x: -40, y: 45 }
  },
  {
    id: 'aorta',
    name: 'Aorta',
    path: 'M 115,90 C 120,40 150,20 180,30 C 210,40 215,80 210,100 L 195,100 C 200,85 200,50 180,45 C 160,40 135,55 130,90 Z',
    description: 'The primary systemic conduit arising from the LVOT.',
    offset: { x: 0, y: -60 }
  },
  {
    id: 'septum',
    name: 'Ventricular Septum',
    path: 'M 120,150 C 125,200 125,240 120,270',
    description: 'Muscular partition crucial for biventricular synchronization.',
    offset: { x: 0, y: 0 }
  },
  {
    id: 'mitral',
    name: 'Mitral Valve',
    path: 'M 130,138 C 145,145 160,138 170,125',
    description: 'Bicuspid atrioventricular valve regulating left-sided flow.',
    offset: { x: 50, y: -5 }
  }
];

export const HeartVisualization: React.FC = () => {
  const [hoveredRegion, setHoveredRegion] = useState<AnatomyRegion | null>(null);
  const [pinnedRegionId, setPinnedRegionId] = useState<string | null>(null);
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [isExploded, setIsExploded] = useState(false);
  const [isRotating, setIsRotating] = useState(false);

  const startTour = useCallback(() => {
    setIsTourActive(true);
    setTourIndex(0);
    setHoveredRegion(HEART_REGIONS[0]);
    setIsExploded(false); 
    setPinnedRegionId(null);
  }, []);

  const stopTour = useCallback(() => {
    setIsTourActive(false);
    setHoveredRegion(null);
  }, []);

  const togglePin = (regionId: string) => {
    setPinnedRegionId(prev => prev === regionId ? null : regionId);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTourActive) {
      interval = setInterval(() => {
        setTourIndex((prev) => {
          const nextIndex = (prev + 1) % HEART_REGIONS.length;
          setHoveredRegion(HEART_REGIONS[nextIndex]);
          return nextIndex;
        });
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isTourActive]);

  const activeDisplayRegion = hoveredRegion || HEART_REGIONS.find(r => r.id === pinnedRegionId) || null;

  return (
    <div className="relative w-full h-full min-h-[500px] lg:min-h-0 flex items-center justify-center overflow-hidden">
      {/* Background glow */}
      <div className="absolute w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />

      <div className="relative w-full h-full flex items-center justify-center">
        {/* Tour & View Controls - Professional Integrated Console */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-50 pointer-events-auto">
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-1.5 flex items-center space-x-1 shadow-2xl">
            <motion.button
              whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={isTourActive ? stopTour : startTour}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-[11px] font-bold tracking-tight transition-all duration-300 ${
                isTourActive 
                  ? 'text-red-400 bg-red-500/10' 
                  : 'text-blue-400 hover:text-blue-300'
              }`}
            >
              {isTourActive ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isTourActive ? 'CANCEL TOUR' : 'ANATOMY TOUR'}</span>
            </motion.button>

            <div className="w-[1px] h-4 bg-slate-700/50" />

            <motion.button
              whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setIsExploded(!isExploded);
                if (isTourActive) stopTour();
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-[11px] font-bold tracking-tight transition-all duration-300 ${
                isExploded 
                  ? 'text-indigo-400 bg-indigo-500/10' 
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <Info className="w-3 h-3" />
              <span>EXPLODED VIEW</span>
            </motion.button>

            <div className="w-[1px] h-4 bg-slate-700/50" />

            <motion.button
              whileHover={{ backgroundColor: "rgba(59, 130, 246, 0.1)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsRotating(!isRotating)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-[11px] font-bold tracking-tight transition-all duration-300 ${
                isRotating 
                  ? 'text-emerald-400 bg-emerald-500/10' 
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <RotateCw className={`w-3 h-3 ${isRotating ? 'animate-spin-slow' : ''}`} />
              <span>ROTATION</span>
            </motion.button>
          </div>
        </div>

        {/* Tour Progress Dots */}
        <AnimatePresence>
          {isTourActive && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-24 left-1/2 -translate-x-1/2 flex space-x-2 z-50 pointer-events-none"
            >
              {HEART_REGIONS.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                    tourIndex === idx ? 'bg-blue-400 scale-150 shadow-[0_0_8px_rgba(96,165,250,0.8)]' : 'bg-slate-700'
                  }`}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.svg
          viewBox="0 0 240 300"
          className="w-[80%] h-[80%] drop-shadow-2xl pointer-events-none"
          animate={{
            scale: isTourActive ? 1.05 : [1, 1.03, 1],
            rotateY: isRotating ? [0, 360] : 0,
            perspective: 1000
          }}
          transition={{
            scale: {
              duration: isTourActive ? 0.5 : 0.8,
              repeat: isTourActive ? 0 : Infinity,
              ease: "easeInOut",
            },
            rotateY: {
              duration: 8,
              repeat: Infinity,
              ease: "linear"
            }
          }}
        >
          <defs>
            <radialGradient id="heartGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.8" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Main Heart Shape (Shadow/Outline) */}
          <path
            d="M 120,260 C 40,200 40,100 120,60 C 200,100 200,200 120,260"
            fill="rgba(30, 58, 138, 0.2)"
            stroke="#3b82f6"
            strokeWidth="2"
            className="pointer-events-none"
          />

          {/* Interactive Regions */}
          {HEART_REGIONS.map((region) => {
            const isPinned = pinnedRegionId === region.id;
            const isHovered = hoveredRegion?.id === region.id;
            const isActive = isPinned || isHovered;

            return (
              <motion.path
                key={region.id}
                d={region.path}
                fill={isActive ? "rgba(59, 130, 246, 0.6)" : "rgba(37, 99, 235, 0.3)"}
                stroke={isPinned ? "#fbbf24" : isActive ? "#60a5fa" : "#3b82f6"}
                strokeWidth={isPinned ? "4" : (region.id === 'septum' || region.id === 'mitral' ? "3" : "1.5")}
                strokeLinecap="round"
                whileHover={{ scale: 1.02 }}
                animate={{
                  x: isExploded ? (region.offset?.x || 0) : 0,
                  y: isExploded ? (region.offset?.y || 0) : 0,
                  strokeWidth: isTourActive && isHovered ? [1.5, 4, 1.5] : (isPinned ? 4 : (region.id === 'septum' || region.id === 'mitral' ? 3 : 1.5)),
                  opacity: isTourActive && isHovered ? [0.8, 1, 0.8] : 1
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePin(region.id);
                }}
                onHoverStart={() => {
                  if (!isTourActive) setHoveredRegion(region);
                }}
                onHoverEnd={() => {
                  if (!isTourActive) setHoveredRegion(null);
                }}
                className="cursor-pointer transition-colors duration-200 pointer-events-auto"
                style={{ filter: isActive ? 'url(#glow)' : 'none' }}
                transition={{ 
                  x: { type: "spring", stiffness: 100, damping: 20 },
                  y: { type: "spring", stiffness: 100, damping: 20 },
                  strokeWidth: {
                    type: "tween",
                    ease: "easeInOut",
                    duration: isTourActive && isHovered ? 2 : 0.5,
                    repeat: isTourActive && isHovered ? Infinity : 0
                  },
                  opacity: {
                    type: "tween",
                    ease: "easeInOut",
                    duration: isTourActive && isHovered ? 2 : 0.5,
                    repeat: isTourActive && isHovered ? Infinity : 0
                  }
                }}
              />
            );
          })}
        </motion.svg>

        {/* Labels Overlay */}
        <AnimatePresence mode="wait">
          {activeDisplayRegion && (
            <motion.div
              key={activeDisplayRegion.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={`absolute bottom-20 left-1/2 -translate-x-1/2 medical-card-glass p-6 rounded-2xl shadow-2xl max-w-xs text-center z-50 pointer-events-auto border-t border-white/10 ${
                pinnedRegionId === activeDisplayRegion.id ? 'border-amber-500/30 ring-1 ring-amber-500/20' : 'border-blue-500/30 ring-1 ring-blue-500/20'
              }`}
            >
              <div className="flex items-center justify-between space-x-3 mb-3">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${pinnedRegionId === activeDisplayRegion.id ? 'bg-amber-400' : 'bg-blue-400'} animate-pulse`} />
                  <h3 className={`${pinnedRegionId === activeDisplayRegion.id ? 'text-amber-400' : 'text-blue-400'} font-bold text-lg tracking-tight`}>
                    {activeDisplayRegion.name}
                  </h3>
                </div>
                <button 
                  onClick={() => togglePin(activeDisplayRegion.id)}
                  className="p-1.5 hover:bg-white/5 rounded-lg transition-colors border border-transparent hover:border-white/10"
                >
                  {pinnedRegionId === activeDisplayRegion.id ? (
                    <PinOff className="w-4 h-4 text-amber-500" />
                  ) : (
                    <Pin className="w-4 h-4 text-blue-400/50 hover:text-blue-400" />
                  )}
                </button>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed font-medium mb-4">
                {activeDisplayRegion.description}
              </p>
              <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  {pinnedRegionId === activeDisplayRegion.id ? 'PINNED SEGMENT' : 'LIVE SEGMENT'}
                </span>
                {isTourActive && (
                  <span className="text-[9px] font-mono text-blue-500/80 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20">
                    STEP {tourIndex + 1} / {HEART_REGIONS.length}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Default Help Text */}
        {!activeDisplayRegion && !isTourActive && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-slate-500 text-xs uppercase tracking-tighter opacity-50 animate-pulse text-center">
            Hover to explore or click to pin structures<br/>
            <span className="text-[10px]">Supports 360° Inspection</span>
          </div>
        )}
      </div>
    </div>
  );
};

