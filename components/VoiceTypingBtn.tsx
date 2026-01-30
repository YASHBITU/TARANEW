import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Loader2, AlertCircle } from 'lucide-react';

interface VoiceTypingBtnProps {
  onTextReady: (text: string) => void;
  className?: string;
}

const VoiceTypingBtn: React.FC<VoiceTypingBtnProps> = ({ onTextReady, className }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const recognitionRef = useRef<any>(null);
  const finalTranscriptRef = useRef('');

  // 1. Initialize SpeechRecognition Singleton
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Stop after one phrase for "typing" feel
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsInitializing(false);
      setIsRecording(true);
      finalTranscriptRef.current = '';
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      finalTranscriptRef.current = transcript;
    };

    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      setIsRecording(false);
      setIsInitializing(false);
      if (event.error === 'not-allowed') {
        alert("Microphone access denied. Please check browser permissions.");
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
      setIsInitializing(false);
      if (finalTranscriptRef.current) {
        onTextReady(finalTranscriptRef.current);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, [onTextReady]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Voice interface not supported on this platform.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      setIsInitializing(true);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Start error:", err);
        setIsInitializing(false);
      }
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Dynamic Cyberpunk Gradient Background */}
      <style>{`
        @keyframes gradient-drift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .cyber-gradient-idle {
          background: linear-gradient(-45deg, #1e3a8a, #7e22ce, #2563eb, #9333ea);
          background-size: 400% 400%;
          animation: gradient-drift 10s ease infinite;
        }
        .cyber-gradient-active {
          background: linear-gradient(-45deg, #dc2626, #ea580c, #f97316, #b91c1c);
          background-size: 400% 400%;
          animation: gradient-drift 2s ease infinite;
        }
        .glass-inner {
          background: rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(4px);
        }
      `}</style>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={toggleRecording}
        disabled={isInitializing}
        className={`
          relative w-12 h-12 rounded-xl flex items-center justify-center 
          transition-all duration-500 overflow-hidden border border-white/10
          shadow-[0_0_20px_rgba(0,0,0,0.5)] group
          ${isRecording ? 'cyber-gradient-active ring-2 ring-orange-500/50' : 'cyber-gradient-idle hover:ring-2 hover:ring-blue-500/30'}
        `}
      >
        {/* Animated Scanner Line for Active State */}
        <AnimatePresence>
          {isRecording && (
            <motion.div
              initial={{ top: "-100%" }}
              animate={{ top: "100%" }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-[2px] bg-white/40 z-10 shadow-[0_0_10px_#fff]"
            />
          )}
        </AnimatePresence>

        <div className="relative z-20 text-white">
          {isInitializing ? (
            <Loader2 size={20} className="animate-spin" />
          ) : isRecording ? (
            <Square size={20} fill="currentColor" className="animate-pulse" />
          ) : (
            <Mic size={20} className="group-hover:rotate-12 transition-transform" />
          )}
        </div>

        {/* HUD Elements */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          <div className="absolute top-1 left-1 w-1.5 h-1.5 border-t border-l border-white" />
          <div className="absolute top-1 right-1 w-1.5 h-1.5 border-t border-r border-white" />
          <div className="absolute bottom-1 left-1 w-1.5 h-1.5 border-b border-l border-white" />
          <div className="absolute bottom-1 right-1 w-1.5 h-1.5 border-b border-r border-white" />
        </div>
      </motion.button>

      {/* Status Tooltip */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1 bg-red-600 rounded-md whitespace-nowrap"
          >
            <span className="text-[9px] font-bold tracking-widest text-white uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
              Live_Capture
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoiceTypingBtn;