const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../../src/app');
const { connect, disconnect, clearDatabase } = require('../setup');
const { createUser, createDocument } = require('../factories');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
afterEach(async () => { await clearDatabase(); });

describe('Documents API', () => {
  describe('GET /api/documents', () => {
    it('should return empty list for new user', async () => {
      const { token } = await createUser();
      const res = await request(app).get('/api/documents').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.documents).toHaveLength(0);
      expect(res.body.pagination.total).toBe(0);
    });

    it('should return user documents only', async () => {
      const { user: user1, token: token1 } = await createUser();
      const { user: user2, token: token2 } = await createUser();
      await createDocument(user1._id, { title: 'User1 Doc' });
      await createDocument(user2._id, { title: 'User2 Doc' });

      const res = await request(app).get('/api/documents').set('Authorization', `Bearer ${token1}`);
      expect(res.status).toBe(200);
      expect(res.body.documents).toHaveLength(1);
      expect(res.body.documents[0].title).toBe('User1 Doc');
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/documents');
      expect(res.status).toBe(401);
    });

    it('should support pagination', async () => {
      const { user, token } = await createUser();
      await Promise.all([
        createDocument(user._id, { title: 'Doc 1' }),
        createDocument(user._id, { title: 'Doc 2' }),
        createDocument(user._id, { title: 'Doc 3' })
      ]);
      const res = await request(app)
        .get('/api/documents?page=1&limit=2')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.documents).toHaveLength(2);
      expect(res.body.pagination.total).toBe(3);
      expect(res.body.pagination.pages).toBe(2);
    });
  });

  describe('GET /api/documents/:id', () => {
    it('should return a specific document', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const res = await request(app).get(`/api/documents/${doc._id}`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.document._id).toBe(doc._id.toString());
      expect(res.body.document.extractedText).toBeDefined();
    });

    it('should return 404 for other users document', async () => {
      const { user: user1 } = await createUser();
      const { token: token2 } = await createUser();
      const doc = await createDocument(user1._id);
      const res = await request(app).get(`/api/documents/${doc._id}`).set('Authorization', `Bearer ${token2}`);
      expect(res.status).toBe(404);
    });

    it('should return 404 for invalid ID', async () => {
      const { token } = await createUser();
      const res = await request(app).get('/api/documents/000000000000000000000000').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
    });

    it('should return 400 for malformed ID', async () => {
      const { token } = await createUser();
      const res = await request(app).get('/api/documents/notanid').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/documents/:id', () => {
    it('should delete document and return success message', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const res = await request(app).delete(`/api/documents/${doc._id}`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });

    it('should not allow deleting another users document', async () => {
      const { user: user1 } = await createUser();
      const { token: token2 } = await createUser();
      const doc = await createDocument(user1._id);
      const res = await request(app).delete(`/api/documents/${doc._id}`).set('Authorization', `Bearer ${token2}`);
      expect(res.status).toBe(404);
    });
  });
});
