# DigiPlus AI-Powered Technical Service Desk Platform

A clean, modular, production-grade AI-assisted Service Desk application built for the DigiPlus Technical Assessment. Designed with a modular monolithic architecture, strict single-responsibility files, controlled Retrieval-Augmented Generation (RAG), a human-in-the-loop approval workflow, and a self-improving vector knowledge feedback loop.

---

## 1. Problem Statement

Support teams receive technical issues in unstructured natural language. The application automates incident analysis, extracts structured metadata, retrieves relevant historical support tickets and knowledge base articles using FAISS vector search, generates grounded troubleshooting recommendations using Groq LLM inference, and enforces a human engineer approval workflow (APPROVE, MODIFY, REJECT, ESCALATE) before ticket resolution. Approved resolutions automatically loop back directly into the FAISS vector index to enrich future ticket retrieval.

---

## 2. System Architecture

```text
                                  USER / SUPPORT ENGINEER
                                            │
                                            ▼
                                React 18 + Vite Frontend
                                 (Tailwind CSS Slate UI)
                                            │
                                          HTTP
                                            │
                                            ▼
                                  FastAPI Backend (Py3.14)
                                            │
               ┌────────────────────────────┼────────────────────────────┐
               │                            │                            │
               ▼                            ▼                            ▼
      Pydantic Validation           Service Layer                  JWT Security
      (Schemas & Guardrails)   (Ticket, Agent, Approvals)       (bcrypt Hashing & RBAC)
                                            │
                 ┌──────────────────────────┼──────────────────────────┐
                 ▼                          ▼                          ▼
          SQLite Database                AI Agent                 RAG Engine
        (SQLAlchemy ORM)           (Groq LLM Client)       (SentenceTransformers)
                 │                          │                          │
                 │                          │                          ▼
                 │                          │                     FAISS Store
                 │                          │                (Ticket & KB Index)
                 │                          │                          │
                 │                          └───────────┬──────────────┘
                 │                                      ▼
                 │                            AI Recommendation
                 │                                      │
                 │                                      ▼
                 │                               HUMAN ENGINEER
                 │                                      │
                 │                            ┌─────────┼─────────┐
                 │                            ▼         ▼         ▼
                 │                         APPROVE   MODIFY    REJECT
                 │                            │         │
                 │                            └────┬────┘
                 │                                 ▼
                 │                          FINAL RESOLUTION
                 │                                 │
                 └─────────────────────────────────┼──────────────────────────┐
                                                   ▼                          ▼
                                            SQLite Saved             Loopback Vectorized
                                             Resolution               into FAISS Index
```

---

## 3. Technology Stack

| Technology | Role & Purpose |
| :--- | :--- |
| **Python 3.14 + FastAPI** | Asynchronous REST API framework. |
| **SQLite + SQLAlchemy ORM** | Relational database persistence and ORM models. |
| **Pydantic v2** | API payload validation and LLM output JSON schema enforcement. |
| **Groq SDK** | High-speed LLM inference using models like `llama-3.3-70b-versatile`. |
| **SentenceTransformers** | Local vector embeddings (`all-MiniLM-L6-v2`) running offline. |
| **FAISS (`faiss-cpu`)** | Vector similarity search over historical tickets and KB articles. |
| **React 18 + Vite + Tailwind CSS** | Enterprise dashboard UI with dark slate theme, responsive sidebar, confidence gauges, and approval drawers. |
| **JWT + bcrypt** | Password hashing and Role-Based Access Control (`USER`, `SUPPORT_ENGINEER`, `ADMIN`). |

---

## 4. Project Directory Structure

```text
digiplus-ai-support/
├── README.md                           # Documentation
├── .gitignore                          # Git ignore configuration
├── .env.example                        # Environment configuration template
├── docker-compose.yml                  # Docker container configuration
│
├── backend/
│   ├── requirements.txt                # Backend dependencies
│   ├── run.py                          # Application entry point
│   ├── app/
│   │   ├── main.py                     # FastAPI application router setup
│   │   ├── config.py                   # Environment settings loader
│   │   ├── api/                        # HTTP API controllers (auth, tickets, agent, approvals, knowledge, analytics)
│   │   ├── database/                   # Database engine, SessionLocal, and seed script
│   │   ├── models/                     # SQLAlchemy ORM models
│   │   ├── schemas/                    # Pydantic schemas
│   │   ├── services/                   # Business logic layer
│   │   ├── ai/                         # Groq client, prompts, guardrails, output parser
│   │   ├── rag/                        # Embeddings, FAISS vector store, ingestion scripts, retriever
│   │   ├── security/                   # Bcrypt password hashing & JWT utilities
│   │   └── utils/                      # Logging & custom exception handling
│   ├── data/                           # Markdown knowledge base files and dataset caches
│   ├── vector_store/                   # Persisted FAISS vector index files
│   └── tests/                          # Pytest suite
│
└── frontend/
    ├── package.json                    # Node dependencies
    ├── vite.config.js                  # Vite dev server configuration
    ├── index.html                      # HTML entrypoint
    └── src/
        ├── App.jsx                     # Main application layout and routing
        ├── main.jsx                    # React mounting entry point
        ├── api/client.js               # Centralized Axios API client
        ├── components/                 # UI components
        ├── pages/                      # Application pages
        ├── context/AuthContext.jsx     # Authentication context provider
        └── utils/                      # Formatters and constants
```

