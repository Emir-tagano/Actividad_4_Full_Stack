const request = require('supertest');
const app = require('../src/app');
const Product = require('../src/models/Product');
const User = require('../src/models/User');
const jwt = require('jsonwebtoken');

jest.mock('../src/models/Product');
jest.mock('../src/models/User');

describe('Product API', () => {
    let token;

    beforeAll(() => {
        token = jwt.sign({ id: 'user123' }, process.env.JWT_SECRET || 'secret');
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/products', () => {
        it('should get all products', async () => {
            Product.find.mockResolvedValue([{ name: 'Product 1' }]);
            User.findById.mockReturnValue({
                select: jest.fn().mockResolvedValue({ _id: 'user123' })
            });

            const res = await request(app)
                .get('/api/products')
                .set('Authorization', `Bearer ${token}`);

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBeTruthy();
            expect(res.body[0].name).toBe('Product 1');
        });

        it('should return 401 if no token provided', async () => {
            const res = await request(app).get('/api/products');
            expect(res.statusCode).toBe(401);
        });
    });

    describe('POST /api/products', () => {
        it('should create a product', async () => {
            const mockProduct = {
                name: 'New Product',
                description: 'Desc',
                price: 100,
                category: 'Cat',
                stock: 10,
                save: jest.fn().mockResolvedValue({ _id: 'prod123', name: 'New Product' })
            };

            // Mongoose constructor mock needs special handling
            Product.mockImplementation(() => mockProduct);
            User.findById.mockReturnValue({
                select: jest.fn().mockResolvedValue({ _id: 'user123' })
            });

            const res = await request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'New Product',
                    description: 'Desc',
                    price: 100,
                    category: 'Cat',
                    stock: 10
                });

            expect(res.statusCode).toBe(201);
            expect(res.body.name).toBe('New Product');
        });
    });
});
