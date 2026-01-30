import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
// Fixed: Added missing 'Activity' to lucide-react imports
import { Download, Sparkles, Loader2, Image as ImageIcon, Zap, ChevronRight, X, Activity } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const SimpleImageGen: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError(null);
    setImageUrl(null);
    
    // Safely attempt to retrieve the key
    let apiKey: string | undefined;
    try {
      apiKey = process.env.API_KEY;
    } catch (e) {}

    try {
      if (!apiKey) {
        throw new Error("Neural Link Inactive. Please establish a Celestial Connection via the Link panel.");
      }

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt.trim() }],
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1",
          },
        },
      });

      if (!response.candidates?.[0]?.content?.parts) {
        throw new Error("Invalid neural response format.");
      }

      let foundImage = false;
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString: string = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          setImageUrl(`data:${mimeType};base64,${base64EncodeString}`);
          foundImage = true;
          break;
        }
      }

      if (!foundImage) throw new Error("Synthesis completed but no image data was recovered.");

    } catch (err: any) {
      console.error("Gemini Image Gen Error:", err);
      setError(err.message || "Celestial Gateway Timeout.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = () => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `tara-aura-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 md:p-6 font-mono">
      <div className="glass-card rounded-[32px] border border-amber-500/20 overflow-hidden shadow-[0_0_60px_rgba(212,175,55,0.1)] bg-black/40 backdrop-blur-2xl">
        
        <div className="bg-amber-500/10 border-b border-white/5 p-5 md:p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
              <Zap size={16} fill="currentColor" />
            </div>
            <span className="text-[11px] font-bold text-white/90 tracking-[0.3em] uppercase">
              IMAGE_SYNTHESIS // v1.2
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[8px] text-green-500 font-bold uppercase tracking-widest mr-2">Core Active</span>
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]" />
          </div>
        </div>

        <div className="p-6 md:p-10 space-y-8">
          <div className="space-y-3">
            <label className="text-[10px] text-white/40 uppercase tracking-[0.2em] ml-1 flex items-center gap-2 font-bold">
              <ChevronRight size={12} className="text-amber-500" /> Neural Command Input
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Define a manifestation for the celestial cluster..."
              className="w-full min-h-[140px] bg-black/60 border border-white/10 rounded-2xl px-6 py-6 text-base text-white/90 outline-none focus:border-amber-500/40 transition-all placeholder:text-white/5 resize-none leading-relaxed shadow-inner"
              style={{ fontSize: '16px' }}
            />
          </div>
          
          <button
            onClick={generateImage}
            disabled={isGenerating || !prompt.trim()}
            className={`w-full py-6 rounded-2xl text-xs font-bold uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-4 active:scale-[0.98] border
              ${isGenerating || !prompt.trim() 
                ? 'bg-white/5 text-white/10 cursor-not-allowed border-white/5' 
                : 'bg-amber-500 text-black hover:bg-amber-400 shadow-[0_20px_40px_rgba(212,175,55,0.2)] border-amber-400'
              }
            `}
          >
            {isGenerating ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Synchronizing...</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Execute Burst</span>
              </>
            )}
          </button>

          <div className="relative aspect-square w-full bg-black/90 rounded-3xl border border-white/5 overflow-hidden flex items-center justify-center shadow-2xl">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-8"
                >
                  <div className="relative">
                    <motion.div 
                      className="w-28 h-28 border-2 border-amber-500/20 rounded-full"
                      animate={{ scale: [1, 1.4, 1], opacity: [0.1, 0.4, 0.1] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                    <Loader2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-amber-500 animate-spin" size={40} />
                  </div>
                  <span className="text-[10px] text-amber-500/60 uppercase tracking-[0.5em] animate-pulse font-bold">
                    Imaging Lattice 0%...
                  </span>
                </motion.div>
              ) : imageUrl ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full h-full group"
                >
                  <img src={imageUrl} alt="Result" className="w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end p-8 gap-6 translate-y-6 group-hover:translate-y-0 backdrop-blur-sm">
                    <div className="flex gap-4">
                      <button onClick={downloadImage} className="flex-1 py-5 bg-amber-500 text-black rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-amber-400 transition-all active:scale-95 shadow-xl">
                        <Download size={18} /> Download Manifest
                      </button>
                      <button onClick={() => setImageUrl(null)} className="w-16 py-5 bg-white/10 text-white rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95 border border-white/10">
                        <X size={24} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center gap-6 text-white/5">
                  <div className="p-10 rounded-full border border-white/5 bg-white/[0.01]">
                    <ImageIcon size={64} className="opacity-20" />
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.4em] font-bold">Awaiting Data Sequence</span>
                </div>
              )}
            </AnimatePresence>
            
            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/95 p-12 text-center backdrop-blur-md">
                <div className="space-y-6">
                  <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto">
                    <X className="text-red-500" size={32} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-red-500 text-xs font-bold uppercase tracking-widest">Protocol Error</h3>
                    <p className="text-white/40 text-[10px] uppercase tracking-[0.1em] leading-relaxed max-w-[240px]">{error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/[0.02] px-8 py-5 flex justify-between items-center border-t border-white/5 opacity-40">
           <div className="flex items-center gap-2">
              <Activity size={10} className="text-green-500" />
              <span className="text-[8px] uppercase tracking-widest font-bold text-white">Imaging Core v1.2.0</span>
           </div>
           <span className="text-[8px] uppercase tracking-[0.4em] text-white/60">Authorized Cluster Alpha</span>
        </div>
      </div>
    </div>
  );
};

export default SimpleImageGen;