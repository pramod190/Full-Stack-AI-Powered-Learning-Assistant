const { GoogleGenerativeAI } = require('@google/generative-ai');
const { truncateForAI } = require('../utils/pdfParser');

class GeminiService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    if (!this.apiKey) {
      console.warn('⚠️  GEMINI_API_KEY not set. AI features will be unavailable.');
    }
    this.genAI = this.apiKey ? new GoogleGenerativeAI(this.apiKey) : null;
    this.model = this.genAI
  ? this.genAI.getGenerativeModel(
      { model: 'gemini-2.5-flash' },
      { apiVersion: 'v1beta' }
    )
  : null;
  }

  _checkAvailable() {
    if (!this.model) {
      throw Object.assign(new Error('AI service unavailable: GEMINI_API_KEY not configured'), { statusCode: 503 });
    }
  }

  _buildSystemPrompt(documentText, title) {
    const truncated = truncateForAI(documentText);
    return `You are an expert learning assistant helping a student understand the following document titled "${title}".
    
DOCUMENT CONTENT:
${truncated}

Always base your responses on the document content above. Be clear, educational, and helpful.`;
  }

  /**
   * 1. Document-aware chat
   */
  async chat(documentText, documentTitle, userMessage, history = []) {
    this._checkAvailable();
    const systemPrompt = this._buildSystemPrompt(documentText, documentTitle);
    
    const fullHistory = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: 'I have read the document and I am ready to answer your questions about it.' }] },
      ...history.map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }))
    ];

    const chat = this.model.startChat({ history: fullHistory });
    const result = await chat.sendMessage(userMessage);
    return result.response.text();
  }

  /**
   * 2. Document summary
   */
  async generateSummary(documentText, documentTitle) {
    this._checkAvailable();
    const truncated = truncateForAI(documentText);
    
    const prompt = `Create a comprehensive but concise summary of the following document titled "${documentTitle}".

Structure your summary with:
1. **Overview** - What this document is about (2-3 sentences)
2. **Key Topics** - Main subjects covered (bullet points)
3. **Important Concepts** - Critical ideas or terminology (bullet points)
4. **Key Takeaways** - Most important points to remember (bullet points)

DOCUMENT:
${truncated}`;

    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }

  /**
   * 3. Concept explainer
   */
  async explainConcept(documentText, documentTitle, concept) {
    this._checkAvailable();
    const truncated = truncateForAI(documentText, 16000);
    
    const prompt = `Based on the document "${documentTitle}", provide a thorough explanation of: "${concept}"

Your explanation should include:
1. **Definition** - Clear, simple definition
2. **Context in Document** - How it's used/discussed in this document
3. **Real-world Examples** - 2-3 practical examples
4. **Key Points** - Most important aspects to understand
5. **Common Misconceptions** - Things people often get wrong (if applicable)

Keep the explanation educational and appropriate for a student studying this material.

DOCUMENT CONTEXT:
${truncated}`;

    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }

  /**
   * 4. Generate flashcards
   */
  async generateFlashcards(documentText, documentTitle, count = 10) {
    this._checkAvailable();
    const truncated = truncateForAI(documentText);
    
    const prompt = `Create exactly ${count} high-quality study flashcards from the document "${documentTitle}".

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "setName": "Concise set name based on document topic",
  "cards": [
    {
      "question": "Clear, specific question",
      "answer": "Comprehensive answer (2-4 sentences)",
      "difficulty": "easy|medium|hard"
    }
  ]
}

Rules:
- Cover diverse topics from throughout the document
- Mix difficulty levels (roughly 30% easy, 50% medium, 20% hard)
- Questions should test understanding, not just memorization
- Answers should be complete but concise

DOCUMENT:
${truncated}`;

    const result = await this.model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    
    try {
      return JSON.parse(text);
    } catch {
      throw new Error('AI returned invalid flashcard format. Please try again.');
    }
  }

  /**
   * 5. Generate quiz
   */
  async generateQuiz(documentText, documentTitle, count = 10) {
    this._checkAvailable();
    const truncated = truncateForAI(documentText);
    
    const prompt = `Create a multiple-choice quiz with exactly ${count} questions about "${documentTitle}".

Return ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "title": "Quiz title",
  "questions": [
    {
      "question": "Clear question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Why this answer is correct",
      "topic": "Topic this question tests"
    }
  ]
}

Rules:
- correctAnswer is the INDEX (0-3) of the correct option in the options array
- All 4 options must be plausible (no obviously wrong answers)
- Explanations should be educational
- Cover different topics from the document
- Mix question difficulty

DOCUMENT:
${truncated}`;

    const result = await this.model.generateContent(prompt);
    const text = result.response.text().replace(/```json|```/g, '').trim();
    
    try {
      const parsed = JSON.parse(text);
      // Validate structure
      if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error('Invalid quiz structure');
      }
      return parsed;
    } catch {
      throw new Error('AI returned invalid quiz format. Please try again.');
    }
  }
}

module.exports = new GeminiService();
