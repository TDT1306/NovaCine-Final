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

        // --- Seat Booking Events ---
        socket.on('join_showtime', (showtimeId) => {
            socket.join(showtimeId);
        });

        socket.on('lock_seat', (data) => {
            const { showtimeId, seatId, userId } = data;
            socket.to(showtimeId).emit('seat_locked', { seatId, userId });
        });

        socket.on('unlock_seat', (data) => {
            const { showtimeId, seatId } = data;
            socket.to(showtimeId).emit('seat_unlocked', { seatId });
        });

        // --- Cinema Live Chat & Watch Together ---
        socket.on('join_movie', ({ movieSlug, username }) => {
            socket.join(`movie_${movieSlug}`);
            // Thông báo có người mới vào xem
            io.to(`movie_${movieSlug}`).emit('user_count', io.sockets.adapter.rooms.get(`movie_${movieSlug}`)?.size || 0);
            console.log(`🎬 ${username} is watching ${movieSlug}`);
        });

        socket.on('send_chat', (data) => {
            const { movieSlug, message, username, avatar } = data;
            const chatMsg = {
                id: Date.now(),
                username: username || 'Khán giả ẩn danh',
                message,
                avatar,
                time: new Date()
            };
            // Gửi cho tất cả mọi người đang xem cùng phim đó
            io.to(`movie_${movieSlug}`).emit('new_chat', chatMsg);
        });

        socket.on('leave_movie', (movieSlug) => {
            socket.leave(`movie_${movieSlug}`);
            io.to(`movie_${movieSlug}`).emit('user_count', io.sockets.adapter.rooms.get(`movie_${movieSlug}`)?.size || 0);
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
