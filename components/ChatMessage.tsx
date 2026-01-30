import React from 'react';
import { motion } from 'framer-motion';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
  isTalking?: boolean;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, isTalking }) => {
  const isTara = message.role === 'tara';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ 
        opacity: 1, 
        y: 0, 
        scale: 1,
        // Continuous subtle bounce/vibration when TARA is speaking
        ...(isTara && isTalking ? {
          y: [0, -4, 0],
          transition: {
            y: {
              repeat: Infinity,
              duration: 0.4,
              ease: "easeInOut"
            },
            opacity: { duration: 0.5 },
            scale: { duration: 0.5 }
          }
        } : {
          transition: {
            type: "spring",
            stiffness: 260,
            damping: 20
          }
        })
      }}
      className={`flex ${isTara ? 'justify-start' : 'justify-end'} w-full`}
    >
      <div
        className={`max-w-[85%] px-6 py-4 rounded-2xl transition-all duration-300 relative ${
          isTara
            ? 'glass-card border-amber-500/20 text-white/90 shadow-[0_0_20px_rgba(212,175,55,0.05)]'
            : 'bg-white/[0.03] border border-white/10 text-white shadow-2xl backdrop-blur-md'
        }`}
      >
        {/* Decorative highlight for talking state */}
        {isTara && isTalking && (
          <motion.div 
            layoutId="talking-glow"
            className="absolute inset-0 rounded-2xl bg-amber-500/5 blur-md -z-10"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        )}

        <p className={`text-sm leading-relaxed tracking-wide ${
          !isTara 
            ? 'text-transparent bg-clip-text bg-gradient-to-br from-amber-100 via-amber-300 to-yellow-600 font-semibold drop-shadow-sm' 
            : 'font-light'
        }`}>
          {message.text}
        </p>
        
        <div className={`flex items-center gap-2 mt-3 opacity-30 ${!isTara ? 'justify-end' : ''}`}>
          <span className="text-[8px] font-bold uppercase tracking-[0.2em]">
            {isTara ? 'TARA_AI_CORE' : 'USER_MANIFEST'}
          </span>
          <motion.span 
            animate={isTalking ? { scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] } : {}}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className={`w-1 h-1 rounded-full ${isTara ? 'bg-amber-500' : 'bg-white/40'}`} 
          />
          <span className="text-[8px] font-mono">
            {new Date(message.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;