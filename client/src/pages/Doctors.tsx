import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Stethoscope, Search, Filter, Plus, Star, Clock, Phone, Globe } from "lucide-react";
import { doctorsApi, getApiErrorMessage } from "../services/api";
import { usePermissions } from "../hooks/usePermissions";

const specialties = ["All", "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology", "ENT", "Gynecology", "Oncology", "Psychiatry", "Ophthalmology"];

function DoctorCard({ doctor }: { doctor: any }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 400 }} className="card p-5 flex flex-col gap-3 cursor-pointer">
      <div className="flex items-start gap-3">
        <div className="avatar w-12 h-12 text-base flex-shrink-0">{doctor.name?.[0]}</div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] truncate">{doctor.name}</p>
          <p className="text-xs text-[#8B5CF6] font-medium">{doctor.specialty}</p>
          <p className="text-xs text-[#94A3B8]">{doctor.department}</p>
        </div>
        <div className={`w-2 h-2 rounded-full mt-1 flex-shrink-0 ${doctor.isActive ? "bg-[#22C55E]" : "bg-[#94A3B8]"}`} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {doctor.qualification && <span className="badge badge-gray">{doctor.qualification.split(",")[0]}</span>}
        {doctor.experienceYears && <span className="badge badge-info">{doctor.experienceYears}y exp</span>}
        {doctor.gender && <span className="badge badge-secondary capitalize">{doctor.gender}</span>}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9] dark:border-[#1E2535]">
        <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
          <Clock className="w-3 h-3" />
          <span>{doctor.availability || "Mon-Sat"}</span>
        </div>
        {doctor.consultationFee && (
          <div className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">₹{doctor.consultationFee}</div>
        )}
      </div>
    </motion.div>
  );
}

export default function Doctors() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [gender, setGender] = useState("");
  const [error, setError] = useState("");
  const { canManageDoctors } = usePermissions();

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: "50" };
      if (search) params.search = search;
      if (specialty !== "All") params.specialty = specialty;
      if (gender) params.gender = gender;
      const res = await doctorsApi.list(params);
      setDoctors(res.data || res || []);
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [specialty, gender]);
  useEffect(() => {
    const t = setTimeout(load, 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2"><Stethoscope className="w-6 h-6 text-[#8B5CF6]" /> Doctors</h1>
          <p className="page-subtitle">Browse and find qualified medical professionals</p>
        </div>
        {canManageDoctors && <button className="btn btn-primary btn-md gap-2"><Plus className="w-4 h-4" /> Add Doctor</button>}
      </div>

      {/* Search + Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, specialty..." className="input pl-10 py-2" />
        </div>
        <select value={gender} onChange={(e) => setGender(e.target.value)} className="select w-auto py-2">
          <option value="">Any Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <span className="text-xs text-[#94A3B8]">{doctors.length} found</span>
      </div>

      {/* Specialty filter pills */}
      <div className="flex flex-wrap gap-1.5">
        {specialties.map((s) => (
          <button key={s} onClick={() => setSpecialty(s)} className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${specialty === s ? "bg-[#8B5CF6] text-white border-[#8B5CF6]" : "border-[#E2E8F0] dark:border-[#1E2535] text-[#475569] dark:text-[#94A3B8] hover:border-[#CBD5E1]"}`}>
            {s}
          </button>
        ))}
      </div>

      {error && <div className="text-sm text-[#EF4444] bg-[#FEE2E2] border border-[#FECACA] rounded-xl p-3">{error}</div>}

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}
        </div>
      ) : doctors.length === 0 ? (
        <div className="empty-state card">
          <Stethoscope className="w-12 h-12 text-[#E2E8F0] dark:text-[#1E2535] mb-3" />
          <p className="text-sm font-medium text-[#475569] dark:text-[#94A3B8]">No doctors found</p>
          <p className="text-xs text-[#94A3B8]">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {doctors.map((d, i) => (
            <motion.div key={d._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}>
              <DoctorCard doctor={d} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
