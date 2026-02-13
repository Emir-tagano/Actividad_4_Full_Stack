const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const jwt = require('jsonwebtoken');

jest.mock('../src/models/User');

describe('Auth API', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            User.findOne.mockResolvedValue(null);
            User.create.mockResolvedValue({
                _id: '123',
                name: 'Test User',
                email: 'test@test.com',
            });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@test.com',
                    password: 'password123',
                });

            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('token');
            expect(res.body.name).toBe('Test User');
        });

        it('should return 400 if user exists', async () => {
            User.findOne.mockResolvedValue({ email: 'test@test.com' });

            const res = await request(app)
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: 'test@test.com',
                    password: 'password123',
                });

            expect(res.statusCode).toBe(400);
            expect(res.body.message).toBe('El usuario ya existe');
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login user and return token', async () => {
            const mockUser = {
                _id: '123',
                name: 'Test User',
                email: 'test@test.com',
                matchPassword: jest.fn().mockResolvedValue(true),
            };
            User.findOne.mockResolvedValue(mockUser);

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'test@test.com',
                    password: 'password123',
                });

            expect(res.statusCode).toBe(200);
            expect(res.body).toHaveProperty('token');
        });

        it('should return 401 for invalid credentials', async () => {
            User.findOne.mockResolvedValue(null);

            const res = await request(app)
                .post('/api/auth/login')
                .send({
                    email: 'wrong@test.com',
                    password: 'wrongpassword',
                });

            expect(res.statusCode).toBe(401);
        });
    });
});
