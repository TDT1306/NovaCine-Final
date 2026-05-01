import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SeatMap from '../components/booking/SeatMap';
import { Ticket, CreditCard, ChevronRight, Calendar, MapPin, Loader2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import apiClient from '../api/apiClient';

const BookingPage = () => {
    const { showtimeId } = useParams();
    const navigate = useNavigate();
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [step, setStep] = useState(1); // 1: Chọn ghế, 2: Thanh toán, 3: Thành công
    const [loading, setLoading] = useState(false);
    const [showtimeData, setShowtimeData] = useState(null);
    const [booking, setBooking] = useState(null);
    const [voucherCode, setVoucherCode] = useState('');
    const [discountPercent, setDiscountPercent] = useState(0);
    const [applyingVoucher, setApplyingVoucher] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('MOMO');

    useEffect(() => {
        const fetchShowtime = async () => {
            try {
                const res = await apiClient.get(`/showtimes/${showtimeId}`);
                setShowtimeData(res.data);
            } catch (_err) {
                    console.error('Error fetching showtime:', _err);
                }
        };
        fetchShowtime();
    }, [showtimeId]);

    const subTotal = selectedSeats.length * (showtimeData?.basePrice || 100000);
    const totalAmount = discountPercent > 0 ? subTotal - (subTotal * discountPercent / 100) : subTotal;

    const handleApplyVoucher = async () => {
        if (!voucherCode) return;
        setApplyingVoucher(true);
        try {
            const res = await apiClient.post('/bookings/apply-voucher', { code: voucherCode });
            setDiscountPercent(res.data.data.discountPercent);
            alert(res.data.message);
        } catch (error) {
            alert(error.response?.data?.message || 'Mã giảm giá không hợp lệ');
            setDiscountPercent(0);
        } finally {
            setApplyingVoucher(false);
        }
    };

    const handleBooking = async () => {
        if (selectedSeats.length === 0) return;
        setLoading(true);
        try {
            const res = await apiClient.post('/bookings', {
                showtimeId,
                seatIds: selectedSeats.map(s => s.id || s),
                voucherCode: discountPercent > 0 ? voucherCode : undefined
            });
            setBooking(res.data.data);
            setStep(2);
        } catch {
            alert('Có lỗi xảy ra khi tạo đơn hàng. Anh vui lòng thử lại nhé!');
        } finally {
            setLoading(false);
        }
    };

    // Payment confirmation handled inline in UI; removed unused helper and URL

    if (!showtimeData && step === 1) {
        return <div className="min-h-screen bg-gray-100 dark:bg-[#050505] flex items-center justify-center text-primary font-black animate-pulse">ĐANG TẢI THÔNG TIN SUẤT CHIẾU...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-[#050505] text-gray-900 dark:text-white pt-24 pb-12 px-4 md:px-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left: Seat Selection or Checkout */}
                <div className="lg:col-span-2 space-y-6">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div 
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                            >
                                <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
                                    <Ticket className="text-primary" /> CHỌN GHẾ NGỒI
                                </h2>
                                <SeatMap showtimeId={showtimeId} onSeatSelect={setSelectedSeats} />
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div 
                                key="step2"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-gray-100 dark:bg-white/5 p-8 rounded-3xl border border-gray-200 dark:border-white/10 relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                                <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                                    <CreditCard className="text-primary" /> CHỌN PHƯƠNG THỨC THANH TOÁN
                                </h2>

                                {/* Payment Method Selector */}
                                <div className="flex gap-4 mb-8">
                                    <button 
                                        onClick={() => setPaymentMethod('MOMO')}
                                        className={`flex-1 py-3 px-4 rounded-xl font-black text-sm uppercase tracking-widest border-2 transition-all ${paymentMethod === 'MOMO' ? 'border-[#A50064] bg-[#A50064]/10 text-[#A50064] dark:text-white' : 'border-gray-200 dark:border-white/10 bg-transparent text-gray-500 hover:border-[#A50064]/50'}`}
                                    >
                                        <img src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" alt="Momo" className="h-6 inline-block mr-2" />
                                        MOMO WALLET
                                    </button>
                                    <button 
                                        onClick={() => setPaymentMethod('VNPAY')}
                                        className={`flex-1 py-3 px-4 rounded-xl font-black text-sm uppercase tracking-widest border-2 transition-all ${paymentMethod === 'VNPAY' ? 'border-[#005BAA] bg-[#005BAA]/10 text-[#005BAA] dark:text-white' : 'border-gray-200 dark:border-white/10 bg-transparent text-gray-500 hover:border-[#005BAA]/50'}`}
                                    >
                                        <img src="https://vnpay.vn/s1/statics.vnpay.vn/2023/9/06ncktiwd6dc/logo-header.png" alt="VNPay" className="h-5 inline-block mr-2" />
                                        VNPAY SANDBOX
                                    </button>
                                </div>

                                {paymentMethod === 'MOMO' ? (
                                    <div className="flex flex-col items-center justify-center p-8 bg-[#A50064] rounded-3xl shadow-[0_0_50px_rgba(165,0,100,0.2)]">
                                        <img src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" alt="Momo" className="h-12 mb-6" />
                                        <p className="text-gray-900 dark:text-white text-xs font-black uppercase tracking-widest mb-4">Quét mã Momo để thanh toán</p>
                                        <div className="relative p-2 bg-white rounded-xl">
                                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=momo://pay?amount=${booking?.totalAmount || totalAmount}&message=NOVACINE_${booking?._id}`} alt="Momo QR" className="w-48 h-48" />
                                        </div>
                                        <p className="mt-6 text-gray-900 dark:text-white font-black text-3xl">{(booking?.totalAmount || totalAmount).toLocaleString()} VNĐ</p>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-8 bg-[#005BAA] rounded-3xl shadow-[0_0_50px_rgba(0,91,170,0.2)]">
                                        <img src="https://vnpay.vn/s1/statics.vnpay.vn/2023/9/06ncktiwd6dc/logo-header.png" alt="VNPay" className="h-8 mb-6 brightness-0 invert" />
                                        <p className="text-gray-900 dark:text-white text-xs font-black uppercase tracking-widest mb-4">Cổng thanh toán quốc gia VNPAY</p>
                                        <div className="relative p-2 bg-white rounded-xl">
                                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=vnpay://sandbox?amount=${booking?.totalAmount || totalAmount}&txnRef=NOVACINE_${booking?._id}`} alt="VNPay QR" className="w-48 h-48" />
                                        </div>
                                        <p className="mt-6 text-gray-900 dark:text-white font-black text-3xl">{(booking?.totalAmount || totalAmount).toLocaleString()} VNĐ</p>
                                    </div>
                                )}

                                <div className="mt-12 flex flex-col gap-4">
                                    <button 
                                        onClick={async () => {
                                            setLoading(true);
                                            try {
                                                const userEmail = JSON.parse(localStorage.getItem('user'))?.email || 'user@example.com';
                                                await apiClient.post(`/bookings/${booking._id}/pay`, {
                                                    email: userEmail,
                                                    movieTitle: showtimeData?.movieId?.title || 'Phim rạp',
                                                    cinemaName: showtimeData?.roomId?.cinemaId?.name || 'Hệ thống rạp',
                                                    showtime: new Date(showtimeData?.startTime).toLocaleString('vi-VN'),
                                                    seats: selectedSeats
                                                });
                                                setStep(3);
                                            } catch (error) {
                                                console.error('Payment verification failed:', error);
                                                alert('Không thể xác minh giao dịch, vui lòng liên hệ CSKH.');
                                            } finally {
                                                setLoading(false);
                                            }
                                        }}
                                        disabled={loading}
                                        className={`w-full py-4 ${paymentMethod === 'MOMO' ? 'bg-[#A50064] hover:bg-[#8A0053] shadow-[#A50064]/30' : 'bg-[#005BAA] hover:bg-[#004a8c] shadow-[#005BAA]/30'} text-gray-900 dark:text-white font-black rounded-xl transition-all flex items-center justify-center gap-2 shadow-xl`}
                                    >
                                        {loading ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={20} />}
                                        XÁC NHẬN ĐÃ THANH TOÁN QUA {paymentMethod}
                                    </button>
                                    <p className="text-center text-xs text-gray-500 italic">Hệ thống sẽ tự động xác nhận ngay lập tức sau khi giao dịch Momo thành công.</p>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div 
                                key="step3"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-20"
                            >
                                <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(34,197,94,0.4)]">
                                    <CheckCircle2 size={50} className="text-gray-900 dark:text-white" />
                                </div>
                                <h2 className="text-5xl font-black mb-4 italic tracking-tighter">GIAO DỊCH HOÀN TẤT!</h2>
                                <p className="text-gray-600 dark:text-gray-400 mb-12 max-w-md mx-auto">Vé điện tử của anh đã được kích hoạt. Anh có thể xem chi tiết trong phần <span className="text-primary font-bold">Lịch sử giao dịch</span> hoặc check email nhé!</p>
                                
                                <div className="flex flex-col md:flex-row gap-4 justify-center">
                                    <button 
                                        onClick={() => window.print()}
                                        className="px-10 py-4 bg-white text-black hover:bg-gray-200 rounded-2xl font-black transition-all flex items-center justify-center gap-2"
                                    >
                                        🖨️ IN VÉ NGAY
                                    </button>
                                    <button 
                                        onClick={() => navigate('/history')}
                                        className="px-10 py-4 bg-primary/10 border border-primary/20 hover:bg-primary/20 rounded-2xl font-black transition-all"
                                    >
                                        XEM LỊCH SỬ ĐẶT VÉ
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Right: Order Summary */}
                <div className="lg:col-span-1">
                    <div className="sticky top-28 space-y-6">
                        <div className="bg-gray-100 dark:bg-white/5 rounded-3xl p-6 border border-gray-200 dark:border-white/10 backdrop-blur-xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                            <h3 className="text-xl font-black mb-6 border-b border-gray-200 dark:border-white/10 pb-4">CHI TIẾT ĐẶT VÉ</h3>
                            <div className="space-y-4">
                                {showtimeData && (
                                    <div>
                                        <h4 className="text-primary font-black uppercase text-base tracking-widest">{showtimeData.movieId.title}</h4>
                                        <div className="mt-3 space-y-3 text-sm text-gray-600 dark:text-gray-400 font-medium">
                                            <p className="flex items-center gap-3"><MapPin size={16} className="text-gray-900 dark:text-white/20"/> {showtimeData.roomId.cinemaId.name}</p>
                                            <p className="flex items-center gap-3"><Calendar size={16} className="text-gray-900 dark:text-white/20"/> {new Date(showtimeData.startTime).toLocaleString('vi-VN')}</p>
                                            <p className="flex items-center gap-3">📍 {showtimeData.roomId.name} ({showtimeData.format})</p>
                                        </div>
                                    </div>
                                )}
                                
                                <div className="pt-4 border-t border-gray-100 dark:border-white/5 flex justify-between items-center">
                                    <span className="text-gray-600 dark:text-gray-400 text-xs font-bold uppercase tracking-widest">Ghế đã chọn</span>
                                    <div className="flex flex-wrap justify-end gap-2 max-w-[60%]">
                                        {selectedSeats.length > 0 ? selectedSeats.map(s => (
                                            <span key={s} className="px-3 py-1 bg-primary/10 border border-primary/20 rounded-lg text-[10px] font-black text-primary">{s}</span>
                                        )) : <span className="text-gray-600 italic">Chưa chọn</span>}
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-gray-200 dark:border-white/10 flex flex-col gap-4">
                                    {step === 1 && (
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="text" 
                                                placeholder="MÃ GIẢM GIÁ" 
                                                value={voucherCode}
                                                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                                className="flex-1 bg-gray-200 dark:bg-white/5 border border-gray-300 dark:border-white/10 px-4 py-3 rounded-xl font-black text-sm uppercase tracking-widest focus:outline-none focus:border-primary"
                                            />
                                            <button 
                                                onClick={handleApplyVoucher}
                                                disabled={applyingVoucher || !voucherCode}
                                                className="px-6 py-3 bg-gray-800 dark:bg-white/10 hover:bg-gray-700 dark:hover:bg-white/20 text-white rounded-xl font-black text-sm uppercase tracking-widest disabled:opacity-50"
                                            >
                                                {applyingVoucher ? '...' : 'ÁP DỤNG'}
                                            </button>
                                        </div>
                                    )}
                                    
                                    <div className="flex justify-between items-end mt-4">
                                        <div className="space-y-1">
                                            <span className="text-gray-500 font-black uppercase text-[10px] tracking-[0.2em]">Tổng cộng</span>
                                            {discountPercent > 0 && (
                                                <div className="text-xs text-green-500 font-bold mb-1">
                                                    Đã giảm {discountPercent}% (-{(subTotal * discountPercent / 100).toLocaleString()}đ)
                                                </div>
                                            )}
                                            <div className="text-3xl font-black text-primary italic leading-none">{totalAmount.toLocaleString()} <span className="text-sm not-italic font-bold opacity-50">VNĐ</span></div>
                                        </div>
                                    </div>
                                </div>

                                {step === 1 && (
                                    <button 
                                        onClick={handleBooking}
                                        disabled={selectedSeats.length === 0 || loading}
                                        className="w-full mt-8 py-5 bg-primary hover:bg-primary-dark disabled:bg-gray-800 disabled:text-gray-600 text-gray-900 dark:text-white font-black rounded-2xl transition-all shadow-2xl shadow-primary/40 flex items-center justify-center gap-2 group relative overflow-hidden"
                                    >
                                        <span className="relative z-10 flex items-center gap-2">
                                            {loading ? <Loader2 className="animate-spin" /> : <>TIẾP TỤC THANH TOÁN <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>}
                                        </span>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Security Badge */}
                        <div className="p-5 bg-green-500/5 border border-green-500/10 rounded-2xl flex items-center gap-4">
                            <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-500">
                                <CheckCircle2 size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">Giao dịch an toàn</p>
                                <p className="text-[9px] text-gray-500">Thông tin của anh được mã hóa 256-bit.</p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default BookingPage;

