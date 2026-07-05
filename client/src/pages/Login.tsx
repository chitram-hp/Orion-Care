import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Eye, EyeOff, Mail, Lock, ArrowRight, ArrowLeft,
  AlertCircle, ShieldCheck, Stethoscope, Users,
  FlaskConical, Pill, Heart, Building2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

/* ─────────────────────────────────────────────────────────
   Demo accounts — credentials match the autoSeedDemoUsers
───────────────────────────────────────────────────────── */
const DEMO_ROLES = [
  { label: "Admin",        email: "admin@orioncare.com",      password: "Admin@123",      icon: ShieldCheck,  color: "from-red-500 to-rose-600",     redirectTo: "/dashboard" },
  { label: "Doctor",       email: "doctor@orioncare.com",     password: "Doctor@123",     icon: Stethoscope,  color: "from-indigo-500 to-violet-600", redirectTo: "/dashboard" },
  { label: "Receptionist", email: "reception@orioncare.com",  password: "Reception@123",  icon: Building2,    color: "from-amber-500 to-orange-500",  redirectTo: "/appointments" },
  { label: "Lab Tech",     email: "lab@orioncare.com",        password: "Lab@123",        icon: FlaskConical, color: "from-emerald-500 to-teal-500",  redirectTo: "/laboratory" },
  { label: "Pharmacist",   email: "pharmacy@orioncare.com",   password: "Pharmacy@123",   icon: Pill,         color: "from-pink-500 to-rose-500",     redirectTo: "/pharmacy" },
  { label: "Patient",      email: "patient@orioncare.com",    password: "Patient@123",    icon: Heart,        color: "from-sky-500 to-blue-500",      redirectTo: "/appointments" },
];

export default function Login() {
  const [email, setEmail]             = useState("");
  const [password, setPassword]       = useState("");
  const [showPw, setShowPw]           = useState(false);
  const [loading, setLoading]         = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [error, setError]             = useState("");
  const [remember, setRemember]       = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  /* Manual login */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setError(""); setLoading(true);
    try {
      await login(email.trim(), password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* One-click demo login — fills, logs in, and redirects */
  const handleDemoLogin = async (demo: typeof DEMO_ROLES[0]) => {
    if (demoLoading || loading) return;
    setError("");
    setEmail(demo.email);
    setPassword(demo.password);
    setDemoLoading(demo.label);
    try {
      await login(demo.email, demo.password);
      navigate(demo.redirectTo);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        "Demo login failed. The server may still be seeding — try again in a moment."
      );
    } finally {
      setDemoLoading(null);
    }
  };

  const busy = loading || !!demoLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 dark:from-[#0B0F1A] dark:via-[#0F1320] dark:to-[#0B0F1A] flex items-center justify-center p-4">
      {/* Background blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-400/8 dark:bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-violet-400/8 dark:bg-violet-500/5 rounded-full blur-3xl" />
      </div>

      {/* Back to Home */}
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="fixed top-5 left-5 z-50">
        <Link to="/">
          <motion.div whileHover={{ x: -3, scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/90 dark:bg-slate-800/90 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-800 transition-colors">
            <ArrowLeft className="w-4 h-4" /><span>Home</span>
          </motion.div>
        </Link>
      </motion.div>

      {/* Card */}
      <div className="w-full max-w-5xl grid lg:grid-cols-2 rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/60 dark:shadow-black/40">

        {/* ── Left: branding panel ── */}
        <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 relative overflow-hidden">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-white/8 blur-2xl" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center shadow-lg">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-black text-white text-base">Orion<span className="text-indigo-200">Care</span></p>
                <p className="text-xs text-white/50">Hospital Management System</p>
              </div>
            </div>
            <h2 className="text-3xl font-black text-white leading-tight mb-4">Welcome back to<br />your hospital hub</h2>
            <p className="text-white/60 text-sm leading-relaxed mb-8">Sign in to access your personalised dashboard, patient records, appointments, and AI-powered tools.</p>
            <div className="space-y-3">
              {[
                { icon: ShieldCheck, text: "Role-based access for every department" },
                { icon: Activity,    text: "Real-time hospital analytics & dashboards" },
                { icon: Users,       text: "10 autonomous AI agents working for you" },
              ].map(f => (
                <div key={f.text} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                    <f.icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-sm text-white/70">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 grid grid-cols-3 gap-4 pt-8 border-t border-white/15">
            {[{ v: "500+", l: "Daily Patients" }, { v: "99.9%", l: "Uptime" }, { v: "10 AI", l: "Agents" }].map(s => (
              <div key={s.l} className="text-center">
                <p className="text-xl font-black text-white">{s.v}</p>
                <p className="text-xs text-white/40 mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: login form ── */}
        <div className="bg-white dark:bg-[#141824] p-8 md:p-10 flex flex-col justify-center overflow-y-auto">
          {/* Mobile brand */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-slate-900 dark:text-white">Orion<span className="text-indigo-600">Care</span></span>
          </div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <h1 className="text-2xl font-black text-slate-900 dark:text-[#F1F5F9] mb-1">Sign in</h1>
            <p className="text-sm text-slate-400 mb-6">Enter your credentials to access the system</p>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 text-red-600 text-xs mb-5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@hospital.com"
                    className="input pl-10" required autoComplete="email" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Password</label>
                  <a href="#" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••" className="input pl-10 pr-10" required autoComplete="current-password" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="remember" checked={remember} onChange={e => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600" />
                <label htmlFor="remember" className="text-xs text-slate-500 dark:text-slate-400 cursor-pointer">Remember me for 30 days</label>
              </div>
              <motion.button type="submit" disabled={busy} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-px transition-all disabled:opacity-60">
                {loading
                  ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Signing in…</>
                  : <>Sign In <ArrowRight className="w-4 h-4" /></>
                }
              </motion.button>
            </form>

            <p className="text-center text-xs text-slate-400 mt-4">
              Don't have an account?{" "}
              <Link to="/register" className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Create account</Link>
            </p>

            {/* ── Quick Demo Access ── */}
            <div className="mt-5 pt-5 border-t border-slate-100 dark:border-[#1E2535]">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 text-center mb-3 uppercase tracking-widest">
                Quick Demo — Click to login instantly
              </p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ROLES.map(r => {
                  const isActive = demoLoading === r.label;
                  return (
                    <motion.button
                      key={r.label}
                      type="button"
                      onClick={() => handleDemoLogin(r)}
                      disabled={busy}
                      whileHover={busy ? {} : { y: -2, scale: 1.04 }}
                      whileTap={busy ? {} : { scale: 0.97 }}
                      className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl border border-slate-100 dark:border-[#1E2535] hover:border-indigo-100 dark:hover:border-indigo-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${r.color} flex items-center justify-center shadow-sm`}>
                        {isActive
                          ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          : <r.icon className="w-4 h-4 text-white" />
                        }
                      </div>
                      <span className="text-2xs font-semibold text-slate-500 dark:text-slate-400 leading-tight text-center">{r.label}</span>
                    </motion.button>
                  );
                })}
              </div>
              <p className="text-center text-2xs text-slate-300 dark:text-slate-600 mt-2">
                One click — auto fills credentials and signs you in
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
