/**
 * Format hospital data as markdown with clickable tel/mailto/http links.
 */

function normalizeTel(phone) {
  if (!phone) return "";
  const digits = String(phone).replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? digits : `+${digits.replace(/^0+/, "")}`;
}

export function autoLinkMarkdown(text) {
  if (!text) return "";
  let out = text;

  // Cleanup doubled mailto/tel in markdown format
  out = out.replace(/\[([^\]]+)\]\(mailto:mailto:([^)]+)\)/g, "[$1](mailto:$2)");
  out = out.replace(/\[([^\]]+)\]\(tel:tel:([^)]+)\)/g, "[$1](tel:$2)");

  // Convert raw mailto:email or tel:phone text directly to markdown links
  out = out.replace(/mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, "[$1](mailto:$1)");
  out = out.replace(/tel:(\+?\d[\d\s-]{8,}\d)/g, (match, p1) => {
    const clean = p1.replace(/[^\d+]/g, "");
    return `[${p1.trim()}](tel:${clean})`;
  });

  // Convert bare emails (but NOT if already inside brackets/parentheses/href)
  out = out.replace(
    /(?<![a-zA-Z0-9._%+-])(?<!href="mailto:)(?<!mailto:)(?<![(\[])([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})(?![)\]])/g,
    "[$1](mailto:$1)"
  );

  // Convert bare phone numbers (but NOT if already inside brackets/parentheses/href/digits)
  out = out.replace(
    /(?<!\d)(?<!tel:)(?<![(\[])(\+?\d[\d\s-]{8,}\d)(?!\d)(?![)\]])/g,
    (match) => {
      const tel = match.replace(/[^\d+]/g, "");
      return `[${match.trim()}](tel:${tel})`;
    }
  );

  return out;
}

export function telLink(phone, label) {
  if (!phone) return label || "N/A";
  const tel = normalizeTel(phone);
  return `[${label || phone}](tel:${tel})`;
}

export function mailtoLink(email, label) {
  if (!email) return label || "N/A";
  return `[${label || email}](mailto:${email})`;
}

export function webLink(url, label) {
  if (!url) return label || "N/A";
  const href = url.startsWith("http") ? url : `https://${url}`;
  return `[${label || url}](${href})`;
}

export function mapsLink(address, label = "View on Google Maps") {
  if (!address) return "";
  const q = encodeURIComponent(address);
  return `[${label}](https://www.google.com/maps/search/?api=1&query=${q})`;
}

/** Contact block — only when contact intent or explicitly requested */
export function formatContactSection(h) {
  if (!h) return "";
  const lines = [];
  if (h.phone) lines.push(`- **Phone:** ${telLink(h.phone)}`);
  if (h.emergencyPhone) lines.push(`- **Emergency:** ${telLink(h.emergencyPhone)}`);
  if (h.ambulancePhone) lines.push(`- **Ambulance:** ${telLink(h.ambulancePhone)}`);
  if (h.email) lines.push(`- **Email:** ${mailtoLink(h.email)}`);
  if (h.website) lines.push(`- **Website:** ${webLink(h.website)}`);
  if (h.address) {
    const addr = [h.address, h.city, h.state, h.pincode].filter(Boolean).join(", ");
    lines.push(`- **Address:** ${addr}`);
    lines.push(`- **Map:** ${mapsLink(addr)}`);
  }
  if (h.opdTimings) lines.push(`- **Working Hours (OPD):** ${h.opdTimings}`);
  return lines.length ? `**Contact**\n${lines.join("\n")}` : "";
}

export function formatTimingsOnly(h) {
  if (!h) return "OPD timing information is not available in hospital records.";
  const lines = [];
  if (h.opdTimings) lines.push(`- **OPD Timings:** ${h.opdTimings}`);
  if (h.visitingHours) lines.push(`- **Visiting Hours:** ${h.visitingHours}`);
  if (h.emergencyTimings) lines.push(`- **Emergency:** ${h.emergencyTimings || "24/7"}`);
  return lines.length ? lines.join("\n") : "OPD timing information is not available in hospital records.";
}

export function formatSlotList(slots, numbered = true) {
  if (!slots?.length) return "_No slots available._";
  return slots
    .map((s, i) => (numbered ? `${i + 1}. **${s}**` : `- **${s}**`))
    .join("\n");
}

export function formatDoctorRow(d) {
  const langs = (d.languages || []).join(", ") || "English";
  const gender = d.gender ? d.gender.charAt(0).toUpperCase() + d.gender.slice(1) : "N/A";
  return `| ${d.name} | ${d.specialty} | ${d.department} | ${d.experienceYears ?? "—"} yrs | ${gender} | ${langs} | ₹${d.consultationFee ?? "—"} | ${d.roomNumber || "—"} |`;
}

export const DOCTOR_TABLE_HEADER =
  "| Doctor | Specialty | Department | Experience | Gender | Languages | Fee | Room |\n|--------|-----------|------------|------------|--------|-----------|-----|------|";
