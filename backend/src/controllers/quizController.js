const Quiz = require('../models/Quiz');

const getQuizzes = async (req, res, next) => {
  try {
    const { documentId } = req.query;
    const query = { user: req.user._id };
    if (documentId) query.document = documentId;

    const quizzes = await Quiz.find(query)
      .populate('document', 'title')
      .select('-questions.explanation -userAnswers')
      .sort({ createdAt: -1 });

    res.json({ quizzes });
  } catch (err) {
    next(err);
  }
};

const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id })
      .populate('document', 'title');
    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });
    res.json({ quiz });
  } catch (err) {
    next(err);
  }
};

const submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });
    if (quiz.isCompleted) return res.status(400).json({ error: 'Quiz already submitted.' });

    const { answers, timeTaken } = req.body;

    // Score the quiz
    let correct = 0;
    const gradedAnswers = answers.map(({ questionIndex, selectedOption }) => {
      const question = quiz.questions[questionIndex];
      if (!question) return { questionIndex, selectedOption, isCorrect: false };
      const isCorrect = selectedOption === question.correctAnswer;
      if (isCorrect) correct++;
      return { questionIndex, selectedOption, isCorrect };
    });

    const score = Math.round((correct / quiz.questions.length) * 100);

    quiz.isCompleted = true;
    quiz.completedAt = new Date();
    quiz.score = score;
    quiz.correctAnswers = correct;
    quiz.userAnswers = gradedAnswers;
    quiz.timeTaken = timeTaken || null;
    await quiz.save();

    res.json({
      message: 'Quiz submitted successfully.',
      result: {
        score,
        correctAnswers: correct,
        totalQuestions: quiz.questions.length,
        grade: quiz.grade,
        timeTaken: quiz.timeTaken,
        answers: gradedAnswers
      }
    });
  } catch (err) {
    next(err);
  }
};

const getQuizResults = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user._id })
      .populate('document', 'title');
    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });
    if (!quiz.isCompleted) return res.status(400).json({ error: 'Quiz not yet submitted.' });
    res.json({ quiz });
  } catch (err) {
    next(err);
  }
};

const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found.' });
    res.json({ message: 'Quiz deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getQuizzes, getQuizById, submitQuiz, getQuizResults, deleteQuiz };
