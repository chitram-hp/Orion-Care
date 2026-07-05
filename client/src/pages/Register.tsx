import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Eye, EyeOff, Mail, Lock, User, Phone,
  ArrowRight, ArrowLeft, CheckCircle2, AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const STEPS = ["Basic Details", "Account Setup", "Confirm"];

export default function Register() {
  const [step, setStep]     = useState(0);
  const [form, setForm]     = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const next = () => {
    setError("");
    if (step === 0 && (!form.name.trim() || !form.email.trim())) { setError("Name and email are required."); return; }
    if (step === 1) {
      if (!form.password || form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
      if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try { await register(form.name.trim(), form.email.trim(), form.password, form.phone?.trim()); navigate("/dashboard"); }
    catch (err: any) { setError(err?.response?.data?.message || "Registration failed. Please try again."); setStep(0); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 dark:from-[#0B0F1A] dark:via-[#0F1320] dark:to-[#0B0F1A] flex items-center justify-center p-4">
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 right-1/3 w-80 h-80 bg-indigo-400/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-violet-400/8 rounded-full blur-3xl" />
      </div>

      {/* ── Back to Home button ── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed top-5 left-5 z-50"
      >
        <Link to="/">
          <motion.div
            whileHover={{ x: -3, scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/90 dark:bg-slate-800/90 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-black/30 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Home</span>
          </motion.div>
        </Link>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="bg-white dark:bg-[#141824] rounded-3xl shadow-2xl border border-slate-100 dark:border-[#1E2535] p-8">
          {/* Brand */}
          <div className="flex items-center gap-2.5 mb-7">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <div><span className="font-black text-slate-900 dark:text-white">Orion</span><span className="font-black text-indigo-600">Care</span></div>
          </div>

          <h1 className="text-xl font-black text-slate-900 dark:text-[#F1F5F9] mb-1">Create your account</h1>
          <p className="text-sm text-slate-400 mb-6">Join as a patient and manage your healthcare journey</p>

          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-7">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold transition-all flex-shrink-0 ${
                  i === step ? "bg-indigo-600 text-white shadow-sm" :
                  i < step   ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400" :
                               "bg-slate-100 dark:bg-[#1E2535] text-slate-400"
                }`}>
                  {i < step ? <CheckCircle2 className="w-3 h-3" /> : <span>{i + 1}</span>}
                  <span className="hidden sm:inline">{s}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? "bg-emerald-300 dark:bg-emerald-700" : "bg-slate-200 dark:bg-[#1E2535]"}`} />}
              </div>
            ))}
          </div>

          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 text-red-600 text-xs mb-4">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Full Name *</label>
                    <div className="relative"><User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" className="input pl-10" /></div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Email Address *</label>
                    <div className="relative"><Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className="input pl-10" /></div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Phone <span className="text-slate-300 font-normal normal-case">(optional)</span></label>
                    <div className="relative"><Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className="input pl-10" /></div>
                  </div>
                  <button type="button" onClick={next} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-px transition-all mt-2">
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              )}
              {step === 1 && (
                <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Password *</label>
                    <div className="relative"><Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type={showPw ? "text" : "password"} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" className="input pl-10 pr-10" /><button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400">{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Confirm Password *</label>
                    <div className="relative"><Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type={showPw ? "text" : "password"} value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Repeat password" className="input pl-10" /></div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => setStep(0)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1E2535] text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-[#1E2535] transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                    <button type="button" onClick={next} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/25 transition-all">Continue <ArrowRight className="w-4 h-4" /></button>
                  </div>
                </motion.div>
              )}
              {step === 2 && (
                <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-3">
                  <div className="bg-slate-50 dark:bg-[#1E2535] rounded-2xl p-5 space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Review your details</p>
                    {[{ l: "Name", v: form.name }, { l: "Email", v: form.email }, { l: "Phone", v: form.phone || "—" }, { l: "Password", v: "••••••••" }].map(row => (
                      <div key={row.l} className="flex justify-between text-sm"><span className="text-slate-400">{row.l}</span><span className="font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[60%] text-right">{row.v}</span></div>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => setStep(1)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#1E2535] text-slate-600 dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-[#1E2535] transition-all"><ArrowLeft className="w-4 h-4" /> Back</button>
                    <button type="submit" disabled={loading} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm disabled:opacity-60 hover:shadow-lg hover:shadow-indigo-500/25 transition-all">
                      {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating…</> : <>Create Account <CheckCircle2 className="w-4 h-4" /></>}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
