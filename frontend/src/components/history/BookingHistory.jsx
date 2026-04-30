import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';
import { Calendar, Ticket, MapPin, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const BookingHistory = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            // Giả sử API endpoint là /bookings/user (cần kiểm tra backend)
            const res = await apiClient.get('/bookings'); 
            setBookings(res.data.data || []);
        } catch (err) {
            console.error('Error fetching bookings:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'PAID': return 'text-green-500 bg-green-500/10 border-green-500/20';
            case 'PENDING': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
            case 'CANCELLED': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'PAID': return <CheckCircle2 size={14} />;
            case 'PENDING': return <Clock size={14} />;
            case 'CANCELLED': return <XCircle size={14} />;
            default: return <AlertCircle size={14} />;
        }
    };

    if (loading) return <div className="text-center py-10 text-primary font-bold animate-pulse">ĐANG TẢI GIAO DỊCH...</div>;

    return (
        <div className="space-y-6">
            {bookings.length > 0 ? (
                bookings.map((booking, index) => (
                    <motion.div 
                        key={booking._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-3xl p-6 hover:border-primary/30 transition-all group relative overflow-hidden"
                    >
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div className="flex gap-6">
                                <div className="w-24 h-36 bg-gray-200 dark:bg-white/10 rounded-xl overflow-hidden flex-shrink-0 border border-gray-200 dark:border-white/10 shadow-xl">
                                    <img 
                                        src={booking.showtimeId?.movieId?.thumb_url || 'https://via.placeholder.com/150'} 
                                        alt="poster" 
                                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-xl font-black uppercase tracking-tighter text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                            {booking.showtimeId?.movieId?.title || 'Phim đã bị gỡ'}
                                        </h3>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-1 border ${getStatusStyle(booking.status)}`}>
                                            {getStatusIcon(booking.status)} {booking.status}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-500 font-medium">
                                        <p className="flex items-center gap-2"><MapPin size={14} className="text-primary"/> {booking.showtimeId?.roomId?.cinemaId?.name || 'N/A'}</p>
                                        <p className="flex items-center gap-2"><Calendar size={14} className="text-primary"/> {new Date(booking.showtimeId?.startTime).toLocaleDateString('vi-VN')}</p>
                                        <p className="flex items-center gap-2"><Ticket size={14} className="text-primary"/> Ghế: <span className="text-gray-900 dark:text-white font-bold">A1, A2 (Mock)</span></p>
                                        <p className="flex items-center gap-2"><Clock size={14} className="text-primary"/> Suất: {new Date(booking.showtimeId?.startTime).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col justify-between items-end">
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Mã đơn hàng</p>
                                    <p className="text-xs font-mono text-gray-600 dark:text-gray-400">#{booking._id.slice(-8).toUpperCase()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Tổng tiền</p>
                                    <p className="text-2xl font-black text-primary italic">{booking.totalAmount.toLocaleString()} <span className="text-xs not-italic font-bold">VNĐ</span></p>
                                </div>
                            </div>
                        </div>
                        
                        {/* Interactive Shine Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] pointer-events-none"></div>
                    </motion.div>
                ))
            ) : (
                <div className="text-center py-20 bg-gray-100 dark:bg-white/5 rounded-[3rem] border border-dashed border-gray-200 dark:border-white/10">
                    <div className="text-5xl mb-4 opacity-20">🎫</div>
                    <p className="text-gray-500 font-bold uppercase tracking-widest">Anh chưa có giao dịch nào ạ!</p>
                </div>
            )}
        </div>
    );
};

export default BookingHistory;
