const pdfParse = require('pdf-parse');
const fs = require('fs');

/**
 * Extract text and metadata from a PDF file
 */
const extractPDFText = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    return {
      text: data.text || '',
      pageCount: data.numpages || 0,
      info: data.info || {}
    };
  } catch (err) {
    console.error('PDF extraction error:', err.message);
    return {
      text: '',
      pageCount: 0,
      info: {},
      error: err.message
    };
  }
};

/**
 * Truncate text to fit within token limits for AI
 * Roughly 4 chars per token, targeting ~8000 tokens
 */
const truncateForAI = (text, maxChars = 32000) => {
  if (!text || text.length <= maxChars) return text;
  return text.substring(0, maxChars) + '\n\n[Document truncated for processing...]';
};

module.exports = { extractPDFText, truncateForAI };
