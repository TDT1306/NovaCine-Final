import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Settings, RotateCcw, RotateCw, SkipForward, SkipBack, Loader2 } from 'lucide-react';

const VideoPlayer = ({ url, poster, onProgress, initialTime = 0 }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hlsRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [qualities, setQualities] = useState([]);
  const [currentQuality, setCurrentQuality] = useState('auto');
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef(null);

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, []);

  const handleSeek = (e) => {
    const seekTime = (e.target.value / 100) * videoRef.current.duration;
    videoRef.current.currentTime = seekTime;
    setProgress(e.target.value);
  };

  const skip = (seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
  };

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) containerRef.current.requestFullscreen();
      else if (containerRef.current.webkitRequestFullscreen) containerRef.current.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
    setIsFullscreen(!isFullscreen);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateProgress = () => {
      const p = (video.currentTime / video.duration) * 100;
      setProgress(p);
      if (onProgress) onProgress(video.currentTime);
    };

    video.addEventListener('timeupdate', updateProgress);
    video.addEventListener('waiting', () => setIsLoading(true));
    video.addEventListener('playing', () => {
        setIsLoading(false);
        setIsPlaying(true);
    });

    if (Hls.isSupported()) {
      const hls = new Hls({ startPosition: initialTime });
      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        setQualities(data.levels.map((l, i) => ({ height: l.height, index: i })));
        video.play().catch(() => setIsPlaying(false));
      });
      return () => hls.destroy();
    }
  }, [url, initialTime]);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 3000);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      style={{ position: 'relative', width: '100%', height: '100%', background: 'black', overflow: 'hidden', cursor: showControls ? 'default' : 'none', userSelect: 'none' }}
    >
      <video
        ref={videoRef}
        poster={poster}
        onClick={togglePlay}
        className="w-full h-full object-contain bg-black"
        style={{ maxHeight: '100vh' }}
        playsInline
      />

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-20">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      )}

      {/* Custom Controls Container */}
      <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 transition-opacity duration-500 z-30 flex flex-col justify-between p-4 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Top Bar (Title/Back) */}
        <div className="flex items-center justify-between">
           {/* Add back button or title here if needed */}
        </div>

        {/* Big Play/Pause Center */}
        <div className="flex items-center justify-center gap-12 sm:gap-20">
            <button onClick={() => skip(-10)} className="p-3 hover:bg-white/10 rounded-full transition-all hover:scale-110 active:scale-95 text-gray-900 dark:text-white">
                <RotateCcw size={32} />
            </button>
            <button onClick={togglePlay} className="w-20 h-20 bg-primary/90 text-white rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(232,0,30,0.4)] hover:scale-105 active:scale-95 transition-all">
                {isPlaying ? <Pause size={40} fill="white" /> : <Play size={40} fill="white" className="ml-2" />}
            </button>
            <button onClick={() => skip(10)} className="p-3 hover:bg-white/10 rounded-full transition-all hover:scale-110 active:scale-95 text-gray-900 dark:text-white">
                <RotateCw size={32} />
            </button>
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-col gap-4">
          {/* Progress Bar */}
          <div className="relative group/progress h-2 flex items-center cursor-pointer">
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={handleSeek}
              className="absolute w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer accent-primary group-hover/progress:h-2 transition-all"
            />
            <div 
              className="h-1.5 bg-primary rounded-full pointer-events-none absolute group-hover/progress:h-2 transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 group/volume">
                <button onClick={() => setIsMuted(!isMuted)} className="text-gray-900 dark:text-white hover:text-primary transition-colors">
                  {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
                </button>
                <input 
                  type="range" min="0" max="1" step="0.1" 
                  value={isMuted ? 0 : volume} 
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-0 group-hover/volume:w-20 transition-all duration-300 accent-white h-1 overflow-hidden"
                />
              </div>
              <span className="text-xs font-black text-gray-900 dark:text-white/80 tabular-nums" style={{fontFamily: 'Rajdhani'}}>
                {videoRef.current ? `${Math.floor(videoRef.current.currentTime / 60)}:${('0' + Math.floor(videoRef.current.currentTime % 60)).slice(-2)}` : '0:00'} / 
                {videoRef.current ? ` ${Math.floor(videoRef.current.duration / 60)}:${('0' + Math.floor(videoRef.current.duration % 60)).slice(-2)}` : '0:00'}
              </span>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative">
                <button onClick={() => setShowQualityMenu(!showQualityMenu)} className="flex items-center gap-2 text-xs font-black text-gray-900 dark:text-white/80 hover:text-white transition-colors uppercase tracking-widest">
                  <Settings size={20} className={showQualityMenu ? 'animate-spin-slow' : ''} />
                  <span className="hidden sm:inline">Chất lượng</span>
                </button>
                {showQualityMenu && (
                  <div className="absolute bottom-full right-0 mb-4 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl py-2 min-w-[120px] shadow-2xl animate-fade-in-up">
                    <button onClick={() => { hlsRef.current.currentLevel = -1; setShowQualityMenu(false); }} className="w-full px-4 py-2 text-left text-xs font-bold text-gray-900 dark:text-white hover:bg-primary/20 transition-colors">Tự động</button>
                    {qualities.map(q => (
                      <button key={q.index} onClick={() => { hlsRef.current.currentLevel = q.index; setShowQualityMenu(false); }} className="w-full px-4 py-2 text-left text-xs font-bold text-gray-900 dark:text-white hover:bg-primary/20 transition-colors">{q.height}p</button>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={toggleFullscreen} className="text-gray-900 dark:text-white hover:text-primary transition-colors">
                {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .animate-spin-slow { animation: spin 4s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-fade-in-up { animation: fadeInUp 0.3s ease-out; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}} />
    </div>
  );
};

export default VideoPlayer;
