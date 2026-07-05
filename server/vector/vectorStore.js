/**
 * Vector Store abstraction.
 *
 * If PINECONE_API_KEY is set, we use Pinecone as the vector database.
 * Otherwise we transparently fall back to a lightweight local JSON
 * cosine-similarity store (server/vector/local-store.json) so the
 * project runs end-to-end without requiring a paid Pinecone account
 * during development.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STORE_PATH = path.join(__dirname, "local-store.json");

const EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL || "text-embedding-3-small";

function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

export async function embedText(text) {
  const openai = getOpenAI();
  if (!openai) return [];
  const res = await openai.embeddings.create({ model: EMBEDDING_MODEL, input: text });
  return res.data[0].embedding;
}

function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-10);
}

function usePinecone() {
  return Boolean(process.env.PINECONE_API_KEY);
}

// ---------- Pinecone backend ----------
let pineconeIndex = null;
async function getPineconeIndex() {
  if (pineconeIndex) return pineconeIndex;
  const { Pinecone } = await import("@pinecone-database/pinecone");
  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  pineconeIndex = pc.index(process.env.PINECONE_INDEX || "hospital-agent");
  return pineconeIndex;
}

// ---------- Local JSON fallback backend ----------
function readLocalStore() {
  if (!fs.existsSync(LOCAL_STORE_PATH)) return [];
  return JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf-8"));
}
function writeLocalStore(records) {
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(records, null, 2));
}

/**
 * Upsert an array of { id, text, metadata } chunks.
 */
export async function upsertDocuments(chunks) {
  const withEmbeddings = [];
  for (const chunk of chunks) {
    const embedding = await embedText(chunk.text);
    withEmbeddings.push({ ...chunk, embedding });
  }

  if (usePinecone()) {
    const index = await getPineconeIndex();
    await index.upsert(
      withEmbeddings.map((c) => ({
        id: c.id,
        values: c.embedding,
        metadata: { text: c.text, ...c.metadata },
      }))
    );
    return { backend: "pinecone", count: withEmbeddings.length };
  } else {
    const store = readLocalStore();
    for (const c of withEmbeddings) {
      const idx = store.findIndex((r) => r.id === c.id);
      const record = { id: c.id, text: c.text, metadata: c.metadata, embedding: c.embedding };
      if (idx >= 0) store[idx] = record;
      else store.push(record);
    }
    writeLocalStore(store);
    return { backend: "local-json", count: withEmbeddings.length };
  }
}

/**
 * Semantic search - returns top K { text, metadata, score }
 */
export async function similaritySearch(query, topK = 4) {
  if (!process.env.OPENAI_API_KEY) {
    const store = readLocalStore();
    if (!store.length) return [];

    const queryWords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    if (!queryWords.length) return [];

    const scored = store.map((r) => {
      let matches = 0;
      const textLower = (r.text || "").toLowerCase();
      for (const w of queryWords) {
        if (textLower.includes(w)) {
          matches += 1;
        }
      }
      const score = matches / queryWords.length;
      return {
        text: r.text,
        metadata: r.metadata,
        score,
      };
    });

    return scored
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  let queryEmbedding;
  try {
    queryEmbedding = await embedText(query);
  } catch (err) {
    // Fallback to keyword matching if embedding creation fails
    const store = readLocalStore();
    if (!store.length) return [];

    const queryWords = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    if (!queryWords.length) return [];

    const scored = store.map((r) => {
      let matches = 0;
      const textLower = (r.text || "").toLowerCase();
      for (const w of queryWords) {
        if (textLower.includes(w)) {
          matches += 1;
        }
      }
      const score = matches / queryWords.length;
      return {
        text: r.text,
        metadata: r.metadata,
        score,
      };
    });

    return scored
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  if (usePinecone()) {
    const index = await getPineconeIndex();
    const result = await index.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
    });
    return (result.matches || []).map((m) => ({
      text: m.metadata?.text || "",
      metadata: m.metadata,
      score: m.score,
    }));
  } else {
    const store = readLocalStore();
    const scored = store.map((r) => ({
      text: r.text,
      metadata: r.metadata,
      score: cosineSimilarity(queryEmbedding, r.embedding),
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }
}
