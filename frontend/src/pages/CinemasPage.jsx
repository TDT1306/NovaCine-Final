import React, { useState, useEffect, useRef } from 'react';
import CinemaMap from '../components/booking/CinemaMap';
import { MapPin, Search, Filter, Globe, Info, Film, Clock, Calendar, Ticket, ChevronRight, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';

const CinemasPage = () => {
    const [cinemas, setCinemas] = useState([]);
    const [_loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCity, setSelectedCity] = useState('All');
    
    // New states for selected cinema details
    const [selectedCinema, setSelectedCinema] = useState(null);
    const [cinemaShowtimes, setCinemaShowtimes] = useState([]);
    const [loadingShowtimes, setLoadingShowtimes] = useState(false);
    
    const showtimesRef = useRef(null);

    useEffect(() => {
        const fetchCinemas = async () => {
            try {
                const res = await apiClient.get('/cinemas');
                if (res.data.data && res.data.data.length > 0) {
                    setCinemas(res.data.data);
                } else {
                    throw new Error('No data');
                }
            } catch (error) {
                console.error('Error fetching cinemas:', error);
                // Dữ liệu mẫu nếu API lỗi
                setCinemas([
                    { 
                        _id: '1', 
                        name: 'NovaCine Nha Trang Center', 
                        address: '20 Trần Phú, Lộc Thọ, Nha Trang, Khánh Hòa', 
                        location: 'Khánh Hòa', 
                        coordinates: { lat: 12.2435, lng: 109.1963 },
                        image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000',
                        basePrice: 95000
                    },
                    { 
                        _id: '2', 
                        name: 'NovaCine Thái Nguyên - Nha Trang', 
                        address: '60 Thái Nguyên, Phương Sài, Nha Trang, Khánh Hòa', 
                        location: 'Khánh Hòa', 
                        coordinates: { lat: 12.2472, lng: 109.1865 },
                        image: 'https://images.unsplash.com/photo-1517604401157-538e95843c39?q=80&w=1000',
                        basePrice: 85000
                    },
                    { 
                        _id: '3', 
                        name: 'NovaCine Giải Phóng', 
                        address: 'Giải Phóng, Hà Nội', 
                        location: 'Hà Nội', 
                        coordinates: { lat: 21.0024, lng: 105.8436 },
                        image: 'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?q=80&w=1000',
                        basePrice: 110000
                    }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchCinemas();
    }, []);

    const handleSelectCinema = async (cinema) => {
        setSelectedCinema(cinema);
        setLoadingShowtimes(true);
        
        // Scroll to showtimes section
        setTimeout(() => {
            showtimesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);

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

    const cities = ['All', ...new Set(cinemas.map(c => c.location))];

    const filteredCinemas = cinemas.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             c.address.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCity = selectedCity === 'All' || c.location === selectedCity;
        return matchesSearch && matchesCity;
    });

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-[#050505] text-gray-900 dark:text-white pt-24 pb-24 px-4 md:px-8 font-['Rajdhani']">
            <div className="max-w-7xl mx-auto space-y-12">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                    <motion.div 
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-2 text-primary font-bold text-sm mb-2 uppercase tracking-[0.3em]">
                            <Globe size={16} className="animate-spin-slow" /> NovaCine Vietnam Network
                        </div>
                        <h1 className="text-4xl md:text-7xl font-black mb-4 tracking-tighter italic">
                            HỆ THỐNG <span className="text-primary not-italic">TOÀN QUỐC</span>
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 max-w-xl text-sm md:text-lg font-medium leading-relaxed">
                            Khám phá trải nghiệm điện ảnh đỉnh cao tại các cụm rạp NovaCine. 
                            Chọn rạp gần anh nhất để xem lịch chiếu và đặt vé ngay! 🍿✨
                        </p>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto"
                    >
                        <div className="relative group">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-hover:text-primary transition-colors" size={18} />
                            <select 
                                value={selectedCity}
                                onChange={(e) => setSelectedCity(e.target.value)}
                                className="appearance-none w-full sm:w-48 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl py-4 pl-12 pr-10 focus:outline-none focus:border-primary transition-all text-sm font-bold cursor-pointer hover:bg-gray-200 dark:hover:bg-white/10"
                            >
                                {cities.map(city => (
                                    <option key={city} value={city} className="bg-white dark:bg-[#141414] text-gray-900 dark:text-white">{city}</option>
                                ))}
                            </select>
                        </div>

                        <div className="relative flex-grow lg:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                            <input 
                                type="text" 
                                placeholder="Tìm tên rạp, địa chỉ..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:border-primary transition-all text-sm font-bold"
                            />
                        </div>
                    </motion.div>
                </div>

                {/* Map Section */}
                <div className="relative">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-blue-500/20 blur-2xl opacity-20"></div>
                    <CinemaMap cinemas={filteredCinemas} onSelectCinema={handleSelectCinema} />
                </div>

                {/* Showtimes Display Section */}
                <AnimatePresence>
                    {selectedCinema && (
                        <motion.div 
                            ref={showtimesRef}
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="pt-12"
                        >
                            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 bg-gray-100 dark:bg-white/5 p-8 rounded-[3rem] border border-gray-200 dark:border-white/10 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
                                <div className="flex items-center gap-8 relative z-10">
                                    <div className="w-24 h-24 rounded-3xl overflow-hidden border-2 border-primary/30 shadow-2xl shadow-primary/20">
                                        <img src={selectedCinema.image} alt="Cinema" className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="px-3 py-1 bg-primary text-gray-900 dark:text-white text-[10px] font-black rounded-full uppercase tracking-widest">ĐANG CHỌN</span>
                                            <span className="text-gray-500 text-xs font-bold uppercase tracking-[0.2em]">{selectedCinema.location}</span>
                                        </div>
                                        <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase italic">{selectedCinema.name}</h2>
                                        <p className="text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-2 font-medium">
                                            <MapPin size={16} className="text-primary" /> {selectedCinema.address}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 relative z-10">
                                    <div className="text-right hidden md:block">
                                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Cập nhật suất chiếu</p>
                                        <p className="text-gray-900 dark:text-white font-black text-xl italic">HÔM NAY, {new Date().toLocaleDateString('vi-VN')}</p>
                                    </div>
                                    <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-3xl flex items-center justify-center border border-gray-200 dark:border-white/10 text-primary">
                                        <Calendar size={28} />
                                    </div>
                                </div>
                            </div>

                            {loadingShowtimes ? (
                                <div className="grid grid-cols-1 gap-10">
                                    {[...Array(2)].map((_, idx) => (
                                        <div key={idx} className="bg-white/[0.02] border border-white/5 rounded-[3rem] p-8 flex flex-col lg:flex-row gap-10">
                                            {/* Poster Skeleton */}
                                            <div className="w-full lg:w-64 h-[380px] rounded-[2rem] skeleton"></div>
                                            
                                            {/* Info Skeleton */}
                                            <div className="flex-grow flex flex-col space-y-6 pt-4">
                                                <div className="flex gap-3">
                                                    <div className="w-20 h-6 rounded-full skeleton"></div>
                                                    <div className="w-20 h-6 rounded-full skeleton"></div>
                                                    <div className="w-24 h-6 rounded-full skeleton"></div>
                                                </div>
                                                <div className="w-3/4 h-12 rounded-xl skeleton mt-2"></div>
                                                <div className="w-full h-4 rounded-lg skeleton mt-4"></div>
                                                <div className="w-5/6 h-4 rounded-lg skeleton"></div>
                                                
                                                <div className="mt-8 space-y-4">
                                                    <div className="w-40 h-6 rounded-lg skeleton mb-4"></div>
                                                    <div className="flex gap-4">
                                                        <div className="w-24 h-24 rounded-2xl skeleton"></div>
                                                        <div className="w-24 h-24 rounded-2xl skeleton"></div>
                                                        <div className="w-24 h-24 rounded-2xl skeleton"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : cinemaShowtimes.length > 0 ? (
                                <div className="grid grid-cols-1 gap-10">
                                    {cinemaShowtimes.map((item, idx) => (
                                        <motion.div 
                                            key={item.movie._id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="bg-white/[0.02] hover:bg-white/[0.05] border border-gray-100 dark:border-white/5 hover:border-primary/20 rounded-[3rem] p-8 transition-all group/card overflow-hidden relative"
                                        >
                                            <div className="flex flex-col lg:flex-row gap-10 relative z-10">
                                                {/* Movie Poster */}
                                                <div className="w-full lg:w-64 h-[380px] rounded-[2rem] overflow-hidden shadow-2xl relative group/poster">
                                                    <img src={item.movie.thumb_url} alt={item.movie.title} className="w-full h-full object-cover transition-transform duration-700 group-hover/poster:scale-110" />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60"></div>
                                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/poster:opacity-100 transition-opacity">
                                                        <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-2xl shadow-primary/50 cursor-pointer">
                                                            <Play fill="white" className="ml-1" />
                                                        </div>
                                                    </div>
                                                    {item.movie.rating && (
                                                        <div className="absolute top-4 left-4 px-3 py-1.5 bg-yellow-500 text-black font-black text-[10px] rounded-xl shadow-xl">
                                                            ⭐ {item.movie.rating}/10
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Movie Info & Showtimes */}
                                                <div className="flex-grow space-y-8">
                                                    <div>
                                                        <div className="flex flex-wrap items-center gap-3 mb-4">
                                                            {item.movie.genre.map(g => (
                                                                <span key={g} className="px-4 py-1.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-gray-600 dark:text-gray-400">{g}</span>
                                                            ))}
                                                            <span className="flex items-center gap-2 px-4 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-[10px] font-black uppercase tracking-widest text-primary">
                                                                <Clock size={12} /> {item.movie.duration} PHÚT
                                                            </span>
                                                        </div>
                                                        <h3 className="text-4xl md:text-5xl font-black tracking-tighter uppercase group-hover/card:text-primary transition-colors italic mb-4 leading-none">
                                                            {item.movie.title}
                                                        </h3>
                                                        <p className="text-gray-500 text-sm md:text-base font-medium max-w-2xl line-clamp-3 leading-relaxed">
                                                            Tác phẩm điện ảnh đỉnh cao đang gây sốt tại các phòng vé toàn cầu. Trải nghiệm ngay hình ảnh sắc nét và âm thanh sống động tại {selectedCinema.name}.
                                                        </p>
                                                    </div>

                                                    <div className="space-y-6">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-1 h-6 bg-primary"></div>
                                                            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white">CHỌN SUẤT CHIẾU THEO ĐỊNH DẠNG</h4>
                                                        </div>

                                                        {/* Group showtimes by format (2D, 3D, IMAX) */}
                                                        {['2D', '3D', 'IMAX'].map(format => {
                                                            const filtered = item.showtimes.filter(st => st.format === format);
                                                            if (filtered.length === 0) return null;
                                                            return (
                                                                <div key={format} className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                                                                    <div className="w-20 py-2 bg-primary/10 border border-primary/20 rounded-xl text-center text-primary font-black text-xs">
                                                                        {format}
                                                                    </div>
                                                                    <div className="flex flex-wrap gap-4">
                                                                        {filtered.map(st => (
                                                                            <motion.button 
                                                                                key={st._id}
                                                                                whileHover={{ scale: 1.05, translateY: -5 }}
                                                                                whileTap={{ scale: 0.95 }}
                                                                                onClick={() => window.location.href = `/booking/${st._id}`}
                                                                                className="px-6 py-4 bg-gray-100 dark:bg-white/5 hover:bg-primary border border-gray-200 dark:border-white/10 hover:border-primary rounded-2xl flex flex-col items-center gap-1 transition-all group/time shadow-xl"
                                                                            >
                                                                                <span className="text-lg font-black text-gray-900 dark:text-white group-hover/time:text-gray-900 dark:text-white">
                                                                                    {new Date(st.startTime).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                                                                                </span>
                                                                                <span className="text-[9px] text-gray-500 group-hover/time:text-gray-900 dark:text-white/70 font-black uppercase tracking-tighter">
                                                                                    {st.roomId?.name || 'Phòng chiếu'}
                                                                                </span>
                                                                            </motion.button>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            </div>
                                            {/* Decorative element */}
                                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover/card:bg-primary/10 transition-colors"></div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-40 bg-gray-100 dark:bg-white/5 rounded-[4rem] border border-dashed border-gray-200 dark:border-white/10">
                                    <div className="w-24 h-24 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 border border-gray-200 dark:border-white/10">
                                        <Film size={40} className="text-gray-600" />
                                    </div>
                                    <h3 className="text-3xl font-black uppercase tracking-tighter mb-2 italic">Hết suất chiếu hôm nay ạ!</h3>
                                    <p className="text-gray-500 font-medium">Anh vui lòng quay lại sau hoặc chọn rạp khác nhé. Cảm ơn anh! 🙏</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* All Cinemas List Grid */}
                <div className="pt-24 border-t border-gray-100 dark:border-white/5">
                    <div className="flex items-center justify-between mb-12">
                        <h2 className="text-3xl font-black tracking-tighter italic uppercase">Tất cả cụm rạp <span className="text-primary not-italic">NovaCine</span></h2>
                        <span className="px-5 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full text-xs font-black text-gray-600 dark:text-gray-400">{filteredCinemas.length} CỤM RẠP</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredCinemas.map((cinema, idx) => (
                            <motion.div 
                                key={cinema._id} 
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: (idx % 3) * 0.1 }}
                                viewport={{ once: true }}
                                onClick={() => handleSelectCinema(cinema)}
                                className={`bg-[#0f0f0f] rounded-[2.5rem] border transition-all group relative overflow-hidden flex flex-col cursor-pointer ${
                                    selectedCinema?._id === cinema._id ? 'border-primary ring-4 ring-primary/10' : 'border-gray-100 dark:border-white/5 hover:border-primary/40'
                                }`}
                            >
                                <div className="relative h-56 overflow-hidden">
                                    <img src={cinema.image} alt={cinema.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-transparent to-transparent" />
                                    
                                    {cinema.location === 'Khánh Hòa' && (
                                        <div className="absolute top-6 right-6 bg-primary text-[9px] font-black px-4 py-1.5 uppercase tracking-tighter rounded-full shadow-2xl animate-pulse">
                                            Near You 🏖️
                                        </div>
                                    )}

                                    <div className="absolute bottom-6 left-8">
                                        <span className="px-4 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-primary border border-primary/30 shadow-lg">
                                            {cinema.location}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-8 flex-grow flex flex-col">
                                    <h3 className="text-2xl font-black mb-3 group-hover:text-primary transition-colors leading-tight tracking-tighter uppercase italic">{cinema.name}</h3>
                                    <p className="text-sm text-gray-500 mb-8 leading-relaxed font-medium">
                                        <MapPin size={14} className="inline mr-2 text-primary" /> {cinema.address}
                                    </p>
                                    
                                    <div className="mt-auto flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Giá vé từ</span>
                                            <span className="text-gray-900 dark:text-white font-black text-2xl italic tracking-tighter">{cinema.basePrice?.toLocaleString()} <span className="text-xs not-italic text-gray-500">VNĐ</span></span>
                                        </div>
                                        <button className="w-14 h-14 bg-gray-100 dark:bg-white/5 group-hover:bg-primary rounded-2xl flex items-center justify-center text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:hover:text-white transition-all shadow-xl shadow-black/20">
                                            <ChevronRight size={24} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&display=swap');
                
                .animate-spin-slow {
                    animation: spin 8s linear infinite;
                }
                
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                ::-webkit-scrollbar {
                    width: 8px;
                }
                ::-webkit-scrollbar-track {
                    background: #050505;
                }
                ::-webkit-scrollbar-thumb {
                    background: #1a1a1a;
                    border-radius: 10px;
                }
                ::-webkit-scrollbar-thumb:hover {
                    background: #222;
                }
            `}</style>
        </div>
    );
};

export default CinemasPage;
