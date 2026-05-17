import api from './api';

// Auth
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  updatePassword: (data) => api.put('/auth/password', data)
};

// Documents
export const documentService = {
  getAll: (params) => api.get('/documents', { params }),
  getById: (id) => api.get(`/documents/${id}`),
  upload: (formData) => api.post('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/documents/${id}`)
};

// AI
export const aiService = {
  chat: (documentId, message) => api.post(`/ai/chat/${documentId}`, { message }),
  getChatHistory: (documentId) => api.get(`/ai/chat/${documentId}/history`),
  clearChatHistory: (documentId) => api.delete(`/ai/chat/${documentId}/history`),
  generateSummary: (documentId) => api.post(`/ai/summary/${documentId}`),
  explainConcept: (documentId, concept) => api.post(`/ai/explain/${documentId}`, { concept }),
  generateFlashcards: (documentId, count = 10) => api.post(`/ai/flashcards/${documentId}`, { count }),
  generateQuiz: (documentId, count = 10) => api.post(`/ai/quiz/${documentId}`, { count })
};

// Flashcards
export const flashcardService = {
  getAll: (params) => api.get('/flashcards', { params }),
  getById: (id) => api.get(`/flashcards/${id}`),
  toggleFavourite: (id) => api.patch(`/flashcards/${id}/favourite`),
  markReviewed: (id, cardIndex) => api.patch(`/flashcards/${id}/review`, { cardIndex }),
  delete: (id) => api.delete(`/flashcards/${id}`)
};

// Quizzes
export const quizService = {
  getAll: (params) => api.get('/quizzes', { params }),
  getById: (id) => api.get(`/quizzes/${id}`),
  submit: (id, data) => api.post(`/quizzes/${id}/submit`, data),
  getResults: (id) => api.get(`/quizzes/${id}/results`),
  delete: (id) => api.delete(`/quizzes/${id}`)
};

// Dashboard
export const dashboardService = {
  get: () => api.get('/dashboard')
};
