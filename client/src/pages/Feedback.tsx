import { useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, Star, CheckCircle2, AlertCircle } from "lucide-react";
import { feedbackApi } from "../services/api";

export default function Feedback() {
  const [form, setForm] = useState({ name: "", email: "", department: "", rating: 5, comment: "" });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.comment.trim()) { setError("Please add your feedback."); return; }
    setSaving(true); setError("");
    try { await feedbackApi.submit(form); setSuccess(true); setForm({ name: "", email: "", department: "", rating: 5, comment: "" }); }
    catch (e: any) { setError(e?.response?.data?.message || "Failed to submit. Please try again."); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><ClipboardList className="w-6 h-6 text-[#F472B6]" /> Feedback</h1>
        <p className="page-subtitle">Share your experience to help us improve our services</p>
      </div>

      {success ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#DCFCE7] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-[#22C55E]" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-2">Thank you for your feedback!</h2>
          <p className="text-sm text-[#94A3B8] mb-4">Your review helps us improve patient care.</p>
          <button onClick={() => setSuccess(false)} className="btn btn-primary btn-md">Submit another</button>
        </motion.div>
      ) : (
        <div className="card p-5">
          {error && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm mb-4"><AlertCircle className="w-4 h-4" />{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="form-group"><label className="label">Your Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Optional" className="input" /></div>
              <div className="form-group"><label className="label">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Optional" className="input" /></div>
            </div>
            <div className="form-group"><label className="label">Department</label>
              <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="select">
                <option value="">Select department</option>
                {["OPD", "Emergency", "Laboratory", "Pharmacy", "Billing", "General"].map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((r) => (
                  <button key={r} type="button" onClick={() => setForm({ ...form, rating: r })} className={`p-1 transition-transform hover:scale-110 ${r <= form.rating ? "text-[#F59E0B]" : "text-[#E2E8F0] dark:text-[#252D3D]"}`}>
                    <Star className="w-6 h-6" fill={r <= form.rating ? "#F59E0B" : "none"} />
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="label">Your Feedback *</label>
              <textarea value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} rows={4} placeholder="Tell us about your experience..." className="input resize-none" required />
            </div>
            <button type="submit" disabled={saving} className="btn btn-primary btn-lg w-full justify-center">
              {saving ? "Submitting..." : "Submit Feedback"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
