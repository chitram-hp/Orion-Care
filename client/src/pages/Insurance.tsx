import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Search, CheckCircle2, FileText } from "lucide-react";
import { insuranceApi } from "../services/api";

export default function Insurance() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    insuranceApi.list().then((res) => setProviders(res.data || res || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = providers.filter((p) => !search || p.provider?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><ShieldCheck className="w-6 h-6 text-[#22C55E]" /> Insurance</h1>
        <p className="page-subtitle">Accepted insurance providers and claim processes</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search insurance providers..." className="input pl-10" />
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card"><ShieldCheck className="w-12 h-12 text-[#E2E8F0] mb-3" /><p className="text-sm text-[#94A3B8]">No insurance providers found</p></div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p, i) => (
            <motion.div key={p._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} className="card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <p className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">{p.provider}</p>
                  {p.coverageDetails && <p className="text-xs text-[#94A3B8] mt-0.5">{p.coverageDetails}</p>}
                </div>
                <span className="badge badge-success">Accepted</span>
              </div>
              {p.plans?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {p.plans.map((plan: string) => <span key={plan} className="badge badge-gray">{plan}</span>)}
                </div>
              )}
              {p.claimProcess && (
                <div className="flex items-start gap-2 text-xs text-[#94A3B8]">
                  <FileText className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span>{p.claimProcess}</span>
                </div>
              )}
              {p.requiredDocuments?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#F1F5F9] dark:border-[#1E2535]">
                  <p className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5">Required Documents:</p>
                  <div className="flex flex-wrap gap-1">
                    {p.requiredDocuments.map((doc: string) => (
                      <div key={doc} className="flex items-center gap-1 text-xs text-[#475569] dark:text-[#94A3B8]">
                        <CheckCircle2 className="w-3 h-3 text-[#22C55E]" />{doc}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
