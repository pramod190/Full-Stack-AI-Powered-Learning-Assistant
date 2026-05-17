const User = require('../../src/models/User');
const Document = require('../../src/models/Document');
const Flashcard = require('../../src/models/Flashcard');
const Quiz = require('../../src/models/Quiz');
const ChatHistory = require('../../src/models/ChatHistory');
const { generateToken } = require('../../src/utils/jwt');

const createUser = async (overrides = {}) => {
  const user = await User.create({
    name: 'Test User',
    email: `test-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
    password: 'Password123',
    ...overrides
  });
  const token = generateToken(user._id);
  return { user, token };
};

const createDocument = async (userId, overrides = {}) => {
  return Document.create({
    user: userId,
    title: 'Test Document',
    originalName: 'test.pdf',
    filename: `test-${Date.now()}.pdf`,
    filePath: '/tmp/test.pdf',
    fileSize: 102400,
    extractedText: 'This is test content about machine learning and neural networks. ' +
      'Deep learning is a subset of machine learning. ' +
      'Neural networks are inspired by biological neurons. ' +
      'Gradient descent is used to train models. ' +
      'Backpropagation is the algorithm used to compute gradients.',
    pageCount: 5,
    ...overrides
  });
};

const createFlashcard = async (userId, documentId, overrides = {}) => {
  return Flashcard.create({
    user: userId,
    document: documentId,
    setName: 'Test Flashcard Set',
    cards: [
      { question: 'What is machine learning?', answer: 'A subset of AI that learns from data.', difficulty: 'easy' },
      { question: 'What is deep learning?', answer: 'A subset of ML using neural networks.', difficulty: 'medium' },
      { question: 'What is backpropagation?', answer: 'Algorithm to compute gradients for training.', difficulty: 'hard' }
    ],
    ...overrides
  });
};

const createQuiz = async (userId, documentId, overrides = {}) => {
  return Quiz.create({
    user: userId,
    document: documentId,
    title: 'Test Quiz',
    questions: [
      {
        question: 'What is ML?',
        options: ['Machine Learning', 'Manual Learning', 'Mechanical Learning', 'Module Learning'],
        correctAnswer: 0,
        explanation: 'ML stands for Machine Learning',
        topic: 'Basics'
      },
      {
        question: 'What does DL stand for?',
        options: ['Data Loading', 'Deep Learning', 'Dynamic Learning', 'Directed Learning'],
        correctAnswer: 1,
        explanation: 'DL stands for Deep Learning',
        topic: 'Basics'
      }
    ],
    ...overrides
  });
};

module.exports = { createUser, createDocument, createFlashcard, createQuiz };
