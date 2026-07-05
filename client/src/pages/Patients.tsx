import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Search, Plus, Phone, Mail, AlertCircle, Calendar } from "lucide-react";
import { patientsApi, getApiErrorMessage } from "../services/api";
import { usePermissions } from "../hooks/usePermissions";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function PatientRow({ patient }: { patient: any }) {
  const bg = (p: any) => {
    const u = p.urgency || "";
    if (u === "critical") return "border-l-[#EF4444]";
    if (u === "high") return "border-l-[#F59E0B]";
    return "border-l-transparent";
  };
  return (
    <motion.div whileHover={{ x: 2 }} className={`card p-4 flex flex-wrap items-center justify-between gap-3 border-l-2 ${bg(patient)}`}>
      <div className="flex items-center gap-3">
        <div className="avatar w-10 h-10 text-sm">{patient.name?.[0]}</div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{patient.name}</p>
            {patient.bloodGroup && <span className="badge badge-danger text-2xs">{patient.bloodGroup}</span>}
          </div>
          <p className="text-xs text-[#94A3B8]">{patient.patientId} · {patient.gender ? patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1) : ""}{patient.age ? `, ${patient.age}y` : ""}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
        {patient.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3" />{patient.phone}</div>}
        {patient.email && <div className="hidden sm:flex items-center gap-1"><Mail className="w-3 h-3" /><span className="truncate max-w-32">{patient.email}</span></div>}
      </div>
    </motion.div>
  );
}

export default function Patients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", bloodGroup: "", gender: "" });
  const [saving, setSaving] = useState(false);
  const { canManagePatients } = usePermissions();

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { limit: "50" };
      if (search) params.search = search;
      const res = await patientsApi.list(params);
      setPatients(res.data || []);
    } catch (e) { setError(getApiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    const t = setTimeout(load, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleAdd = async () => {
    if (!form.name || !form.email) { setError("Name and email are required."); return; }
    setSaving(true);
    try { await patientsApi.create(form); await load(); setShowForm(false); setForm({ name: "", email: "", phone: "", bloodGroup: "", gender: "" }); setError(""); }
    catch (e) { setError(getApiErrorMessage(e)); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2"><Heart className="w-6 h-6 text-[#EF4444]" /> Patients</h1>
          <p className="page-subtitle">Manage and view patient records</p>
        </div>
        {canManagePatients && (
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary btn-md gap-2">
            <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "Add Patient"}
          </button>
        )}
      </div>

      {error && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm"><AlertCircle className="w-4 h-4" />{error}</div>}

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-4">Register New Patient</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="form-group"><label className="label">Full Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Patient name" className="input" /></div>
            <div className="form-group"><label className="label">Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" className="input" /></div>
            <div className="form-group"><label className="label">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className="input" /></div>
            <div className="form-group"><label className="label">Blood Group</label>
              <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="select">
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((bg) => <option key={bg}>{bg}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="label">Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="select">
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <button onClick={handleAdd} disabled={saving} className="btn btn-primary btn-md mt-4">
            {saving ? "Saving..." : "Register Patient"}
          </button>
        </motion.div>
      )}

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, ID, or phone..." className="input pl-10" />
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-2xl" />)}</div>
      ) : patients.length === 0 ? (
        <div className="empty-state card">
          <Heart className="w-12 h-12 text-[#E2E8F0] dark:text-[#1E2535] mb-3" />
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">No patients found</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {patients.map((p, i) => (
            <motion.div key={p._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.03 } }}>
              <PatientRow patient={p} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
