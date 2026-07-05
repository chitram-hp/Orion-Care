/**
 * Conversation memory helpers — resolve references from history + session state.
 */

const SLOT_ORDINALS = {
  first: 0, "1st": 0, one: 0,
  second: 1, "2nd": 1, two: 1,
  third: 2, "3rd": 2, three: 2,
  fourth: 3, "4th": 3, four: 3,
  fifth: 4, "5th": 4, five: 4,
};

export function emptySessionState() {
  return {
    pendingBooking: null,
    lastAppointmentId: null,
    lastDoctorId: null,
    lastIntent: null,
    recentFollowUps: [],
  };
}

export function mergeSessionState(existing) {
  return { ...emptySessionState(), ...(existing || {}) };
}

/** Detect slot selection from follow-up: "book the second slot", "2nd slot", "slot 3" */
export function extractSlotIndex(question) {
  const q = question.toLowerCase();
  for (const [word, idx] of Object.entries(SLOT_ORDINALS)) {
    if (new RegExp(`\\b${word}\\s+slot\\b`).test(q) || new RegExp(`\\bslot\\s+${word}\\b`).test(q)) {
      return idx;
    }
  }
  const numMatch = q.match(/\bslot\s*#?\s*(\d+)\b/) || q.match(/\b(\d+)(?:st|nd|rd|th)?\s+slot\b/);
  if (numMatch) return Math.max(0, parseInt(numMatch[1], 10) - 1);
  return null;
}

/** "cancel it", "cancel that", "cancel my appointment" after a booking */
export function isContextualCancel(question, sessionState) {
  const q = question.toLowerCase();
  if (/cancel\s+(it|that|this|the\s+appointment)/i.test(q)) return true;
  if (/cancel\s+(my\s+)?appointment/i.test(q)) return true;
  return false;
}

/** Continuing a booking without re-stating doctor */
export function isSlotSelection(question, sessionState) {
  if (!sessionState?.pendingBooking?.offeredSlots?.length) return false;
  const q = question.toLowerCase();
  if (extractSlotIndex(question) !== null) return true;
  if (/^(book|confirm|take|select)\b/i.test(q) && /slot/i.test(q)) return true;
  if (/^yes\b/i.test(q) && sessionState.pendingBooking) return true;
  return false;
}

/** Infer doctor/date from recent assistant message offering slots */
export function enrichQuestionFromHistory(question, history, sessionState) {
  const enriched = { question, usePendingBooking: false };

  if (isSlotSelection(question, sessionState)) {
    enriched.usePendingBooking = true;
    return enriched;
  }

  if (isContextualCancel(question, sessionState) && sessionState.lastAppointmentId) {
    enriched.contextualCancel = true;
    return enriched;
  }

  // "same doctor" / "that doctor" — use last doctor from session
  if (/that doctor|same doctor|with (him|her)/i.test(question) && sessionState.lastDoctorId) {
    enriched.useLastDoctor = true;
  }

  return enriched;
}

export function getRecentTopics(history, limit = 4) {
  return (history || [])
    .filter((m) => m.role === "user")
    .slice(-limit)
    .map((m) => m.content);
}
