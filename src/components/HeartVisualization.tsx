import React from 'react';
import { motion } from 'motion/react';

export const HeartVisualization: React.FC = () => {
  return (
    <div className="absolute right-0 top-0 bottom-0 w-1/2 flex items-center justify-center opacity-30 pointer-events-none">
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="text-blue-500 w-96 h-96">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <div className="absolute inset-0 bg-blue-500 blur-[100px] rounded-full"></div>
      </motion.div>
    </div>
  );
};
