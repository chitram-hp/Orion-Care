# Architecture

```
User (Browser)
   |
   v
React 19 + TS + Vite + Tailwind (client/)
   |  Axios + React Query
   v
Express.js API (server/)
   |  JWT auth, Helmet, rate limiting, sanitization
   |-- controllers/  -> business logic
   |-- routes/        -> REST endpoints
   |-- models/         -> Mongoose schemas (MongoDB Atlas)
   |
   `-- AI Agent (agent/hospitalAgent.js)
         |
         |-- 1. similaritySearch() -> vector/vectorStore.js
         |       Pinecone (if PINECONE_API_KEY set)
         |       or local JSON cosine-similarity store (dev fallback)
         |
         |-- 2. buildSystemPrompt() -> prompts/systemPrompt.js
         |       Role + Safety/Guardrails + Formatting + Few-shot examples
         |
         |-- 3. LangChain ChatPromptTemplate + ChatOpenAI (gpt-4o)
         |
         `-- 4. Response + sources saved to ChatHistory (MongoDB)
```

## RAG ingestion flow

```
server/embeddings/hospitalData/*.json   (FAQs, policies, insurance, emergency, doctors, departments)
        |
        v  npm run ingest
server/embeddings/ingest.js
        |  chunk -> embed (OpenAI text-embedding-3-small)
        v
vector/vectorStore.js -> Pinecone index OR local-store.json
```

## Request flow for a chat message

1. Client POSTs `{ message }` to `/api/chat` with a JWT bearer token.
2. `chatController.chat` loads the user's `ChatHistory` doc.
3. `askHospitalAgent(message, history)`:
   - Runs a lightweight prompt-injection heuristic check.
   - Embeds the question and queries the vector store for the top 4 matches above a similarity threshold.
   - Builds a LangChain `ChatPromptTemplate` combining the system prompt, few-shot examples, prior turns, and retrieved context.
   - Invokes `gpt-4o` and parses the string output.
4. The exchange (user + assistant messages, with cited source categories) is appended to `ChatHistory` and returned to the client.

## What's implemented vs. stubbed

**Fully implemented:** auth (register/login/JWT), protected routes, MongoDB models,
RAG pipeline (embedding + retrieval + generation), LangChain prompt engineering
(role/safety/few-shot/formatting), chat UI with markdown + history, doctors/departments/
appointments/feedback/FAQ CRUD APIs, theme system (persisted per-user in MongoDB),
security middleware (helmet, rate limiting, sanitization, XSS protection), animated
theme toggle.

**Not implemented (left as extension points):** full admin dashboard UI (APIs exist,
UI does not), voice input/output, chat PDF export, email notifications, Docker/CI
config, deployed hosting. These are straightforward to add on top of the existing
API surface.
