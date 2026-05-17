/**
 * Pure unit tests - no DB needed
 */
const { generateToken, verifyToken } = require('../../src/utils/jwt');
const { truncateForAI } = require('../../src/utils/pdfParser');

// Set up test env vars
process.env.JWT_SECRET = 'test-secret-key-at-least-32-chars-long';
process.env.JWT_EXPIRES_IN = '1d';

describe('JWT Utility', () => {
  it('should generate a valid JWT token', () => {
    const token = generateToken('507f1f77bcf86cd799439011');
    expect(typeof token).toBe('string');
    expect(token.split('.')).toHaveLength(3);
  });

  it('should verify a generated token and return the user id', () => {
    const userId = '507f1f77bcf86cd799439011';
    const token = generateToken(userId);
    const decoded = verifyToken(token);
    expect(decoded.id).toBe(userId);
  });

  it('should include iat and exp in decoded token', () => {
    const token = generateToken('user123');
    const decoded = verifyToken(token);
    expect(decoded).toHaveProperty('iat');
    expect(decoded).toHaveProperty('exp');
    expect(decoded.exp).toBeGreaterThan(decoded.iat);
  });

  it('should throw JsonWebTokenError on invalid token', () => {
    expect(() => verifyToken('not.a.valid.token')).toThrow();
  });

  it('should throw on tampered payload', () => {
    const token = generateToken('realuser');
    const parts = token.split('.');
    parts[1] = Buffer.from(JSON.stringify({ id: 'hacker', iat: 9999 })).toString('base64');
    expect(() => verifyToken(parts.join('.'))).toThrow();
  });

  it('should throw on empty string', () => {
    expect(() => verifyToken('')).toThrow();
  });
});

describe('PDF Parser Utility - truncateForAI', () => {
  it('should return text unchanged if under limit', () => {
    const text = 'Hello World this is test text';
    expect(truncateForAI(text, 1000)).toBe(text);
  });

  it('should truncate text that exceeds maxChars', () => {
    const text = 'a'.repeat(500);
    const result = truncateForAI(text, 100);
    expect(result.length).toBeLessThan(200);
    expect(result).toContain('[Document truncated');
  });

  it('should append truncation notice', () => {
    const text = 'x'.repeat(200);
    const result = truncateForAI(text, 50);
    expect(result).toContain('[Document truncated for processing...]');
  });

  it('should return empty string for empty input', () => {
    expect(truncateForAI('')).toBe('');
  });

  it('should handle null gracefully', () => {
    expect(truncateForAI(null)).toBeFalsy();
  });

  it('should use default limit of 32000', () => {
    const short = 'Short text';
    expect(truncateForAI(short)).toBe(short);
  });

  it('should preserve full text right at the limit boundary', () => {
    const text = 'a'.repeat(100);
    expect(truncateForAI(text, 100)).toBe(text);
    expect(truncateForAI(text, 99)).toContain('[Document truncated');
  });
});

describe('Quiz Grading Logic', () => {
  // Test grading logic directly without DB
  const grade = (score) => {
    if (score === null) return null;
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  it('returns A for score >= 90', () => { expect(grade(90)).toBe('A'); expect(grade(100)).toBe('A'); expect(grade(95)).toBe('A'); });
  it('returns B for score 80-89', () => { expect(grade(80)).toBe('B'); expect(grade(89)).toBe('B'); });
  it('returns C for score 70-79', () => { expect(grade(70)).toBe('C'); expect(grade(79)).toBe('C'); });
  it('returns D for score 60-69', () => { expect(grade(60)).toBe('D'); expect(grade(69)).toBe('D'); });
  it('returns F for score < 60', () => { expect(grade(0)).toBe('F'); expect(grade(59)).toBe('F'); });
  it('returns null for null score', () => { expect(grade(null)).toBeNull(); });
});

describe('Document File Size Formatter', () => {
  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  it('formats bytes correctly', () => { expect(formatSize(512)).toBe('512 B'); });
  it('formats KB correctly', () => { expect(formatSize(1024)).toBe('1.0 KB'); expect(formatSize(1536)).toBe('1.5 KB'); });
  it('formats MB correctly', () => { expect(formatSize(1048576)).toBe('1.0 MB'); expect(formatSize(1572864)).toBe('1.5 MB'); });
  it('handles 0 bytes', () => { expect(formatSize(0)).toBe('0 B'); });
});

describe('Password Validation Rules', () => {
  const validatePassword = (pw) => ({
    minLength: pw.length >= 8,
    hasUpper: /[A-Z]/.test(pw),
    hasLower: /[a-z]/.test(pw),
    hasNumber: /\d/.test(pw),
    get valid() { return this.minLength && this.hasUpper && this.hasLower && this.hasNumber; }
  });

  it('validates a strong password', () => {
    expect(validatePassword('StrongPass1').valid).toBe(true);
  });
  it('rejects password without uppercase', () => {
    expect(validatePassword('weakpass1').hasUpper).toBe(false);
  });
  it('rejects password without number', () => {
    expect(validatePassword('NoNumbers!').hasNumber).toBe(false);
  });
  it('rejects short password', () => {
    expect(validatePassword('Ab1').minLength).toBe(false);
  });
  it('rejects empty password', () => {
    expect(validatePassword('').valid).toBe(false);
  });
});
