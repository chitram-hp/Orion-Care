<div align="center">

# 🏥 Orion Care

### AI-Powered Hospital Information Platform

**Ask it anything. It answers from real hospital data — never a guess.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![LangChain](https://img.shields.io/badge/LangChain-RAG-1C3C3C)](https://www.langchain.com/)
[![Pinecone](https://img.shields.io/badge/Pinecone-Vector%20DB-000000)](https://www.pinecone.io/)

[Repository](https://github.com/chitram-hp/Orion-Care) · [Report a Bug](https://github.com/chitram-hp/Orion-Care/issues) · [Request a Feature](https://github.com/chitram-hp/Orion-Care/issues)

</div>

---

## What is Orion Care?

**Orion Care** is a full-stack hospital information system built around a **Retrieval-Augmented Generation (RAG) AI agent**. Instead of letting an LLM improvise answers about hospital timings, doctors, or insurance, every response is grounded in a real knowledge base — embedded, stored in a vector database, retrieved, and cited. If the answer isn't in the data, Orion Care says so instead of making something up.

It's built the way a production system should be: authenticated users, a real MongoDB-backed data layer, a proper prompt-engineering pipeline, and a UI that doesn't feel like a demo.

> 📌 **Honest scope note:** this README describes exactly what's implemented and working today. Where something is a natural next step rather than a finished feature, it's called out explicitly in [Roadmap](#-roadmap) — not silently implied.

---

## ✨ Highlights

| | |
|---|---|
| 🤖 **RAG, not vibes** | Every chatbot answer is retrieved from an embedded hospital knowledge base before generation — hallucination is architecturally discouraged, not just prompted against. |
| 🧠 **Real prompt engineering** | Layered role, safety/guardrail, few-shot, and formatting prompts — not a single string jammed into an API call. |
| 🚨 **Emergency-aware** | The agent detects emergency language and leads with emergency contact info before anything else. |
| 🔐 **Actual auth** | JWT + bcrypt, protected routes, per-user data — not a mocked login screen. |
| 🎨 **A theme system with personality** | An animated light/dark toggle (Framer Motion) that persists per-user in MongoDB, not just `localStorage`. |
| 🧩 **Vector DB with a safety net** | Uses Pinecone in production, but automatically falls back to a local cosine-similarity store so the whole project runs without a paid vector DB in dev. |
| 🛡️ **Security by default** | Helmet, rate limiting, Mongo sanitization, XSS protection, and a lightweight prompt-injection guard, out of the box. |

---

## 🧭 How it works

```
                     ┌─────────────────────────────┐
                     │   React 19 + TypeScript UI   │
                     │  (Vite · Tailwind · Framer)  │
                     └──────────────┬──────────────┘
                                    │ Axios / React Query
                                    ▼
                     ┌─────────────────────────────┐
                     │      Express.js REST API      │
                     │ JWT auth · Helmet · Rate-limit │
                     └──────────────┬──────────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              ▼                                           ▼
   ┌─────────────────────┐                   ┌─────────────────────────┐
   │   MongoDB Atlas       │                   │   Orion Care AI Agent    │
   │ Users · Doctors ·      │                   │      (LangChain.js)      │
   │ Departments · Chats ·  │                   │                           │
   │ Appointments · FAQs    │                   │  1. Embed the question   │
   └─────────────────────┘                   │  2. similaritySearch() → │
                                                │     Pinecone / local     │
                                                │  3. Inject context into  │
                                                │     a layered prompt     │
                                                │  4. gpt-4o generates the │
                                                │     grounded answer      │
                                                └─────────────────────────┘
```

Full breakdown, including the exact request lifecycle for a chat message, lives in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## 🛠️ Tech Stack

**Frontend** — React 19 · TypeScript · Vite · Tailwind CSS · Framer Motion · React Router · React Query · Axios · react-markdown

**Backend** — Node.js · Express.js · JWT · bcrypt · Helmet · express-rate-limit · express-mongo-sanitize · xss-clean

**AI / RAG** — LangChain.js · OpenAI (`gpt-4o` + `text-embedding-3-small`) · Pinecone (with local fallback) · layered prompt engineering · conversation memory

**Database** — MongoDB Atlas via Mongoose

---

## 📁 Project Structure

```
Orion-Care/
├── client/                      # React frontend
│   └── src/
│       ├── components/          # Navbar, ThemeToggle, ChatBubble, ProtectedRoute...
│       ├── pages/                # Home, Chat, Doctors, Departments, Appointment,
│       │                          # About, Profile, Login, Register, NotFound
│       ├── context/               # AuthContext, ThemeContext
│       └── services/               # api.ts — typed Axios client
│
├── server/                      # Express backend
│   ├── agent/                    # hospitalAgent.js — the LangChain RAG pipeline
│   ├── prompts/                   # systemPrompt.js — role/safety/few-shot/format prompts
│   ├── vector/                     # vectorStore.js — Pinecone client + local fallback store
│   ├── embeddings/                  # ingest.js + hospitalData/*.json knowledge base
│   ├── controllers/, routes/,         # REST API layer
│   │   models/, middlewares/, config/, utils/
│   └── server.js
│
└── docs/
    └── ARCHITECTURE.md           # Deep-dive on the RAG pipeline and request flow
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB connection string (Atlas or local)
- An OpenAI API key
- *(Optional)* A Pinecone API key + index — without one, RAG runs on the built-in local vector store

### 1. Clone the repo

```bash
git clone https://github.com/chitram-hp/Orion-Care.git
cd Orion-Care
```

### 2. Backend

```bash
cd server
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, OPENAI_API_KEY (and Pinecone vars, if using Pinecone)
```

Load the hospital knowledge base into the vector store:

```bash
npm run ingest
```

*(Optional)* Seed MongoDB with sample doctors/departments:

```bash
node utils/seed.js
```

Start the API:

```bash
npm run dev      # http://localhost:5000
```

### 3. Frontend

```bash
cd client
npm install
npm run dev       # http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:5000` automatically.

### 4. Take it for a spin

1. Open `http://localhost:5173`, register an account, and log in.
2. Head to **Chat** and try:
   - *"What are the OPD timings?"*
   - *"Is there a blood bank available?"*
   - *"What insurance do you accept?"*
   - *"My chest hurts and I can't breathe"* → watch the emergency guardrail kick in.
3. Flip the theme toggle in the top-right corner — your preference is saved to your user profile in MongoDB and restored next time you log in.

---

## 🔑 Environment Variables

`server/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | – | `5000` | API port |
| `CLIENT_URL` | – | `http://localhost:5173` | Allowed CORS origin |
| `MONGO_URI` | ✅ | – | MongoDB connection string |
| `JWT_SECRET` | ✅ | – | Long random secret for signing JWTs |
| `JWT_EXPIRES_IN` | – | `7d` | Token lifetime |
| `OPENAI_API_KEY` | ✅ | – | Used for chat completion + embeddings |
| `OPENAI_CHAT_MODEL` | – | `gpt-4o` | Chat model |
| `OPENAI_EMBEDDING_MODEL` | – | `text-embedding-3-small` | Embedding model |
| `PINECONE_API_KEY` | – | – | If unset, falls back to the local vector store |
| `PINECONE_INDEX` | – | `hospital-agent` | Pinecone index name |

---

## 📡 API Reference

```
POST   /api/auth/register        Create an account
POST   /api/auth/login           Get a JWT

GET    /api/profile              Current user profile
PUT    /api/profile/theme        Persist light/dark theme preference

POST   /api/chat                 Ask the AI agent a question (RAG pipeline)
GET    /api/chat/history         Fetch this user's chat history

GET    /api/doctors              List / search doctors
POST   /api/doctors              Create a doctor           (admin)
PUT    /api/doctors/:id          Update a doctor            (admin)
DELETE /api/doctors/:id          Remove a doctor            (admin)

GET    /api/departments          List departments
POST   /api/departments          Create a department        (admin)

POST   /api/appointments         Book an appointment
GET    /api/appointments         List your appointments

POST   /api/feedback             Submit feedback
GET    /api/faqs                 List FAQs
```

---

## 🛡️ Security

- **Helmet** for hardened HTTP headers, CORS locked to `CLIENT_URL`
- **JWT + bcrypt** for authentication and password storage
- **Rate limiting** globally and specifically on `/api/chat`
- **`express-mongo-sanitize` + `xss-clean`** on all incoming input
- **Similarity-score threshold** on retrieval — low-confidence matches are excluded rather than fed to the model, cutting down on hallucination risk
- **Prompt-injection heuristics** layered on top of a strict "answer only from retrieved context" system prompt

---

## 🗺️ Roadmap

Orion Care's core — auth, data layer, RAG pipeline, chat UI, theming, and the doctor/department/appointment APIs — is built and working end to end. These are the natural next steps, not yet implemented:

- [ ] Full admin dashboard **UI** (the admin APIs already exist — this is a UI on top of them)
- [ ] Role-based access beyond user/admin (receptionist, doctor, nurse, lab, pharmacist)
- [ ] Voice input/output via the Web Speech API
- [ ] Chat-to-PDF export
- [ ] Email/SMS notifications (appointment reminders, report-ready alerts)
- [ ] Laboratory, pharmacy, and blood bank modules
- [ ] CI/CD + Docker + deployment configs (Vercel / Render / MongoDB Atlas)

Contributions toward any of these are very welcome — see below.

---

## 🤝 Contributing

Issues and pull requests are welcome at [github.com/chitram-hp/Orion-Care](https://github.com/chitram-hp/Orion-Care). If you're picking up a Roadmap item, opening an issue first to discuss the approach is appreciated.

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for details.

---

<div align="center">

Built with care for a hospital that never sleeps. 🏥

</div>
