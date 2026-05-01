import React, { useState } from 'react';
import { Send, Sparkles, Wand2, X } from 'lucide-react';
import { PROMPT_SUGGESTIONS } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  isLoading: boolean;
  themeColor?: string;
}

export default function PromptInput({ onSubmit, isLoading, themeColor = 'blue-600' }: PromptInputProps) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt);
    }
  };

  return (
    <div className="w-full space-y-4">
      <form 
        onSubmit={handleSubmit}
        className="relative group h-14"
      >
        <input 
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. Cinematic sunset with morning mist..."
          className="w-full h-full bg-transparent border-none text-lg text-white focus:outline-none focus:ring-0 transition-all placeholder:text-white/20"
          disabled={isLoading}
        />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2">
           <AnimatePresence>
            {prompt && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                type="button"
                onClick={() => setPrompt('')}
                className="p-1.5 text-white/30 hover:text-white transition-colors"
                disabled={isLoading}
              >
                <X className="w-4 h-4" />
              </motion.button>
            )}
           </AnimatePresence>
          <button 
            type="submit"
            disabled={!prompt.trim() || isLoading}
            className={cn(
              "flex items-center gap-2 px-6 py-2.5 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95 disabled:bg-white/5 disabled:text-white/10",
              themeColor === 'brand-orange' ? "bg-brand-orange hover:bg-orange-600 shadow-brand-orange/20" : "bg-blue-600 hover:bg-blue-500"
            )}
          >
            {isLoading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Wand2 className="w-4 h-4" />
              </motion.div>
            ) : (
              <>
                <span className="hidden sm:inline">Render</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-none">
        {PROMPT_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setPrompt(suggestion);
              setTimeout(() => onSubmit(suggestion), 200);
            }}
            disabled={isLoading}
            className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[9px] text-white/40 hover:text-white transition-all whitespace-nowrap flex items-center gap-1.5 active:scale-95"
          >
            <Sparkles className="w-2.5 h-2.5 text-brand-orange opacity-60" />
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
