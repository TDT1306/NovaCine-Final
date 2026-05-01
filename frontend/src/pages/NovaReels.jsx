import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Share2, Play, Pause, ChevronDown, ChevronUp, X, Music2 } from 'lucide-react';

const REELS_DATA = [
  { id: 1, videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4', title: 'Bom tấn hành động 2024: NOVA STRIKE', author: 'NovaCine Original', likes: '1.2M', comments: '45K', music: 'Nova Strike Main Theme' },
  { id: 2, videoUrl: 'https://media.w3.org/2010/05/sintel/trailer.mp4', title: 'Hậu trường kỹ xảo Avatar 3: Sự trở lại của Pandora', author: 'CineInsider', likes: '890K', comments: '12K', music: 'James Horner - Avatar Medley' },
  { id: 3, videoUrl: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4', title: 'Phim hoạt hình đáng xem nhất hè này!', author: 'NovaAnime', likes: '2.5M', comments: '88K', music: 'Funny Bunny - Ost' },
  { id: 4, videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', title: 'Cảnh phim đẹp nhất tuần qua', author: 'CineDaily', likes: '150K', comments: '5K', music: 'Relaxing Movie Vibes' },
  { id: 5, videoUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', title: 'Khám phá thế giới giả tưởng đỉnh cao', author: 'FantasyWorld', likes: '420K', comments: '21K', music: 'Epic Orchestral' },
  { id: 6, videoUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4', title: 'Top 10 phim kinh dị sắp ra mắt', author: 'HorrorHub', likes: '3.1M', comments: '102K', music: 'Spooky Night - Ambient' },
  { id: 7, videoUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4', title: 'Trailer chính thức: THE ESCAPE 2', author: 'NovaStudio', likes: '95K', comments: '2K', music: 'Escape Run - Fast Beat' },
  { id: 8, videoUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4', title: 'Phim hài Tết 2025 có gì hot?', author: 'ComedyVN', likes: '1.8M', comments: '67K', music: 'Happy New Year - Remix' },
  { id: 9, videoUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4', title: 'Hành trình tốc độ: FAST NOVA', author: 'SpeedHunter', likes: '500K', comments: '30K', music: 'Drift King - Phonk' },
  { id: 10, videoUrl: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4', title: 'Siêu phẩm tâm lý đoạt giải Oscar', author: 'ClassicCinema', likes: '2.2M', comments: '150K', music: 'Piano Solitude' }
];

const ReelItem = ({ reel, isActive }) => {
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    if (isActive && videoRef.current) {
      videoRef.current.play().catch(err => console.log("Auto-play blocked:", err));
      setPlaying(true);
    } else if (videoRef.current) {
      videoRef.current.pause();
      setPlaying(false);
    }
  }, [isActive]);

  const togglePlay = () => {
    if (playing) {
      videoRef.current?.pause();
    } else {
      videoRef.current?.play();
    }
    setPlaying(!playing);
  };

  return (
    <div className="relative w-screen h-screen bg-black flex items-center justify-center overflow-hidden snap-start">
      <video
        ref={videoRef}
        src={reel.videoUrl}
        className="w-full h-full object-contain md:object-cover"
        loop
        playsInline
        muted={false}
        onClick={togglePlay}
        style={{ background: 'black' }}
      />
      
      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-24 h-24 bg-black/30 rounded-full flex items-center justify-center backdrop-blur-xl border border-white/20">
            <Play size={48} className="text-white fill-current ml-2" />
          </div>
        </div>
      )}

      {/* UI Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none"></div>
      
      <div className="absolute bottom-12 left-6 right-24 pointer-events-none z-20">
        <h3 className="text-white font-black text-2xl mb-3 drop-shadow-2xl tracking-tight uppercase italic" style={{fontFamily: 'Rajdhani'}}>
          @{reel.author}
        </h3>
        <p className="text-white/90 text-base font-semibold drop-shadow-md line-clamp-2 max-w-sm mb-6">
          {reel.title}
        </p>
        <div className="flex items-center gap-2 overflow-hidden w-48">
          <Music2 size={16} className="text-white animate-pulse shrink-0" />
          <marquee className="text-white text-xs font-bold uppercase tracking-widest">{reel.music}</marquee>
        </div>
      </div>

      <div className="absolute right-6 bottom-32 flex flex-col gap-8 items-center z-20">
        <div className="w-14 h-14 rounded-2xl border-2 border-white/20 overflow-hidden shadow-2xl mb-4 p-0.5 bg-gradient-to-tr from-primary to-purple-600">
           <div className="w-full h-full bg-gray-800 rounded-xl flex items-center justify-center font-black text-white text-xl">
             {reel.author.charAt(0)}
           </div>
        </div>

        <div className="flex flex-col items-center gap-1 group cursor-pointer pointer-events-auto">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-red-500 transition-all shadow-lg border border-white/10">
            <Heart size={28} className="text-white fill-current group-hover:scale-125 transition-transform" />
          </div>
          <span className="text-white text-xs font-black drop-shadow-md">{reel.likes}</span>
        </div>
        
        <div className="flex flex-col items-center gap-1 group cursor-pointer pointer-events-auto">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-blue-500 transition-all shadow-lg border border-white/10">
            <MessageCircle size={28} className="text-white fill-current group-hover:scale-125 transition-transform" />
          </div>
          <span className="text-white text-xs font-black drop-shadow-md">{reel.comments}</span>
        </div>

        <div className="flex flex-col items-center gap-1 group cursor-pointer pointer-events-auto">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-green-500 transition-all shadow-lg border border-white/10">
            <Share2 size={28} className="text-white group-hover:scale-125 transition-transform" />
          </div>
        </div>
        
        <div className="w-12 h-12 bg-gray-900 rounded-full border-2 border-white/20 flex items-center justify-center animate-spin-slow mt-4">
           <div className="w-8 h-8 bg-primary rounded-full blur-sm"></div>
        </div>
      </div>
    </div>
  );
};

export default function NovaReels() {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const scrollPos = containerRef.current.scrollTop;
    const height = containerRef.current.clientHeight;
    const index = Math.round(scrollPos / height);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black w-screen h-screen overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 w-full z-50 flex justify-between items-center px-8 py-10 bg-gradient-to-b from-black/90 to-transparent">
        <h2 className="text-3xl font-black text-white tracking-[0.3em] uppercase italic" style={{fontFamily: 'Rajdhani'}}>
          NOVA<span className="text-primary">REELS</span>
        </h2>
        <button onClick={() => window.location.href = '/'} className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-xl flex items-center justify-center text-white hover:bg-primary transition-all border border-white/10 group shadow-2xl">
          <X size={28} className="group-hover:rotate-90 transition-transform" />
        </button>
      </div>

      {/* Navigation Controls */}
      <div className="absolute left-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-6 hidden lg:flex">
        <button 
          disabled={activeIndex === 0}
          onClick={() => containerRef.current.scrollTo({ top: (activeIndex - 1) * containerRef.current.clientHeight, behavior: 'smooth' })}
          className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-md flex items-center justify-center text-white disabled:opacity-20 hover:bg-primary transition-all border border-white/10 hover:scale-110 shadow-2xl"
        >
          <ChevronUp size={32} />
        </button>
        <button 
          disabled={activeIndex === REELS_DATA.length - 1}
          onClick={() => containerRef.current.scrollTo({ top: (activeIndex + 1) * containerRef.current.clientHeight, behavior: 'smooth' })}
          className="w-14 h-14 rounded-2xl bg-white/5 backdrop-blur-md flex items-center justify-center text-white disabled:opacity-20 hover:bg-primary transition-all border border-white/10 hover:scale-110 shadow-2xl"
        >
          <ChevronDown size={32} />
        </button>
      </div>

      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="w-full h-full overflow-y-scroll snap-y snap-mandatory hide-scrollbar relative"
        style={{ scrollBehavior: 'smooth' }}
      >
        {REELS_DATA.map((reel, idx) => (
          <ReelItem key={reel.id} reel={reel} isActive={idx === activeIndex} />
        ))}
      </div>

      {/* Progress Bar */}
      <div className="absolute left-0 bottom-0 h-1 bg-white/10 w-full z-50">
        <motion.div 
          initial={{ width: '0%' }}
          animate={{ width: `${((activeIndex + 1) / REELS_DATA.length) * 100}%` }}
          className="h-full bg-primary shadow-[0_0_15px_rgba(232,0,30,1)]"
        />
      </div>

      {/* Help Tip */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-50 pointer-events-none">
        <div className="w-1 h-8 bg-gradient-to-b from-primary to-transparent rounded-full animate-bounce"></div>
        <span className="text-white/40 text-[10px] font-black uppercase tracking-[0.4em] drop-shadow-lg">Vuốt để khám phá tiếp</span>
      </div>
    </div>
  );
}