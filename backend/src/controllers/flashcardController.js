const Flashcard = require('../models/Flashcard');

const getFlashcards = async (req, res, next) => {
  try {
    const { documentId } = req.query;
    const query = { user: req.user._id };
    if (documentId) query.document = documentId;

    const flashcards = await Flashcard.find(query)
      .populate('document', 'title')
      .sort({ createdAt: -1 });

    res.json({ flashcards });
  } catch (err) {
    next(err);
  }
};

const getFlashcardById = async (req, res, next) => {
  try {
    const flashcard = await Flashcard.findOne({ _id: req.params.id, user: req.user._id })
      .populate('document', 'title');
    if (!flashcard) return res.status(404).json({ error: 'Flashcard set not found.' });
    res.json({ flashcard });
  } catch (err) {
    next(err);
  }
};

const toggleFavourite = async (req, res, next) => {
  try {
    const flashcard = await Flashcard.findOne({ _id: req.params.id, user: req.user._id });
    if (!flashcard) return res.status(404).json({ error: 'Flashcard set not found.' });

    flashcard.isFavourite = !flashcard.isFavourite;
    await flashcard.save();

    res.json({ isFavourite: flashcard.isFavourite, message: flashcard.isFavourite ? 'Added to favourites.' : 'Removed from favourites.' });
  } catch (err) {
    next(err);
  }
};

const markCardReviewed = async (req, res, next) => {
  try {
    const { cardIndex } = req.body;
    const flashcard = await Flashcard.findOne({ _id: req.params.id, user: req.user._id });
    if (!flashcard) return res.status(404).json({ error: 'Flashcard set not found.' });
    if (cardIndex < 0 || cardIndex >= flashcard.cards.length) {
      return res.status(400).json({ error: 'Invalid card index.' });
    }

    flashcard.cards[cardIndex].reviewCount += 1;
    flashcard.cards[cardIndex].lastReviewed = new Date();
    flashcard.reviewedCards = flashcard.cards.filter(c => c.reviewCount > 0).length;
    await flashcard.save();

    res.json({ message: 'Card marked as reviewed.', card: flashcard.cards[cardIndex] });
  } catch (err) {
    next(err);
  }
};

const deleteFlashcard = async (req, res, next) => {
  try {
    const flashcard = await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!flashcard) return res.status(404).json({ error: 'Flashcard set not found.' });
    res.json({ message: 'Flashcard set deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getFlashcards, getFlashcardById, toggleFavourite, markCardReviewed, deleteFlashcard };
