import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Info, Compass, Layers } from 'lucide-react';
import apiClient from '../../api/apiClient';

// Cấu hình Icon cho Marker (NovaCine Premium Marker)
const customIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/2809/2809590.png',
    iconSize: [45, 45],
    iconAnchor: [22, 45],
    popupAnchor: [0, -45],
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    shadowSize: [45, 45],
    shadowAnchor: [13, 45]
});

// Component tự động di chuyển bản đồ
const RecenterMap = ({ position, zoom }) => {
    const map = useMap();
    useEffect(() => {
        if (position) {
            map.flyTo(position, zoom, { 
                duration: 2,
                easeLinearity: 0.25
            });
        }
    }, [position, zoom, map]);
    return null;
};

const CinemaMap = ({ cinemas, onSelectCinema }) => {
    const [activeCinema, setActiveCinema] = useState(null);
    const [cinemaShowtimes, setCinemaShowtimes] = useState([]);
    const [loadingShowtimes, setLoadingShowtimes] = useState(false);
    const [mapCenter, setMapCenter] = useState([16.047079, 108.206230]); // Trung tâm Việt Nam (Đà Nẵng)
    const [zoom, setZoom] = useState(6);
    const [mapType, setMapType] = useState('roadmap'); // roadmap, satellite, terrain

    useEffect(() => {
        if (cinemas.length > 0) {
            // Tự động căn chỉnh bản đồ để hiển thị tất cả các marker hiện có
            const favoredCinema = cinemas.find(c => c.location === 'Khánh Hòa') || cinemas[0];
            setMapCenter([favoredCinema.coordinates.lat, favoredCinema.coordinates.lng]);
            setZoom(13);
        }
    }, [cinemas]);

    const handleCinemaClick = async (cinema) => {
        setActiveCinema(cinema);
        setMapCenter([cinema.coordinates.lat, cinema.coordinates.lng]);
        setZoom(16);
        if (onSelectCinema) onSelectCinema(cinema);

        // Fetch showtimes for this cinema
        setLoadingShowtimes(true);
        try {
            const res = await apiClient.get(`/showtimes/cinema/${cinema._id}`);
            setCinemaShowtimes(res.data.data || []);
        } catch (err) {
            console.error('Error fetching showtimes:', err);
            setCinemaShowtimes([]);
        } finally {
            setLoadingShowtimes(false);
        }
    };

    // Google Maps Tile URLs
    const getGoogleTileUrl = (type) => {
        switch(type) {
            case 'satellite': return 'http://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}';
            case 'terrain': return 'http://{s}.google.com/vt/lyrs=p&x={x}&y={y}&z={z}';
            default: return 'http://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
        }
    };

    return (
        <div className="w-full h-[700px] rounded-[2.5rem] overflow-hidden border border-gray-200 dark:border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] relative group/map">
            
            {/* Map Controls Overlay */}
            <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-3">
                <div className="bg-black/60 backdrop-blur-xl p-2 rounded-2xl border border-gray-200 dark:border-white/10 flex flex-col gap-1 shadow-2xl">
                    <button 
                        onClick={() => setMapType('roadmap')}
                        className={`p-3 rounded-xl transition-all ${mapType === 'roadmap' ? 'bg-primary text-gray-900 dark:text-white shadow-lg shadow-primary/30' : 'hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-400'}`}
                        title="Bản đồ đường đi"
                    >
                        <Compass size={20} />
                    </button>
                    <button 
                        onClick={() => setMapType('satellite')}
                        className={`p-3 rounded-xl transition-all ${mapType === 'satellite' ? 'bg-primary text-gray-900 dark:text-white shadow-lg shadow-primary/30' : 'hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-400'}`}
                        title="Vệ tinh"
                    >
                        <Layers size={20} />
                    </button>
                </div>
            </div>

            <MapContainer 
                center={mapCenter} 
                zoom={zoom} 
                zoomControl={false}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%', background: '#0a0a0a' }}
            >
                <TileLayer
                    url={getGoogleTileUrl(mapType)}
                    subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
                    attribution='&copy; Google Maps'
                />

                <RecenterMap position={mapCenter} zoom={zoom} />

                {cinemas.map((cinema) => (
                    <Marker 
                        key={cinema._id} 
                        position={[cinema.coordinates?.lat, cinema.coordinates?.lng]}
                        icon={customIcon}
                        eventHandlers={{
                            click: () => handleCinemaClick(cinema),
                        }}
                    >
                        <Popup className="cinema-popup" maxWidth={400} minWidth={320}>
                            <div className="p-0 text-gray-900 dark:text-white bg-[#0f0f0f] rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-white/5">
                                <div className="relative h-40 overflow-hidden">
                                    <img src={cinema.image} alt={cinema.name} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/20 to-transparent" />
                                    <div className="absolute top-4 right-4">
                                        <span className="px-3 py-1.5 bg-green-500 text-gray-900 dark:text-white text-[9px] font-black rounded-full uppercase shadow-lg shadow-green-500/20">ĐANG MỞ CỬA</span>
                                    </div>
                                    <div className="absolute bottom-4 left-5 right-5">
                                        <h3 className="font-black text-gray-900 dark:text-white text-xl mb-1 leading-tight tracking-tighter uppercase">{cinema.name}</h3>
                                        <p className="text-[10px] text-gray-300 flex items-center gap-1 opacity-80">
                                            <MapPin size={10} className="text-primary" /> {cinema.address}
                                        </p>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="mb-4 flex items-center justify-between">
                                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">LỊCH CHIẾU HÔM NAY</h4>
                                        {loadingShowtimes && <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>}
                                    </div>

                                    <div className="space-y-5 max-h-[250px] overflow-y-auto pr-2 scrollbar-hide">
                                        {cinemaShowtimes.length > 0 ? (
                                            cinemaShowtimes.map((item) => (
                                                <div key={item.movie._id} className="group/movie">
                                                    <div className="flex gap-3 mb-2">
                                                        <img src={item.movie.thumb_url} className="w-10 h-14 rounded-lg object-cover border border-gray-200 dark:border-white/10" alt="movie" />
                                                        <div>
                                                            <p className="text-xs font-black uppercase line-clamp-1 group-hover/movie:text-primary transition-colors">{item.movie.title}</p>
                                                            <p className="text-[9px] text-gray-500 font-bold">{item.movie.genre.join(', ')} • {item.movie.duration}m</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        {item.showtimes.map(st => (
                                                            <button 
                                                                key={st._id}
                                                                onClick={() => window.location.href = `/booking/seats?showtimeId=${st._id}`}
                                                                className="px-3 py-2 bg-gray-100 dark:bg-white/5 hover:bg-primary border border-gray-100 dark:border-white/5 hover:border-primary rounded-xl text-[10px] font-black transition-all active:scale-90 shadow-lg"
                                                            >
                                                                {new Date(st.startTime).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))
                                        ) : !loadingShowtimes && (
                                            <div className="text-center py-6 bg-gray-100 dark:bg-white/5 rounded-2xl border border-dashed border-gray-200 dark:border-white/10">
                                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest italic">Hết suất chiếu hôm nay ạ!</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-5 border-t border-gray-100 dark:border-white/5 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[8px] text-gray-500 font-black uppercase tracking-[0.2em]">Giá vé từ</span>
                                            <span className="text-gray-900 dark:text-white font-black text-lg">{cinema.basePrice?.toLocaleString()} <span className="text-[10px] text-gray-500 font-bold">VNĐ</span></span>
                                        </div>
                                        <button 
                                            onClick={() => window.location.href = `/cinemas/${cinema._id}`}
                                            className="p-3 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all"
                                        >
                                            <Info size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Premium Sidebar Overlay */}
            <div className="absolute top-8 left-8 z-[1000] w-80 bg-gray-50 dark:bg-[#0a0a0a]/90 backdrop-blur-3xl border border-gray-200 dark:border-white/10 rounded-[2.5rem] p-8 hidden lg:block shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-black italic flex items-center gap-3 tracking-tighter">
                        <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
                            <Navigation className="text-gray-900 dark:text-white" size={24} />
                        </div>
                        DANH SÁCH RẠP
                    </h2>
                    <div className="flex flex-col items-end">
                        <span className="bg-gray-200 dark:bg-white/10 text-primary text-[10px] font-black px-3 py-1 rounded-full">{cinemas.length} rạp</span>
                    </div>
                </div>
                
                <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 scrollbar-hide">
                    {cinemas.map(cinema => (
                        <div 
                            key={cinema._id}
                            onClick={() => handleCinemaClick(cinema)}
                            className={`p-5 rounded-3xl border transition-all cursor-pointer group/item relative overflow-hidden ${
                                activeCinema?._id === cinema._id 
                                ? 'bg-primary/20 border-primary shadow-lg shadow-primary/10' 
                                : 'bg-gray-100 dark:bg-white/5 border-gray-100 dark:border-white/5 hover:bg-gray-200 dark:hover:bg-white/10 hover:border-white/20'
                            }`}
                        >
                            <div className="relative z-10">
                                <h4 className={`font-black text-sm mb-1 transition-colors uppercase tracking-tight ${activeCinema?._id === cinema._id ? 'text-primary' : 'group-hover/item:text-primary'}`}>
                                    {cinema.name}
                                </h4>
                                <p className="text-[10px] text-gray-500 line-clamp-1 italic font-medium leading-relaxed">
                                    <MapPin size={8} className="inline mr-1" /> {cinema.address}
                                </p>
                            </div>
                            {activeCinema?._id === cinema._id && (
                                <motion.div 
                                    layoutId="active-cinema-pill"
                                    className="absolute inset-0 bg-primary/10 pointer-events-none"
                                />
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-8 border-t border-gray-100 dark:border-white/5">
                    <div className="bg-primary/10 rounded-2xl p-4 border border-primary/20">
                        <p className="text-[10px] text-primary font-black uppercase tracking-widest text-center mb-1">Anh đang chọn tỉnh</p>
                        <p className="text-gray-900 dark:text-white font-black text-center text-lg tracking-tighter uppercase">{cinemas[0]?.location || 'Việt Nam'}</p>
                    </div>
                </div>
            </div>

            <style>{`
                .leaflet-popup-content-wrapper {
                    background: transparent !important;
                    padding: 0 !important;
                    border: none !important;
                    box-shadow: none !important;
                }
                .leaflet-popup-content {
                    margin: 0 !important;
                }
                .leaflet-popup-tip-container {
                    display: none !important;
                }
                .leaflet-container {
                    font-family: 'Rajdhani', sans-serif !important;
                    filter: saturate(1.1) contrast(1.05);
                }
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .cinema-popup {
                    margin-bottom: 20px;
                }
            `}</style>
        </div>
    );
};


export default CinemaMap;

