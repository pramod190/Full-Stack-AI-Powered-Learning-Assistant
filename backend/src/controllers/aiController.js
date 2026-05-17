const Document = require('../models/Document');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const ChatHistory = require('../models/ChatHistory');
const geminiService = require('../services/geminiService');

const _getDocument = async (documentId, userId) => {
  const doc = await Document.findOne({ _id: documentId, user: userId });
  if (!doc) throw Object.assign(new Error('Document not found.'), { statusCode: 404 });
  if (!doc.extractedText) throw Object.assign(new Error('Document has no readable text.'), { statusCode: 400 });
  return doc;
};

// 1. Chat with document
const chat = async (req, res, next) => {
  try {
    const doc = await _getDocument(req.params.documentId, req.user._id);
    const { message } = req.body;

    // Get or create chat history
    let chatHistory = await ChatHistory.findOne({ user: req.user._id, document: doc._id });
    if (!chatHistory) {
      chatHistory = new ChatHistory({ user: req.user._id, document: doc._id, messages: [] });
    }

    const history = chatHistory.messages.slice(-20); // Last 20 messages for context
    const aiResponse = await geminiService.chat(doc.extractedText, doc.title, message, history);

    // Save both messages
    chatHistory.messages.push(
      { role: 'user', content: message },
      { role: 'assistant', content: aiResponse }
    );
    await chatHistory.save();

    res.json({ message: aiResponse, chatHistory: chatHistory.messages });
  } catch (err) {
    next(err);
  }
};

// 2. Get chat history
const getChatHistory = async (req, res, next) => {
  try {
    await _getDocument(req.params.documentId, req.user._id);
    const chatHistory = await ChatHistory.findOne({
      user: req.user._id,
      document: req.params.documentId
    });
    res.json({ messages: chatHistory ? chatHistory.messages : [] });
  } catch (err) {
    next(err);
  }
};

// 3. Clear chat history
const clearChatHistory = async (req, res, next) => {
  try {
    await _getDocument(req.params.documentId, req.user._id);
    await ChatHistory.findOneAndDelete({ user: req.user._id, document: req.params.documentId });
    res.json({ message: 'Chat history cleared.' });
  } catch (err) {
    next(err);
  }
};

// 4. Generate summary
const generateSummary = async (req, res, next) => {
  try {
    const doc = await _getDocument(req.params.documentId, req.user._id);
    const summary = await geminiService.generateSummary(doc.extractedText, doc.title);
    
    // Cache summary in document
    doc.summary = summary;
    doc.summaryGeneratedAt = new Date();
    await doc.save();

    res.json({ summary });
  } catch (err) {
    next(err);
  }
};

// 5. Concept explainer
const explainConcept = async (req, res, next) => {
  try {
    const doc = await _getDocument(req.params.documentId, req.user._id);
    const { concept } = req.body;
    const explanation = await geminiService.explainConcept(doc.extractedText, doc.title, concept);
    res.json({ concept, explanation });
  } catch (err) {
    next(err);
  }
};

// 6. Generate flashcards
const generateFlashcards = async (req, res, next) => {
  try {
    const doc = await _getDocument(req.params.documentId, req.user._id);
    const count = Math.min(parseInt(req.body.count) || 10, 30);

    const flashcardData = await geminiService.generateFlashcards(doc.extractedText, doc.title, count);

    const flashcard = await Flashcard.create({
      user: req.user._id,
      document: doc._id,
      setName: flashcardData.setName,
      cards: flashcardData.cards
    });

    // Update document flashcard count
    await Document.findByIdAndUpdate(doc._id, { $inc: { flashcardCount: 1 } });

    res.status(201).json({ flashcard });
  } catch (err) {
    next(err);
  }
};

// 7. Generate quiz
const generateQuiz = async (req, res, next) => {
  try {
    const doc = await _getDocument(req.params.documentId, req.user._id);
    const count = Math.min(parseInt(req.body.count) || 10, 20);

    const quizData = await geminiService.generateQuiz(doc.extractedText, doc.title, count);

    const quiz = await Quiz.create({
      user: req.user._id,
      document: doc._id,
      title: quizData.title || `${doc.title} - Quiz`,
      questions: quizData.questions
    });

    // Update document quiz count
    await Document.findByIdAndUpdate(doc._id, { $inc: { quizCount: 1 } });

    res.status(201).json({ quiz });
  } catch (err) {
    next(err);
  }
};

module.exports = { chat, getChatHistory, clearChatHistory, generateSummary, explainConcept, generateFlashcards, generateQuiz };
