/**
 * Orion Care — Dynamic Follow-up Question Generator v3.0
 * Generates topic-relevant, non-repeating suggestions.
 */

const pools = {
  timings:              ["What are emergency timings?", "Can I visit on Sundays?", "What are pharmacy hours?", "What are lab hours?"],
  contact:              ["What is the emergency number?", "Where is the hospital located?", "Email address for appointments?", "Is there a WhatsApp contact?"],
  hospital:             ["What facilities are available?", "How many beds does the hospital have?", "Is there parking?", "Is there a cafeteria?"],
  doctors:              ["Who is available tomorrow?", "Show female doctors", "Which doctor has the lowest consultation fee?", "Show doctors who speak Tamil", "Book an appointment"],
  doctor_availability:  ["Book this appointment", "Show more available doctors", "Who is available this weekend?", "Book cardiologist tomorrow"],
  book_appointment:     ["Check doctor availability", "What should I bring for my appointment?", "Can I book teleconsultation?", "Reschedule my appointment"],
  manage_appointment:   ["Book a new appointment", "View my appointments", "Show available doctors", "What are OPD timings?"],
  reschedule_appointment:["Book a new slot", "Check available slots", "Cancel my appointment"],
  select_slot:          ["Confirm this booking", "Choose a different doctor", "What documents should I bring?"],
  appointments:         ["Book appointment with cardiologist", "Who is available today?", "Check my appointments", "Cancel appointment"],
  lab:                  ["Book a CBC blood test", "What is the price of MRI?", "How long does it take for reports?", "Is home collection available?", "What preparation is needed?"],
  lab_reports:          ["Book another test", "Download my report", "What tests are available?"],
  pharmacy:             ["Is insulin available?", "Is paracetamol in stock?", "Do you have antibiotics?", "What are pharmacy hours?", "Can I order without prescription?"],
  insurance:            ["What documents are needed for cashless?", "How do I file a claim?", "Is surgery covered?", "List all accepted insurance providers"],
  blood:                ["How do I donate blood?", "Is O+ blood available?", "What is the emergency blood contact?", "When can I donate again?"],
  emergency:            ["Where is the ICU?", "What is the ambulance number?", "Is there a trauma center?", "How many emergency beds are available?"],
  departments:          ["Which floor is cardiology on?", "Who is the head of orthopedics?", "Book appointment in neurology", "What are department timings?"],
  patients:             ["View my medical records", "Book a follow-up appointment", "Check my lab reports"],
  billing:              ["Do you accept insurance?", "What payment methods are accepted?", "How do I get a bill copy?"],
  notifications:        ["Set appointment reminder", "Medicine reminder setup", "How will I be notified?"],
  feedback:             ["How do I submit feedback?", "Who handles complaints?"],
  general:              ["What are OPD timings?", "How do I book an appointment?", "Show available doctors", "Emergency contact numbers", "What facilities are available?"],
  faq:                  ["What documents are needed for admission?", "Is there a pharmacy inside?", "Can I pay by UPI?", "How do I get a discharge summary?"],
  admin:                ["How many doctors are there?", "How many departments are there?", "What are the hospital statistics?"],
};

export function buildFollowUpQuestions(primary, intents, raw, question, recentFollowUps = []) {
  const pool  = pools[primary] || pools.general;
  const extra = intents.filter(i => i !== primary).flatMap(i => (pools[i] || []).slice(0, 2));

  // Add dynamic doctor-specific suggestions
  const doctorQ = [];
  if (raw?.doctors?.length > 0) {
    const doc = raw.doctors[Math.floor(Math.random() * raw.doctors.length)];
    doctorQ.push(`Book appointment with ${doc.name}`);
    if (raw.doctors.length > 1) doctorQ.push(`Is ${raw.doctors[0].name} available tomorrow?`);
  }
  if (raw?.doctorsAvailable?.length > 0) {
    doctorQ.push(`Book slot with ${raw.doctorsAvailable[0].name}`);
  }

  const all = [...new Set([...doctorQ, ...pool, ...extra])];
  const filtered = all.filter(q => !recentFollowUps.includes(q) && q.toLowerCase() !== question.toLowerCase().trim());
  return filtered.slice(0, 4);
}
