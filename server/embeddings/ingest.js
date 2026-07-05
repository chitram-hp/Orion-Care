/**
 * RAG Ingestion Script
 * Usage: npm run ingest
 *
 * Reads all JSON knowledge files under embeddings/hospitalData,
 * chunks them (they're already pre-chunked as short factual passages),
 * embeds each chunk with OpenAI embeddings, and upserts into the
 * configured vector store (Pinecone if PINECONE_API_KEY is set,
 * otherwise a local JSON store at server/vector/local-store.json).
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { upsertDocuments } from "../vector/vectorStore.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "hospitalData");

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("[ingest] WARNING: OPENAI_API_KEY is not set. Ingesting documents with mock embeddings for keyword fallback.");
  }

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"));
  let allChunks = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
    const docs = JSON.parse(raw);
    for (const doc of docs) {
      allChunks.push({
        id: doc.id,
        text: doc.text,
        metadata: { category: doc.category, source: file },
      });
    }
  }

  console.log(`[ingest] Found ${allChunks.length} chunks across ${files.length} files.`);
  const result = await upsertDocuments(allChunks);
  console.log(`[ingest] Done. Backend: ${result.backend}, upserted: ${result.count} vectors.`);
}

main().catch((err) => {
  console.error("[ingest] Failed:", err);
  process.exit(1);
});
