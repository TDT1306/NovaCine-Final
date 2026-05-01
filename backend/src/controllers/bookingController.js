const Booking = require('../models/Booking');
const User = require('../models/User');
const Voucher = require('../models/Voucher');
const Ticket = require('../models/Ticket');
const Showtime = require('../models/Showtime');
const Seat = require('../models/Seat');
const { getChannel } = require('../config/rabbitmq');
const emailService = require('../services/emailService');
const crypto = require('crypto');

// @desc    Tạo đơn hàng đặt vé mới
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res, next) => {
    try {
        const { showtimeId, seatIds, voucherCode } = req.body;
        const userId = req.user.id; // Lấy từ auth middleware

        // 1. Kiểm tra suất chiếu có tồn tại không
        const showtime = await Showtime.findById(showtimeId);
        if (!showtime) {
            return res.status(404).json({ success: false, message: 'Suất chiếu không tồn tại' });
        }

        // 2. Tính tổng tiền và kiểm tra ghế
        let totalAmount = 0;
        const selectedSeats = await Seat.find({ _id: { $in: seatIds } });
        
        selectedSeats.forEach(seat => {
            totalAmount += showtime.basePrice * (seat.priceFactor || 1);
        });

        // Áp dụng Voucher nếu có
        if (voucherCode) {
            const voucher = await Voucher.findOne({ code: voucherCode.toUpperCase() });
            if (voucher && voucher.isValid()) {
                totalAmount = totalAmount - (totalAmount * voucher.discountPercent / 100);
                voucher.usedCount += 1;
                await voucher.save();
            }
        }

        // 3. Tạo Đơn hàng trạng thái PENDING
        const booking = await Booking.create({
            userId,
            showtimeId,
            totalAmount,
            status: 'PENDING'
        });

        // 4. Tạo Vé tạm thời
        const ticketPromises = seatIds.map(async (seatId) => {
            const qrCode = crypto.randomBytes(16).toString('hex');
            return Ticket.create({
                bookingId: booking._id,
                seatId,
                qrCode,
                finalPrice: showtime.basePrice // Đơn giản hóa cho ví dụ
            });
        });
        await Promise.all(ticketPromises);

        // 5. Gửi vào RabbitMQ để đếm ngược 10 phút hủy đơn nếu không thanh toán
        const channel = getChannel();
        if (channel) {
            channel.sendToQueue('order_hold_queue', Buffer.from(booking._id.toString()));
            console.log(`📡 Sent booking ${booking._id} to RabbitMQ hold queue`);
        }

        res.status(201).json({ 
            success: true, 
            message: 'Đơn hàng đã được tạo. Vui lòng thanh toán trong 10 phút.',
            data: booking 
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Xác nhận thanh toán thành công (Giả lập)
// @route   POST /api/bookings/:id/pay
// @access  Private
exports.payBooking = async (req, res, next) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Đơn hàng không tồn tại' });
        }

        if (booking.status !== 'PENDING') {
            return res.status(400).json({ success: false, message: 'Đơn hàng không thể thanh toán' });
        }

        booking.status = 'PAID';
        await booking.save();

        // --- HỆ THỐNG THÀNH VIÊN: TÍCH LŨY ĐIỂM VÀ LÊN HẠNG ---
        const pointsEarned = Math.floor(booking.totalAmount / 10000); // 10k = 1 điểm
        const user = await User.findById(booking.userId);
        if (user) {
            user.novaPoints += pointsEarned;
            
            // Cập nhật hạng thành viên
            if (user.novaPoints >= 5000) {
                user.membershipTier = 'DIAMOND';
            } else if (user.novaPoints >= 2000) {
                user.membershipTier = 'GOLD';
            } else if (user.novaPoints >= 500) {
                user.membershipTier = 'SILVER';
            }
            await user.save();
            console.log(`✨ Cấp ${pointsEarned} điểm cho User ${user.username}. Hạng hiện tại: ${user.membershipTier}`);
        }
        // ----------------------------------------------------

        const { email, movieTitle, cinemaName, showtime, seats } = req.body;

        // Tự động gửi email vé (Chạy ngầm)
        emailService.sendTicketEmail(email || 'user@example.com', {
            movieTitle: movieTitle || 'NovaCine Movie',
            cinemaName: cinemaName || 'NovaCine Cinema',
            showtime: showtime || 'N/A',
            seats: seats || [],
            totalAmount: booking.totalAmount,
            bookingId: booking._id
        });

        res.status(200).json({ success: true, message: 'Thanh toán thành công!', data: booking });
    } catch (error) {
        next(error);
    }
};

// @desc    Kiểm tra mã giảm giá
// @route   POST /api/bookings/apply-voucher
// @access  Private
exports.applyVoucher = async (req, res, next) => {
    try {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập mã giảm giá' });
        }

        const voucher = await Voucher.findOne({ code: code.toUpperCase() });
        if (!voucher) {
            return res.status(404).json({ success: false, message: 'Mã giảm giá không hợp lệ' });
        }

        if (!voucher.isValid()) {
            return res.status(400).json({ success: false, message: 'Mã giảm giá đã hết hạn hoặc hết lượt sử dụng' });
        }

        res.status(200).json({ 
            success: true, 
            message: 'Áp dụng mã giảm giá thành công!',
            data: {
                discountPercent: voucher.discountPercent
            }
        });
    } catch (error) {
        next(error);
    }
};
