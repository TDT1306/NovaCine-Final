const Showtime = require('../models/Showtime');
const Room = require('../models/Room');
const Ticket = require('../models/Ticket');
const mongoose = require('mongoose');

// @desc    Lấy suất chiếu theo phim
// @route   GET /api/showtimes/movie/:movieId
exports.getShowtimesByMovie = async (req, res, next) => {
    try {
        const showtimes = await Showtime.find({ movieId: req.params.movieId })
            .populate('roomId', 'name roomType')
            .sort({ startTime: 1 });
        
        res.status(200).json({ success: true, data: showtimes });
    } catch (error) {
        next(error);
    }
};

// @desc    Lấy suất chiếu theo rạp (Group by Movie)
// @route   GET /api/showtimes/cinema/:cinemaId
exports.getShowtimesByCinema = async (req, res, next) => {
    try {
        const rooms = await Room.find({ cinemaId: mongoose.Types.ObjectId(req.params.cinemaId) }).select('_id');
        const roomIds = rooms.map(r => r._id);

        const showtimes = await Showtime.find({ roomId: { $in: roomIds } })
            .populate('movieId', 'title thumb_url genre duration rating')
            .populate('roomId', 'name roomType')
            .sort({ startTime: 1 });

        // Group by Movie for easier UI rendering
        const grouped = showtimes.reduce((acc, curr) => {
            const movieId = curr.movieId?._id?.toString();
            if (!movieId) return acc;
            
            if (!acc[movieId]) {
                acc[movieId] = {
                    movie: curr.movieId,
                    showtimes: []
                };
            }
            acc[movieId].showtimes.push(curr);
            return acc;
        }, {});

        res.status(200).json({ 
            success: true, 
            data: Object.values(grouped) 
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Lấy chi tiết suất chiếu (bao gồm sơ đồ ghế)
// @route   GET /api/showtimes/:id
exports.getShowtime = async (req, res, next) => {
    try {
        const showtime = await Showtime.findById(req.params.id)
            .populate('movieId', 'title duration')
            .populate('roomId');
            
        if (!showtime) {
            return res.status(404).json({ success: false, message: 'Suất chiếu không tồn tại' });
        }

        // Lấy danh sách vé đã đặt để biết ghế nào đã bị chiếm
        const bookedTickets = await Ticket.find({ 
            bookingId: { $in: await getBookedIds(req.params.id) } 
        }).select('seatId');
        
        const occupiedSeatIds = bookedTickets.map(t => t.seatId.toString());

        res.status(200).json({ 
            success: true, 
            data: {
                ...showtime._doc,
                occupiedSeats: occupiedSeatIds
            } 
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Lấy danh sách ghế của suất chiếu (cho booking page)
// @route   GET /api/showtimes/:id/seats
exports.getSeatsByShowtime = async (req, res, next) => {
    try {
        const showtime = await Showtime.findById(req.params.id).populate('roomId');
        
        if (!showtime) {
            return res.status(404).json({ success: false, message: 'Suất chiếu không tồn tại' });
        }

        // Lấy danh sách ghế của phòng
        const Seat = require('../models/Seat');
        const seats = await Seat.find({ roomId: showtime.roomId._id })
            .sort({ row: 1, column: 1 });
        
        // Lấy danh sách ghế đã đặt
        const bookedTickets = await Ticket.find({ 
            bookingId: { $in: await getBookedIds(req.params.id) } 
        }).select('seatId');
        
        const occupiedSeatIds = bookedTickets.map(t => t.seatId.toString());

        // Format dữ liệu để trả về frontend
        const formattedSeats = seats.map(seat => ({
            id: `${seat.row}${seat.column}`,
            seatId: seat._id,
            row: seat.row,
            col: seat.column,
            type: seat.type,
            priceFactor: seat.priceFactor,
            status: occupiedSeatIds.includes(seat._id.toString()) ? 'BOOKED' : 'AVAILABLE'
        }));

        res.status(200).json({ 
            success: true, 
            data: {
                seats: formattedSeats,
                occupiedSeats: occupiedSeatIds,
                room: {
                    name: showtime.roomId.name,
                    type: showtime.roomId.roomType,
                    totalSeats: showtime.roomId.totalSeats
                }
            } 
        });
    } catch (error) {
        next(error);
    }
};

// Helper để lấy danh sách Booking ID thành công của suất chiếu
async function getBookedIds(showtimeId) {
    const Booking = require('../models/Booking');
    const bookings = await Booking.find({ 
        showtimeId, 
        status: { $in: ['PAID', 'PENDING'] } 
    }).select('_id');
    return bookings.map(b => b._id);
}
