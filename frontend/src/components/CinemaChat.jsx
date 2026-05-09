import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Send, Users, MessageSquare, X, Ghost } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const CinemaChat = ({ movieSlug, username, avatar }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [userCount, setUserCount] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    const socket = socketRef.current;

    socket.emit('join_movie', { movieSlug, username });

    socket.on('new_chat', (msg) => {
      setMessages(prev => [...prev, msg].slice(-50)); // Giữ 50 tin mới nhất
      if (!isOpen) setHasNewMessage(true);
    });

    socket.on('user_count', (count) => {
      setUserCount(count);
    });

    return () => {
      socket.emit('leave_movie', movieSlug);
      socket.disconnect();
    };
  }, [movieSlug, username, isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    socketRef.current.emit('send_chat', {
      movieSlug,
      message: input,
      username,
      avatar
    });
    setInput('');
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button 
        onClick={() => { setIsOpen(!isOpen); setHasNewMessage(false); }}
        className={`fixed bottom-10 right-6 z-[110] w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all hover:scale-110 active:scale-95 ${isOpen ? 'bg-gray-800' : 'bg-primary'}`}
      >
        {isOpen ? <X size={28} className="text-white" /> : <MessageSquare size={28} className="text-white" />}
        {!isOpen && hasNewMessage && (
          <span className="absolute top-0 right-0 w-4 h-4 bg-yellow-400 rounded-full animate-ping border-2 border-primary" />
        )}
        <div className="absolute -top-10 right-0 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-2 whitespace-nowrap">
           <Users size={12} className="text-green-500" />
           <span className="text-[10px] font-black text-white">{userCount} Đang xem</span>
        </div>
      </button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className="fixed bottom-32 right-6 z-[110] w-[350px] h-[500px] max-w-[90vw] bg-black/60 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
               <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-widest" style={{fontFamily: 'Rajdhani'}}>Phòng Chat Chung</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Vui lòng bình luận lịch sự anh nhé 🍿</p>
               </div>
               <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 rounded-full">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-black text-green-500">{userCount} Online</span>
               </div>
            </div>

            {/* Messages Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth hide-scrollbar"
            >
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30 text-center px-10">
                   <Ghost size={48} className="mb-4" />
                   <p className="text-xs font-bold uppercase tracking-widest">Phòng đang yên tĩnh... Hãy là người đầu tiên lên tiếng!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.username === username ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black text-gray-400 uppercase">{msg.username}</span>
                    </div>
                    <div className={`px-4 py-2.5 rounded-2xl text-xs font-medium max-w-[85%] ${msg.username === username ? 'bg-primary text-white rounded-tr-none' : 'bg-white/10 text-gray-200 rounded-tl-none border border-white/5'}`}>
                      {msg.message}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input Area */}
            <form onSubmit={sendMessage} className="p-6 bg-white/[0.02] border-t border-white/5">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Nhắn tin gì đó..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all pr-12"
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-all shadow-lg"
                >
                  <Send size={14} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CinemaChat;
