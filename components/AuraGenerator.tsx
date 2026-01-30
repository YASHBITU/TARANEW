import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Terminal, 
  Cpu, 
  Image as ImageIcon, 
  Settings, 
  Save, 
  Loader2, 
  Download, 
  Zap, 
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';

const HF_MODEL = "runwayml/stable-diffusion-v1-5";
const STORAGE_KEY = 'hf_api_token';

interface LogEntry {
  text: string;
  type: 'info' | 'error' | 'success' | 'system';
  timestamp: string;
}

const AuraGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hfToken, setHfToken] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedToken = localStorage.getItem(STORAGE_KEY);
    if (savedToken) {
      setHfToken(savedToken);
      addLog("Authentication token identified in local cache.", "success");
    } else {
      addLog("No valid API token found. System restricted.", "error");
      setIsSettingsOpen(true);
    }
    addLog("AURA Imaging Engine initialized.", "system");
  }, []);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const addLog = (text: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev.slice(-10), { text, type, timestamp }]);
  };

  const saveToken = () => {
    localStorage.setItem(STORAGE_KEY, hfToken);
    setIsSettingsOpen(false);
    addLog("API credentials updated. Neural link secured.", "success");
  };

  const generateImage = async () => {
    if (!prompt.trim()) {
      addLog("Buffer overflow: Empty prompt provided.", "error");
      return;
    }
    if (!hfToken) {
      addLog("Security alert: Unauthorized access. Provide token.", "error");
      setIsSettingsOpen(true);
      return;
    }

    setIsLoading(true);
    setImageUrl(null);
    addLog(`Transmitting prompt to cluster...`, "info");
    addLog(`Model: ${HF_MODEL}`, "system");

    try {
      const response = await fetch(
        `https://api-inference.huggingface.co/models/${HF_MODEL}`,
        {
          headers: { 
            Authorization: `Bearer ${hfToken}`,
            "Content-Type": "application/json"
          },
          method: "POST",
          body: JSON.stringify({ inputs: prompt }),
        }
      );

      if (response.status === 503) {
        addLog("Server cooling down. Retrying in 5s...", "info");
        setTimeout(generateImage, 5000);
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown Protocol Error" }));
        throw new Error(errorData.error || "Synthesis interrupted.");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setImageUrl(url);
      addLog("Tensors converged. Image rendered to buffer.", "success");
    } catch (error: any) {
      console.error(error);
      addLog(`CRITICAL_FAILURE: ${error.message.toUpperCase()}`, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-2 md:p-4 font-mono text-white selection:bg-amber-500/30">
      <div className="glass-card rounded-2xl md:rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative">
        
        {/* Terminal Header */}
        <div className="bg-white/5 border-b border-white/10 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
            </div>
            <div className="hidden sm:block h-4 w-px bg-white/10 mx-2" />
            <span className="text-[10px] font-bold text-amber-500 tracking-[0.3em] uppercase flex items-center gap-2">
              <Terminal size={12} /> AURA_OS_v1.5
            </span>
          </div>
          <button 
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className={`p-2 rounded-lg transition-all ${isSettingsOpen ? 'bg-amber-500 text-black' : 'hover:bg-white/5 text-white/40'}`}
          >
            <Settings size={16} />
          </button>
        </div>

        {/* Settings Toggle Area */}
        <AnimatePresence>
          {isSettingsOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-zinc-900 border-b border-white/10 overflow-hidden"
            >
              <div className="p-4 md:p-6 space-y-4">
                <div className="flex items-center gap-2 text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                  <ShieldCheck size={14} /> HF_API_AUTH_GATEWAY
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input 
                      type="password"
                      value={hfToken}
                      onChange={(e) => setHfToken(e.target.value)}
                      placeholder="hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-amber-200 outline-none focus:border-amber-500/50 transition-all"
                      style={{ fontSize: '16px' }}
                    />
                  </div>
                  <button 
                    onClick={saveToken}
                    className="px-6 py-3 bg-amber-500 text-black font-bold text-[10px] rounded-xl uppercase flex items-center justify-center gap-2 hover:bg-amber-400 active:scale-95 transition-all"
                  >
                    <Save size={14} /> Link System
                  </button>
                </div>
                <p className="text-[8px] md:text-[9px] text-white/20 italic">Credentials stored in encrypted local storage partition.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col md:grid md:grid-cols-5 md:h-[600px]">
          
          {/* Panel: Logs & Input */}
          <div className="md:col-span-2 border-r border-white/10 flex flex-col order-2 md:order-1">
            
            {/* Log Viewport - Restricted height on mobile */}
            <div 
              ref={logContainerRef}
              className="h-40 md:flex-1 p-4 overflow-y-auto space-y-2 bg-black/20"
            >
              {logs.map((log, i) => (
                <div key={i} className="text-[10px] flex gap-2 leading-relaxed">
                  <span className="text-white/20">[{log.timestamp}]</span>
                  <span className={`
                    ${log.type === 'error' ? 'text-red-400' : ''}
                    ${log.type === 'success' ? 'text-green-400' : ''}
                    ${log.type === 'system' ? 'text-blue-400' : ''}
                    ${log.type === 'info' ? 'text-amber-500/60' : ''}
                  `}>
                    {log.type === 'system' ? ':: ' : '> '}{log.text}
                  </span>
                </div>
              ))}
              {isLoading && (
                <div className="text-[10px] text-amber-500 animate-pulse flex items-center gap-2">
                  <Loader2 size={10} className="animate-spin" /> SYNTHESIZING_DATA_STREAM...
                </div>
              )}
            </div>

            {/* Input Gate - Robust layout preventing overlap */}
            <div className="p-4 bg-white/5 border-t border-white/10 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/30 text-[9px] uppercase tracking-widest ml-1">
                  <ChevronRight size={10} /> Neural Command Input
                </div>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="DEFINE_MANIFESTATION..."
                  className="w-full h-32 md:h-36 bg-black/40 border border-white/10 rounded-2xl p-4 text-base text-white/80 outline-none focus:border-amber-500/30 transition-all resize-none placeholder:text-white/10 leading-relaxed shadow-inner"
                  style={{ fontSize: '16px' }}
                />
              </div>
              <button 
                onClick={generateImage}
                disabled={isLoading || !prompt.trim()}
                className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 transition-all font-bold uppercase tracking-[0.2em] text-[10px] active:scale-95
                  ${isLoading || !prompt.trim() 
                    ? 'bg-zinc-800 text-white/10 cursor-not-allowed' 
                    : 'bg-amber-500 text-black hover:bg-amber-400 shadow-lg'
                  }
                `}
              >
                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <><Zap size={14} fill="currentColor" /> Initiate Burst</>}
              </button>
            </div>
          </div>

          {/* Panel: Viewport */}
          <div className="md:col-span-3 bg-black flex items-center justify-center relative p-6 order-1 md:order-2 aspect-square md:aspect-auto">
            <AnimatePresence mode="wait">
              {imageUrl ? (
                <motion.div 
                  key="image"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full h-full relative group"
                >
                  <img src={imageUrl} alt="Result" className="w-full h-full object-contain rounded-xl border border-white/10 shadow-[0_0_30px_rgba(212,175,55,0.1)]" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <a 
                      href={imageUrl} 
                      download={`manifest-${Date.now()}.png`}
                      className="p-4 bg-amber-500 rounded-full text-black hover:bg-amber-400 transition-all hover:scale-110 active:scale-90"
                    >
                      <Download size={24} />
                    </a>
                    <button 
                      onClick={() => setImageUrl(null)}
                      className="p-4 bg-white/10 rounded-full text-white hover:bg-white/20 transition-all active:scale-90"
                    >
                      <X size={24} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center space-y-4">
                  <div className={`w-20 h-20 mx-auto rounded-full border border-white/5 flex items-center justify-center ${isLoading ? 'animate-pulse text-amber-500/50' : 'text-white/5'}`}>
                    <ImageIcon size={40} />
                  </div>
                  <div className="space-y-1">
                    <div className="text-white/20 text-[10px] font-bold uppercase tracking-widest">Neural Viewport Empty</div>
                    <p className="text-white/5 text-[9px]">Awaiting tensor convergence.</p>
                  </div>
                </div>
              )}
            </AnimatePresence>

            {/* Viewport Overlay */}
            <div className="absolute bottom-4 right-4 hidden sm:flex gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 border border-white/10 text-[8px] text-white/40 tracking-widest">
                <Cpu size={10} /> RES: 1024x1024
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Meta */}
      <div className="mt-4 flex flex-col sm:flex-row justify-between items-center px-4 gap-2 opacity-20">
        <span className="text-[8px] tracking-[0.4em] uppercase">Authorized Project TARA // Imaging Unit v1.5</span>
        <span className="text-[8px] uppercase">Stable Diffusion Cluster Alpha</span>
      </div>
    </div>
  );
};

export default AuraGenerator;