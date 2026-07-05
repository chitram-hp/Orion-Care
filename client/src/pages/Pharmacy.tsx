import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Pill, Search, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { pharmacyApi, getApiErrorMessage } from "../services/api";

export default function Pharmacy() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: "50" };
      if (search) params.search = search;
      const res = await pharmacyApi.list(params);
      setMedicines(res.data || res || []);
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t); }, [search]);

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><Pill className="w-6 h-6 text-[#F472B6]" /> Pharmacy</h1>
        <p className="page-subtitle">Live medicine inventory and prescription management</p>
      </div>

      {error && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search medicines..." className="input pl-10" />
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{[...Array(9)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
      ) : medicines.length === 0 ? (
        <div className="empty-state card"><Pill className="w-12 h-12 text-[#E2E8F0] dark:text-[#1E2535] mb-3" /><p className="text-sm text-[#94A3B8]">No medicines found</p></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {medicines.map((m, i) => (
            <motion.div key={m._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }} className="card p-4">
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] leading-tight">{m.name}</p>
                {m.isAvailable ? <CheckCircle2 className="w-4 h-4 text-[#22C55E] flex-shrink-0" /> : <XCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0" />}
              </div>
              {m.genericName && <p className="text-xs text-[#94A3B8] mb-2">{m.genericName}</p>}
              <div className="flex flex-wrap gap-1 mb-3">
                {m.category && <span className="badge badge-secondary">{m.category}</span>}
                {m.prescriptionRequired && <span className="badge badge-warning">Rx Required</span>}
              </div>
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>Stock: {m.stock ?? "—"} units</span>
                <span className="font-bold text-[#F472B6]">₹{m.price}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
