const Movie = require('../../models/Movie');
const Room = require('../models/Room');
const Showtime = require('../models/Showtime');

/**
 * Dịch vụ tự động xếp lịch chiếu thông minh
 */
class ScheduleService {
    constructor() {
        this.GAP_TIME = 20; // 20 phút dọn phòng
        this.GOLDEN_HOUR_START = 18; // 6h tối
        this.GOLDEN_HOUR_END = 22;   // 10h tối
    }

    /**
     * Tự động tạo lịch chiếu cho một ngày cụ thể
     * @param {Date} date Ngày muốn xếp lịch
     */
    async generateDailySchedule(date) {
        console.log(`📅 Đang tự động xếp lịch cho ngày: ${date.toLocaleDateString()}`);

        const movies = await Movie.find({ status: 'SHOWING' }).sort({ rating: -1 });
        const rooms = await Room.find();

        const createdShowtimes = [];

        for (const room of rooms) {
            // Bắt đầu ngày làm việc từ 8h sáng
            let currentTime = new Date(date);
            currentTime.setHours(8, 0, 0, 0);

            // Kết thúc ngày lúc 11h30 đêm
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 30, 0, 0);

            while (currentTime < endOfDay) {
                const selectedMovie = this.pickMovieForSlot(movies, currentTime.getHours());
                
                if (!selectedMovie) break;

                const startTime = new Date(currentTime);
                const endTime = new Date(startTime.getTime() + selectedMovie.duration * 60000);

                // Kiểm tra xem giờ kết thúc có vượt quá giờ đóng cửa không
                if (endTime > endOfDay) break;

                // Lưu vào database
                const showtime = await Showtime.create({
                    movieId: selectedMovie._id,
                    roomId: room._id,
                    startTime,
                    endTime,
                    format: room.roomType,
                    basePrice: this.calculateBasePrice(currentTime.getHours())
                });

                createdShowtimes.push(showtime);

                // Giờ bắt đầu tiếp theo = Giờ kết thúc phim cũ + Gap time dọn phòng
                currentTime = new Date(endTime.getTime() + this.GAP_TIME * 60000);
            }
        }

        return createdShowtimes;
    }

    /**
     * Chọn phim dựa trên khung giờ
     */
    pickMovieForSlot(movies, hour) {
        if (movies.length === 0) return null;

        // Nếu là giờ vàng, ưu tiên phim rating cao (top 30%)
        if (hour >= this.GOLDEN_HOUR_START && hour <= this.GOLDEN_HOUR_END) {
            const hotMovies = movies.filter(m => m.rating >= 8.5);
            return hotMovies.length > 0 
                ? hotMovies[Math.floor(Math.random() * hotMovies.length)] 
                : movies[0];
        }

        // Khung giờ thường, chọn ngẫu nhiên trong danh sách
        return movies[Math.floor(Math.random() * movies.length)];
    }

    /**
     * Tính giá vé cơ bản dựa trên khung giờ
     */
    calculateBasePrice(hour) {
        if (hour >= this.GOLDEN_HOUR_START && hour <= this.GOLDEN_HOUR_END) {
            return 120000; // Giá giờ vàng
        }
        return 85000; // Giá giờ thường
    }
}

module.exports = new ScheduleService();
