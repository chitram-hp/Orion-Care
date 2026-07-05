import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Users, BarChart3, Activity, TrendingUp, Bot,
  Download, RefreshCw, UserCheck, Stethoscope, CalendarDays, FileText,
} from "lucide-react";
import { adminApi, reportsApi } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    Promise.all([adminApi.stats(), adminApi.users({ limit: "20" })])
      .then(([s, u]) => { setStats(s); setUsers(u.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const generateReport = async (type: string) => {
    setReportLoading(true);
    try { setReport(await reportsApi.generate({ type })); }
    catch {} finally { setReportLoading(false); }
  };

  const statItems = stats ? [
    { label: "Total Patients", value: stats.statistics?.patients ?? 0, icon: Users, color: "bg-[#FFF5F5]", iconColor: "text-[#EF4444]" },
    { label: "Total Doctors", value: stats.statistics?.doctors ?? 0, icon: Stethoscope, color: "bg-[#F5F3FF]", iconColor: "text-[#8B5CF6]" },
    { label: "Departments", value: stats.statistics?.departments ?? 0, icon: Activity, color: "bg-[#ECFDF5]", iconColor: "text-[#22C55E]" },
    { label: "Appointments", value: stats.statistics?.appointments ?? 0, icon: CalendarDays, color: "bg-[#FEF3C7]", iconColor: "text-[#F59E0B]" },
  ] : [];

  const reportTypes = ["appointments", "doctors", "patients", "feedback", "hospital"];
  const roleColors: Record<string, string> = {
    administrator: "badge-danger",
    doctor: "badge-secondary",
    receptionist: "badge-info",
    nurse: "badge-success",
    patient: "badge-gray",
    pharmacist: "badge-warning",
    laboratory_staff: "badge-primary",
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-[#EF4444]" /> Admin Panel</h1>
          <p className="page-subtitle">Platform statistics, user management and report generation</p>
        </div>
        <button onClick={() => window.location.reload()} className="btn btn-outline btn-md gap-2"><RefreshCw className="w-4 h-4" /> Refresh</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statItems.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07 } }} className="card p-5">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.iconColor}`} />
              </div>
              <p className="text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">{s.value}</p>
              <p className="text-xs text-[#94A3B8] mt-0.5">{s.label}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* AI Analytics */}
      {stats?.aiAnalytics && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl ai-gradient flex items-center justify-center"><Bot className="w-4 h-4 text-white" /></div>
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">AI Analytics</h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-[#F5F3FF] dark:bg-[#1E2535] rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-[#7C3AED]">{stats.aiAnalytics.queriesThisMonth}</p>
              <p className="text-xs text-[#94A3B8]">AI Queries This Month</p>
            </div>
            <div className="bg-[#DCFCE7] dark:bg-[#1E2535] rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-[#166534]">{(stats.aiAnalytics.avgResponseConfidence * 100).toFixed(0)}%</p>
              <p className="text-xs text-[#94A3B8]">Avg Confidence Score</p>
            </div>
            <div className="bg-[#FFF5F5] dark:bg-[#1E2535] rounded-xl p-3 text-center">
              <p className="text-lg font-bold text-[#DC2626] truncate">{stats.aiAnalytics.topCategories?.slice(0, 2).join(", ") || "—"}</p>
              <p className="text-xs text-[#94A3B8]">Top Query Categories</p>
            </div>
          </div>
        </div>
      )}

      {/* Users + Reports */}
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Users */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">System Users</h2>
            <span className="text-xs text-[#94A3B8]">{users.length} users</span>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {users.map((u) => (
              <div key={u._id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#F8FAFC] dark:hover:bg-[#1E2535] transition-colors">
                <div className="avatar w-8 h-8 text-xs flex-shrink-0">{u.name?.[0]}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">{u.name}</p>
                  <p className="text-2xs text-[#94A3B8] truncate">{u.email}</p>
                </div>
                <span className={`badge ${roleColors[u.role] ?? "badge-gray"}`}>{u.role?.replace(/_/g, " ")}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reports */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">Generate Reports</h2>
            {reportLoading && <div className="w-4 h-4 border-2 border-[#8B5CF6] border-t-transparent rounded-full animate-spin" />}
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {reportTypes.map((t) => (
              <button key={t} onClick={() => generateReport(t)} className="btn btn-outline btn-sm capitalize">{t}</button>
            ))}
          </div>
          {report && (
            <div className="bg-[#F8FAFC] dark:bg-[#1E2535] rounded-xl p-4 max-h-52 overflow-y-auto">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] capitalize">{report.type} Report</p>
                <span className="badge badge-info">{report.total || 0} records</span>
              </div>
              <pre className="text-2xs text-[#94A3B8] overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(report.records?.slice(0, 2) || report, null, 2).slice(0, 600)}...
              </pre>
            </div>
          )}
          {!report && !reportLoading && (
            <div className="text-center py-8 text-[#94A3B8]">
              <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-xs">Click a report type to generate</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
