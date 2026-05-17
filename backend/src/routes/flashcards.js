const express = require('express');
const router = express.Router();
const { getFlashcards, getFlashcardById, toggleFavourite, markCardReviewed, deleteFlashcard } = require('../controllers/flashcardController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', getFlashcards);
router.get('/:id', getFlashcardById);
router.patch('/:id/favourite', toggleFavourite);
router.patch('/:id/review', markCardReviewed);
router.delete('/:id', deleteFlashcard);

module.exports = router;
