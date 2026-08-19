# AI-Powered Service Desk

An AI-assisted technical support platform built for the DigiPlus Technical Assessment. The application automatically analyzes support tickets, retrieves historical resolutions and knowledge base articles using vector search, generates troubleshooting recommendations using Groq LLM inference, and allows support engineers to review and approve recommendations before resolving tickets.

## Problem Statement

IT support teams receive technical issues in natural language. Support engineers need to understand incoming issues, find relevant past tickets and internal documentation, generate effective troubleshooting steps, and keep an accurate record of resolutions.

## Solution

The system automates the support workflow with human verification:

1. **Ticket Submission**: Users submit technical issues with a title, category, priority, and description.
2. **AI Analysis**: The system extracts symptoms, system entities, and priority recommendations.
3. **RAG Vector Retrieval**: Uses FAISS vector search over historical support tickets (Hugging Face dataset) and internal knowledge base articles to find relevant evidence.
4. **LLM Recommendation**: Generates root-cause diagnoses and step-by-step troubleshooting instructions grounded in retrieved evidence.
5. **Human Engineer Review**: Support engineers can approve, modify, reject, or escalate recommendations.
6. **Resolution & Feedback**: Approved resolutions update the ticket status and are indexed back into the vector store for future ticket retrieval.

## Technology Stack

- **Backend**: Python, FastAPI, SQLite, SQLAlchemy, Pydantic
- **AI & RAG**: Groq API (LLM inference), SentenceTransformers (`all-MiniLM-L6-v2`), FAISS
- **Frontend**: React, Vite, Tailwind CSS
- **Authentication**: JWT authentication with bcrypt password hashing

## Project Structure

```
digiplus-ai-support/
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── services/     # Business logic
│   │   ├── models/       # Database models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── ai/           # Groq client & agent logic
│   │   ├── rag/          # Embeddings & FAISS vector search
│   │   ├── security/     # Auth & JWT helpers
│   │   └── database/     # Database setup & seeding
│   ├── data/             # Knowledge base articles
│   ├── tests/            # Test suite
│   ├── run.py            # Backend entrypoint
│   └── requirements.txt  # Dependencies
└── frontend/
    ├── src/
    │   ├── components/   # UI components
    │   ├── pages/        # Dashboard, TicketDetails, KnowledgeBase, etc.
    │   ├── context/      # AuthContext
    │   └── api/          # API client
    ├── package.json
    └── vite.config.js
```

## Setup & Installation

### Prerequisites

- Python 3.10+
- Node.js 18+

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory (you can copy `.env.example`):

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
DATABASE_URL=sqlite:///./digiplus.db
EMBEDDING_MODEL=all-MiniLM-L6-v2
JWT_SECRET_KEY=your_secret_key
FRONTEND_URL=http://localhost:5173
```

### 2. Ingest Initial Data

Run the ingestion scripts to build the FAISS vector stores:

```bash
# Ingest local Markdown knowledge base articles
python -m app.rag.ingest_knowledge_base

# Ingest historical help desk tickets dataset
python -m app.rag.ingest_dataset
```

### 3. Run Backend

```bash
python run.py
```

The backend will start at `http://localhost:8000`. API documentation is available at `http://localhost:8000/docs`.

### 4. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start at `http://localhost:5173`.

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **User** | `user@digiplus.com` | `user123` |
| **Support Engineer** | `engineer@digiplus.com` | `engineer123` |
| **Admin** | `admin@digiplus.com` | `admin123` |

## Testing

Run backend tests using Pytest:

```bash
cd backend
pytest -v tests/
```
