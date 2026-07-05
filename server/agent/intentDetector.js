/**
 * Orion Care — Precision Intent Detector v3.0
 * Classifies user questions into specific intents using layered regex.
 * Never returns "general" unless truly no intent matched.
 */

const LANGUAGE_KEYWORDS = ["tamil","hindi","telugu","malayalam","kannada","bengali","marathi","gujarati","punjabi","urdu","english"];

const SPECIALTY_MAP = {
  cardiolog:"Cardiology", heart:"Cardiology", cardiac:"Cardiology",
  orthoped:"Orthopedics", bone:"Orthopedics", joint:"Orthopedics",
  neurolog:"Neurology", brain:"Neurology", spine:"Neurology",
  pediatr:"Pediatrics", child:"Pediatrics", infant:"Pediatrics", kids:"Pediatrics",
  dermatolog:"Dermatology", skin:"Dermatology",
  ent:"ENT", ear:"ENT", nose:"ENT", throat:"ENT",
  gynecolog:"Gynecology", obstetric:"Gynecology", "women's health":"Gynecology",
  oncolog:"Oncology", cancer:"Oncology",
  psychiatr:"Psychiatry", mental:"Psychiatry",
  ophthalmolog:"Ophthalmology", eye:"Ophthalmology",
  pulmonolog:"Pulmonology", lung:"Pulmonology", respiratory:"Pulmonology",
  nephrolog:"Nephrology", kidney:"Nephrology",
  urolog:"Urology",
  gastro:"Gastroenterology", stomach:"Gastroenterology", digestion:"Gastroenterology",
  dental:"Dental", dentist:"Dental", tooth:"Dental",
  radiolog:"Radiology", xray:"Radiology",
  "general medicine":"General Medicine", "general physician":"General Medicine",
  endocrinolog:"Endocrinology", diabetes:"Endocrinology", thyroid:"Endocrinology",
  "plastic surgery":"Plastic Surgery", cosmet:"Plastic Surgery",
};

