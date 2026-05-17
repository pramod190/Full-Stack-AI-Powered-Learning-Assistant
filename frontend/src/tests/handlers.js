import { http, HttpResponse } from 'msw';

const BASE = '/api';

// ── Mock Data ────────────────────────────────────────────────────────────────
export const mockUser = {
  _id: 'user123',
  name: 'Test User',
  email: 'test@example.com',
  createdAt: new Date().toISOString()
};

export const mockDocument = {
  _id: 'doc123',
  user: 'user123',
  title: 'Machine Learning Basics',
  originalName: 'ml-basics.pdf',
  filename: 'ml-basics-123.pdf',
  fileSize: 1048576,
  fileSizeFormatted: '1.0 MB',
  pageCount: 12,
  flashcardCount: 1,
  quizCount: 1,
  extractedText: 'This document covers machine learning fundamentals...',
  summary: null,
  createdAt: new Date().toISOString()
};

export const mockFlashcard = {
  _id: 'fc123',
  user: 'user123',
  document: { _id: 'doc123', title: 'Machine Learning Basics' },
  setName: 'ML Fundamentals',
  cards: [
    { question: 'What is ML?', answer: 'Machine Learning is...', difficulty: 'easy', reviewCount: 0 },
    { question: 'What is DL?', answer: 'Deep Learning is...', difficulty: 'medium', reviewCount: 1 },
    { question: 'What is backprop?', answer: 'Backpropagation is...', difficulty: 'hard', reviewCount: 0 }
  ],
  totalCards: 3,
  isFavourite: false,
  createdAt: new Date().toISOString()
};

export const mockQuiz = {
  _id: 'quiz123',
  user: 'user123',
  document: { _id: 'doc123', title: 'Machine Learning Basics' },
  title: 'ML Quiz',
  questions: [
    {
      question: 'What does ML stand for?',
      options: ['Machine Learning', 'Manual Loading', 'Math Logic', 'Meta Language'],
      correctAnswer: 0,
      explanation: 'ML stands for Machine Learning',
      topic: 'Basics'
    },
    {
      question: 'Which algorithm is used for training?',
      options: ['Bubble Sort', 'Gradient Descent', 'Binary Search', 'Merge Sort'],
      correctAnswer: 1,
      explanation: 'Gradient Descent is the optimization algorithm used for training',
      topic: 'Training'
    }
  ],
  totalQuestions: 2,
  isCompleted: false,
  score: null,
  createdAt: new Date().toISOString()
};

export const mockDashboard = {
  stats: {
    totalDocuments: 3,
    totalFlashcardSets: 5,
    totalFlashcards: 45,
    totalQuizzes: 4,
    completedQuizzes: 2,
    averageQuizScore: 78,
    totalChatMessages: 24
  },
  recentActivity: {
    documents: [mockDocument],
    flashcards: [mockFlashcard],
    quizzes: []
  }
};

