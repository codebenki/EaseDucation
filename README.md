# EaseDucation

**EaseDucation** is an AI-powered educational platform that enables users to chat with documents, generate quizzes from study materials, and evaluate quiz responses. Built with a modern tech stack featuring a React Native/Expo frontend and a Python FastAPI backend powered by LlamaIndex and Groq.

---

## 🚀 Tech Stack

### Frontend
- **Framework**: Expo (React Native) with Expo Router
- **Language**: TypeScript
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: React Context / Local State
- **HTTP Client**: Axios
- **Database Client**: Supabase JS SDK
- **Package Manager**: Bun

### Backend
- **Framework**: FastAPI
- **Language**: Python 3.12+
- **AI/ML**: LlamaIndex (RAG pipeline), Groq (LLM), HuggingFace (Embeddings)
- **Vector Store**: Supabase (pgvector)
- **Document Processing**: Docling (PDF, DOCX, PPTX, HTML)
- **Async**: uvicorn
- **Package Manager**: uv

### Database & Infrastructure
- **Database**: Supabase (PostgreSQL + pgvector)
- **Auth**: Supabase Auth
- **Real-time**: Supabase Realtime
- **Local Development**: Supabase CLI

---

## 📁 Project Structure

```
EaseDucation/
├── frontend/                 # Expo React Native App
│   ├── app/                  # File-based routing (Expo Router)
│   ├── components/           # Reusable UI components
│   ├── hooks/                # Custom React hooks
│   ├── types/                # Shared TypeScript types
│   ├── services/             # API services & Supabase client
│   ├── utils/                # Utility functions
│   ├── constants/            # App constants
│   ├── assets/               # Images, fonts, etc.
│   ├── package.json
│   ├── bun.lock              # Bun lockfile
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── .env                  # Frontend environment variables
│
├── backend/                  # FastAPI Backend
│   ├── main.py               # FastAPI app & API endpoints
│   ├── auth.py               # Supabase token check
│   ├── middleware.py         # CORS headers on error responses
│   ├── chat.py               # Chat history & memory management
│   ├── chat_init.py          # Chat session initialization
│   ├── doc_persist.py        # Document indexing & vector store
│   ├── evaluate.py           # Quiz evaluation logic
│   ├── quiz.py               # Quiz schema & ownership
│   ├── quiz_agent.py         # Quiz generation agent
│   ├── tools.py              # LlamaIndex agent tools
│   ├── schemas.py            # Pydantic models
│   ├── use_supabase.py       # Supabase client wrapper
│   ├── pyproject.toml        # Python dependencies
│   ├── uv.lock               # uv lockfile
│   ├── .env                  # Backend environment variables
│   └── data/                 # Temporary file storage
│
├── supabase/                 # Supabase local development
│   └── supabase/
│       ├── config.toml
│       └── migrations/
│
├── .gitignore
├── .clinerules
└── README.md                 # This file
```

---

## ⚙️ Prerequisites

Before running the project, ensure you have the following installed:

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | 18+ | Required for Expo CLI |
| **Bun** | 1.0+ | Frontend package manager |
| **Python** | 3.12 - 3.13 | Backend runtime |
| **uv** | Latest | Python package manager |
| **Supabase CLI** | Latest | Local Supabase development |
| **Docker** | Latest | Required for Supabase local |
| **Git** | Latest | Version control |

### Install Prerequisites

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install uv (Python package manager)
curl -LsSf https://astral.sh/uv/install.sh | sh

# Install Supabase CLI
# macOS
brew install supabase/tap/supabase

# Windows (Scoop)
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase

# Linux
curl -fsSL https://supabase.com/install.sh | sh
```

---

## 🏃‍♂️ Running the System

### 1. Start Supabase Local Development

```bash
# Navigate to project root
cd EaseDucation

# Start Supabase (requires Docker)
supabase start

# This will output local credentials:
#   API URL: http://127.0.0.1:54321
#   DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres
#   Studio URL: http://127.0.0.1:54323
#   Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
#   Service Role Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Apply migrations (if any)
supabase db reset
```

### 2. Configure Environment Variables

Copy the output from `supabase start` into your `.env` files:

**Backend** (`backend/.env`):
```env
GROQ_API_KEY=your_groq_api_key_here
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=<service_role_key_from_supabase_start>
SUPABASE_DB_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
```

**Frontend** (`frontend/.env`):
```env
EXPO_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon_key_from_supabase_start>
```

### 3. Run Backend

```bash
cd backend

# Install dependencies using uv
uv sync

# Run the FastAPI server
uv run uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Backend will be available at:
#   API: http://localhost:8000
#   Docs: http://localhost:8000/docs
#   ReDoc: http://localhost:8000/redoc
```

### 4. Run Frontend

```bash
cd frontend

# Install dependencies using Bun
bun install

# Start Expo development server
bun start

# Or use specific platform commands:
# bun run android   # Android emulator
# bun run ios       # iOS simulator
# bun run web       # Web browser
```

### 5. Access the Application

- **Frontend (Expo Go)**: Scan QR code from terminal with Expo Go app
- **Frontend (Web)**: Press `w` in Expo terminal or visit `http://localhost:8081`
- **Backend API**: `http://localhost:8000`
- **API Documentation**: `http://localhost:8000/docs`
- **Supabase Studio**: `http://127.0.0.1:54323`

