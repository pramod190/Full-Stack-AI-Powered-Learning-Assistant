const { connect, disconnect, clearDatabase } = require('../setup');
const User = require('../../src/models/User');
const Document = require('../../src/models/Document');
const Flashcard = require('../../src/models/Flashcard');
const Quiz = require('../../src/models/Quiz');
const { generateToken, verifyToken } = require('../../src/utils/jwt');
const { truncateForAI } = require('../../src/utils/pdfParser');

beforeAll(async () => { await connect(); });
afterAll(async () => { await disconnect(); });
afterEach(async () => { await clearDatabase(); });

describe('User Model', () => {
  it('should hash password before saving', async () => {
    const user = await User.create({
      name: 'John', email: 'john@test.com', password: 'Password123'
    });
    const withPw = await User.findById(user._id).select('+password');
    expect(withPw.password).not.toBe('Password123');
    expect(withPw.password).toMatch(/^\$2[aby]\$/);
  });

  it('should compare passwords correctly', async () => {
    const user = await User.create({
      name: 'Jane', email: 'jane@test.com', password: 'Password123'
    });
    const withPw = await User.findById(user._id).select('+password');
    expect(await withPw.comparePassword('Password123')).toBe(true);
    expect(await withPw.comparePassword('WrongPassword')).toBe(false);
  });

  it('should exclude password from toJSON output', async () => {
    const user = await User.create({
      name: 'Bob', email: 'bob@test.com', password: 'Password123'
    });
    const json = user.toJSON();
    expect(json).not.toHaveProperty('password');
  });

  it('should reject duplicate email', async () => {
    await User.create({ name: 'A', email: 'dup@test.com', password: 'Password123' });
    await expect(
      User.create({ name: 'B', email: 'dup@test.com', password: 'Password123' })
    ).rejects.toThrow();
  });

  it('should reject invalid email format', async () => {
    await expect(
      User.create({ name: 'C', email: 'notanemail', password: 'Password123' })
    ).rejects.toThrow(/valid email/i);
  });
});

describe('Document Model', () => {
  let userId;
  beforeEach(async () => {
    const user = await User.create({ name: 'Test', email: `t${Date.now()}@test.com`, password: 'Password123' });
    userId = user._id;
  });

  it('should calculate fileSizeFormatted virtual', async () => {
    const doc = await Document.create({
      user: userId, title: 'Test', originalName: 'test.pdf',
      filename: `f${Date.now()}.pdf`, filePath: '/tmp/test.pdf',
      fileSize: 1536000 // ~1.5MB
    });
    expect(doc.fileSizeFormatted).toBe('1.5 MB');
  });

  it('should set timestamps automatically', async () => {
    const doc = await Document.create({
      user: userId, title: 'Test', originalName: 'test.pdf',
      filename: `f${Date.now()}.pdf`, filePath: '/tmp/test.pdf', fileSize: 1024
    });
    expect(doc.createdAt).toBeInstanceOf(Date);
    expect(doc.updatedAt).toBeInstanceOf(Date);
  });
});

describe('Flashcard Model', () => {
  let userId, docId;
  beforeEach(async () => {
    const user = await User.create({ name: 'Test', email: `t${Date.now()}@test.com`, password: 'Password123' });
    userId = user._id;
    const doc = await Document.create({
      user: userId, title: 'Test', originalName: 'test.pdf',
      filename: `f${Date.now()}.pdf`, filePath: '/tmp/test.pdf', fileSize: 1024
    });
    docId = doc._id;
  });

  it('should auto-calculate totalCards', async () => {
    const fc = await Flashcard.create({
      user: userId, document: docId, setName: 'Test Set',
      cards: [
        { question: 'Q1', answer: 'A1' },
        { question: 'Q2', answer: 'A2' },
        { question: 'Q3', answer: 'A3' }
      ]
    });
    expect(fc.totalCards).toBe(3);
  });

  it('should default isFavourite to false', async () => {
    const fc = await Flashcard.create({
      user: userId, document: docId, setName: 'Test Set',
      cards: [{ question: 'Q', answer: 'A' }]
    });
    expect(fc.isFavourite).toBe(false);
  });
});

describe('Quiz Model', () => {
  let userId, docId;
  beforeEach(async () => {
    const user = await User.create({ name: 'Test', email: `t${Date.now()}@test.com`, password: 'Password123' });
    userId = user._id;
    const doc = await Document.create({
      user: userId, title: 'Test', originalName: 'test.pdf',
      filename: `f${Date.now()}.pdf`, filePath: '/tmp/test.pdf', fileSize: 1024
    });
    docId = doc._id;
  });

  const makeQuiz = async (score) => {
    const q = await Quiz.create({
      user: userId, document: docId, title: 'Test Quiz',
      questions: [{ question: 'Q?', options: ['A','B','C','D'], correctAnswer: 0, explanation: 'A is right', topic: 'T' }],
      isCompleted: true, score
    });
    return q;
  };

  it('should return grade A for score >= 90', async () => {
    const q = await makeQuiz(95);
    expect(q.grade).toBe('A');
  });

  it('should return grade B for score 80-89', async () => {
    const q = await makeQuiz(85);
    expect(q.grade).toBe('B');
  });

  it('should return grade F for score < 60', async () => {
    const q = await makeQuiz(45);
    expect(q.grade).toBe('F');
  });

  it('should return null grade if not completed', async () => {
    const q = await Quiz.create({
      user: userId, document: docId, title: 'Test Quiz',
      questions: [{ question: 'Q?', options: ['A','B','C','D'], correctAnswer: 0, explanation: 'X', topic: 'T' }]
    });
    expect(q.grade).toBeNull();
  });
});

describe('JWT Utility', () => {
  it('should generate and verify a valid token', () => {
    const token = generateToken('507f1f77bcf86cd799439011');
    const decoded = verifyToken(token);
    expect(decoded.id).toBe('507f1f77bcf86cd799439011');
  });

  it('should throw on invalid token', () => {
    expect(() => verifyToken('invalid.token.here')).toThrow();
  });

  it('should throw on tampered token', () => {
    const token = generateToken('someuserId');
    const parts = token.split('.');
    parts[1] = Buffer.from(JSON.stringify({ id: 'hacker' })).toString('base64');
    expect(() => verifyToken(parts.join('.'))).toThrow();
  });
});

describe('PDF Parser Utility', () => {
  it('should not truncate text under limit', () => {
    const text = 'Short text';
    expect(truncateForAI(text, 100)).toBe('Short text');
  });

  it('should truncate text over limit', () => {
    const text = 'a'.repeat(1000);
    const result = truncateForAI(text, 100);
    expect(result.length).toBeLessThan(200);
    expect(result).toContain('[Document truncated');
  });

  it('should handle empty string', () => {
    expect(truncateForAI('')).toBe('');
  });

  it('should handle null/undefined', () => {
    expect(truncateForAI(null)).toBeFalsy();
  });
});