export function detectIntents(question, history = [], sessionState = null) {
  const q = (question || "").toLowerCase().trim();
  const recent = (history || []).slice(-6).map(m => (m.content || "").toLowerCase()).join(" ");
  const intents = new Set();

  // ── Slot selection from pending booking context ──
  if (sessionState?.pendingBooking?.offeredSlots?.length) {
    const ordinal = /\b(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th|one|two|three|four|five|[1-5])\b/i.test(q);
    const slotWord = /\b(slot|confirm|yes|book|take|select|choose|go with|i.?ll take|that one)\b/i.test(q);
    if (ordinal || slotWord || /^(yes|y|ok|okay|confirm|book it|done|sure|yep)$/i.test(q)) {
      intents.add("select_slot"); intents.add("book_appointment");
    }
  }

  // ── Appointment actions ──
  const cancelPat = /\b(cancel|cancell|withdraw)\b.{0,30}\b(appointment|booking|slot)\b|\bcancel\s+(it|this|that)\b/i;
  const reschedPat = /\b(reschedule|move|change|shift).{0,30}\b(appointment|booking|slot)\b/i;
  const bookPat   = /\b(book|schedule|make|create|set up|fix)\b.{0,30}\b(appointment|consultation|visit|slot)\b|appointment\s+with\s+dr/i;
  const slotSelPat = /\bbook\s+(the\s+)?(first|second|third|fourth|fifth|1st|2nd|3rd|4th|5th|[1-5])(st|nd|rd|th)?\s+(slot|option)\b/i;

  if (slotSelPat.test(q)) { intents.add("select_slot"); intents.add("book_appointment"); }
  if (/^(yes|confirm|book\s+it|okay|sure)\b/i.test(q) && /slot|appointment/i.test(recent)) { intents.add("select_slot"); }
  if (bookPat.test(q)) intents.add("book_appointment");
  if (cancelPat.test(q) || (sessionState?.lastAppointmentId && /\bcancel\b/i.test(q))) intents.add("manage_appointment");
  if (reschedPat.test(q)) intents.add("reschedule_appointment");

  // ── Doctor availability ──
  if (/\b(available|free|open)\b.{0,30}\b(tomorrow|today|this week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d+\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec))\b/i.test(q)) intents.add("doctor_availability");
  if (/\bwho\s+is\s+(available|free|taking\s+patients)\b/i.test(q)) intents.add("doctor_availability");
  if (/\bdoctor\s+availability\b|\bavailability\s+of\s+dr\b/i.test(q)) intents.add("doctor_availability");

  // ── Doctor search ──
  if (/\b(female|male|woman|man)\s+(doctor|dr|specialist|physician)\b|\b(female|male)\s+cardiolog/i.test(q)) intents.add("doctors");
  if (/\b(cheapest|lowest\s+fee|minimum\s+fee|affordable|budget)\b.{0,20}\b(doctor|dr|specialist)\b/i.test(q)) intents.add("doctors");
  if (/\b(most\s+experienced|senior\s+doctor|experienced\s+dr|years?\s+experience)\b/i.test(q)) intents.add("doctors");
  if (/\b(dr\.?|doctor|specialist|physician|surgeon|consultant)\b/i.test(q)) intents.add("doctors");
  if (/\bspeaks?\s+(tamil|hindi|english|telugu|kannada|malayalam)\b/i.test(q)) intents.add("doctors");
  if (extractSpecialty(question)) intents.add("doctors");

  // ── Departments ──
  if (/\b(department|ward|unit|floor|wing|block)\b|\bwhich\s+floor\b|\bwhere\s+is\s+(the\s+)?(cardio|neuro|ortho|pediatr|emer)/i.test(q)) intents.add("departments");

  // ── Lab ──
  if (/\b(lab\s+report|test\s+report|my\s+report|download\s+report|report\s+status|result)\b/i.test(q)) intents.add("lab_reports");
  if (/\b(lab\s+test|blood\s+test|mri|ct\s+scan|x.?ray|ecg|eeg|ultrasound|sonograph|cbc|lipid\s+profile|thyroid|liver\s+function|kidney\s+function|urine\s+test|stool\s+test|covid\s+test|pcr)\b/i.test(q)) intents.add("lab");
  if (/\b(laboratory|pathology|diagnostic|radiology\s+center)\b/i.test(q)) intents.add("lab");
  if (/\b(book|schedule)\s+(a\s+)?(lab|blood|mri|ct|ecg|test|scan)\b/i.test(q)) intents.add("lab");

  // ── Pharmacy ──
  if (/\b(medicine|medication|drug|tablet|capsule|syrup|injection|insulin|paracetamol|amoxicillin|metformin|aspirin|ibuprofen|azithromycin|antibiotic|prescription)\b/i.test(q)) intents.add("pharmacy");
  if (/\b(pharmacy|medical\s+store|dispensary|chemist)\b/i.test(q)) intents.add("pharmacy");
  if (/\b(available|in\s+stock|out\s+of\s+stock)\b.{0,30}\b(medicine|drug|tablet|insulin)\b/i.test(q)) intents.add("pharmacy");

  // ── Insurance ──
  if (/\b(insurance|star\s+health|niva\s+bupa|icici\s+lombard|hdfc\s+ergo|care\s+health|aditya\s+birla|sbi\s+health|bajaj\s+allianz|cashless|claim|policy|coverage|tpa)\b/i.test(q)) intents.add("insurance");
  if (/\b(do\s+you\s+accept|is\s+.+?\s+covered|will\s+my\s+insurance)\b/i.test(q)) intents.add("insurance");

  // ── Blood bank ──
  if (/\b(blood|blood\s+bank|donate\s+blood|blood\s+group|blood\s+stock|transfusion|o\+|o\-|a\+|a\-|b\+|b\-|ab\+|ab\-)\b/i.test(q)) intents.add("blood");

  // ── Emergency ──
  if (/\b(emergency|ambulance|trauma|accident|urgent|critical|icu|intensive\s+care|24.?7)\b/i.test(q)) intents.add("emergency");
  if (isEmergency(question)) intents.add("emergency");

  // ── Appointments (general — not booking) ──
  if (/\b(my\s+appointment|view\s+appointment|appointment\s+status|appointment\s+list|upcoming\s+appointment)\b/i.test(q) && !intents.has("book_appointment")) intents.add("appointments");
  if (/\b(how\s+to\s+book|how\s+do\s+i\s+book|steps\s+to\s+book)\b.{0,30}\bappointment\b/i.test(q)) intents.add("appointments");

  // ── Patients ──
  if (/\b(my\s+record|patient\s+history|medical\s+record|allerg|previous\s+visit|treatment\s+history)\b/i.test(q)) intents.add("patients");

  // ── Timings ──
  if (/\b(opd\s+timing|opd\s+hours|visiting\s+hours|working\s+hours|open\s+(at|from)|close\s+at|what\s+time\s+(does|do)|when\s+(is|does)\s+.{0,20}open)\b/i.test(q)) intents.add("timings");

  // ── Contact ──
  if (/\b(contact|phone\s+number|call|reach|helpline|email|address|location|how\s+to\s+contact|get\s+in\s+touch)\b/i.test(q)) intents.add("contact");

  // ── Hospital info ──
  if (/\b(parking|cafeteria|wifi|atm|branch|facilit|wheelchair|accessib|icu\s+facilit|nicu|trauma\s+center|how\s+many\s+beds)\b/i.test(q)) intents.add("hospital");
  if (/\b(about\s+(the\s+)?hospital|hospital\s+info|tell\s+me\s+about)\b/i.test(q)) intents.add("hospital");

  // ── Policies ──
  if (/\b(polic|rules|regulation|visitor\s+polic|admission\s+polic|discharge\s+polic|refund)\b/i.test(q)) intents.add("policies");

  // ── Billing ──
  if (/\b(bill|billing|invoice|payment|fee|charges|cost|how\s+much|price\s+of|consultation\s+fee)\b/i.test(q) && !intents.has("lab") && !intents.has("pharmacy")) intents.add("billing");

  // ── Notifications / reminders ──
  if (/\b(reminder|alert|notification|remind\s+me|medicine\s+reminder)\b/i.test(q)) intents.add("notifications");

  // ── Feedback ──
  if (/\b(feedback|complaint|review|rating|suggest|appreciate|terrible|excellent\s+service|poor\s+service)\b/i.test(q)) intents.add("feedback");

  // ── Admin / stats ──
  if (/\b(how\s+many|total\s+number|statistics|how\s+many\s+(patients|doctors|beds|departments))\b/i.test(q)) intents.add("admin");

  // ── FAQ fallback ──
  if (/\b(how\s+do\s+i|what\s+is|where\s+is|when\s+(is|does|will)|can\s+i|is\s+there|do\s+you)\b/i.test(q) && intents.size === 0) intents.add("faq");

  if (intents.size === 0) intents.add("general");
  return [...intents];
}

