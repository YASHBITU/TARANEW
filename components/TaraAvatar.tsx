import React from 'react';
import { motion } from 'framer-motion';
import { TaraState } from '../types';

interface TaraAvatarProps {
  state: TaraState;
  className?: string;
}

const TaraAvatar: React.FC<TaraAvatarProps> = ({ state, className = "" }) => {
  const isTalking = state === 'talking';
  const isListening = state === 'listening';
  const starPath = "M50 0 C53 40 53 40 100 50 C53 60 53 60 50 100 C47 60 47 60 0 50 C47 40 47 40 50 0 Z";

  return (
    <div className={`relative w-full h-full flex items-center justify-center gpu-accelerate ${className}`}>
      
      {/* Dynamic Rotation Style Injection */}
      <style>{`
        @keyframes tara-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .orbit-container {
          animation: tara-orbit 10s linear infinite;
          will-change: transform;
        }
      `}</style>

      {/* Batching Star and Glows into one GPU layer */}
      <motion.div
        className="relative w-full h-full flex items-center justify-center"
        animate={{
          scale: isTalking ? [1, 1.15, 1] : [1, 1.05, 1],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Glow Layer */}
        <motion.div
          className="absolute w-[120%] h-[120%] rounded-full blur-3xl opacity-30"
          animate={{
            background: isListening 
              ? 'radial-gradient(circle, rgba(147, 197, 253, 0.4) 0%, transparent 70%)' 
              : 'radial-gradient(circle, rgba(212, 175, 55, 0.3) 0%, transparent 70%)',
          }}
        />

        {/* Orbiting Dots Layer - Part of the main batch so they transition with the star */}
        <div className="absolute inset-0 orbit-container pointer-events-none">
          {[0, 72, 144, 216, 288].map((angle, i) => (
            <div
              key={i}
              className="absolute w-full h-full"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <div 
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[4%] h-[4%] bg-amber-500 rounded-full shadow-[0_0_10px_#D4AF37] opacity-60"
                style={{ top: '5%' }} 
              />
            </div>
          ))}
        </div>

        {/* Primary Star Shape */}
        <motion.div
          className="relative w-[90%] h-[90%]"
          animate={{
            rotate: isListening ? 360 : isTalking ? [0, -1, 1, 0] : [-5, 5, -5],
          }}
          transition={{
            rotate: { duration: isListening ? 2 : 12, repeat: Infinity, ease: "linear" },
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">
            <defs>
              <radialGradient id="starGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff" />
                <stop offset="100%" stopColor={isListening ? "#3b82f6" : "#d97706"} />
              </radialGradient>
            </defs>
            <path d={starPath} fill="url(#starGradient)" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default TaraAvatar;