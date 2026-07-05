import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FlaskConical, Search, Clock, DollarSign, CheckCircle2, AlertCircle } from "lucide-react";
import { labApi, getApiErrorMessage } from "../services/api";
import { usePermissions } from "../hooks/usePermissions";

export default function Laboratory() {
  const [tests, setTests] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"tests" | "orders">("tests");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [booking, setBooking] = useState(false);
  const { canManageLab, isLoggedIn } = usePermissions();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      labApi.tests({ limit: "50" }),
      isLoggedIn ? labApi.orders({ limit: "20" }) : Promise.resolve({ data: [] }),
    ]).then(([t, o]) => { setTests(t.data || t || []); setOrders(o.data || []); })
    .catch((e) => setError(getApiErrorMessage(e)))
    .finally(() => setLoading(false));
  }, []);

  const filtered = tests.filter((t) => !search || t.name?.toLowerCase().includes(search.toLowerCase()) || t.category?.toLowerCase().includes(search.toLowerCase()));

  const bookTests = async () => {
    if (!selected.length) return;
    setBooking(true);
    try {
      await labApi.book({ patientId: "", testIds: selected });
      setSelected([]);
      setError("");
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setBooking(false); }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2"><FlaskConical className="w-6 h-6 text-[#22C55E]" /> Laboratory</h1>
          <p className="page-subtitle">Browse lab tests, check prices, and book diagnostic tests</p>
        </div>
        {selected.length > 0 && (
          <button onClick={bookTests} disabled={booking} className="btn btn-success btn-md gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {booking ? "Booking..." : `Book ${selected.length} Test${selected.length > 1 ? "s" : ""}`}
          </button>
        )}
      </div>

      {error && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}

      <div className="flex items-center gap-2">
        {["tests", "orders"].map((t) => (
          <button key={t} onClick={() => setTab(t as any)} className={`text-sm px-4 py-2 rounded-xl border font-medium capitalize transition-all ${tab === t ? "bg-[#22C55E] text-white border-[#22C55E]" : "border-[#E2E8F0] dark:border-[#1E2535] text-[#475569] dark:text-[#94A3B8]"}`}>
            {t === "tests" ? "Available Tests" : "My Orders"}
          </button>
        ))}
      </div>

      {tab === "tests" && (
        <>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tests by name or category..." className="input pl-10" />
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filtered.map((test, i) => (
                <motion.div key={test._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
                  onClick={() => setSelected((p) => p.includes(test._id) ? p.filter((x) => x !== test._id) : [...p, test._id])}
                  className={`card p-4 cursor-pointer transition-all ${selected.includes(test._id) ? "border-[#22C55E] bg-[#DCFCE7]/30 dark:bg-[#1E2535]" : "hover:border-[#CBD5E1]"}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] leading-tight">{test.name}</p>
                    {selected.includes(test._id) && <CheckCircle2 className="w-4 h-4 text-[#22C55E] flex-shrink-0" />}
                  </div>
                  {test.category && <span className="badge badge-success mb-2">{test.category}</span>}
                  <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{test.reportTime || "24-48h"}</span>
                    <span className="font-bold text-[#22C55E]">₹{test.price}</span>
                  </div>
                  {test.preparation && <p className="text-2xs text-[#94A3B8] mt-1.5 truncate-2">Prep: {test.preparation}</p>}
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "orders" && (
        <div className="space-y-2.5">
          {orders.length === 0 ? (
            <div className="empty-state card">
              <FlaskConical className="w-12 h-12 text-[#E2E8F0] dark:text-[#1E2535] mb-3" />
              <p className="text-sm text-[#475569] dark:text-[#94A3B8]">No lab orders found</p>
            </div>
          ) : orders.map((o) => (
            <div key={o._id} className="card p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{o.testNames?.join(", ") || "Lab Test"}</p>
                <p className="text-xs text-[#94A3B8]">Order #{o._id?.slice(-6)} · {new Date(o.createdAt).toLocaleDateString("en-IN")}</p>
              </div>
              <span className={`badge ${o.status === "completed" ? "badge-success" : o.status === "pending" ? "badge-warning" : "badge-gray"}`}>{o.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
