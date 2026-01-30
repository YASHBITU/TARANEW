import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Trash2, Activity } from 'lucide-react';
import TaraAvatar from './TaraAvatar';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';
import { Message, TaraState } from '../types';
import { getTaraResponse } from '../services/geminiService';

const STORAGE_KEY = 'tara_chat_history';

interface TaraInterfaceProps {
  onStateChange?: (state: TaraState) => void;
}

const TaraInterface: React.FC<TaraInterfaceProps> = ({ onStateChange }) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return parsed.length > 0 ? parsed : null;
        } catch (e) { console.error(e); }
      }
    }
    return [{ id: '0', role: 'tara', text: "Celestial Core initialized. System status: Nominal.", timestamp: Date.now() }];
  });

  const [input, setInput] = useState('');
  const [state, setState] = useState<TaraState>('idle');
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [hasStarted, setHasStarted] = useState(messages.length > 1);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  const isChatActive = hasStarted || messages.length > 1;

  // Sync internal state with parent for visual effects
  useEffect(() => {
    if (onStateChange) onStateChange(state);
  }, [state, onStateChange]);

  // Persist chat history
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages]);

  // Unified Voice Engine Initialization
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthesisRef.current = window.speechSynthesis;
      
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        // Debug Log: requested by user to inspect system capabilities
        console.log("TARA_VOICE_CORE: Registry updated. Available Voices:", voices.length);
        console.table(voices.map(v => ({ name: v.name, lang: v.lang, default: v.default })));
        setAvailableVoices(voices);
      };

      // Initial load attempt
      updateVoices();

      // Async Loader Pattern: Chrome/Safari often load voices after initial render
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, []);

  // Auto-scroll logic
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, state]);

  /**
   * Strictly enforces female voice selection with hierarchical priority
   */
  const selectBestFemaleVoice = (voices: SpeechSynthesisVoice[]) => {
    if (voices.length === 0) return null;
    
    // Priority order for high-fidelity female voices
    const priorities = [
      "Google US English",  // Premium Chrome voice
      "Microsoft Zira",     // Classic Windows Female
      "Samantha",           // Native Apple Female
      "Victoria",           // Alternative Apple
      "Aria",               // Modern Azure-style
    ];

    // 1. Check exact/partial priority matches
    for (const name of priorities) {
      const found = voices.find(v => v.name.includes(name));
      if (found) {
        console.log(`TARA_VOICE_SELECTED: Priority match -> ${found.name}`);
        return found;
      }
    }

    // 2. Generic Female Tag Fallback
    const genericFemale = voices.find(v => v.name.toLowerCase().includes('female'));
    if (genericFemale) {
      console.log(`TARA_VOICE_SELECTED: Generic female match -> ${genericFemale.name}`);
      return genericFemale;
    }

    // 3. Last Resort: Gender metadata (if available on some platforms)
    const genderMatch = voices.find(v => (v as any).gender === 'female');
    if (genderMatch) return genderMatch;

    return null;
  };

  const speak = (text: string) => {
    if (!isAudioEnabled || !synthesisRef.current) return;
    synthesisRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const targetVoice = selectBestFemaleVoice(availableVoices);
    
    if (targetVoice) {
      utterance.voice = targetVoice;
      utterance.pitch = 1.05; // Slightly elevated for clarity
    } else {
      // Force higher pitch if only male/neutral voices are present
      console.warn("TARA_VOICE_CORE: No female voice identified. Simulating female frequency via pitch shift.");
      utterance.pitch = 1.3; 
    }
    
    utterance.rate = 1.0;
    
    utterance.onstart = () => setState('talking');
    utterance.onend = () => setState('idle');
    utterance.onerror = () => setState('idle');
    
    synthesisRef.current.speak(utterance);
  };

  const handleSendMessage = async (text: string = input) => {
    if (!text.trim() || state === 'thinking') return;
    if (!hasStarted) setHasStarted(true);
    
    const userMessage: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      text: text.trim(), 
      timestamp: Date.now() 
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setState('thinking');
    
    try {
      const taraText = await getTaraResponse(text);
      const taraMessage: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'tara', 
        text: taraText, 
        timestamp: Date.now() 
      };
      
      setMessages(prev => [...prev, taraMessage]);
      speak(taraText);
      
      if (!isAudioEnabled) setState('idle');
    } catch (error) { 
      setState('idle'); 
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden">
      {/* Header - Fixed Height */}
      <header className="h-20 shrink-0 flex items-center justify-between px-6 border-b border-white/5 bg-black/40 backdrop-blur-md z-[100]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 flex items-center justify-center relative">
            {isChatActive && (
              <motion.div layoutId="tara-star-logo" className="w-10 h-10 gpu-accelerate">
                <TaraAvatar state={state} />
              </motion.div>
            )}
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-light tracking-[0.4em] text-white/90 uppercase">TARA</h1>
            <div className="flex items-center gap-2">
              <span className="text-[7px] text-amber-500/60 font-bold uppercase tracking-widest">{state}</span>
              <Activity size={6} className="text-green-500 animate-pulse" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
           <button onClick={() => setIsAudioEnabled(!isAudioEnabled)} className="p-3 text-white/40 hover:text-amber-500 transition-colors">
              {isAudioEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
           </button>
           <button onClick={() => setMessages([{ id: '0', role: 'tara', text: "Purged.", timestamp: Date.now() }])} className="p-3 text-white/40 hover:text-red-500 transition-colors">
              <Trash2 size={18} />
           </button>
        </div>
      </header>

      {/* Message History - Fluid Flex */}
      <main className="flex-1 relative flex flex-col min-h-0 overflow-hidden">
        {!isChatActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-6 z-0">
            <motion.div layoutId="tara-star-logo" className="w-56 h-56 mb-4 gpu-accelerate">
              <TaraAvatar state={state} />
            </motion.div>
            <h2 className="text-4xl font-extralight tracking-[0.5em] text-white/90 uppercase">TARA</h2>
          </div>
        )}

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 relative z-10 scrollbar-hide">
          <div className="max-w-4xl mx-auto space-y-5">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <ChatMessage key={msg.id} message={msg} isTalking={state === 'talking' && idx === messages.length - 1} />
              ))}
              {state === 'thinking' && <TypingIndicator />}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Input Area - Locked to bottom with Safe Area Support (100dvh context) */}
      <footer className="shrink-0 p-4 bg-black/60 pb-[max(1rem,env(safe-area-inset-bottom,1.5rem))]">
        <div className="max-w-4xl mx-auto">
          <ChatInput 
            input={input}
            setInput={setInput}
            onSendMessage={() => handleSendMessage()}
            isThinking={state === 'thinking'}
            onFocus={() => { if (!hasStarted) setHasStarted(true); }}
          />
        </div>
      </footer>
    </div>
  );
};

export default TaraInterface;