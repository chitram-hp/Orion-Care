# Hospital Information AI Agent — MediAssist

An AI agent that answers hospital-related questions (timings, doctors, departments,
insurance, emergency services, ICU/blood bank availability, etc.) using **Retrieval-
Augmented Generation (RAG)** instead of raw LLM guessing — every answer is grounded
in a hospital knowledge base stored in a vector database.

> **Scope note:** this is a complete, working full-stack scaffold covering the core
> architecture end-to-end (auth, MongoDB, RAG + LangChain agent, chat UI, theming,
> doctors/departments/appointments APIs, security middleware). A few "nice to have"
> items from the original spec — a full admin dashboard *UI*, voice input/output,
> chat PDF export, email notifications, and CI/Docker/hosting config — are **not**
> included, so I'm not overstating what's here. See `docs/ARCHITECTURE.md` for the
> exact implemented-vs-stubbed breakdown.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, React Query, Axios, react-markdown
- **Backend:** Node.js, Express.js, JWT auth, bcrypt, Helmet, rate limiting, mongo-sanitize, xss-clean
- **AI:** LangChain.js + OpenAI (`gpt-4o`), prompt engineering (role/system/safety/few-shot/formatting prompts), conversation memory
- **Database:** MongoDB Atlas via Mongoose
- **Vector DB:** Pinecone (falls back automatically to a local JSON cosine-similarity store if no Pinecone key is set, so you can run the whole thing without a paid vector DB during development)

## Folder Structure

```
Hospital-Agent/
├── client/                 # React frontend
│   └── src/
│       ├── components/     # Navbar, ThemeToggle, ChatBubble, ProtectedRoute, ...
│       ├── pages/           # Home, Chat, Doctors, Departments, Appointment, About, Profile, Login, Register, NotFound
│       ├── context/          # AuthContext, ThemeContext
│       └── services/          # api.ts (Axios client)
├── server/                 # Express backend
│   ├── agent/               # hospitalAgent.js — the LangChain RAG agent
│   ├── prompts/              # systemPrompt.js — prompt engineering
│   ├── vector/                 # vectorStore.js — Pinecone / local fallback
│   ├── embeddings/               # ingest.js + hospitalData/*.json (knowledge base)
│   ├── controllers/, routes/, models/, middlewares/, config/, utils/
│   └── server.js
└── docs/
    └── ARCHITECTURE.md
```

## Prerequisites

- Node.js 18+
- A MongoDB Atlas connection string (or local MongoDB)
- An OpenAI API key
- (Optional) A Pinecone API key + index — without it, RAG still works via the local fallback vector store

## 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET, OPENAI_API_KEY (and Pinecone vars if using Pinecone)
```

Ingest the hospital knowledge base into the vector store:

```bash
npm run ingest
```

(Optional) Seed MongoDB with sample doctors/departments for the Doctors/Departments pages:

```bash
node utils/seed.js
```

Run the API:

```bash
npm run dev     # nodemon, http://localhost:5000
# or
npm start
```

## 2. Frontend Setup

```bash
cd client
npm install
npm run dev      # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:5000` (see `client/vite.config.ts`).

## 3. Try it out

1. Open `http://localhost:5173`, register an account, log in.
2. Go to **Chat** and ask things like:
   - "What are the OPD timings?"
   - "Is there a blood bank available?"
   - "What insurance do you accept?"
   - "My chest hurts and I can't breathe" (triggers the emergency-first guardrail)
3. Toggle the theme (top-right) — the choice is saved to your MongoDB user document and restored on next login.

## Environment Variables (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `PORT` | no | API port, default 5000 |
| `CLIENT_URL` | no | For CORS, default `http://localhost:5173` |
| `MONGO_URI` | yes | MongoDB Atlas/local connection string |
| `JWT_SECRET` | yes | Long random string for signing JWTs |
| `JWT_EXPIRES_IN` | no | Default `7d` |
| `OPENAI_API_KEY` | yes | Used for both chat completion and embeddings |
| `OPENAI_CHAT_MODEL` | no | Default `gpt-4o` |
| `OPENAI_EMBEDDING_MODEL` | no | Default `text-embedding-3-small` |
| `PINECONE_API_KEY` | no | If unset, uses the local JSON vector store instead |
| `PINECONE_INDEX` | no | Default `hospital-agent` |

## REST API Summary

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/profile
PUT    /api/profile/theme
POST   /api/chat
GET    /api/chat/history
GET    /api/doctors
POST   /api/doctors            (admin)
PUT    /api/doctors/:id        (admin)
DELETE /api/doctors/:id        (admin)
GET    /api/departments
POST   /api/departments        (admin)
POST   /api/appointments
GET    /api/appointments
POST   /api/feedback
GET    /api/faqs
```

## Security measures implemented

- Helmet HTTP headers, CORS restricted to `CLIENT_URL`
- JWT auth + bcrypt password hashing
- Global + chat-specific rate limiting
- `express-mongo-sanitize` and `xss-clean` on all input
- Prompt-injection heuristic guard + strict "answer only from retrieved context" system prompt
- Similarity-score threshold so low-confidence retrieval results are excluded, reducing hallucination risk

## Extending this project

- **Admin UI:** the admin-only APIs already exist (`POST/PUT/DELETE /api/doctors`, etc.) — build a protected `/admin` page that calls them.
- **Voice:** integrate the Web Speech API (`SpeechRecognition` / `speechSynthesis`) directly in `Chat.tsx`.
- **PDF export:** use a library like `jsPDF` client-side on the existing chat history.
- **Deployment:** deploy `client/` to Vercel, `server/` to Render/Railway, and point `CLIENT_URL`/`VITE` proxy at the deployed URLs.
