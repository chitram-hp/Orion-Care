import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays, Stethoscope, AlertCircle, TrendingUp,
  Heart, FlaskConical, Bot, Sparkles, ArrowUpRight,
  ArrowDownRight, Plus, ChevronRight, BedDouble,
  Receipt, RefreshCw, Activity, Users, Pill, Droplets,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { dashboardApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

const fadeUp = (i: number) => ({
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, delay: i * 0.07 } },
});

const patientTrend = [
  { m: "Jan", in: 320, out: 890 }, { m: "Feb", in: 290, out: 820 },
  { m: "Mar", in: 360, out: 960 }, { m: "Apr", in: 410, out: 1040 },
  { m: "May", in: 380, out: 980 }, { m: "Jun", in: 450, out: 1120 },
  { m: "Jul", in: 420, out: 1050 },
];
const revenueData = [
  { day: "Mon", rev: 42, exp: 28 }, { day: "Tue", rev: 58, exp: 32 },
  { day: "Wed", rev: 51, exp: 29 }, { day: "Thu", rev: 63, exp: 35 },
  { day: "Fri", rev: 55, exp: 31 }, { day: "Sat", rev: 48, exp: 26 },
  { day: "Sun", rev: 35, exp: 22 },
];

function KPICard({ icon: Icon, label, value, change, up, iconBg, iconFg, suffix = "", i }: any) {
  return (
    <motion.div variants={fadeUp(i)} initial="hidden" animate="visible">
      <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400 }}
        className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5 flex items-start gap-4 hover:shadow-lg hover:shadow-slate-200/40 dark:hover:shadow-black/20 transition-shadow">
        <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${iconFg}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-400 mb-1">{label}</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white leading-tight">
            {value}<span className="text-sm font-medium text-slate-400 ml-0.5">{suffix}</span>
          </p>
          <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${up === true ? "text-emerald-600" : up === false ? "text-red-500" : "text-slate-400"}`}>
            {up === true && <ArrowUpRight className="w-3.5 h-3.5" />}
            {up === false && <ArrowDownRight className="w-3.5 h-3.5" />}
            <span>{change}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function QuickAction({ icon: Icon, label, to, gradient }: any) {
  return (
    <Link to={to}>
      <motion.div whileHover={{ y: -3, scale: 1.03 }} whileTap={{ scale: 0.97 }}
        className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex flex-col items-center gap-2.5 text-center cursor-pointer hover:shadow-lg hover:shadow-slate-200/40 dark:hover:shadow-black/20 transition-shadow">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
      </motion.div>
    </Link>
  );
}

function AISuggestionCard({ text, type }: { text: string; type: "info" | "warning" | "success" }) {
  const styles = {
    info:    "bg-indigo-50 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900/50 text-indigo-700 dark:text-indigo-300",
    warning: "bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/50 text-amber-700 dark:text-amber-300",
    success: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300",
  };
  return (
    <div className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs leading-relaxed ${styles[type]}`}>
      <Sparkles className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
      <p>{text}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.get().then(setData).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const stats = data?.statistics;
  const hospital = data?.hospital;
  const greeting = new Date().getHours() < 12 ? "Good Morning" : new Date().getHours() < 17 ? "Good Afternoon" : "Good Evening";

  const kpis = [
    { icon: BedDouble,   label: "Bed Occupancy",         value: "78%",               change: "+3.2% vs last week",   up: true,  iconBg: "bg-rose-50 dark:bg-rose-950/30",    iconFg: "text-rose-600 dark:text-rose-400" },
    { icon: CalendarDays,label: "Today's Appointments",  value: stats?.appointmentsToday ?? "—", change: "+8 from yesterday", up: true,  iconBg: "bg-violet-50 dark:bg-violet-950/30",iconFg: "text-violet-600 dark:text-violet-400" },
    { icon: Stethoscope, label: "Available Doctors",     value: stats?.doctors ?? "—",change: "3 on leave today",    up: null,  iconBg: "bg-emerald-50 dark:bg-emerald-950/30",iconFg: "text-emerald-600 dark:text-emerald-400" },
    { icon: AlertCircle, label: "Emergency Cases",       value: "7",                  change: "2 critical, 5 stable", up: null,  iconBg: "bg-amber-50 dark:bg-amber-950/30",  iconFg: "text-amber-600 dark:text-amber-400" },
    { icon: Receipt,     label: "Revenue Today",         value: "₹2.4L",             change: "+12% vs last Monday",  up: true,  iconBg: "bg-teal-50 dark:bg-teal-950/30",    iconFg: "text-teal-600 dark:text-teal-400" },
    { icon: Users,       label: "Total Patients",        value: stats?.patients ?? "—",change: "Registered today: 14",up: true, iconBg: "bg-blue-50 dark:bg-blue-950/30",    iconFg: "text-blue-600 dark:text-blue-400" },
  ];

  const quickActions = [
    { icon: Users,        label: "Register Patient",  to: "/patients",      gradient: "from-rose-500 to-pink-600" },
    { icon: CalendarDays, label: "New Appointment",   to: "/appointments",  gradient: "from-violet-500 to-indigo-600" },
    { icon: FlaskConical, label: "Book Lab Test",     to: "/laboratory",    gradient: "from-emerald-500 to-teal-600" },
    { icon: Receipt,      label: "Create Bill",       to: "/billing",       gradient: "from-amber-500 to-orange-600" },
    { icon: Droplets,     label: "Blood Bank",        to: "/blood-bank",    gradient: "from-red-500 to-rose-600" },
    { icon: Pill,         label: "Pharmacy",          to: "/pharmacy",      gradient: "from-sky-500 to-blue-600" },
    { icon: Bot,          label: "AI Assistant",      to: "/chat",          gradient: "from-indigo-500 to-violet-600" },
  ];

  return (
    <div className="space-y-7 max-w-[1400px]">

      {/* ── Row 1: Welcome + Hospital Summary + Quick Actions ── */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
        className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            {greeting}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {hospital?.name || "Orion Care Hospital"} · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={() => dashboardApi.get().then(setData)} className="btn btn-outline btn-md gap-2">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link to="/appointments" className="btn btn-secondary btn-md gap-2">
            <Plus className="w-4 h-4" /> New Appointment
          </Link>
        </div>
      </motion.div>

      {/* ── Row 2: KPI Stats ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k, i) => <KPICard key={k.label} {...k} i={i} />)}
      </div>

      {/* ── Row 3: Patient Trend + Revenue Chart ── */}
      <div className="grid lg:grid-cols-5 gap-5">
        <motion.div variants={fadeUp(2)} initial="hidden" animate="visible" className="lg:col-span-3 bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white">Patient Trends</p>
              <p className="text-xs text-slate-400">Inpatient vs Outpatient · last 7 months</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded-full inline-block bg-violet-500" />Inpatient</span>
              <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded-full inline-block bg-rose-400" />Outpatient</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={patientTrend} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15} /><stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FB7185" stopOpacity={0.15} /><stop offset="95%" stopColor="#FB7185" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", fontSize: "12px" }} />
              <Area type="monotone" dataKey="out" stroke="#FB7185" strokeWidth={2} fill="url(#gOut)" name="Outpatient" />
              <Area type="monotone" dataKey="in" stroke="#8B5CF6" strokeWidth={2} fill="url(#gIn)" name="Inpatient" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div variants={fadeUp(3)} initial="hidden" animate="visible" className="lg:col-span-2 bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white">Revenue vs Expenses</p>
              <p className="text-xs text-slate-400">This week · daily</p>
            </div>
            <span className="badge badge-success text-2xs">+18% this week</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData} margin={{ top: 4, right: 4, left: -22, bottom: 0 }} barSize={14} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}k`} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", fontSize: "12px" }} formatter={(v: any) => [`₹${v}k`]} />
              <Bar dataKey="rev" fill="#6366F1" radius={[5, 5, 0, 0]} name="Revenue" />
              <Bar dataKey="exp" fill="#FDA4AF" radius={[5, 5, 0, 0]} name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Row 4: Today's Schedule + Recent Patients + Recent Activity ── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Today's Schedule */}
        <motion.div variants={fadeUp(4)} initial="hidden" animate="visible" className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-slate-800 dark:text-white">Today's Schedule</p>
            <Link to="/appointments" className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">View all</Link>
          </div>
          <div className="space-y-2.5">
            {(loading ? [] : data?.todaysDoctors?.slice(0, 5) ?? []).map((d: any, i: number) => (
              <div key={d._id || i} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {d.name?.[0] ?? "D"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{d.name}</p>
                  <p className="text-2xs text-slate-400 truncate">{d.specialty}</p>
                </div>
                <span className="badge badge-success text-2xs">Active</span>
              </div>
            ))}
            {!loading && (!data?.todaysDoctors || data.todaysDoctors.length === 0) && (
              <p className="text-xs text-slate-400 text-center py-6">No schedule data — seed the database first.</p>
            )}
            {loading && [...Array(4)].map((_, i) => <div key={i} className="h-11 skeleton rounded-xl" />)}
          </div>
        </motion.div>

        {/* Recent Patients */}
        <motion.div variants={fadeUp(5)} initial="hidden" animate="visible" className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-slate-800 dark:text-white">Recent Patients</p>
            <Link to="/patients" className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">View all</Link>
          </div>
          <div className="space-y-2.5">
            {[
              { name: "Priya Sharma", tag: "OPD · Cardiology", status: "admitted" },
              { name: "Ravi Kumar", tag: "IPD · Orthopedics", status: "scheduled" },
              { name: "Meena Patel", tag: "OPD · Neurology", status: "completed" },
              { name: "Arun Nair", tag: "Emergency · Trauma", status: "critical" },
            ].map((p, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {p.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{p.name}</p>
                  <p className="text-2xs text-slate-400 truncate">{p.tag}</p>
                </div>
                <span className={`badge text-2xs ${p.status === "critical" ? "badge-danger" : p.status === "completed" ? "badge-info" : p.status === "admitted" ? "badge-warning" : "badge-success"}`}>{p.status}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activities */}
        <motion.div variants={fadeUp(6)} initial="hidden" animate="visible" className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-slate-800 dark:text-white">Recent Activities</p>
          </div>
          <div className="space-y-3">
            {[
              { dot: "bg-violet-500", text: "Appointment #1042 approved", time: "2m ago" },
              { dot: "bg-emerald-500", text: "Lab report ready — John D.", time: "8m ago" },
              { dot: "bg-rose-500",   text: "Emergency admission — Bay 2", time: "15m ago" },
              { dot: "bg-amber-500",  text: "Invoice #INV-2241 generated", time: "22m ago" },
              { dot: "bg-blue-500",   text: "New patient registered", time: "31m ago" },
            ].map((a, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${a.dot}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">{a.text}</p>
                  <p className="text-2xs text-slate-400 mt-0.5">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Row 5: Emergency Alerts + AI Insights + Announcements ── */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Emergency */}
        <motion.div variants={fadeUp(7)} initial="hidden" animate="visible" className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-slate-800 dark:text-white">Emergency Alerts</p>
            <span className="badge badge-danger">2 Critical</span>
          </div>
          <div className="space-y-2">
            {[
              { id: "E-01", patient: "John D.", note: "Cardiac arrest — ICU 3", sev: "critical" },
              { id: "E-02", patient: "Priya S.", note: "Trauma injury — ER Bay 1", sev: "high" },
              { id: "E-03", patient: "Ravi K.", note: "Breathing difficulty", sev: "medium" },
              { id: "E-04", patient: "Meena P.", note: "Head injury — Stable", sev: "low" },
            ].map(a => (
              <div key={a.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${a.sev === "critical" ? "bg-red-500" : a.sev === "high" ? "bg-amber-500" : a.sev === "medium" ? "bg-violet-500" : "bg-emerald-500"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-white">{a.patient}</p>
                  <p className="text-2xs text-slate-400 truncate">{a.note}</p>
                </div>
              </div>
            ))}
          </div>
          <Link to="/emergency" className="mt-3 flex items-center justify-center gap-1 text-xs text-red-500 font-semibold hover:underline">
            View Emergency Room <ChevronRight className="w-3 h-3" />
          </Link>
        </motion.div>

        {/* AI Insights */}
        <motion.div variants={fadeUp(8)} initial="hidden" animate="visible" className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white">AI Insights</p>
              <p className="text-2xs text-slate-400">Powered by Orion AI</p>
            </div>
          </div>
          <div className="space-y-2">
            <AISuggestionCard type="warning" text="Pharmacy: Insulin stock at 20 units. Predicted demand: 35 units this week. Generate PO?" />
            <AISuggestionCard type="info" text="Dr. Kumar is 94% booked today. Consider redistributing 3 pending appointments to Dr. Sharma." />
            <AISuggestionCard type="success" text="ICU Bed 4 vacant 6 hrs. Recommend reassignment for incoming patient from ER Bay 1." />
          </div>
          <Link to="/chat" className="mt-4 flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-xs font-bold hover:shadow-md hover:shadow-indigo-500/25 transition-shadow">
            <Sparkles className="w-3.5 h-3.5" /> Open AI Assistant
          </Link>
        </motion.div>

        {/* Announcements */}
        <motion.div variants={fadeUp(9)} initial="hidden" animate="visible" className="bg-white dark:bg-[#141824] rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
          <p className="text-sm font-bold text-slate-800 dark:text-white mb-4">Announcements</p>
          <div className="space-y-3">
            {(data?.announcements?.slice(0, 4) ?? [
              { _id: "1", title: "OPD Closed on Sunday", content: "All OPD services will remain closed this Sunday 6th July." },
              { _id: "2", title: "New Cardiologist Joining", content: "Dr. Anand Krishnan joins the Cardiology dept from July 10." },
              { _id: "3", title: "Free Health Camp", content: "Free diabetes screening camp on 12th July, 9AM–1PM." },
            ]).map((a: any) => (
              <div key={a._id} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-white">{a.title}</p>
                <p className="text-2xs text-slate-400 mt-0.5 leading-snug">{a.content}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Row 6: Quick Access ── */}
      <motion.div variants={fadeUp(10)} initial="hidden" animate="visible">
        <p className="text-sm font-bold text-slate-800 dark:text-white mb-3">Quick Access</p>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
          {quickActions.map(a => <QuickAction key={a.label} {...a} />)}
        </div>
      </motion.div>

    </div>
  );
}
