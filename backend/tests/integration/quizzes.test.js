const request = require('supertest');
const app = require('../../src/app');
const { connect, disconnect, clearDatabase } = require('../setup');
const { createUser, createDocument, createQuiz } = require('../factories');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
afterEach(async () => { await clearDatabase(); });

describe('Quizzes API', () => {
  describe('GET /api/quizzes', () => {
    it('should return all quizzes for user', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      await createQuiz(user._id, doc._id);
      await createQuiz(user._id, doc._id, { title: 'Quiz 2' });

      const res = await request(app).get('/api/quizzes').set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.quizzes).toHaveLength(2);
    });

    it('should filter by documentId', async () => {
      const { user, token } = await createUser();
      const doc1 = await createDocument(user._id, { title: 'Doc A' });
      const doc2 = await createDocument(user._id, { title: 'Doc B' });
      await createQuiz(user._id, doc1._id, { title: 'Quiz for A' });
      await createQuiz(user._id, doc2._id, { title: 'Quiz for B' });

      const res = await request(app)
        .get(`/api/quizzes?documentId=${doc1._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.body.quizzes).toHaveLength(1);
      expect(res.body.quizzes[0].title).toBe('Quiz for A');
    });
  });

  describe('POST /api/quizzes/:id/submit', () => {
    it('should score and save quiz correctly (all correct)', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);

      const answers = [
        { questionIndex: 0, selectedOption: 0 }, // correct
        { questionIndex: 1, selectedOption: 1 }  // correct
      ];

      const res = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers, timeTaken: 120 });

      expect(res.status).toBe(200);
      expect(res.body.result.score).toBe(100);
      expect(res.body.result.correctAnswers).toBe(2);
      expect(res.body.result.grade).toBe('A');
    });

    it('should score partially correct quiz', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);

      const answers = [
        { questionIndex: 0, selectedOption: 0 }, // correct
        { questionIndex: 1, selectedOption: 0 }  // wrong
      ];

      const res = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers });

      expect(res.status).toBe(200);
      expect(res.body.result.score).toBe(50);
      expect(res.body.result.correctAnswers).toBe(1);
    });

    it('should reject double submission', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);
      const answers = [{ questionIndex: 0, selectedOption: 0 }, { questionIndex: 1, selectedOption: 1 }];

      await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers });

      const res = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already submitted/i);
    });

    it('should reject empty answers array', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);

      const res = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers: [] });

      expect(res.status).toBe(400);
    });

    it('should reject invalid selectedOption value', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);

      const res = await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers: [{ questionIndex: 0, selectedOption: 5 }] });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/quizzes/:id/results', () => {
    it('should return results after submission', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);
      const answers = [{ questionIndex: 0, selectedOption: 0 }, { questionIndex: 1, selectedOption: 1 }];

      await request(app)
        .post(`/api/quizzes/${quiz._id}/submit`)
        .set('Authorization', `Bearer ${token}`)
        .send({ answers });

      const res = await request(app)
        .get(`/api/quizzes/${quiz._id}/results`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.quiz.isCompleted).toBe(true);
      expect(res.body.quiz.score).toBe(100);
      expect(res.body.quiz.grade).toBe('A');
    });

    it('should return 400 for incomplete quiz', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);

      const res = await request(app)
        .get(`/api/quizzes/${quiz._id}/results`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/not yet submitted/i);
    });
  });

  describe('DELETE /api/quizzes/:id', () => {
    it('should delete quiz', async () => {
      const { user, token } = await createUser();
      const doc = await createDocument(user._id);
      const quiz = await createQuiz(user._id, doc._id);

      const res = await request(app).delete(`/api/quizzes/${quiz._id}`).set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
    });

    it('should return 404 for other users quiz', async () => {
      const { user: user1 } = await createUser();
      const { token: token2 } = await createUser();
      const doc = await createDocument(user1._id);
      const quiz = await createQuiz(user1._id, doc._id);

      const res = await request(app).delete(`/api/quizzes/${quiz._id}`).set('Authorization', `Bearer ${token2}`);
      expect(res.status).toBe(404);
    });
  });
});