---

## 5. Setup & Installation Instructions

### Prerequisites
- Python 3.10 or higher
- Node.js v18 or higher and npm

### 1. Environment Configuration
Copy `.env.example` to `.env` inside the `backend/` directory:
```bash
cp .env.example backend/.env
```

### 2. Backend Setup
Navigate to the `backend/` folder and install dependencies:
```bash
cd backend
pip install -r requirements.txt
```

### 3. Data Ingestion & Vector Store Indexing
Run the ingestion scripts to build the FAISS vector indices:
```bash
# Index local Markdown Knowledge Base articles
python -m app.rag.ingest_knowledge_base

# Index Hugging Face support dataset
python -m app.rag.ingest_dataset
```

### 4. Run Backend Server
```bash
python run.py
```
- API Base URL: `http://localhost:8000/`
- Interactive OpenAPI Documentation: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 5. Frontend Setup & Run
In a separate terminal, navigate to the `frontend/` folder:
```bash
cd frontend
npm install
npm run dev
```
- React Web Application: `http://localhost:5173/`

---

## 6. Pre-seeded Demo Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **User** | `user@digiplus.com` | `user123` | Create incidents, view own tickets, add comments. |
| **Support Engineer** | `engineer@digiplus.com` | `engineer123` | Access Review Queue, review AI diagnosis, approve/modify solutions, manage KB. |
| **Administrator** | `admin@digiplus.com` | `admin123` | Full access, user management, trigger vector re-indexing. |

---

## 7. Key Operational Workflows

### RAG Incident Analysis Workflow
1. User submits an issue: *"Cannot connect to corporate VPN after password change."*
2. Input text passes security guardrails (length check, prompt injection safety).
3. Backend converts text to a vector using `SentenceTransformer('all-MiniLM-L6-v2')`.
4. FAISS searches `ticket_index` (Hugging Face dataset) and `kb_index` (Markdown articles) for similar records.
5. Retrieved context is passed to Groq LLM with strict JSON schema instructions.
6. Pydantic validates LLM JSON output and assigns a confidence score.

### Human-in-the-Loop Approval & Loopback
1. Ticket status moves to `WAITING_FOR_ENGINEER`.
2. Support Engineer reviews diagnosis, confidence gauge, and RAG evidence tabs.
3. Engineer selects an action:
   - **APPROVE**: Recommendation becomes supported resolution.
   - **MODIFY**: Engineer adjusts resolution text; both versions preserved.
   - **REJECT**: Reason recorded for review.
   - **ESCALATE**: Escalates ticket for senior support.
4. When ticket reaches `RESOLVED`, the final approved solution is automatically vectorized and appended to the FAISS `ticket_index` so future incidents benefit from past human decisions.

---

## 8. Automated Testing

Run the backend Pytest suite:
```bash
cd backend
pytest -v tests/
```

Test coverage includes Authentication, Ticket CRUD, RAG Vector Retrieval, AI Output Parsing, and Human Approvals.

---

## 9. API Reference Summary

- `POST /auth/login`: Authenticate and obtain JWT access token.
- `POST /tickets`: Create a new support ticket.
- `GET /tickets`: List tickets with optional status and priority filters.
- `POST /tickets/{id}/analyze`: Trigger AI RAG reasoning pipeline.
- `GET /tickets/{id}/similar`: Retrieve RAG evidence matches.
- `GET /approvals`: List tickets awaiting human engineer review.
- `POST /approvals/{ticket_id}`: Submit engineer decision (APPROVE, MODIFY, REJECT, ESCALATE).
- `POST /knowledge/reindex`: Rebuild FAISS Knowledge Base vector index.
- `GET /analytics/stats`: System metrics data for dashboard cards.
