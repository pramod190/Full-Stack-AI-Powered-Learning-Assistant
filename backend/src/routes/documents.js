const express = require('express');
const router = express.Router();
const { uploadDocument, getDocuments, getDocument, deleteDocument } = require('../controllers/documentController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authenticate);
router.get('/', getDocuments);
router.post('/', upload.single('pdf'), uploadDocument);
router.get('/:id', getDocument);
router.delete('/:id', deleteDocument);

module.exports = router;
