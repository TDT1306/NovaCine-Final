import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

const VideoPlayer = ({ url, poster, onProgress, initialTime = 0 }) => {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [qualities, setQualities] = useState([]);
  const [currentQuality, setCurrentQuality] = useState('auto');
  const [showQualityMenu, setShowQualityMenu] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      if (onProgress) {
        onProgress(video.currentTime);
      }
    };
    video.addEventListener('timeupdate', handleTimeUpdate);

    if (Hls.isSupported()) {
      const hls = new Hls({
        startPosition: initialTime,
      });
      hlsRef.current = hls;

      hls.loadSource(url);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (...args) => {
        const data = args[1];
        const availableQualities = data.levels.map((level, index) => ({
          height: level.height,
          bitrate: level.bitrate,
          index: index,
        }));
        setQualities(availableQualities);
        // Bật play tự động khi load xong
        video.play().catch(e => console.log('Autoplay prevented:', e));
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, () => {
        // Cập nhật UI nếu tự động switch
      });

      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
        if (hlsRef.current) {
          hlsRef.current.destroy();
        }
      };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Hỗ trợ tự nhiên (như Safari)
      video.src = url;
      video.currentTime = initialTime;
      video.addEventListener('loadedmetadata', () => {
        video.play().catch(e => console.log('Autoplay prevented:', e));
      });
      return () => {
        video.removeEventListener('timeupdate', handleTimeUpdate);
      };
    }
  }, [url, initialTime, onProgress]);

  const handleQualityChange = (levelIndex) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
      setCurrentQuality(levelIndex === -1 ? 'auto' : levelIndex);
      setShowQualityMenu(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-black group flex flex-col justify-center items-center">
      <video
        ref={videoRef}
        poster={poster}
        controls
        className="w-full h-full object-contain"
      />
      {qualities.length > 0 && Hls.isSupported() && (
        <div className="absolute bottom-16 right-4 z-50">
          <div className="relative">
            {showQualityMenu && (
              <div className="absolute bottom-full right-0 mb-2 bg-black/80 backdrop-blur-md rounded-lg overflow-hidden border border-white/20 shadow-2xl min-w-[120px]">
                <button
                  onClick={() => handleQualityChange(-1)}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-200 dark:hover:bg-white/10 transition-colors ${currentQuality === 'auto' ? 'text-primary font-bold' : 'text-gray-900 dark:text-white'}`}
                >
                  Auto
                </button>
                {qualities.map((q) => (
                  <button
                    key={q.index}
                    onClick={() => handleQualityChange(q.index)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-200 dark:hover:bg-white/10 transition-colors ${currentQuality === q.index ? 'text-primary font-bold' : 'text-gray-900 dark:text-white'}`}
                  >
                    {q.height}p
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowQualityMenu(!showQualityMenu)}
              className="px-3 py-1.5 bg-black/50 hover:bg-black/80 rounded border border-white/20 text-gray-900 dark:text-white text-sm font-bold tracking-wider uppercase transition-all flex items-center gap-2"
            >
              Chất lượng {currentQuality !== 'auto' ? `(${qualities.find(q => q.index === currentQuality)?.height}p)` : ''}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
