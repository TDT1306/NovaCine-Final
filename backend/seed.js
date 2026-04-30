const mongoose = require('mongoose');
const Movie = require('./src/models/Movie');
const Cinema = require('./src/models/Cinema');
const Room = require('./src/models/Room');
const Showtime = require('./src/models/Showtime');
require('dotenv').config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/novacine');
        console.log('🌱 Seeding data...');

        // Clear existing data
        await Movie.deleteMany();
        await Cinema.deleteMany();
        await Room.deleteMany();
        await Showtime.deleteMany();

        // 1. Create Movies
        const movies = await Movie.insertMany([
            {
                title: 'Dune: Part Two',
                description: 'Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
                duration: 166,
                rating: 9.0,
                status: 'SHOWING',
                genre: ['Action', 'Adventure', 'Sci-Fi'],
                thumb_url: 'https://image.tmdb.org/t/p/w500/8uVKfR6Vo09uUvAlvSba0spQ0no.jpg'
            },
            {
                title: 'Kung Fu Panda 4',
                description: 'After Po is tapped to become the Spiritual Leader of the Valley of Peace, he needs to find and train a new Dragon Warrior.',
                duration: 94,
                rating: 7.1,
                status: 'SHOWING',
                genre: ['Animation', 'Action', 'Adventure'],
                thumb_url: 'https://image.tmdb.org/t/p/w500/kDp1vUBiRSTisznYpU3c3elPwwK.jpg'
            },
            {
                title: 'Godzilla x Kong: The New Empire',
                description: 'Two ancient titans, Godzilla and Kong, clash in an epic battle as humans unravel their intertwined origins.',
                duration: 115,
                rating: 6.7,
                status: 'SHOWING',
                genre: ['Action', 'Sci-Fi', 'Adventure'],
                thumb_url: 'https://image.tmdb.org/t/p/w500/z1p3uR46S6kz97j7vBKSNzdznOn.jpg'
            }
        ]);

        // 2. Create Cinemas across Vietnam
        const cinemasData = [
            // Hà Nội
            { name: 'NovaCine Giải Phóng', address: '12 Giải Phóng, Hai Bà Trưng, Hà Nội', location: 'Hà Nội', coordinates: { lat: 21.0024, lng: 105.8436 }, image: 'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?q=80&w=1000', basePrice: 110000 },
            { name: 'NovaCine Cầu Giấy', address: '241 Xuân Thủy, Cầu Giấy, Hà Nội', location: 'Hà Nội', coordinates: { lat: 21.0362, lng: 105.7905 }, image: 'https://images.unsplash.com/photo-1517604401157-538e95843c39?q=80&w=1000', basePrice: 105000 },
            { name: 'NovaCine Hồ Gươm', address: '5 Lê Thái Tổ, Hoàn Kiếm, Hà Nội', location: 'Hà Nội', coordinates: { lat: 21.0285, lng: 105.8522 }, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000', basePrice: 130000 },
            
            // TP. Hồ Chí Minh
            { name: 'NovaCine Bến Thành', address: 'Quận 1, TP. Hồ Chí Minh', location: 'TP. HCM', coordinates: { lat: 10.7719, lng: 106.6983 }, image: 'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?q=80&w=1000', basePrice: 125000 },
            { name: 'NovaCine Landmark 81', address: 'Vinhomes Central Park, Bình Thạnh, TP. HCM', location: 'TP. HCM', coordinates: { lat: 10.7947, lng: 106.7218 }, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000', basePrice: 150000 },
            { name: 'NovaCine VivoCity', address: '1058 Nguyễn Văn Linh, Quận 7, TP. HCM', location: 'TP. HCM', coordinates: { lat: 10.7297, lng: 106.7077 }, image: 'https://images.unsplash.com/photo-1517604401157-538e95843c39?q=80&w=1000', basePrice: 135000 },

            // Khánh Hòa (Nha Trang)
            { name: 'NovaCine Nha Trang Center', address: '20 Trần Phú, Lộc Thọ, Nha Trang, Khánh Hòa', location: 'Khánh Hòa', coordinates: { lat: 12.2435, lng: 109.1963 }, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000', basePrice: 95000 },
            { name: 'NovaCine Thái Nguyên - Nha Trang', address: '60 Thái Nguyên, Phương Sài, Nha Trang, Khánh Hòa', location: 'Khánh Hòa', coordinates: { lat: 12.2472, lng: 109.1865 }, image: 'https://images.unsplash.com/photo-1517604401157-538e95843c39?q=80&w=1000', basePrice: 85000 },
            { name: 'NovaCine Vĩnh Điềm Trung', address: 'KĐT Vĩnh Điềm Trung, Vĩnh Hiệp, Nha Trang', location: 'Khánh Hòa', coordinates: { lat: 12.2458, lng: 109.1672 }, image: 'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?q=80&w=1000', basePrice: 80000 },
            { name: 'NovaCine Cam Ranh', address: 'Hùng Vương, Cam Lộc, Cam Ranh, Khánh Hòa', location: 'Khánh Hòa', coordinates: { lat: 11.9161, lng: 109.1485 }, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000', basePrice: 75000 },

            // Đà Nẵng
            { name: 'NovaCine Đà Nẵng Riverside', address: 'Trần Hưng Đạo, Sơn Trà, Đà Nẵng', location: 'Đà Nẵng', coordinates: { lat: 16.0667, lng: 108.2234 }, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1000', basePrice: 100000 },
            { name: 'NovaCine Helio Center', address: '2/9, Hòa Cường Bắc, Hải Châu, Đà Nẵng', location: 'Đà Nẵng', coordinates: { lat: 16.0375, lng: 108.2252 }, image: 'https://images.unsplash.com/photo-1517604401157-538e95843c39?q=80&w=1000', basePrice: 90000 }
        ];

        const createdCinemas = await Cinema.insertMany(cinemasData);

        // 3. Create Rooms and Showtimes for each cinema
        for (const cinema of createdCinemas) {
            const room = await Room.create({
                cinemaId: cinema._id,
                name: 'Cinema 01',
                roomType: '2D',
                totalSeats: 100
            });

            // Add showtimes for each movie in this cinema
            for (const movie of movies) {
                const hours = [10, 14, 18, 21];
                for (const hour of hours) {
                    const startTime = new Date();
                    startTime.setHours(hour, 0, 0, 0);
                    const endTime = new Date(startTime.getTime() + movie.duration * 60000);

                    await Showtime.create({
                        movieId: movie._id,
                        roomId: room._id,
                        startTime,
                        endTime,
                        format: '2D',
                        basePrice: cinema.basePrice
                    });
                }
            }
        }

        console.log('✅ Seeding completed!');
        process.exit();
    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seedData();
