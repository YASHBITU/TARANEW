import React from 'react';
import { Send, Loader2 } from 'lucide-react';

interface ChatInputProps {
  input: string;
  setInput: (value: string) => void;
  onSendMessage: () => void;
  isThinking: boolean;
  onFocus?: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ input, setInput, onSendMessage, isThinking, onFocus }) => {
  return (
    <div className="w-full">
      <div className="relative glass-card rounded-2xl md:rounded-3xl overflow-hidden border border-white/10 group focus-within:border-amber-500/50 transition-all bg-black/40 backdrop-blur-md">
        <input
          type="text"
          value={input}
          onFocus={onFocus}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSendMessage()}
          placeholder="Command..."
          className="w-full bg-transparent pl-5 pr-14 py-4 md:py-6 outline-none text-white/90 placeholder:text-white/20 font-light text-base"
          style={{ fontSize: '16px' }}
        />
        
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
          <button
            onClick={onSendMessage}
            disabled={!input.trim() || isThinking}
            className={`p-3 rounded-xl transition-all ${
              input.trim() && !isThinking ? 'text-amber-500 bg-amber-500/10' : 'text-white/5'
            }`}
          >
            {isThinking ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;