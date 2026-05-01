import React from 'react';
import { Transformation } from '../types';
import { Clock, Trash2, Download } from 'lucide-react';
import { motion } from 'motion/react';

interface HistoryGalleryProps {
  history: Transformation[];
  onSelect: (item: Transformation) => void;
  onDelete: (id: string) => void;
}

export default function HistoryGallery({ history, onSelect, onDelete }: HistoryGalleryProps) {
  if (history.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-bold flex items-center gap-2">
          <Clock className="w-3 h-3" />
          Recent Creations
        </h3>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {history.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="group relative aspect-square bg-white/5 rounded-lg overflow-hidden border border-white/5 cursor-pointer hover:border-brand-orange/50 transition-all shadow-lg"
            onClick={() => onSelect(item)}
          >
            <img 
              src={item.editedImage} 
              alt={item.prompt} 
              className="w-full h-full object-cover grayscale opacity-60 transition-all duration-700 group-hover:scale-110 group-hover:grayscale-0 group-hover:opacity-100"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-x-0 bottom-0 p-2 bg-black/80 translate-y-full group-hover:translate-y-0 transition-transform">
               <p className="text-[8px] text-white font-bold opacity-80 uppercase tracking-tighter truncate">{item.prompt}</p>
            </div>
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                className="p-1 px-2 pb-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded text-[10px] font-bold backdrop-blur-sm shadow-xl"
              >
                &times;
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
