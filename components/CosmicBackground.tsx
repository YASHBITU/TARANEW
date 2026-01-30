
import React from 'react';
import { motion } from 'framer-motion';

const CosmicBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[#020202]">
      {/* Golden Nebula Orb */}
      <motion.div
        className="absolute w-[800px] h-[800px] rounded-full bg-amber-500/10 blur-[120px]"
        animate={{
          x: ['-20%', '20%', '-10%'],
          y: ['-10%', '20%', '10%'],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ left: '10%', top: '5%' }}
      />

      {/* Deep Slate / Blue Orb */}
      <motion.div
        className="absolute w-[900px] h-[900px] rounded-full bg-slate-800/20 blur-[140px]"
        animate={{
          x: ['20%', '-20%', '10%'],
          y: ['10%', '-20%', '20%'],
          scale: [1.1, 1, 1.1],
        }}
        transition={{
          duration: 35,
          repeat: Infinity,
          ease: "linear",
        }}
        style={{ right: '5%', bottom: '5%' }}
      />

      {/* Twinkling Stars Layer */}
      <div className="absolute inset-0 opacity-40">
        {[...Array(50)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute bg-white rounded-full"
            style={{
              width: Math.random() * 2 + 1 + 'px',
              height: Math.random() * 2 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 2 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      {/* Backdrop Blur Overlay for Nebula Softness */}
      <div className="absolute inset-0 backdrop-blur-[40px] opacity-60" />

      {/* Global Grain/Noise Texture */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  );
};

export default CosmicBackground;
