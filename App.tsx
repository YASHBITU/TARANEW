import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Zap, Image as ImageIcon, Link2, Globe } from 'lucide-react';
import TaraInterface from './components/TaraInterface';
import SimpleImageGen from './components/SimpleImageGen';
import LiquidBackground from './components/LiquidBackground';
import SpaceAmbience from './components/SpaceAmbience';
import { TaraState } from './types';

type AppMode = 'chat' | 'image-gen';

const App: React.FC = () => {
  const [appState, setAppState] = useState<TaraState>('idle');
  const [mode, setMode] = useState<AppMode>('chat');
  const [isLinked, setIsLinked] = useState<boolean | null>(null);

  useEffect(() => {
    const checkConnection = async () => {
      let hasHostKey = false;
      try {
        if (process.env.API_KEY) hasHostKey = true;
      } catch (e) {}
      
      if (hasHostKey) {
        setIsLinked(true);
        return;
      }

      if (window.aistudio) {
        const linked = await window.aistudio.hasSelectedApiKey();
        setIsLinked(linked);
      } else {
        setIsLinked(false);
      }
    };

    checkConnection();
  }, []);

  const handleLinkAccount = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        setIsLinked(true);
      } catch (err) {
        console.error("Link gateway failed", err);
      }
    }
  };

  if (isLinked === null) return null;

  return (
    <main className="relative h-[100dvh] w-full bg-black overflow-hidden flex flex-col selection:bg-amber-500/30">
      <LiquidBackground isTalking={appState === 'talking'} />
      <SpaceAmbience />
      
      <AnimatePresence mode="wait">
        {!isLinked ? (
          <motion.div 
            key="link-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] bg-black flex items-center justify-center p-6"
          >
            <div className="max-w-md w-full glass-card rounded-[40px] border-amber-500/20 p-8 text-center space-y-10 relative">
              <div className="relative mx-auto w-24 h-24">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-dashed border-amber-500/30"
                />
                <div className="absolute inset-0 flex items-center justify-center text-amber-500">
                  <Link2 size={40} />
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-light tracking-[0.3em] text-white uppercase">Neural Link Required</h2>
                <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-[0.2em]">
                  Establish a secure Celestial Connection to proceed.
                </p>
              </div>

              <button
                onClick={handleLinkAccount}
                className="w-full py-6 bg-amber-500 text-black rounded-2xl font-bold text-[11px] uppercase tracking-[0.4em] transition-all hover:bg-amber-400 active:scale-95"
              >
                Link Google AI
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="flex-1 flex flex-col relative overflow-hidden">
            {/* Unified Mode Switcher */}
            <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[150] flex items-center gap-3">
              <div className="glass-card p-1.5 rounded-full flex items-center bg-black/40 backdrop-blur-2xl border-white/10 shadow-2xl">
                <button
                  onClick={() => setMode('chat')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    mode === 'chat' ? 'bg-amber-500 text-black' : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  <MessageSquare size={12} /> Intel
                </button>
                <button
                  onClick={() => setMode('image-gen')}
                  className={`flex items-center gap-2 px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    mode === 'image-gen' ? 'bg-amber-500 text-black' : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  <ImageIcon size={12} /> Visual
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {mode === 'chat' ? (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col"
                >
                  <TaraInterface onStateChange={setAppState} />
                </motion.div>
              ) : (
                <motion.div
                  key="imaging"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full pt-40 overflow-y-auto"
                >
                  <SimpleImageGen />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default App;