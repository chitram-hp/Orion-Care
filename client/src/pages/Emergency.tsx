import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Phone, Ambulance, MapPin, Clock, Siren } from "lucide-react";
import { emergencyApi } from "../services/api";

export default function Emergency() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    emergencyApi.list().then((res) => setServices(Array.isArray(res) ? res : res.data || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="page-title flex items-center gap-2 text-[#EF4444]">
          <AlertCircle className="w-6 h-6" /> Emergency Services
        </h1>
        <p className="page-subtitle">24/7 emergency care and trauma services</p>
      </div>

      {/* Critical banner */}
      <motion.div animate={{ opacity: [1, 0.85, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="card p-5 bg-gradient-to-r from-[#FEF2F2] to-[#FFF5F5] dark:from-[#1E2535] dark:to-[#1E2535] border-[#FCA5A5]">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#EF4444] flex items-center justify-center shadow-lg">
              <Phone className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-lg font-black text-[#EF4444]">Emergency Helpline</p>
              <p className="text-2xl font-black text-[#0F172A] dark:text-[#F1F5F9]">+91-80-5555-0199</p>
            </div>
          </div>
          <a href="tel:+918055550199" className="btn btn-danger btn-lg gap-2">
            <Phone className="w-5 h-5" /> Call Now
          </a>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Ambulance, label: "Ambulance", number: "+91-80-5555-0200", color: "bg-[#EF4444]" },
          { icon: Siren, label: "Emergency Room", number: "Ground Floor, Gate 2", color: "bg-[#F59E0B]" },
          { icon: Phone, label: "ICU", number: "+91-80-5555-0201", color: "bg-[#8B5CF6]" },
        ].map((item) => (
          <div key={item.label} className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center flex-shrink-0`}>
              <item.icon className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{item.label}</p>
              <p className="text-xs text-[#94A3B8]">{item.number}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Services list */}
      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}</div>
      ) : services.length === 0 ? (
        <div className="card p-6">
          <h2 className="text-sm font-bold mb-4">Emergency Departments</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {["Trauma Center", "Cardiac Emergency", "Neuro Emergency", "Pediatric Emergency", "Burns Unit", "Poison Control"].map((s) => (
              <div key={s} className="flex items-center gap-2 p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#1E2535]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#EF4444]" />
                <p className="text-sm text-[#0F172A] dark:text-[#F1F5F9]">{s}</p>
                <span className="ml-auto badge badge-success text-2xs">24/7</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {services.map((s, i) => (
            <motion.div key={s._id || i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} className="card p-4">
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{s.name}</p>
                {s.is24x7 && <span className="badge badge-success">24/7</span>}
              </div>
              {s.description && <p className="text-xs text-[#94A3B8] mb-2">{s.description}</p>}
              <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
                {s.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{s.phone}</span>}
                {s.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{s.location}</span>}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