---

## 📡 API Endpoints

All endpoints require the user's Supabase access token: `Authorization: Bearer <access_token>`.

### Chat
```http
POST /chat
Content-Type: multipart/form-data

Form Fields:
- message (string, required): User message
- thread_id (string, optional): Existing thread ID
- file (file, optional): Document to upload (PDF, DOCX, PPTX, HTML)

Response:
{
  "answer": "AI response",
  "thread_id": "uuid"
}
```

### Quiz Generation
```http
POST /quiz
Content-Type: multipart/form-data

Form Fields:
- message (string, required): Quiz generation prompt
- thread_id (string, optional): Existing thread ID
- file (file, optional): Document to base quiz on

Response:
{
  "quiz_id": "uuid",
  "thread_id": "uuid",
  "answer": "Quiz Generated!"
}
```

### Quiz Evaluation
```http
POST /evaluate
Content-Type: multipart/form-data

Form Fields:
- quiz_id (string, required): Quiz ID to evaluate
- answers (string, required): JSON string of user answers {"question_id": selected_option_index}
- thread_id (string, optional): Thread ID

Response:
{
  "score": 85,
  "total": 5,
  "correct": 4,
  "feedback": [...]
}

---

## 🔑 Key Features

1. **Document Chat (RAG)**
   - Upload PDF, DOCX, PPTX, HTML documents
   - Automatic chunking and embedding using HuggingFace (Qwen3-Embedding-0.6B)
   - Vector storage in Supabase with pgvector
   - Multi-tenant isolation via `profiles_id` metadata filtering

2. **AI-Powered Quiz Generation**
   - LlamaIndex FunctionAgent with Groq LLM (openai/gpt-oss-120b)
   - Structured output validation via Pydantic schemas
   - Automatic quiz storage with user association

3. **Quiz Evaluation**
   - Automated grading with explanations
   - Score tracking per user

4. **Persistent Chat History**
   - Thread-based conversations
   - Last 20 messages loaded as context
   - Supabase-backed storage

5. **Cross-Platform Frontend**
   - iOS, Android, Web from single codebase
   - NativeWind for consistent styling
   - Expo Router for file-based navigation

---

## 🛠️ Development Commands

### Backend
```bash
cd backend

# Install dependencies
uv sync

# Run with auto-reload
uv run uvicorn main:app --reload

# Run tests (if any)
uv run pytest

# Format code
uv run ruff format .

# Lint
uv run ruff check .
```

### Frontend
```bash
cd frontend

# Install dependencies
bun install

# Start development server
bun start

# Lint
bun run lint

# Reset project (clears app directory)
bun run reset-project

# Type check
bunx tsc --noEmit
```

### Supabase
```bash
# Start local Supabase
supabase start

# Stop local Supabase
supabase stop

# Reset database (applies migrations)
supabase db reset

# Generate TypeScript types from schema
supabase gen types typescript --local > frontend/types/supabase.ts

# Open Supabase Studio
supabase studio
```

---

## 🐳 Docker Deployment (Optional)

For production deployment, you can containerize both services:

### Backend Dockerfile
```dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install uv
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# Copy dependency files
COPY pyproject.toml uv.lock ./

# Install dependencies
RUN uv sync --frozen --no-cache

# Copy application code
COPY . .

EXPOSE 8000

CMD ["uv", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Frontend (Expo)
```bash
# Build for production
expo export --platform web
# or
expo build:web
```

---

## 🧪 Testing

### Backend API Testing
```bash
# Using curl
curl -X POST http://localhost:8000/chat \
  -H "Authorization: Bearer <access_token>" \
  -F "message=Hello"

# Using the interactive docs
open http://localhost:8000/docs
```

### Frontend Testing
```bash
cd frontend
bun test  # If tests are configured
```

---

## 📝 Common Issues & Troubleshooting

| Issue | Solution |
|-------|----------|
| `GROQ_API_KEY not found` | Add valid Groq API key to `backend/.env` |
| `Supabase connection failed` | Ensure `supabase start` is running; check Docker is running |
| `Vector dimension mismatch` | Ensure `dimension=1024` in `doc_persist.py` matches embedding model |
| `Module not found` (Python) | Run `uv sync` in backend directory |
| `Module not found` (Node) | Run `bun install` in frontend directory |
| `Port 8000/54321/54322 in use` | Stop conflicting services or change ports in config |
| `Expo Metro bundler issues` | Run `bun start --clear` to clear cache |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

---

## 🙏 Acknowledgments

- [Expo](https://expo.dev/) - React Native framework
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [LlamaIndex](https://www.llamaindex.ai/) - RAG framework
- [Groq](https://groq.com/) - Fast LLM inference
- [Supabase](https://supabase.com/) - Backend-as-a-service
- [Docling](https://github.com/DS4SD/docling) - Document parsing
- [HuggingFace](https://huggingface.co/) - Embedding models

---

## 📞 Support

For questions or issues, please open a GitHub Issue or contact the maintainers.
