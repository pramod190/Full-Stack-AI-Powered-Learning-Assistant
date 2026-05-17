const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true,
    index: true
  },
  setName: {
    type: String,
    required: [true, 'Set name is required'],
    trim: true,
    maxlength: [100, 'Set name cannot exceed 100 characters']
  },
  cards: [{
    question: {
      type: String,
      required: true,
      trim: true
    },
    answer: {
      type: String,
      required: true,
      trim: true
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium'
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    lastReviewed: {
      type: Date,
      default: null
    }
  }],
  isFavourite: {
    type: Boolean,
    default: false
  },
  totalCards: {
    type: Number,
    default: 0
  },
  reviewedCards: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Update totalCards before saving
flashcardSchema.pre('save', function(next) {
  this.totalCards = this.cards.length;
  next();
});

// Compound index for user + document
flashcardSchema.index({ user: 1, document: 1 });

module.exports = mongoose.model('Flashcard', flashcardSchema);
