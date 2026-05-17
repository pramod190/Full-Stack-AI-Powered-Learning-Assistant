const request = require('supertest');
const app = require('../../src/app');
const { connect, disconnect, clearDatabase } = require('../setup');
const { createUser } = require('../factories');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
afterEach(async () => { await clearDatabase(); });

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    const validPayload = {
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Password123'
    };

    it('should register a new user and return token', async () => {
      const res = await request(app).post('/api/auth/register').send(validPayload);
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe(validPayload.email);
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should reject duplicate email', async () => {
      await request(app).post('/api/auth/register').send(validPayload);
      const res = await request(app).post('/api/auth/register').send(validPayload);
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/already/i);
    });

    it('should reject weak password (no uppercase)', async () => {
      const res = await request(app).post('/api/auth/register').send({ ...validPayload, password: 'password123' });
      expect(res.status).toBe(400);
    });

    it('should reject weak password (too short)', async () => {
      const res = await request(app).post('/api/auth/register').send({ ...validPayload, password: 'Pass1' });
      expect(res.status).toBe(400);
    });

    it('should reject invalid email format', async () => {
      const res = await request(app).post('/api/auth/register').send({ ...validPayload, email: 'notanemail' });
      expect(res.status).toBe(400);
    });

    it('should reject missing name', async () => {
      const { name, ...noName } = validPayload;
      const res = await request(app).post('/api/auth/register').send(noName);
      expect(res.status).toBe(400);
    });

    it('should reject name less than 2 chars', async () => {
      const res = await request(app).post('/api/auth/register').send({ ...validPayload, name: 'J' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Test User', email: 'test@example.com', password: 'Password123'
      });
    });

    it('should login with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'test@example.com', password: 'Password123' });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe('test@example.com');
    });

    it('should reject wrong password', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'test@example.com', password: 'WrongPass123' });
      expect(res.status).toBe(401);
      expect(res.body.error).toMatch(/invalid/i);
    });

    it('should reject non-existent email', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'Password123' });
      expect(res.status).toBe(401);
    });

    it('should reject missing password field', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'test@example.com' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/auth/profile', () => {
    it('should return profile for authenticated user', async () => {
      const { token, user } = await createUser();
      const res = await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.user._id).toBe(user._id.toString());
      expect(res.body.user).not.toHaveProperty('password');
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.status).toBe(401);
    });

    it('should return 401 with invalid token', async () => {
      const res = await request(app).get('/api/auth/profile').set('Authorization', 'Bearer invalidtoken');
      expect(res.status).toBe(401);
    });

    it('should return 401 with malformed auth header', async () => {
      const res = await request(app).get('/api/auth/profile').set('Authorization', 'notbearer token');
      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/auth/password', () => {
    it('should update password with correct current password', async () => {
      const { token } = await createUser({ email: 'pw@example.com', password: 'OldPass123' });
      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'OldPass123', newPassword: 'NewPass456' });
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('token');
    });

    it('should reject incorrect current password', async () => {
      const { token } = await createUser();
      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'WrongOld123', newPassword: 'NewPass456' });
      expect(res.status).toBe(400);
    });

    it('should reject weak new password', async () => {
      const { token } = await createUser();
      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({ currentPassword: 'Password123', newPassword: 'weak' });
      expect(res.status).toBe(400);
    });
  });
});
