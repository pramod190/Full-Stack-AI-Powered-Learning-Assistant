const express = require('express');
const router = express.Router();
const { chat, getChatHistory, clearChatHistory, generateSummary, explainConcept, generateFlashcards, generateQuiz } = require('../controllers/aiController');
const { authenticate } = require('../middleware/auth');
const { aiValidators } = require('../middleware/validators');

router.use(authenticate);

router.post('/chat/:documentId', aiValidators.chat, chat);
router.get('/chat/:documentId/history', getChatHistory);
router.delete('/chat/:documentId/history', clearChatHistory);
router.post('/summary/:documentId', generateSummary);
router.post('/explain/:documentId', aiValidators.conceptExplainer, explainConcept);
router.post('/flashcards/:documentId', aiValidators.generateFlashcards, generateFlashcards);
router.post('/quiz/:documentId', aiValidators.generateQuiz, generateQuiz);

module.exports = router;
