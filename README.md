# 🎓 LearnAI — AI-Powered Learning Assistant

A full-stack MERN application with Google Gemini AI for intelligent document-based learning. Upload PDFs and use AI to chat, summarize, explain concepts, generate flashcards, and create quizzes.

---

## 📦 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, TanStack Query, React Router v6, Framer Motion |
| Backend | Node.js, Express 4, MongoDB + Mongoose, JWT |
| AI | Google Gemini 1.5 Flash (6 integrations) |
| Testing | Vitest + Testing Library (frontend), Jest + Supertest (backend) |
| Deployment | Docker + Docker Compose + Nginx |

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas URI
- Google Gemini API key (free at [aistudio.google.com](https://aistudio.google.com))

### 1. Clone & Install

```bash
git clone <repo-url> ai-learning-assistant
cd ai-learning-assistant
npm run install:all
```

### 2. Configure Environment

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your values:
#   MONGODB_URI=mongodb://localhost:27017/ai-learning-assistant
#   JWT_SECRET=your-secret-min-32-chars
#   GEMINI_API_KEY=your-gemini-api-key

# Frontend
cp frontend/.env.example frontend/.env
# VITE_API_URL=http://localhost:5000/api
```

### 3. Start Development Servers

```bash
# Both frontend and backend concurrently
npm run dev

# Or separately:
npm run dev:backend   # http://localhost:5000
npm run dev:frontend  # http://localhost:5173
```

---

## 🧪 Running Tests

### All Tests
```bash
npm test
```

### Backend Tests Only
```bash
npm run test:backend

# With coverage
cd backend && npm run test:coverage

# Unit tests only
cd backend && npm run test:unit

# Integration tests only
cd backend && npm run test:integration
```

### Frontend Tests Only
```bash
npm run test:frontend

# Watch mode
cd frontend && npm run test:watch

# With coverage
cd frontend && npm run test:coverage
```

### Test Structure

```
backend/tests/
├── setup.js                    # In-memory MongoDB setup
├── factories.js                # Test data factories
├── unit/
│   └── models.test.js          # Model, utility & JWT unit tests
└── integration/
    ├── auth.test.js             # Auth API (register, login, password)
    ├── documents.test.js        # Document CRUD + ownership
    ├── flashcards.test.js       # Flashcard CRUD + favourite + review
    ├── quizzes.test.js          # Quiz submit, scoring, results
    └── dashboard.test.js        # Dashboard aggregations

frontend/src/tests/
├── setup.js                    # Test setup, MSW server, localStorage mock
├── handlers.js                 # MSW API mock handlers
├── utils.jsx                   # Render helpers
├── auth.test.jsx               # Login & Register page tests
├── dashboard.test.jsx          # Dashboard & Documents page tests
└── flashcards-quiz.test.jsx    # Flashcard & Quiz page tests
```

---

## 🐳 Docker Deployment

### 1. Set Environment Variables

```bash
cp .env.example .env
# Edit .env:
#   JWT_SECRET=<generate with: openssl rand -base64 32>
#   GEMINI_API_KEY=your-gemini-key
#   FRONTEND_URL=http://your-domain.com
```

### 2. Build & Run

```bash
docker-compose up -d --build
```

App available at: `http://localhost`

### 3. View Logs

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

### 4. Stop

```bash
docker-compose down
```

To remove all data:
```bash
docker-compose down -v
```

---

## 🌐 Production Deployment (VPS / Cloud)

### Using Docker Compose on a VPS

```bash
# 1. SSH to your server
ssh user@your-server

# 2. Install Docker
curl -fsSL https://get.docker.com | sh

# 3. Clone the repo
git clone <repo-url> /opt/learnai && cd /opt/learnai

# 4. Set environment
cp .env.example .env
nano .env   # Fill in JWT_SECRET and GEMINI_API_KEY

# 5. Launch
docker-compose up -d --build

# 6. Set up SSL with Certbot (optional)
apt install certbot python3-certbot-nginx
certbot --nginx -d your-domain.com
```

### Deploying to Railway / Render / Fly.io

**Backend** (Node.js service):
- Build command: `cd backend && npm install`
- Start command: `cd backend && npm start`
- Environment: set all vars from `backend/.env.example`

**Frontend** (Static site):
- Build command: `cd frontend && npm install && npm run build`
- Publish directory: `frontend/dist`
- Environment: `VITE_API_URL=https://your-backend-url/api`

### MongoDB Atlas Setup
1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/ai-learning-assistant`
3. Set as `MONGODB_URI` in environment

---

## 📁 Project Structure

```
ai-learning-assistant/
├── backend/
│   ├── src/
│   │   ├── app.js               # Express app + middleware
│   │   ├── server.js            # Server entry point
│   │   ├── config/
│   │   │   └── database.js      # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── documentController.js
│   │   │   ├── aiController.js      # 7 AI endpoints
│   │   │   ├── flashcardController.js
│   │   │   ├── quizController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/
│   │   │   ├── auth.js          # JWT authentication
│   │   │   ├── upload.js        # Multer PDF upload
│   │   │   ├── validators.js    # express-validator rules
│   │   │   └── errorHandler.js  # Global error handling
│   │   ├── models/
│   │   │   ├── User.js          # 5 MongoDB schemas
│   │   │   ├── Document.js
│   │   │   ├── Flashcard.js
│   │   │   ├── Quiz.js
│   │   │   └── ChatHistory.js
│   │   ├── routes/              # Route definitions
│   │   ├── services/
│   │   │   └── geminiService.js # All 6 Gemini AI integrations
│   │   └── utils/
│   │       ├── jwt.js
│   │       └── pdfParser.js
│   ├── tests/                   # Jest test suite
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Routing + protected routes
│   │   ├── main.jsx             # Entry point
│   │   ├── index.css            # Design system tokens
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx  # Global auth state
│   │   ├── services/
│   │   │   ├── api.js           # Axios instance + interceptors
│   │   │   └── index.js         # All API service functions
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── DocumentsPage.jsx
│   │   │   ├── DocumentDetailPage.jsx  # 4 AI tabs
│   │   │   ├── FlashcardsPage.jsx
│   │   │   ├── FlashcardViewPage.jsx   # Flip animation
│   │   │   ├── QuizTakePage.jsx
│   │   │   ├── QuizResultsPage.jsx
│   │   │   └── ProfilePage.jsx
│   │   ├── components/
│   │   │   └── shared/
│   │   │       ├── Layout.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── LoadingScreen.jsx
│   │   └── tests/               # Vitest + MSW test suite
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
├── package.json                 # Root scripts
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/profile` | Get profile |
| PUT | `/api/auth/profile` | Update name |
| PUT | `/api/auth/password` | Change password |

### Documents
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/documents` | List all documents |
| POST | `/api/documents` | Upload PDF |
| GET | `/api/documents/:id` | Get document |
| DELETE | `/api/documents/:id` | Delete document + related data |

### AI (all require auth + document ownership)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/ai/chat/:documentId` | Chat with document |
| GET | `/api/ai/chat/:documentId/history` | Get chat history |
| DELETE | `/api/ai/chat/:documentId/history` | Clear chat history |
| POST | `/api/ai/summary/:documentId` | Generate summary |
| POST | `/api/ai/explain/:documentId` | Explain concept |
| POST | `/api/ai/flashcards/:documentId` | Generate flashcard set |
| POST | `/api/ai/quiz/:documentId` | Generate quiz |

### Flashcards
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/flashcards` | All flashcard sets |
| GET | `/api/flashcards/:id` | Get set |
| PATCH | `/api/flashcards/:id/favourite` | Toggle favourite |
| PATCH | `/api/flashcards/:id/review` | Mark card reviewed |
| DELETE | `/api/flashcards/:id` | Delete set |

### Quizzes
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/quizzes` | All quizzes |
| GET | `/api/quizzes/:id` | Get quiz |
| POST | `/api/quizzes/:id/submit` | Submit answers |
| GET | `/api/quizzes/:id/results` | Get results |
| DELETE | `/api/quizzes/:id` | Delete quiz |

### Dashboard
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard` | Stats + recent activity |

---

## 🔑 Environment Variables Reference

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ai-learning-assistant
MONGODB_URI_TEST=mongodb://localhost:27017/ai-learning-assistant-test
JWT_SECRET=minimum-32-character-secret-key-here
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your-gemini-api-key
MAX_FILE_SIZE=10485760
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🛡️ Security Features

- JWT authentication on all protected routes
- Password hashing with bcryptjs (12 rounds)
- Rate limiting (100 req/15min general, 20 req/min for AI endpoints)
- Helmet.js security headers
- CORS restriction to configured origin
- Input validation on all endpoints (express-validator)
- File type validation (PDF only) + size limit (10MB)
- User data isolation (all queries scoped to authenticated user)
- Non-root Docker user

---

## 🐛 Troubleshooting

**MongoDB connection fails**
```bash
# Check MongoDB is running
mongosh --eval "db.adminCommand('ping')"
# Start MongoDB service
sudo systemctl start mongod
```

**Gemini AI errors**
- Check your API key is valid at [aistudio.google.com](https://aistudio.google.com)
- Verify `GEMINI_API_KEY` is set in `backend/.env`
- If you see model-not-found errors, set `GEMINI_MODEL=gemini-1.5` or another supported Gemini model name in `backend/.env`
- If Gemini models are unavailable under v1beta, set `GEMINI_API_VERSION=v1` in `backend/.env`
- Note: AI features will return 503 if key is missing

**PDF upload fails**
- Check file size is under 10MB
- Ensure file is a valid PDF
- Verify `uploads/` directory exists and is writable

**Port conflict**
```bash
# Change backend port
PORT=5001 npm run dev:backend
# Change frontend port (in vite.config.js or)
npm run dev -- --port 5174
```
