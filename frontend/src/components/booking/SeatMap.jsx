import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Armchair, Monitor, AlertCircle, Loader } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import apiClient from '../../api/apiClient';

const socket = io('http://localhost:5000');

const SeatMap = ({ showtimeId, onSeatSelect }) => {
    const [seats, setSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [occupiedSeats, setOccupiedSeats] = useState([]);
    const [lockedSeatsByOthers, setLockedSeatsByOthers] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [roomInfo, setRoomInfo] = useState(null);

    useEffect(() => {
        const fetchSeats = async () => {
            try {
                setLoading(true);
                // Fetch danh sách ghế từ API
                const res = await apiClient.get(`/showtimes/${showtimeId}/seats`);
                
                if (res.data.success) {
                    setSeats(res.data.data.seats || []);
                    setOccupiedSeats(res.data.data.occupiedSeats || []);
                    setRoomInfo(res.data.data.room);
                    setError(null);
                } else {
                    setError('Không thể tải danh sách ghế');
                }
            } catch (err) {
                console.error('Error fetching seats:', err);
                setError('Lỗi khi tải danh sách ghế: ' + (err.response?.data?.message || err.message));
            } finally {
                setLoading(false);
            }
        };

        fetchSeats();

        // Kết nối Socket cho real-time seat updates
        socket.emit('join_showtime', showtimeId);

        socket.on('seat_locked', ({ seatId, userId }) => {
            setLockedSeatsByOthers(prev => ({ ...prev, [seatId]: userId }));
        });

        socket.on('seat_unlocked', ({ seatId }) => {
            setLockedSeatsByOthers(prev => {
                const newState = { ...prev };
                delete newState[seatId];
                return newState;
            });
        });

        return () => {
            socket.off('seat_locked');
            socket.off('seat_unlocked');
            socket.emit('leave_showtime', showtimeId);
        };
    }, [showtimeId]);

    const toggleSeat = (seatId) => {
        if (occupiedSeats.includes(seatId) || lockedSeatsByOthers[seatId]) return;

        setSelectedSeats(prev => {
            const isSelected = prev.includes(seatId);
            if (isSelected) {
                socket.emit('unlock_seat', { showtimeId, seatId });
                return prev.filter(id => id !== seatId);
            } else {
                socket.emit('lock_seat', { showtimeId, seatId, userId: 'me' });
                return [...prev, seatId];
            }
        });
    };

    useEffect(() => {
        onSeatSelect(selectedSeats);
    }, [selectedSeats, onSeatSelect]);

    if (error) {
        return (
            <div className="flex flex-col items-center gap-4 bg-red-500/10 p-8 rounded-3xl border border-red-500/50">
                <AlertCircle className="text-red-500" size={32} />
                <p className="text-red-400 text-center">{error}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Vui lòng quay lại và chọn suất chiếu khác</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center gap-4 bg-gray-50 dark:bg-[#0a0a0a] p-8 rounded-3xl border border-gray-100 dark:border-white/5">
                <Loader className="text-primary animate-spin" size={32} />
                <p className="text-gray-600 dark:text-gray-400">Đang tải danh sách ghế...</p>
            </div>
        );
    }

    if (seats.length === 0) {
        return (
            <div className="flex flex-col items-center gap-4 bg-gray-50 dark:bg-[#0a0a0a] p-8 rounded-3xl border border-gray-100 dark:border-white/5">
                <AlertCircle className="text-gray-600 dark:text-gray-400" size={32} />
                <p className="text-gray-600 dark:text-gray-400">Không có ghế nào được tìm thấy cho suất chiếu này</p>
            </div>
        );
    }

    // Group ghế theo hàng
    const rows = [...new Set(seats.map(s => s.row))].sort();

    return (
        <div className="flex flex-col items-center bg-gray-50 dark:bg-[#0a0a0a] p-8 rounded-3xl border border-gray-100 dark:border-white/5 shadow-2xl">
            {/* Room Info */}
            {roomInfo && (
                <div className="mb-8 text-center text-gray-600 dark:text-gray-400 text-sm">
                    <p className="font-bold">{roomInfo.name}</p>
                    <p className="text-xs">{roomInfo.type} • {roomInfo.totalSeats} ghế</p>
                </div>
            )}

            {/* Screen Decor */}
            <div className="w-full max-w-2xl mb-16 flex flex-col items-center">
                <div className="w-full h-2 bg-primary/50 blur-sm rounded-full mb-4 shadow-[0_0_20px_rgba(232,0,30,0.5)]"></div>
                <div className="text-gray-500 text-[10px] uppercase tracking-[1em] flex items-center gap-4">
                    <Monitor size={14} /> MÀN HÌNH CHÍNH
                </div>
            </div>

            {/* Seat Grid */}
            <div className="space-y-4">
                {rows.map(row => (
                    <div key={row} className="flex items-center gap-3 justify-center">
                        <div className="text-gray-500 font-bold w-6 text-right text-sm">{row}</div>
                        <div className="flex gap-3">
                            {seats.filter(s => s.row === row).map(seat => {
                                const isSelected = selectedSeats.includes(seat.id);
                                const isOccupied = occupiedSeats.includes(seat.seatId);
                                const isLockedByOther = !!lockedSeatsByOthers[seat.id];

                                return (
                                    <button
                                        key={seat.id}
                                        disabled={isOccupied || isLockedByOther}
                                        onClick={() => toggleSeat(seat.id)}
                                        className={twMerge(
                                            "relative group flex items-center justify-center transition-all duration-300",
                                            seat.type === 'COUPLE' ? 'w-10 h-10' : 'w-8 h-8 md:w-10 md:h-10'
                                        )}
                                        title={`${seat.id} - ${seat.type}`}
                                    >
                                        <Armchair 
                                            className={clsx(
                                                "w-full h-full transition-all duration-300 transform group-hover:scale-110",
                                                isSelected ? "text-primary scale-110 drop-shadow-[0_0_8px_rgba(232,0,30,0.8)]" : 
                                                isOccupied ? "text-gray-800 opacity-50" :
                                                isLockedByOther ? "text-yellow-600 animate-pulse" :
                                                seat.type === 'VIP' ? "text-amber-500" :
                                                seat.type === 'COUPLE' ? "text-purple-500" : "text-gray-600"
                                            )}
                                        />
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 px-2 py-1 rounded whitespace-nowrap">
                                            {seat.id}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div className="mt-16 flex flex-wrap justify-center gap-6 text-xs font-black uppercase tracking-widest text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-600 rounded-sm"></div> Thường</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-amber-500 rounded-sm"></div> VIP</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-purple-500 rounded-sm"></div> Couple</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary rounded-sm"></div> Đang chọn</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-800 rounded-sm"></div> Đã bán</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-yellow-600 rounded-sm animate-pulse"></div> Đang bị khóa</div>
            </div>
        </div>
    );
};

export default SeatMap;
