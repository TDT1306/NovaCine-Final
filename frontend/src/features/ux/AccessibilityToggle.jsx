import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Type, Contrast, ZoomIn, RefreshCw } from 'lucide-react';

export default function AccessibilityToggle() {
  const [isOpen, setIsOpen] = useState(false);
  const [fontSize, setFontSize] = useState(100);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}%`;
  }, [fontSize]);

  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [highContrast]);

  const reset = () => {
    setFontSize(100);
    setHighContrast(false);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-40 right-4 w-14 h-14 bg-blue-600 text-white rounded-full shadow-2xl z-50 flex items-center justify-center text-2xl hover:scale-110 active:scale-95 transition-all border-4 border-white/20"
        title="Chế độ dễ tiếp cận (Feature 5.7)"
      >
        <Eye size={28} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed bottom-56 right-4 w-64 bg-[#1a1a1a] border border-white/10 rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 overflow-hidden"
          >
             <div className="absolute top-0 left-0 w-1 h-full bg-blue-600"></div>
             <h3 className="text-white font-black text-sm uppercase tracking-widest mb-6 flex items-center gap-2">
               <Eye size={16} className="text-blue-500" /> Hỗ trợ thị giác
             </h3>

             <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3">
                    <span>Kích thước chữ</span>
                    <span className="text-blue-500">{fontSize}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setFontSize(prev => Math.max(80, prev - 10))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                      <Type size={14} />
                    </button>
                    <input 
                      type="range" 
                      min="80" 
                      max="150" 
                      value={fontSize} 
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="flex-1 accent-blue-600"
                    />
                    <button onClick={() => setFontSize(prev => Math.min(150, prev + 10))} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center hover:bg-white/10 transition-all">
                      <Type size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Tương phản cao</span>
                    <span className="text-[9px] text-gray-600">Dễ nhìn hơn cho người cận</span>
                  </div>
                  <button 
                    onClick={() => setHighContrast(!highContrast)}
                    className={`w-12 h-6 rounded-full transition-all relative ${highContrast ? 'bg-blue-600' : 'bg-gray-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${highContrast ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>

                <button 
                  onClick={reset}
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 border border-white/5"
                >
                  <RefreshCw size={12} /> Đặt lại mặc định
                </button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}