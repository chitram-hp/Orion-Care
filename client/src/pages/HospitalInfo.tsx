import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Building2, Phone, Mail, MapPin, Clock, Globe, Wifi, Car, Coffee } from "lucide-react";
import { hospitalApi } from "../services/api";

export default function HospitalInfo() {
  const [info, setInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hospitalApi.get().then((res) => setInfo(res.hospital || res)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-4 max-w-4xl">
      {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
    </div>
  );

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><Building2 className="w-6 h-6 text-[#F59E0B]" /> Hospital Overview</h1>
        <p className="page-subtitle">About City Care Hospital — infrastructure, facilities, and contacts</p>
      </div>

      {/* Hero card */}
      <div className="card p-6 bg-gradient-to-br from-[#0F172A] to-[#1E1535] text-white">
        <h2 className="text-2xl font-black mb-1">{info?.name || "City Care Hospital"}</h2>
        <p className="text-white/60 text-sm mb-4">{info?.tagline}</p>
        <div className="grid sm:grid-cols-4 gap-4">
          {[
            { label: "Beds", value: info?.statistics?.beds ?? "500+" },
            { label: "Doctors", value: info?.statistics?.doctors ?? "150+" },
            { label: "Departments", value: info?.statistics?.departments ?? "25+" },
            { label: "Patients Served", value: info?.statistics?.patientsServed ?? "50,000+" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact & Timings */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-3">Contact Details</h3>
          <div className="space-y-2.5">
            {info?.phone && <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-[#8B5CF6]" /><a href={`tel:${info.phone}`} className="text-[#475569] dark:text-[#94A3B8] hover:text-[#8B5CF6]">{info.phone}</a></div>}
            {info?.emergencyPhone && <div className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4 text-[#EF4444]" /><a href={`tel:${info.emergencyPhone}`} className="text-[#EF4444] font-semibold">Emergency: {info.emergencyPhone}</a></div>}
            {info?.email && <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-[#8B5CF6]" /><a href={`mailto:${info.email}`} className="text-[#475569] dark:text-[#94A3B8] hover:text-[#8B5CF6]">{info.email}</a></div>}
            {info?.address && <div className="flex items-start gap-2 text-sm"><MapPin className="w-4 h-4 text-[#8B5CF6] flex-shrink-0 mt-0.5" /><span className="text-[#475569] dark:text-[#94A3B8]">{info.address}, {info.city}</span></div>}
            {info?.website && <div className="flex items-center gap-2 text-sm"><Globe className="w-4 h-4 text-[#8B5CF6]" /><a href={info.website} target="_blank" rel="noopener noreferrer" className="text-[#8B5CF6] hover:underline">{info.website}</a></div>}
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-3">Timings</h3>
          <div className="space-y-2.5">
            {[
              { label: "OPD", value: info?.opdTimings },
              { label: "Visiting Hours", value: info?.visitingHours },
              { label: "Emergency", value: info?.emergencyTimings || "24/7" },
            ].map((t) => (
              <div key={t.label} className="flex items-start gap-2 text-sm">
                <Clock className="w-4 h-4 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                <div><span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{t.label}: </span><span className="text-[#475569] dark:text-[#94A3B8]">{t.value || "—"}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Facilities */}
      {info?.facilities?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-3">Facilities</h3>
          <div className="flex flex-wrap gap-2">
            {info.facilities.map((f: string) => <span key={f} className="badge badge-secondary">{f}</span>)}
          </div>
        </div>
      )}

      {/* Amenities */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Car, label: "Parking", value: info?.parking },
          { icon: Coffee, label: "Cafeteria", value: info?.cafeteria },
          { icon: Wifi, label: "Wi-Fi", value: info?.wifi },
          { icon: Building2, label: "ATM", value: info?.atm },
        ].filter((a) => a.value).map((a) => (
          <div key={a.label} className="card p-3 text-center">
            <a.icon className="w-5 h-5 mx-auto mb-1.5 text-[#8B5CF6]" />
            <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{a.label}</p>
            <p className="text-2xs text-[#94A3B8] mt-0.5 truncate">{a.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
