import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AMBIENT_URL = 'https://assets.mixkit.co/sfx/preview/mixkit-deep-space-drone-942.mp3'; // Cinematic low-freq loop

const SpaceAmbience: React.FC = () => {
  const [isMuted, setIsMuted] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const handleInteraction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        if (audioRef.current) {
          audioRef.current.play().catch(e => console.log("Autoplay blocked:", e));
          // Start muted and let user unmute for better UX
        }
      }
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
    };
  }, [hasInteracted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
      audioRef.current.volume = 0.15; // Extremely subtle background layer
    }
  }, [isMuted]);

  return (
    <div className="fixed bottom-8 left-8 z-[200]">
      <audio
        ref={audioRef}
        src={AMBIENT_URL}
        loop
        autoPlay
        playsInline
      />
      
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsMuted(!isMuted)}
        className={`p-3 rounded-full glass-card border transition-all duration-500 ${
          isMuted ? 'border-white/5 text-white/20' : 'border-amber-500/40 text-amber-500 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
        }`}
        title={isMuted ? "Initialize Audio Link" : "Silence Ambience"}
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} className="animate-pulse" />}
      </motion.button>
      
      <AnimatePresence>
        {!hasInteracted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute left-full ml-4 whitespace-nowrap bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 text-[9px] uppercase tracking-[0.2em] text-white/40 pointer-events-none"
          >
            Click anywhere to activate immersion
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpaceAmbience;