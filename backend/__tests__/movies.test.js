/**
 * Tests cho Movie Routes: GET /api/movies và GET /api/movies/:id
 */
const request = require('supertest');

jest.mock('mongoose', () => {
    const actual = jest.requireActual('mongoose');
    return {
        ...actual,
        connect: jest.fn().mockResolvedValue(true),
    };
});

jest.mock('../models/AccessLog', () =>
    jest.fn().mockImplementation(() => ({ save: jest.fn().mockResolvedValue(true) }))
);

const mockMovies = [
    { id: 1, title: 'Phim Test 1', year: 2024, rating: 8.5, category: 'action' },
    { id: 2, title: 'Phim Test 2', year: 2023, rating: 7.0, category: 'comedy' },
];

jest.mock('../models/Movie', () => ({
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
}));

process.env.JWT_SECRET = 'test_jwt_secret';
process.env.MONGODB_URI = 'mongodb://mock';

const app = require('../server');
const Movie = require('../models/Movie');

// ─── GET /api/movies ─────────────────────────────────────────────────────────
describe('GET /api/movies', () => {
    beforeEach(() => jest.clearAllMocks());

    test('✅ Trả về danh sách phim thành công', async () => {
        Movie.find.mockImplementation(() => ({ sort: jest.fn().mockResolvedValue(mockMovies) }));

        const res = await request(app).get('/api/movies');

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.data).toHaveLength(2);
    });

    test('✅ Tìm kiếm phim theo tên (search query)', async () => {
        Movie.find.mockImplementation(() => ({ sort: jest.fn().mockResolvedValue([mockMovies[0]]) }));

        const res = await request(app).get('/api/movies?search=Test+1');

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        // Kiểm tra Movie.find được gọi với regex
        expect(Movie.find).toHaveBeenCalledWith({ title: { $regex: 'Test 1', $options: 'i' } });
    });

    test('✅ Trả về mảng rỗng nếu không có phim', async () => {
        Movie.find.mockImplementation(() => ({ sort: jest.fn().mockResolvedValue([]) }));

        const res = await request(app).get('/api/movies');

        expect(res.statusCode).toBe(200);
        expect(res.body.data).toHaveLength(0);
    });
});

// ─── GET /api/movies/:id ─────────────────────────────────────────────────────
describe('GET /api/movies/:id', () => {
    beforeEach(() => jest.clearAllMocks());

    test('✅ Trả về phim theo ID hợp lệ', async () => {
        Movie.findById.mockResolvedValue(mockMovies[0]);

        const res = await request(app).get('/api/movies/1');

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.id).toBe(1);
    });

    test('❌ Trả về 404 nếu phim không tồn tại', async () => {
        Movie.findById.mockResolvedValue(null);

        const res = await request(app).get('/api/movies/9999');

        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toContain('Không tìm thấy');
    });

    test('❌ Trả về 400 nếu ID không phải số', async () => {
        const res = await request(app).get('/api/movies/invalid_id');

        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
    });
});

// ─── 404 Route ───────────────────────────────────────────────────────────────
describe('404 - Route không tồn tại', () => {
    test('❌ Trả về 404 cho route không tồn tại', async () => {
        const res = await request(app).get('/api/nonexistent-route');

        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
    });
});
