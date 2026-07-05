import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Droplets, Phone, AlertTriangle } from "lucide-react";
import { bloodBankApi } from "../services/api";

const BG_COLORS: Record<string, string> = {
  "A+": "bg-[#FFF5F5] text-[#DC2626]", "A-": "bg-[#FEF2F2] text-[#B91C1C]",
  "B+": "bg-[#FFF7ED] text-[#EA580C]", "B-": "bg-[#FFF7ED] text-[#C2410C]",
  "AB+": "bg-[#F5F3FF] text-[#7C3AED]", "AB-": "bg-[#EDE9FE] text-[#6D28D9]",
  "O+": "bg-[#ECFDF5] text-[#059669]", "O-": "bg-[#F0FDF4] text-[#16A34A]",
};

export default function BloodBank() {
  const [stock, setStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bloodBankApi.stock()
      .then((res) => setStock(Array.isArray(res) ? res : res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const getStatus = (units: number) => {
    if (units > 10) return { label: "Available", className: "badge-success" };
    if (units > 0) return { label: "Low Stock", className: "badge-warning" };
    return { label: "Unavailable", className: "badge-danger" };
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2"><Droplets className="w-6 h-6 text-[#EF4444]" /> Blood Bank</h1>
          <p className="page-subtitle">Real-time blood inventory and donation information</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#22C55E] bg-[#DCFCE7] border border-[#BBF7D0] px-3 py-1.5 rounded-xl">
          <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
          Live Inventory
        </div>
      </div>

      <div className="card p-4 flex items-start gap-3 bg-[#FFF5F5] border-[#FECACA]">
        <AlertTriangle className="w-5 h-5 text-[#EF4444] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Emergency Blood Request</p>
          <p className="text-xs text-[#94A3B8]">For urgent blood requirements, contact the Blood Bank directly or call emergency services.</p>
        </div>
        <button className="btn btn-danger btn-sm flex-shrink-0 ml-auto gap-1"><Phone className="w-3 h-3" />Call</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>
      ) : stock.length === 0 ? (
        <div className="empty-state card"><Droplets className="w-12 h-12 text-[#E2E8F0] mb-3" /><p className="text-sm text-[#94A3B8]">No inventory data available</p></div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stock.map((s, i) => {
            const status = getStatus(s.units);
            const colorClass = BG_COLORS[s.bloodGroup] || "bg-[#F8FAFC] text-[#475569]";
            return (
              <motion.div key={s._id || i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1, transition: { delay: i * 0.05 } }} className="card p-5 text-center">
                <div className={`w-14 h-14 rounded-2xl ${colorClass} flex items-center justify-center mx-auto mb-3 text-xl font-black`}>
                  {s.bloodGroup}
                </div>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">{s.units}</p>
                <p className="text-xs text-[#94A3B8] mb-2">units available</p>
                <span className={`badge ${status.className}`}>{status.label}</span>
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-3">Donation Information</h2>
        <div className="grid sm:grid-cols-3 gap-4 text-sm">
          {[
            { label: "Donation Hours", value: "Mon–Sat, 9:00 AM – 5:00 PM" },
            { label: "Eligibility", value: "Age 18–65, Weight ≥ 50kg" },
            { label: "Next Donation", value: "After 56 days from last donation" },
          ].map((item) => (
            <div key={item.label} className="bg-[#F8FAFC] dark:bg-[#1E2535] rounded-xl p-3">
              <p className="text-xs text-[#94A3B8] mb-1">{item.label}</p>
              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
