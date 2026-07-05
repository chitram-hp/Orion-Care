import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Search, Users, MapPin, Clock } from "lucide-react";
import { departmentsApi, getApiErrorMessage } from "../services/api";

const DEPT_COLORS = ["bg-[#FFF5F5] text-[#EF4444]", "bg-[#F5F3FF] text-[#8B5CF6]", "bg-[#ECFDF5] text-[#22C55E]", "bg-[#FEF3C7] text-[#F59E0B]", "bg-[#FCE7F3] text-[#EC4899]", "bg-[#EFF6FF] text-[#3B82F6]"];

export default function Departments() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    departmentsApi.list({ limit: "50" })
      .then((res) => setDepartments(res.data || []))
      .catch((e) => setError(getApiErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = departments.filter((d) => !search || d.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><Building2 className="w-6 h-6 text-[#F59E0B]" /> Departments</h1>
        <p className="page-subtitle">Medical departments, floors, and contact information</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search departments..." className="input pl-10" />
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card"><Building2 className="w-12 h-12 text-[#E2E8F0] mb-3" /><p className="text-sm text-[#94A3B8]">No departments found</p></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((d, i) => {
            const colorClass = DEPT_COLORS[i % DEPT_COLORS.length];
            return (
              <motion.div key={d._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} whileHover={{ y: -2 }} className="card p-5">
                <div className={`w-12 h-12 rounded-xl ${colorClass} flex items-center justify-center mb-3 text-lg font-black`}>
                  {d.name?.[0]}
                </div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1">{d.name}</p>
                {d.description && <p className="text-xs text-[#94A3B8] mb-3 truncate-2">{d.description}</p>}
                <div className="space-y-1.5 text-xs text-[#94A3B8]">
                  {d.floor && <div className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />{d.floor}</div>}
                  {d.workingHours && <div className="flex items-center gap-1.5"><Clock className="w-3 h-3" />{d.workingHours}</div>}
                  {d.headDoctor?.name && <div className="flex items-center gap-1.5"><Users className="w-3 h-3" />Head: {d.headDoctor.name}</div>}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
