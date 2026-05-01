import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PRIZES = [
  { label: 'Free Ticket', color: '#E8001E', value: 'ticket' },
  { label: '500 NovaPoints', color: '#1a1a1a', value: '500p' },
  { label: 'Bắp Nước Free', color: '#E8001E', value: 'popcorn' },
  { label: 'Mã Giảm 50%', color: '#1a1a1a', value: '50off' },
  { label: 'Mất Lượt', color: '#E8001E', value: 'badluck' },
  { label: '1000 NovaPoints', color: '#1a1a1a', value: '1000p' },
  { label: 'Voucher 20k', color: '#E8001E', value: '20k' },
  { label: 'Chúc May Mắn', color: '#1a1a1a', value: 'tryagain' }
];

export default function SpinWheelModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [prize, setPrize] = useState(null);

  const spin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setPrize(null);
    
    const newRotation = rotation + 1800 + Math.random() * 360;
    setRotation(newRotation);

    setTimeout(() => {
      setIsSpinning(false);
      // Logic để tính toán giải thưởng dựa trên độ xoay (rotation % 360)
      const finalAngle = newRotation % 360;
      const prizeIndex = Math.floor((360 - (finalAngle % 360)) / (360 / PRIZES.length));
      setPrize(PRIZES[prizeIndex % PRIZES.length]);
    }, 4000);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-full shadow-2xl z-50 flex items-center justify-center text-2xl hover:scale-110 active:scale-95 transition-all border-4 border-white/20 animate-bounce"
        title="Vòng quay may mắn (Feature 3.5)"
      >
        🎡
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSpinning && setIsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            
            <motion.div 
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 20 }}
              className="relative w-full max-w-md bg-[#141414] border border-white/10 rounded-[3rem] p-8 shadow-2xl overflow-hidden"
            >
              {/* Decoration */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-red-600/20 rounded-full blur-3xl"></div>

              <h2 className="text-3xl font-black text-center text-white mb-2 uppercase tracking-tighter italic" style={{fontFamily: 'Rajdhani'}}>
                LUCKY <span className="text-primary">WHEEL</span>
              </h2>
              <p className="text-gray-400 text-center text-xs font-bold uppercase tracking-widest mb-8">Thử vận may - Nhận quà ngay</p>

              <div className="relative flex justify-center mb-10">
                {/* Needle */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
                  <div className="w-8 h-10 bg-white clip-path-polygon-[50%_100%,0_0,100%_0] shadow-xl"></div>
                </div>

                {/* Wheel */}
                <motion.div 
                  animate={{ rotate: rotation }}
                  transition={{ duration: 4, ease: [0.12, 0.8, 0.3, 1] }}
                  className="w-72 h-72 rounded-full border-8 border-white/5 relative overflow-hidden shadow-[0_0_50px_rgba(168,85,247,0.3)]"
                >
                  {PRIZES.map((p, i) => (
                    <div 
                      key={i}
                      style={{ 
                        transform: `rotate(${i * (360 / PRIZES.length)}deg)`,
                        backgroundColor: p.color,
                        clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)',
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        left: '0',
                        top: '0'
                      }}
                      className="flex items-center justify-end pr-4"
                    >
                      <span className="text-[10px] font-black text-white uppercase tracking-tighter whitespace-nowrap -rotate-90 transform translate-x-12">
                        {p.label}
                      </span>
                    </div>
                  ))}
                  {/* Center Hub */}
                  <div className="absolute inset-0 m-auto w-12 h-12 bg-white rounded-full z-10 shadow-xl flex items-center justify-center font-black text-black border-4 border-gray-900">
                    NOVA
                  </div>
                </motion.div>
              </div>

              <div className="flex flex-col items-center gap-4 relative z-10">
                {prize ? (
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="bg-primary/20 border border-primary/30 p-4 rounded-2xl w-full text-center"
                  >
                    <p className="text-white font-black text-lg">🎉 CHÚC MỪNG ANH!</p>
                    <p className="text-primary font-black text-2xl uppercase tracking-widest">{prize.label}</p>
                  </motion.div>
                ) : (
                  <button 
                    disabled={isSpinning}
                    onClick={spin}
                    className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl transition-all ${isSpinning ? 'bg-gray-800 text-gray-500 cursor-not-allowed' : 'bg-primary hover:bg-red-700 text-white hover:scale-[1.02] active:scale-95'}`}
                  >
                    {isSpinning ? 'Đang quay...' : 'QUAY NGAY (100 P)'}
                  </button>
                )}
                
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-gray-500 hover:text-white font-black text-xs uppercase tracking-widest p-2"
                >
                  Đóng lại
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}