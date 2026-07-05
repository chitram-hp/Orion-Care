import { upsertDocuments } from "../vector/vectorStore.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_STORE_PATH = path.join(__dirname, "../vector/local-store.json");

export async function syncToVector(category, doc, isDelete = false) {
  if (!doc) return;
  const id = `${category}-${doc._id}`;

  if (isDelete) {
    if (fs.existsSync(LOCAL_STORE_PATH)) {
      try {
        const store = JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf-8"));
        const filtered = store.filter((r) => r.id !== id);
        fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(filtered, null, 2));
      } catch (err) {
        console.error("[vectorSync] Failed to delete from local store:", err.message);
      }
    }
    if (process.env.PINECONE_API_KEY) {
      try {
        const { Pinecone } = await import("@pinecone-database/pinecone");
        const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
        const index = pc.index(process.env.PINECONE_INDEX || "hospital-agent");
        await index.deleteOne(id);
      } catch (err) {
        console.error("[vectorSync] Failed to delete from Pinecone:", err.message);
      }
    }
    return;
  }

  let text = "";
  if (category === "doctors") {
    text = `Dr. ${doc.name}, ${doc.specialty}, ${doc.department}. Experience: ${doc.experienceYears} years. Languages: ${doc.languages?.join(", ")}. Fee: ₹${doc.consultationFee}. Available: ${doc.availability}. Room ${doc.roomNumber}.`;
  } else if (category === "departments") {
    text = `${doc.name} department. ${doc.description}. Floor: ${doc.floor}. Hours: ${doc.workingHours}. Services: ${doc.services?.join(", ")}.`;
  } else if (category === "hospital") {
    text = `${doc.name}. ${doc.tagline}. Address: ${doc.address}, ${doc.city}. Phone: ${doc.phone}. Emergency: ${doc.emergencyPhone}. OPD: ${doc.opdTimings}. Parking: ${doc.parking}. ICU: ${doc.icu}. Pharmacy 24/7. Facilities: ${doc.facilities?.join(", ")}.`;
  } else if (category === "faqs") {
    text = `Q: ${doc.question} A: ${doc.answer}`;
  } else if (category === "lab") {
    text = `${doc.name} (${doc.code}): ₹${doc.price}, ${doc.duration}. ${doc.description || ""}`;
  } else if (category === "pharmacy") {
    text = `${doc.name} (${doc.genericName}): ₹${doc.price}, stock: ${doc.stock}. Rx: ${doc.prescriptionRequired ? "required" : "not required"}.`;
  } else if (category === "insurance") {
    text = `${doc.provider}. Plans: ${doc.plans?.join(", ")}. Claims: ${doc.claimProcess}. Documents: ${doc.requiredDocuments?.join(", ")}.`;
  } else if (category === "emergency") {
    text = `${doc.name}: ${doc.description}. Phone: ${doc.phone}. Location: ${doc.location}. 24/7: ${doc.is24x7}. ${doc.procedure || ""}`;
  }

  if (!text) return;

  const chunk = { id, text, metadata: { category, source: "live-sync" } };

  try {
    await upsertDocuments([chunk]);
  } catch (err) {
    // If embedding fails (e.g. no key), fallback to storing plain-text directly for fallback keyword-match search
    if (!process.env.OPENAI_API_KEY) {
      try {
        const store = fs.existsSync(LOCAL_STORE_PATH) ? JSON.parse(fs.readFileSync(LOCAL_STORE_PATH, "utf-8")) : [];
        const idx = store.findIndex((r) => r.id === id);
        const record = { id, text, metadata: { category, source: "live-sync" }, embedding: [] };
        if (idx >= 0) store[idx] = record;
        else store.push(record);
        fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2));
      } catch (e) {
        console.error("[vectorSync] Failed to write plain text to local store:", e.message);
      }
    } else {
      console.error("[vectorSync] Sync failed even with OpenAI key:", err.message);
    }
  }
}
