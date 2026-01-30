
import React from 'react';
import { motion } from 'framer-motion';

const TypingIndicator: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      className="flex items-start gap-4"
    >
      <div className="glass-card px-5 py-4 rounded-2xl border border-amber-500/10 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <motion.span 
            className="text-[10px] font-mono font-bold tracking-[0.2em] text-amber-500/80 uppercase"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            [ ANALYZING_NEURAL_SEQUENCE
          </motion.span>
          {/* Fix: "steps(2)" is not a valid Framer Motion easing type, replaced with "linear" for the blinking effect */}
          <motion.div
            className="w-1.5 h-3 bg-amber-500"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          />
          <span className="text-[10px] font-mono font-bold tracking-[0.2em] text-amber-500/80 uppercase">]</span>
        </div>
        
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="h-[1px] w-8 bg-amber-500/20"
              animate={{ 
                width: ["0%", "100%", "0%"],
                opacity: [0, 1, 0]
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity, 
                delay: i * 0.4,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default TypingIndicator;
