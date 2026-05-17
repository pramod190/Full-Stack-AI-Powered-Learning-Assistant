const request = require('supertest');
const app = require('../../src/app');
const { connect, disconnect, clearDatabase } = require('../setup');
const { createUser, createDocument, createFlashcard, createQuiz } = require('../factories');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
afterEach(async () => { await clearDatabase(); });

describe('Dashboard API', () => {
  describe('GET /api/dashboard', () => {
    it('should return zeroed stats for new user', async () => {
      const { token } = await createUser();
      const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.stats.totalDocuments).toBe(0);
      expect(res.body.stats.totalFlashcardSets).toBe(0);
      expect(res.body.stats.totalQuizzes).toBe(0);
    });

    it('should return accurate stats after creating data', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      await createFlashcard(user._id, doc._id);
      await createFlashcard(user._id, doc._id, { setName: 'Another set' });
      await createQuiz(user._id, doc._id);

      const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.stats.totalDocuments).toBe(1);
      expect(res.body.stats.totalFlashcardSets).toBe(2);
      expect(res.body.stats.totalQuizzes).toBe(1);
      expect(res.body.stats.totalFlashcards).toBe(6); // 2 sets × 3 cards
    });

    it('should return recent activity', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      await createFlashcard(user._id, doc._id);

      const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${token}`);
      expect(res.body.recentActivity.documents).toHaveLength(1);
      expect(res.body.recentActivity.flashcards).toHaveLength(1);
    });

    it('should only return current users data in stats', async () => {
      const { user: user1 } = await createUser();
      const { user: user2, token: token2 } = await createUser();
      const doc1 = await createDocument(user1._id);
      const doc2 = await createDocument(user2._id);
      await createFlashcard(user1._id, doc1._id);

      const res = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${token2}`);
      expect(res.body.stats.totalDocuments).toBe(1);
      expect(res.body.stats.totalFlashcardSets).toBe(0);
    });

    it('should return 401 without authentication', async () => {
      const res = await request(app).get('/api/dashboard');
      expect(res.status).toBe(401);
    });
  });
});
