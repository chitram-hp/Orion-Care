import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Search, ChevronDown, Plus } from "lucide-react";
import { faqApi } from "../services/api";
import { usePermissions } from "../hooks/usePermissions";

export default function FAQs() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const { isAdmin } = usePermissions();

  useEffect(() => {
    faqApi.list({ limit: "50" }).then((res) => setFaqs(res.data || res || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = faqs.filter((f) => !search || f.question?.toLowerCase().includes(search.toLowerCase()) || f.answer?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><FileText className="w-6 h-6 text-[#3B82F6]" /> FAQs</h1>
        <p className="page-subtitle">Frequently asked questions about hospital services</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions..." className="input pl-10" />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 rounded-2xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state card"><FileText className="w-12 h-12 text-[#E2E8F0] mb-3" /><p className="text-sm text-[#94A3B8]">No FAQs found</p></div>
      ) : (
        <div className="space-y-2">
          {filtered.map((faq, i) => (
            <motion.div key={faq._id || i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }} className="card overflow-hidden">
              <button onClick={() => setOpenId(openId === faq._id ? null : faq._id)} className="w-full flex items-center justify-between p-4 text-left">
                <span className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] pr-4">{faq.question}</span>
                <ChevronDown className={`w-4 h-4 text-[#94A3B8] flex-shrink-0 transition-transform ${openId === faq._id ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {openId === faq._id && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <div className="px-4 pb-4 pt-0 text-sm text-[#475569] dark:text-[#94A3B8] border-t border-[#F1F5F9] dark:border-[#1E2535] pt-3">{faq.answer}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
