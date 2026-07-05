/**
 * Contact Controller — Nodemailer + MongoDB
 * Always returns valid JSON. Never returns empty body.
 */
import ContactMessage from "../models/ContactMessage.js";

/* ── lazy-load nodemailer so missing package doesn't crash server ── */
async function getTransporter() {
  try {
    const nodemailer = (await import("nodemailer")).default;
    const user = process.env.SMTP_USER || "";
    const pass = process.env.SMTP_PASSWORD || "";
    if (!user || !pass) return null;

    return nodemailer.createTransport({
      host:   process.env.SMTP_HOST || "smtp.gmail.com",
      port:   parseInt(process.env.SMTP_PORT || "465"),
      secure: (process.env.SMTP_PORT || "465") === "465",
      auth:   { user, pass },
    });
  } catch {
    return null;
  }
}

function buildHtml({ name, email, subject, message, ip, submittedAt }) {
  return `
<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#F8FAFC;">
<div style="max-width:580px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
  <div style="background:linear-gradient(135deg,#6366f1,#7c3aed);padding:28px 32px;">
    <p style="margin:0;color:#fff;font-size:20px;font-weight:900;">OrionCare HMS</p>
    <p style="margin:4px 0 0;color:rgba(255,255,255,0.7);font-size:13px;">New Contact Request</p>
  </div>
  <div style="padding:32px;">
    <table style="width:100%;border-collapse:collapse;">
      <tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;width:120px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Name</td><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:14px;font-weight:600;color:#0F172A;">${name}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Email</td><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:14px;font-weight:600;"><a href="mailto:${email}" style="color:#6366f1;">${email}</a></td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Subject</td><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:14px;font-weight:600;color:#0F172A;">${subject}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">IP</td><td style="padding:10px 0;border-bottom:1px solid #F1F5F9;font-size:13px;color:#64748B;">${ip}</td></tr>
      <tr><td style="padding:10px 0;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Time</td><td style="padding:10px 0;font-size:13px;color:#64748B;">${submittedAt}</td></tr>
    </table>
    <div style="margin-top:20px;background:#F8FAFC;border-radius:12px;padding:20px;border:1px solid #E2E8F0;">
      <p style="margin:0 0 8px;font-size:11px;font-weight:700;color:#94A3B8;text-transform:uppercase;">Message</p>
      <p style="margin:0;font-size:14px;color:#334155;line-height:1.7;white-space:pre-wrap;">${message}</p>
    </div>
    <p style="margin-top:28px;font-size:12px;color:#CBD5E1;text-align:center;">© ${new Date().getFullYear()} OrionCare HMS — Automated Notification</p>
  </div>
</div>
</body></html>`;
}

/* ── POST /api/contact ── */
export const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};

    /* validation */
    const missing = [];
    if (!name?.trim())    missing.push("name");
    if (!email?.trim())   missing.push("email");
    if (!subject?.trim()) missing.push("subject");
    if (!message?.trim()) missing.push("message");
    if (missing.length) {
      return res.status(400).json({ success: false, message: `Missing required fields: ${missing.join(", ")}` });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }

    const ip          = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
    const userAgent   = String(req.headers["user-agent"] || "");
    const submittedAt = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short" });

    /* save to MongoDB first — never lose a message */
    const doc = await ContactMessage.create({
      name: name.trim(), email: email.trim().toLowerCase(),
      subject: subject.trim(), message: message.trim(),
      status: "received", ipAddress: ip, userAgent,
    });

    /* try email */
    const destination = process.env.CONTACT_EMAIL || "chitramuthuvinayagam@gmail.com";
    const transporter = await getTransporter();
    let emailSent = false;

    if (transporter) {
      try {
        await transporter.sendMail({
          from:    `"OrionCare HMS" <${process.env.SMTP_USER}>`,
          to:      destination,
          replyTo: email.trim(),
          subject: `New OrionCare Contact — ${subject.trim()}`,
          html:    buildHtml({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim(), ip, submittedAt }),
        });
        doc.status = "email_sent";
        await doc.save();
        emailSent = true;
      } catch (emailErr) {
        console.warn("[contact] Email send failed:", emailErr.message);
        doc.status = "email_failed";
        await doc.save();
      }
    }

    return res.status(200).json({
      success: true,
      emailSent,
      message: emailSent
        ? "Your message has been sent successfully. We'll get back to you as soon as possible."
        : "Your message has been saved successfully. Our team will contact you shortly.",
    });

  } catch (err) {
    console.error("[contact] Error:", err.message);
    return res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};

/* ── GET /api/contact (admin) ── */
export const getContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ success: true, data: messages, total: messages.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to fetch messages." });
  }
};
