const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const Flashcard = require('../models/Flashcard');
const Quiz = require('../models/Quiz');
const ChatHistory = require('../models/ChatHistory');
const { extractPDFText } = require('../utils/pdfParser');

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded.' });
    }

    const { title } = req.body;
    const { originalname, filename, path: filePath, size, mimetype } = req.file;

    // Extract text from PDF
    const { text, pageCount } = await extractPDFText(filePath);

    const document = await Document.create({
      user: req.user._id,
      title: title || originalname.replace('.pdf', ''),
      originalName: originalname,
      filename,
      filePath,
      fileSize: size,
      mimeType: mimetype,
      extractedText: text,
      pageCount
    });

    res.status(201).json({
      message: 'Document uploaded successfully.',
      document
    });
  } catch (err) {
    // Clean up uploaded file if DB save fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(err);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = { user: req.user._id };

    if (search) {
      query.$text = { $search: search };
    }

    const [documents, total] = await Promise.all([
      Document.find(query)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip((parseInt(page) - 1) * parseInt(limit))
        .select('-extractedText'), // Don't send full text in listing
      Document.countDocuments(query)
    ]);

    res.json({
      documents,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

const getDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, user: req.user._id });
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }
    res.json({ document });
  } catch (err) {
    next(err);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, user: req.user._id });
    if (!document) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Delete physical file
    if (fs.existsSync(document.filePath)) {
      fs.unlinkSync(document.filePath);
    }

    // Delete all related data
    await Promise.all([
      Flashcard.deleteMany({ document: document._id }),
      Quiz.deleteMany({ document: document._id }),
      ChatHistory.deleteMany({ document: document._id }),
      document.deleteOne()
    ]);

    res.json({ message: 'Document and all related data deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadDocument, getDocuments, getDocument, deleteDocument };
