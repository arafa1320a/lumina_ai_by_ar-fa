import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';

interface BeforeAfterSliderProps {
  before: string;
  after: string;
}

export default function BeforeAfterSlider({ before, after }: BeforeAfterSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPosition(Math.min(Math.max(position, 0), 100));
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video md:aspect-[16/9] bg-stone-900 rounded-xl overflow-hidden cursor-ew-resize select-none border border-white/10"
      onMouseMove={handleMove}
      onTouchMove={handleMove}
    >
      {/* After Image (Background) */}
      <img 
        src={after} 
        alt="After" 
        className="absolute inset-0 w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />

      {/* Before Image (Overlay with clipping) */}
      <div 
        className="absolute inset-0 w-full h-full overflow-hidden" 
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={before} 
          alt="Before" 
          className="absolute inset-0 w-full h-full object-cover"
          style={{ width: `${100 * (100 / sliderPosition)}%` }} // Adjust for aspect ratio
          referrerPolicy="no-referrer"
        />
        {/* We need to use a simpler way to mask the before image */}
      </div>

      {/* Better approach for Before Image clipping */}
      <div 
        className="absolute inset-0 w-full h-full"
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      >
        <img 
          src={before} 
          alt="Before" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Slider Line */}
      <div 
        className="absolute top-0 bottom-0 w-0.5 bg-white/50 shadow-xl cursor-ew-resize z-20"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95">
          <span className="text-black text-xs font-bold font-sans">↔</span>
        </div>
      </div>

      {/* Labels */}
      <div className="absolute bottom-4 left-4 z-30 pointer-events-none">
        <span className="px-3 py-1 bg-black/40 backdrop-blur-md rounded text-[9px] font-bold uppercase tracking-[0.2em] text-white border border-white/10">Original</span>
      </div>
      <div className="absolute bottom-4 right-4 z-30 pointer-events-none text-right">
        <span className="px-3 py-1 bg-brand-orange/80 backdrop-blur-md rounded text-[9px] font-bold uppercase tracking-[0.2em] text-white border border-white/20 shadow-[0_0_15px_rgba(242,125,38,0.3)]">AI Enhanced</span>
      </div>
    </div>
  );
}
