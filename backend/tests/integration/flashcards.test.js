const request = require('supertest');
const app = require('../../src/app');
const { connect, disconnect, clearDatabase } = require('../setup');
const { createUser, createDocument, createFlashcard } = require('../factories');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
afterEach(async () => { await clearDatabase(); });

describe('Flashcards API', () => {
  describe('GET /api/flashcards', () => {
    it('should return all flashcard sets for user', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      await createFlashcard(user._id, doc._id);
      await createFlashcard(user._id, doc._id, { setName: 'Second Set' });

      const res = await request(app).get('/api/flashcards').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.flashcards).toHaveLength(2);
    });

    it('should filter by documentId', async () => {
      const { user, token } = await createUser();
      const doc1 = await createDocument(user._id, { title: 'Doc 1' });
      const doc2 = await createDocument(user._id, { title: 'Doc 2' });
      await createFlashcard(user._id, doc1._id, { setName: 'Set for Doc1' });
      await createFlashcard(user._id, doc2._id, { setName: 'Set for Doc2' });

      const res = await request(app)
        .get(`/api/flashcards?documentId=${doc1._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.flashcards).toHaveLength(1);
      expect(res.body.flashcards[0].setName).toBe('Set for Doc1');
    });

    it('should not show other users flashcards', async () => {
      const { user: user1 } = await createUser();
      const { user: user2, token: token2 } = await createUser();
      const doc = await createDocument(user1._id);
      await createFlashcard(user1._id, doc._id);

      const res = await request(app).get('/api/flashcards').set('Authorization', `Bearer ${token2}`);
      expect(res.body.flashcards).toHaveLength(0);
    });
  });

  describe('GET /api/flashcards/:id', () => {
    it('should return specific flashcard set with all cards', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const fc = await createFlashcard(user._id, doc._id);

      const res = await request(app).get(`/api/flashcards/${fc._id}`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.flashcard.cards).toHaveLength(3);
      expect(res.body.flashcard.document.title).toBe('Test Document');
    });

    it('should return 404 for another users set', async () => {
      const { user: user1 } = await createUser();
      const { token: token2 } = await createUser();
      const doc = await createDocument(user1._id);
      const fc = await createFlashcard(user1._id, doc._id);

      const res = await request(app).get(`/api/flashcards/${fc._id}`).set('Authorization', `Bearer ${token2}`);
      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /api/flashcards/:id/favourite', () => {
    it('should toggle favourite to true', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const fc = await createFlashcard(user._id, doc._id);

      const res = await request(app).patch(`/api/flashcards/${fc._id}/favourite`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.isFavourite).toBe(true);
    });

    it('should toggle favourite back to false', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const fc = await createFlashcard(user._id, doc._id, { isFavourite: true });

      const res = await request(app).patch(`/api/flashcards/${fc._id}/favourite`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.isFavourite).toBe(false);
    });
  });

  describe('PATCH /api/flashcards/:id/review', () => {
    it('should mark a card as reviewed', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const fc = await createFlashcard(user._id, doc._id);

      const res = await request(app)
        .patch(`/api/flashcards/${fc._id}/review`)
        .set('Authorization', `Bearer ${token}`)
        .send({ cardIndex: 0 });
      expect(res.status).toBe(200);
      expect(res.body.card.reviewCount).toBe(1);
      expect(res.body.card.lastReviewed).toBeDefined();
    });

    it('should reject invalid card index', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const fc = await createFlashcard(user._id, doc._id);

      const res = await request(app)
        .patch(`/api/flashcards/${fc._id}/review`)
        .set('Authorization', `Bearer ${token}`)
        .send({ cardIndex: 99 });
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/flashcards/:id', () => {
    it('should delete flashcard set', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const fc = await createFlashcard(user._id, doc._id);

      const res = await request(app).delete(`/api/flashcards/${fc._id}`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);

      const verify = await request(app).get(`/api/flashcards/${fc._id}`).set('Authorization', `Bearer ${token}`);
      expect(verify.status).toBe(404);
    });
  });
});
