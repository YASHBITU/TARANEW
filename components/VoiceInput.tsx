import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, AlertCircle, Loader2, Bug, ShieldAlert } from 'lucide-react';

// Extend window interface for Speech Recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface VoiceInputProps {
  onSend: (text: string) => void;
  className?: string;
}

type DebugStatus = 'Idle' | 'Environment Check' | 'Requesting Permission...' | 'Listening' | 'Processing' | 'Error';

const VoiceInput: React.FC<VoiceInputProps> = ({ onSend, className }) => {
  // UI State
  const [isListening, setIsListening] = useState(false);
  const [status, setStatus] = useState<DebugStatus>('Idle');
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [interimText, setInterimText] = useState('');

  // Ref Singleton Logic
  const recognitionRef = useRef<any>(null);
  const isIntentionalStopRef = useRef(false);
  const finalTranscriptRef = useRef('');
  const processingRef = useRef(false);
  const onSendRef = useRef(onSend);

  // Keep onSend ref updated to avoid stale closures in singleton
  useEffect(() => {
    onSendRef.current = onSend;
  }, [onSend]);

  // 1. Initial Compatibility Check & Singleton Setup
  useEffect(() => {
    console.log("[TARA_VOICE_FORCE] Component Mount: Initializing Singleton Engine...");

    // Protocol Check - Softened for Development
    // We log a warning instead of hard-blocking to allow for local network testing or dev proxies
    if (window.location.protocol !== 'https:' && 
        window.location.hostname !== 'localhost' && 
        window.location.hostname !== '127.0.0.1') {
      console.warn("[TARA_VOICE_FORCE] Security Warning: Running on an insecure protocol. Speech APIs are strictly protected by browsers and usually require HTTPS.");
      // We continue anyway to let the browser's native getUserMedia prompt handle the final permission logic
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("[TARA_VOICE_FORCE] Browser Unsupported: SpeechRecognition missing.");
      setStatus('Error');
      setErrorDetails("BROWSER_UNSUPPORTED");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      console.log("[TARA_VOICE_FORCE] Event: onstart. Microphone capturing...");
      setStatus('Listening');
    };

    recognition.onresult = (event: any) => {
      let currentInterim = '';
      let currentFinal = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          currentFinal += event.results[i][0].transcript;
        } else {
          currentInterim += event.results[i][0].transcript;
        }
      }

      finalTranscriptRef.current += currentFinal;
      setInterimText(currentInterim);
    };

    recognition.onerror = (event: any) => {
      console.error("[TARA_VOICE_FORCE] Event: onerror ->", event.error);
      if (event.error === 'aborted') return;

      // Special handling for security errors which often happen on HTTP
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setErrorDetails("PERMISSION_DENIED_OR_INSECURE");
      } else {
        setErrorDetails(event.error);
      }
      
      setStatus('Error');
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log("[TARA_VOICE_FORCE] Event: onend. isIntentionalStop:", isIntentionalStopRef.current);

      if (!isIntentionalStopRef.current && !processingRef.current && isListening) {
        console.warn("[TARA_VOICE_FORCE] Auto-end detected. Restarting Keep-Alive...");
        try {
          recognition.start();
        } catch (e) {
          console.error("[TARA_VOICE_FORCE] Restart failed:", e);
        }
        return;
      }

      if (processingRef.current) {
        const totalText = (finalTranscriptRef.current + interimText).trim();
        console.log("[TARA_VOICE_FORCE] Processing complete. Data: \"" + totalText + "\"");
        
        if (totalText) {
          onSendRef.current(totalText);
        }
        
        processingRef.current = false;
        finalTranscriptRef.current = '';
        setInterimText('');
        setIsListening(false);
        setStatus('Idle');
      }
    };

    recognitionRef.current = recognition;
    console.log("[TARA_VOICE_FORCE] Engine Singleton Ready.");

    return () => {
      console.log("[TARA_VOICE_FORCE] Cleanup: Disposing Engine.");
      if (recognitionRef.current) {
        isIntentionalStopRef.current = true;
        recognitionRef.current.stop();
      }
    };
  }, [isListening]);

  const handleStart = async () => {
    console.log("[TARA_VOICE_FORCE] Action: handleStart (Force Permission Strategy)");
    if (!recognitionRef.current) return;

    setStatus('Requesting Permission...');
    setErrorDetails(null);
    finalTranscriptRef.current = '';
    setInterimText('');
    isIntentionalStopRef.current = false;
    processingRef.current = false;

    try {
      // THE FORCE POPUP TRICK: Explicitly request microphone access first
      console.log("[TARA_VOICE_FORCE] Triggering navigator.mediaDevices.getUserMedia...");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Successfully got stream (Permission granted)
      console.log("[TARA_VOICE_FORCE] Permission SUCCESS. Cleaning up stream and starting engine.");
      stream.getTracks().forEach(track => track.stop()); // Immediately stop the temp stream

      setIsListening(true);
      recognitionRef.current.start();
    } catch (err: any) {
      console.error("[TARA_VOICE_FORCE] Permission DENIED or FAILURE:", err);
      
      let msg = "Microphone access failed. ";
      if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
        msg += "Note: Most browsers require HTTPS for microphone access.";
      } else {
        msg += "Please check your browser settings.";
      }
      
      alert(msg);
      setStatus('Error');
      setErrorDetails(err.name || "PERMISSION_DENIED");
      setIsListening(false);
    }
  };

  const handleStop = () => {
    console.log("[TARA_VOICE_FORCE] Action: handleStop (Stopping Capture)");
    if (!recognitionRef.current) return;

    isIntentionalStopRef.current = true;
    processingRef.current = true;
    setStatus('Processing');
    
    try {
      recognitionRef.current.stop();
    } catch (e) {
      console.error("[TARA_VOICE_FORCE] Stop Call Failure:", e);
      setIsListening(false);
      setStatus('Idle');
    }
  };

  const toggleListening = () => {
    if (isListening) {
      handleStop();
    } else {
      handleStart();
    }
  };

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      <div className="relative group">
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ 
                scale: [1, 1.4, 1], 
                opacity: [0.2, 0.4, 0.2]
              }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 bg-red-600 rounded-full blur-2xl"
            />
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleListening}
          className={`relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 border-2 ${
            isListening 
              ? 'bg-red-600 border-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)]' 
              : 'bg-zinc-900 border-amber-500/20 text-amber-500 hover:border-amber-500/40'
          }`}
        >
          {isListening ? (
            <Square size={24} fill="currentColor" className="animate-pulse" />
          ) : (
            <Mic size={26} />
          )}
        </motion.button>

        <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border border-black z-20 ${
          status === 'Listening' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 
          status === 'Error' ? 'bg-red-500 shadow-[0_0_8px_#ef4444]' : 'bg-zinc-700'
        }`} />
      </div>

      {/* Debug Labels */}
      <div className="flex flex-col items-center gap-1.5 min-w-[240px]">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 border border-white/5 shadow-inner">
          {status === 'Processing' || status === 'Requesting Permission...' ? (
            <Loader2 size={10} className="animate-spin text-amber-500" />
          ) : status === 'Error' ? (
            <ShieldAlert size={10} className="text-red-500" />
          ) : (
            <Bug size={10} className="text-amber-500/40" />
          )}
          <span className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${
            status === 'Error' ? 'text-red-500' : 
            status === 'Listening' ? 'text-green-400' : 
            'text-white/40'
          }`}>
            Status: {status}
          </span>
        </div>
        
        {errorDetails && (
          <span className="text-[9px] text-red-400/60 font-mono text-center max-w-[220px] break-words">
            DEBUG_CODE: {errorDetails.toUpperCase()}
          </span>
        )}
      </div>

      {/* Live Transcription Feedback */}
      <AnimatePresence>
        {isListening && (interimText || finalTranscriptRef.current) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-full mb-16 glass-card px-5 py-3 rounded-2xl border border-white/10 max-w-[340px] text-center pointer-events-none shadow-2xl z-[100]"
          >
            <p className="text-[11px] text-white/90 italic font-medium leading-relaxed">
              {interimText || "Proceed with speech sequence..."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VoiceInput;