export function getPrimaryIntent(intents) {
  const priority = [
    "select_slot","manage_appointment","reschedule_appointment","book_appointment",
    "emergency","doctor_availability","doctors","lab_reports","lab","pharmacy",
    "insurance","blood","departments","timings","contact","policies","hospital",
    "appointments","patients","billing","notifications","feedback","admin","faq","general",
  ];
  for (const p of priority) if (intents.includes(p)) return p;
  return intents[0] || "general";
}

export function extractSpecialty(question) {
  const q = (question || "").toLowerCase();
  for (const [key, dept] of Object.entries(SPECIALTY_MAP)) {
    if (q.includes(key)) return dept;
  }
  return null;
}

export function extractLanguage(question) {
  const q = (question || "").toLowerCase();
  for (const lang of LANGUAGE_KEYWORDS) {
    if (new RegExp(`\\b${lang}\\b`).test(q)) return lang.charAt(0).toUpperCase() + lang.slice(1);
  }
  const m = q.match(/speaks?\s+(\w+)/i);
  return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : null;
}

export function extractGender(question) {
  if (/\bfemale\b|\bwoman\b|\bwomen\b/i.test(question)) return "female";
  if (/\bmale\b|\bman\b|\bmen\b/i.test(question) && !/\bfemale\b/i.test(question)) return "male";
  return null;
}

export function extractMinExperience(question) {
  const m = (question || "").match(/(\d+)\s*\+?\s*(years?|yrs)/i) || (question || "").match(/more\s+than\s+(\d+)/i);
  return m ? parseInt(m[1], 10) : null;
}

export function wantsCheapest(question) {
  return /\b(cheapest|lowest\s+fee|minimum\s+fee|lowest\s+cost|most\s+affordable|budget)\b/i.test(question);
}

export function extractDoctorName(question) {
  const m = (question || "").match(/(?:dr\.?\s+|doctor\s+)([a-z][a-z\s.'-]{1,40})/i);
  if (m) return m[1].trim().replace(/\s+(tomorrow|today|at|on|for|available|appointment).*$/i, "").trim();
  return null;
}

export function extractInsuranceProvider(question) {
  const q = (question || "").toLowerCase();
  const providers = [
    "star health","niva bupa","icici lombard","hdfc ergo","care health",
    "aditya birla","sbi health","bajaj allianz","manipalcigna","acko","max bupa",
    "national insurance","new india","oriental insurance","united india",
  ];
  return providers.find(p => q.includes(p)) || null;
}

export function extractBloodGroup(question) {
  const m = (question || "").match(/\b(A|B|AB|O)\s*([+-])\b/i);
  return m ? `${m[1].toUpperCase()}${m[2]}` : null;
}

export function isEmergency(question) {
  return /\b(chest\s+pain|can.?t\s+breathe|severe\s+bleeding|unconscious|stroke|heart\s+attack|suicidal|seizure|overdose|not\s+breathing)\b/i.test(question || "");
}

export function parseRelativeDate(question) {
  const q = (question || "").toLowerCase();
  const d = new Date();
  if (/\btoday\b/i.test(q)) return d;
  if (/\btomorrow\b/i.test(q)) { d.setDate(d.getDate() + 1); return d; }
  if (/\bday\s+after\s+tomorrow\b/i.test(q)) { d.setDate(d.getDate() + 2); return d; }
  if (/\bnext\s+week\b/i.test(q)) { d.setDate(d.getDate() + 7); return d; }
  const days = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  const dm = q.match(new RegExp(`\\b(${days.join("|")})\\b`, "i"));
  if (dm) {
    const target = days.indexOf(dm[1].toLowerCase());
    const diff = ((target - d.getDay()) + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d;
  }
  // e.g. "12th July", "July 12"
  const dateMatch = q.match(/(\d{1,2})(st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i)
    || q.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{1,2})/i);
  if (dateMatch) {
    const monthMap = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
    const day = parseInt(dateMatch[1]) || parseInt(dateMatch[2]);
    const month = monthMap[(dateMatch[3] || dateMatch[1]).toLowerCase()];
    if (!isNaN(day) && month !== undefined) { d.setMonth(month); d.setDate(day); return d; }
  }
  return null;
}
