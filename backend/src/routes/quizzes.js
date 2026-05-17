const express = require('express');
const router = express.Router();
const { getQuizzes, getQuizById, submitQuiz, getQuizResults, deleteQuiz } = require('../controllers/quizController');
const { authenticate } = require('../middleware/auth');
const { quizValidators } = require('../middleware/validators');

router.use(authenticate);
router.get('/', getQuizzes);
router.get('/:id', getQuizById);
router.post('/:id/submit', quizValidators.submit, submitQuiz);
router.get('/:id/results', getQuizResults);
router.delete('/:id', deleteQuiz);

module.exports = router;
