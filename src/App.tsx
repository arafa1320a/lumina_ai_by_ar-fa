import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  Upload, 
  ImageIcon, 
  Wand2, 
  Download, 
  Share2, 
  RotateCcw, 
  Sparkles,
  Moon,
  Sun,
  LayoutGrid,
  DownloadCloud
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, fileToBase64 } from './lib/utils';
import { Transformation } from './types';
import { editImage, STYLE_PRESETS } from './services/geminiService';
import BeforeAfterSlider from './components/BeforeAfterSlider';
import PromptInput from './components/PromptInput';
import HistoryGallery from './components/HistoryGallery';

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [history, setHistory] = useState<Transformation[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [intensity, setIntensity] = useState(80);
  const [realism, setRealism] = useState(90);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lumina_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('lumina_history', JSON.stringify(history));
  }, [history]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setEditedImage(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    multiple: false
  } as any);

  const handleTransform = async (prompt: string) => {
    if (!originalImage) return;
    
    setIsProcessing(true);
    try {
      const base64 = originalImage.split(',')[1];
      // Factor in sliders into the prompt
      const enhancedPrompt = `${prompt}. (Intensity: ${intensity}%, Realism: ${realism}%)`;
      const result = await editImage(base64, enhancedPrompt);
      
      setEditedImage(result);
      
      const newTransformation: Transformation = {
        id: Math.random().toString(36).substring(7),
        originalImage,
        editedImage: result,
        prompt,
        timestamp: Date.now()
      };
      
      setHistory(prev => [newTransformation, ...prev].slice(0, 20));
    } catch (error) {
      alert("Failed to process image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!editedImage) return;
    const link = document.createElement('a');
    link.href = editedImage;
    link.download = `lumina-edit-${Date.now()}.png`;
    link.click();
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const selectHistoryItem = (item: Transformation) => {
    setOriginalImage(item.originalImage);
    setEditedImage(item.editedImage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={cn(
      "h-screen flex flex-col font-sans selection:bg-brand-orange selection:text-white",
      isDarkMode ? "bg-workspace-bg text-[#E0E0E0]" : "bg-stone-50 text-stone-900"
    )}>
      {/* Header */}
      <nav className="h-16 px-8 border-b border-white/10 flex items-center justify-between shrink-0 z-50 bg-workspace-bg">
        <div className="flex items-center gap-12">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => { setOriginalImage(null); setEditedImage(null); }}>
             <h1 className="text-2xl font-serif italic tracking-tighter text-white">Lumina AI</h1>
          </div>
          <div className="hidden md:flex gap-6 text-[10px] uppercase tracking-[0.2em] font-semibold text-white/50">
            <span className="text-white border-b border-white pb-1 cursor-pointer">Editor</span>
            <span className="hover:text-white transition-colors cursor-pointer">Presets</span>
            <span className="hover:text-white transition-colors cursor-pointer">Community</span>
            <span className="hover:text-white transition-colors cursor-pointer">History</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex gap-3 text-[10px] uppercase tracking-widest font-bold">
            <button 
              {...getRootProps()}
              className="px-4 py-2 border border-white/20 rounded-full hover:bg-white/10 transition-all cursor-pointer"
            >
              <input {...getInputProps()} />
              Import
            </button>
            {editedImage && (
              <button 
                onClick={handleDownload}
                className="px-6 py-2 bg-white text-black font-bold rounded-full hover:bg-stone-200 transition-all active:scale-95"
              >
                Export 4K
              </button>
            )}
          </div>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 text-white/50 hover:text-white transition-colors"
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Main Workspace */}
      <main className="flex-grow flex overflow-hidden">
        {/* Left Sidebar: Styles (Desktop only) */}
        <aside className="hidden lg:flex w-24 border-r border-white/10 flex-col items-center py-6 gap-8 shrink-0 bg-workspace-bg">
          <span className="text-[9px] uppercase tracking-[0.2em] text-white/30 vertical-text rotate-180 font-bold">Presets</span>
          <div className="flex flex-col gap-5">
            {STYLE_PRESETS.slice(0, 4).map((preset, idx) => (
              <button
                key={preset.id}
                onClick={() => handleTransform(preset.prompt)}
                disabled={isProcessing}
                className={cn(
                  "w-12 h-12 rounded-full border-2 overflow-hidden transition-all hover:scale-110 active:scale-90",
                  idx === 0 ? "border-brand-orange" : "border-white/10 opacity-50 hover:opacity-100"
                )}
                title={preset.name}
              >
                <img src={preset.previewUrl} alt={preset.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </aside>

        {/* Central Canvas */}
        <section className="flex-grow bg-canvas-bg p-4 md:p-8 flex flex-col gap-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!originalImage ? (
              <motion.div 
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-grow flex items-center justify-center"
              >
                <div 
                  {...getRootProps()}
                  className="w-full max-w-2xl aspect-video border border-white/10 rounded-3xl flex flex-col items-center justify-center gap-6 cursor-pointer bg-white/5 hover:bg-white/10 transition-all group"
                >
                  <input {...getInputProps()} />
                  <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-brand-orange transition-all duration-500">
                    <Upload className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-center space-y-1">
                    <h2 className="text-xl font-serif italic text-white">Start your creation</h2>
                    <p className="text-[10px] uppercase tracking-widest text-white/40">Drop high-res image here</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="workspace"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-grow flex flex-col gap-6"
              >
                <div className="relative flex-grow rounded-2xl overflow-hidden bg-neutral-900 shadow-3xl border border-white/5">
                  {editedImage ? (
                    <BeforeAfterSlider before={originalImage} after={editedImage} />
                  ) : (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img 
                        src={originalImage} 
                        alt="Original" 
                        className="w-full h-full object-cover opacity-80"
                        referrerPolicy="no-referrer"
                      />
                      {isProcessing && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center text-white space-y-6">
                           <div className="w-20 h-0.5 bg-white/10 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ x: '-100%' }}
                                animate={{ x: '100%' }}
                                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                className="w-1/2 h-full bg-brand-orange shadow-[0_0_15px_#F27D26]"
                              />
                           </div>
                           <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-brand-orange animate-pulse">Neural Rendering Active</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Prompt Bar */}
                <div className="p-1 px-4 bg-white/5 rounded-2xl border border-white/10 flex flex-col gap-1 shrink-0 shadow-lg">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-white/30 font-bold mt-3 ml-1">Transformation Prompt</span>
                  <PromptInput onSubmit={handleTransform} isLoading={isProcessing} themeColor="brand-orange" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Right Sidebar: Controls & History */}
        <aside className="hidden lg:flex w-80 border-l border-white/10 bg-sidebar-bg p-8 flex-col gap-10 shrink-0 overflow-y-auto">
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-white/40 mb-8 font-bold">Fine Tuning</h3>
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold">
                  <span>AI Intensity</span>
                  <span className="text-brand-orange">{intensity}%</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full relative group">
                  <input 
                    type="range" 
                    min="0" max="100" 
                    value={intensity}
                    onChange={(e) => setIntensity(parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                  />
                  <div 
                    className="h-full bg-brand-orange rounded-full relative shadow-[0_0_8px_rgba(242,125,38,0.4)]"
                    style={{ width: `${intensity}%` }}
                  >
                    <div className="absolute -right-1 -top-1 w-3 h-3 bg-white rounded-full shadow-xl" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-[10px] uppercase tracking-widest font-bold">
                  <span>Coherence</span>
                  <span className="text-white">{realism}%</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full relative overflow-hidden">
                   <input 
                    type="range" 
                    min="0" max="100" 
                    value={realism}
                    onChange={(e) => setRealism(parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                  />
                  <div className="h-full bg-white/40" style={{ width: `${realism}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-bold">History</h3>
              <LayoutGrid className="w-3 h-3 text-white/20" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {history.slice(0, 4).map((item) => (
                <div 
                  key={item.id}
                  onClick={() => selectHistoryItem(item)}
                  className="aspect-square bg-neutral-800 rounded-lg overflow-hidden border border-white/5 opacity-60 hover:opacity-100 hover:border-white/20 transition-all cursor-pointer group"
                >
                  <img src={item.editedImage} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" referrerPolicy="no-referrer" />
                </div>
              ))}
              {history.length < 4 && Array.from({ length: 4 - history.length }).map((_, i) => (
                <div key={i} className="aspect-square bg-white/2 rounded-lg border border-dashed border-white/5 flex items-center justify-center">
                  <span className="text-lg text-white/5">+</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-8 border-t border-white/5">
            <div className="p-4 bg-white/3 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/50 font-bold">System Optimized</span>
              </div>
              <p className="text-[8px] text-white/20 mt-1 uppercase tracking-widest">GPU Acceleration: Active</p>
            </div>
          </div>
        </aside>
      </main>

      {/* Subtle Progress Bar */}
      <div className="h-0.5 bg-white/5 shrink-0 overflow-hidden">
        {isProcessing && (
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 3, ease: "linear" }}
            className="h-full bg-brand-orange shadow-[0_0_10px_#F27D26]"
          />
        )}
      </div>
    </div>
  );

}

