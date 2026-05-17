const Document = require('../models/Document');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const ChatHistory = require('../models/ChatHistory');

const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalDocuments,
      totalFlashcardSets,
      totalFlashcards,
      totalQuizzes,
      completedQuizzes,
      recentDocuments,
      recentFlashcards,
      recentQuizzes,
      quizScores,
      chatStats
    ] = await Promise.all([
      Document.countDocuments({ user: userId }),
      Flashcard.countDocuments({ user: userId }),
      Flashcard.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, total: { $sum: '$totalCards' } } }
      ]),
      Quiz.countDocuments({ user: userId }),
      Quiz.countDocuments({ user: userId, isCompleted: true }),
      Document.find({ user: userId }).sort({ createdAt: -1 }).limit(5).select('title fileSize createdAt flashcardCount quizCount'),
      Flashcard.find({ user: userId }).sort({ createdAt: -1 }).limit(5).populate('document', 'title').select('setName totalCards isFavourite createdAt'),
      Quiz.find({ user: userId, isCompleted: true }).sort({ completedAt: -1 }).limit(5).populate('document', 'title').select('title score grade completedAt totalQuestions'),
      Quiz.aggregate([
        { $match: { user: userId, isCompleted: true, score: { $ne: null } } },
        { $group: { _id: null, avgScore: { $avg: '$score' }, maxScore: { $max: '$score' }, minScore: { $min: '$score' } } }
      ]),
      ChatHistory.aggregate([
        { $match: { user: userId } },
        { $group: { _id: null, totalMessages: { $sum: '$messageCount' } } }
      ])
    ]);

    const avgScore = quizScores[0]?.avgScore || 0;
    const totalCards = totalFlashcards[0]?.total || 0;
    const totalMessages = chatStats[0]?.totalMessages || 0;

    res.json({
      stats: {
        totalDocuments,
        totalFlashcardSets,
        totalFlashcards: totalCards,
        totalQuizzes,
        completedQuizzes,
        averageQuizScore: Math.round(avgScore),
        totalChatMessages: totalMessages
      },
      recentActivity: {
        documents: recentDocuments,
        flashcards: recentFlashcards,
        quizzes: recentQuizzes
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
