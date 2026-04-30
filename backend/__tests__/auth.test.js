/**
 * Tests cho Auth Routes: POST /api/auth/register và /api/auth/login
 * Sử dụng supertest + jest, mock mongoose để không cần DB thật khi test
 */
const request = require('supertest');

// Mock mongoose trước khi import app
jest.mock('mongoose', () => {
    const actual = jest.requireActual('mongoose');
    return {
        ...actual,
        connect: jest.fn().mockResolvedValue(true),
        connection: { on: jest.fn(), once: jest.fn() },
    };
});

// Mock AccessLog để không lưu log trong test
jest.mock('../models/AccessLog', () => {
    return jest.fn().mockImplementation(() => ({
        save: jest.fn().mockResolvedValue(true),
    }));
});

// Mock User model
const mockUserSave = jest.fn().mockResolvedValue(true);
jest.mock('../models/User', () => {
    const UserMock = jest.fn().mockImplementation((data) => ({
        ...data,
        _id: 'mock_user_id_123',
        save: mockUserSave,
    }));
    UserMock.findOne = jest.fn();
    return UserMock;
});

process.env.JWT_SECRET = 'test_jwt_secret_for_testing';
process.env.MONGODB_URI = 'mongodb://mock';

const app = require('../server');
const User = require('../models/User');

// ─── Register Tests ───────────────────────────────────────────────────────────
describe('POST /api/auth/register', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('✅ Đăng ký thành công với thông tin hợp lệ', async () => {
        User.findOne.mockResolvedValue(null); // User chưa tồn tại

        const res = await request(app).post('/api/auth/register').send({
            username: 'testuser',
            password: 'password123',
        });

        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.message).toContain('thành công');
    });

    test('❌ Trả về 409 nếu username đã tồn tại', async () => {
        User.findOne.mockResolvedValue({ username: 'existinguser' });

        const res = await request(app).post('/api/auth/register').send({
            username: 'existinguser',
            password: 'password123',
        });

        expect(res.statusCode).toBe(409);
        expect(res.body.success).toBe(false);
    });

    test('❌ Trả về 400 nếu username quá ngắn (< 3 ký tự)', async () => {
        const res = await request(app).post('/api/auth/register').send({
            username: 'ab',
            password: 'password123',
        });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('❌ Trả về 400 nếu password quá ngắn (< 6 ký tự)', async () => {
        const res = await request(app).post('/api/auth/register').send({
            username: 'validuser',
            password: '123',
        });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('❌ Trả về 400 nếu username có ký tự đặc biệt không hợp lệ', async () => {
        const res = await request(app).post('/api/auth/register').send({
            username: 'user@hack!',
            password: 'password123',
        });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });
});

// ─── Login Tests ──────────────────────────────────────────────────────────────
describe('POST /api/auth/login', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('✅ Đăng nhập thành công và trả về token', async () => {
        const bcrypt = require('bcryptjs');
        const hashedPwd = await bcrypt.hash('correctpassword', 10);

        User.findOne.mockResolvedValue({
            _id: 'mock_id',
            username: 'testuser',
            password: hashedPwd,
            role: 'user',
        });

        const res = await request(app).post('/api/auth/login').send({
            username: 'testuser',
            password: 'correctpassword',
        });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.token).toBeDefined();
        expect(res.body.user.username).toBe('testuser');
    });

    test('❌ Trả về 401 nếu user không tồn tại', async () => {
        User.findOne.mockResolvedValue(null);

        const res = await request(app).post('/api/auth/login').send({
            username: 'nonexistent',
            password: 'anypassword',
        });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test('❌ Trả về 401 nếu mật khẩu sai', async () => {
        const bcrypt = require('bcryptjs');
        const hashedPwd = await bcrypt.hash('correctpassword', 10);

        User.findOne.mockResolvedValue({
            _id: 'mock_id',
            username: 'testuser',
            password: hashedPwd,
            role: 'user',
        });

        const res = await request(app).post('/api/auth/login').send({
            username: 'testuser',
            password: 'wrongpassword',
        });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });

    test('❌ Trả về 400 nếu thiếu username hoặc password', async () => {
        const res = await request(app).post('/api/auth/login').send({
            username: '',
            password: '',
        });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });
});
