const socketio = require('socket.io');

let io;

const initSocket = (server) => {
    io = socketio(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket) => {
        console.log(`🔌 New client connected: ${socket.id}`);

        // Lắng nghe sự kiện người dùng vào xem một suất chiếu
        socket.on('join_showtime', (showtimeId) => {
            socket.join(showtimeId);
            console.log(`👤 User joined showtime room: ${showtimeId}`);
        });

        // Xử lý khóa ghế tạm thời (Seat Locking)
        socket.on('lock_seat', (data) => {
            const { showtimeId, seatId, userId } = data;
            // Broadcast trạng thái ghế bị khóa cho tất cả mọi người trong phòng
            socket.to(showtimeId).emit('seat_locked', { seatId, userId });
            console.log(`💺 Seat ${seatId} locked in showtime ${showtimeId}`);
        });

        // Xử lý mở khóa ghế (nếu người dùng bỏ chọn)
        socket.on('unlock_seat', (data) => {
            const { showtimeId, seatId } = data;
            socket.to(showtimeId).emit('seat_unlocked', { seatId });
            console.log(`🔓 Seat ${seatId} unlocked in showtime ${showtimeId}`);
        });

        socket.on('disconnect', () => {
            console.log('❌ Client disconnected');
        });
    });

    return io;
};

const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized!');
    }
    return io;
};

module.exports = { initSocket, getIO };
