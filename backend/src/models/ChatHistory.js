const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const chatHistorySchema = new mongoose.Schema({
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
  messages: [messageSchema],
  messageCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

chatHistorySchema.pre('save', function(next) {
  this.messageCount = this.messages.length;
  next();
});

// Compound unique index — one chat history per user per document
chatHistorySchema.index({ user: 1, document: 1 }, { unique: true });

module.exports = mongoose.model('ChatHistory', chatHistorySchema);