// ── Handlers ─────────────────────────────────────────────────────────────────
export const handlers = [
  // Auth
  http.post(`${BASE}/auth/register`, async ({ request }) => {
    const body = await request.json();
    if (!body.email || !body.password || !body.name) {
      return HttpResponse.json({ error: 'Validation failed' }, { status: 400 });
    }
    if (body.email === 'existing@example.com') {
      return HttpResponse.json({ error: 'Email already registered.' }, { status: 409 });
    }
    return HttpResponse.json({ token: 'mock-token-123', user: { ...mockUser, name: body.name, email: body.email } }, { status: 201 });
  }),

  http.post(`${BASE}/auth/login`, async ({ request }) => {
    const body = await request.json();
    if (body.email === 'test@example.com' && body.password === 'Password123') {
      return HttpResponse.json({ token: 'mock-token-123', user: mockUser });
    }
    return HttpResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }),

  http.get(`${BASE}/auth/profile`, () => HttpResponse.json({ user: mockUser })),

  http.put(`${BASE}/auth/profile`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ user: { ...mockUser, ...body } });
  }),

  http.put(`${BASE}/auth/password`, async ({ request }) => {
    const body = await request.json();
    if (body.currentPassword !== 'Password123') {
      return HttpResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }
    return HttpResponse.json({ message: 'Password updated.', token: 'new-token' });
  }),

  // Documents
  http.get(`${BASE}/documents`, () => HttpResponse.json({
    documents: [mockDocument],
    pagination: { total: 1, page: 1, pages: 1 }
  })),

  http.get(`${BASE}/documents/doc123`, () => HttpResponse.json({ document: mockDocument })),
  http.get(`${BASE}/documents/notfound`, () => HttpResponse.json({ error: 'Document not found.' }, { status: 404 })),

  http.post(`${BASE}/documents`, () => HttpResponse.json({ document: mockDocument }, { status: 201 })),

  http.delete(`${BASE}/documents/doc123`, () => HttpResponse.json({ message: 'Document and all related data deleted successfully.' })),

  // AI
  http.post(`${BASE}/ai/chat/doc123`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({
      message: `AI response to: "${body.message}"`,
      chatHistory: [
        { role: 'user', content: body.message },
        { role: 'assistant', content: `AI response to: "${body.message}"` }
      ]
    });
  }),

  http.get(`${BASE}/ai/chat/doc123/history`, () => HttpResponse.json({ messages: [] })),
  http.delete(`${BASE}/ai/chat/doc123/history`, () => HttpResponse.json({ message: 'Chat history cleared.' })),

  http.post(`${BASE}/ai/summary/doc123`, () => HttpResponse.json({
    summary: '## Overview\nThis document covers ML fundamentals.\n\n## Key Topics\n- Supervised Learning\n- Neural Networks'
  })),

  http.post(`${BASE}/ai/explain/doc123`, async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ concept: body.concept, explanation: `**${body.concept}** is a key concept in this document...` });
  }),

  http.post(`${BASE}/ai/flashcards/doc123`, () => HttpResponse.json({ flashcard: mockFlashcard }, { status: 201 })),

  http.post(`${BASE}/ai/quiz/doc123`, () => HttpResponse.json({ quiz: mockQuiz }, { status: 201 })),

  // Flashcards
  http.get(`${BASE}/flashcards`, () => HttpResponse.json({ flashcards: [mockFlashcard] })),
  http.get(`${BASE}/flashcards/fc123`, () => HttpResponse.json({ flashcard: mockFlashcard })),
  http.patch(`${BASE}/flashcards/fc123/favourite`, () => HttpResponse.json({ isFavourite: true, message: 'Added to favourites.' })),
  http.patch(`${BASE}/flashcards/fc123/review`, () => HttpResponse.json({ message: 'Card reviewed.', card: { ...mockFlashcard.cards[0], reviewCount: 1 } })),
  http.delete(`${BASE}/flashcards/fc123`, () => HttpResponse.json({ message: 'Deleted.' })),

  // Quizzes
  http.get(`${BASE}/quizzes`, () => HttpResponse.json({ quizzes: [mockQuiz] })),
  http.get(`${BASE}/quizzes/quiz123`, () => HttpResponse.json({ quiz: mockQuiz })),

  http.post(`${BASE}/quizzes/quiz123/submit`, async ({ request }) => {
    const body = await request.json();
    const score = 100;
    return HttpResponse.json({
      result: { score, correctAnswers: 2, totalQuestions: 2, grade: 'A', timeTaken: body.timeTaken, answers: body.answers }
    });
  }),

  http.get(`${BASE}/quizzes/quiz123/results`, () => HttpResponse.json({
    quiz: {
      ...mockQuiz,
      isCompleted: true,
      score: 100,
      grade: 'A',
      correctAnswers: 2,
      completedAt: new Date().toISOString(),
      timeTaken: 120,
      userAnswers: [
        { questionIndex: 0, selectedOption: 0, isCorrect: true },
        { questionIndex: 1, selectedOption: 1, isCorrect: true }
      ]
    }
  })),

  http.delete(`${BASE}/quizzes/quiz123`, () => HttpResponse.json({ message: 'Deleted.' })),

  // Dashboard
  http.get(`${BASE}/dashboard`, () => HttpResponse.json(mockDashboard))
];
