import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays, Plus, Filter, Search, Clock, CheckCircle2, XCircle,
  AlertCircle, ChevronRight, User, Stethoscope, RefreshCw,
} from "lucide-react";
import { appointmentsApi, departmentsApi, doctorsApi, getApiErrorMessage } from "../services/api";
import { usePermissions } from "../hooks/usePermissions";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending", className: "badge-warning" },
  approved: { label: "Approved", className: "badge-success" },
  completed: { label: "Completed", className: "badge-info" },
  cancelled: { label: "Cancelled", className: "badge-gray" },
  rejected: { label: "Rejected", className: "badge-danger" },
  rescheduled: { label: "Rescheduled", className: "badge-secondary" },
};

const STEPS = ["Department", "Doctor", "Date & Slot", "Confirm"];

export default function Appointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [view, setView] = useState<"list" | "book">("list");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [form, setForm] = useState({ department: "", doctor: "", date: "", slotTime: "", reason: "", consultationType: "in-person" });
  const { canManageAppointments } = usePermissions();

  const loadAppointments = () => {
    setLoading(true);
    appointmentsApi.list({ status: statusFilter, limit: "50" })
      .then((res) => setAppointments(res.data || []))
      .catch((e) => setError(getApiErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadAppointments(); }, [statusFilter]);
  useEffect(() => { departmentsApi.list({ limit: "50" }).then((r) => setDepartments(r.data || [])); }, []);
  useEffect(() => {
    if (!form.department) { setDoctors([]); return; }
    doctorsApi.list({ department: form.department, limit: "100" }).then((r) => setDoctors(r.data || []));
  }, [form.department]);
  useEffect(() => {
    if (!form.doctor || !form.date) { setAvailableSlots([]); return; }
    appointmentsApi.availability(form.doctor, form.date)
      .then((r) => { setAvailableSlots(r.availableSlots || []); if (r.availableSlots?.length && !form.slotTime) setForm((f) => ({ ...f, slotTime: r.availableSlots[0] })); })
      .catch(() => setAvailableSlots([]));
  }, [form.doctor, form.date]);

  const handleBook = async () => {
    setError(""); setSuccess("");
    try {
      const res = await appointmentsApi.create({ doctor: form.doctor, date: form.date, slotTime: form.slotTime, reason: form.reason, consultationType: form.consultationType });
      setSuccess(res.message || "Appointment booked successfully!");
      setView("list"); setStep(0);
      setForm({ department: "", doctor: "", date: "", slotTime: "", reason: "", consultationType: "in-person" });
      loadAppointments();
    } catch (e: any) {
      setError(e?.response?.data?.message || getApiErrorMessage(e));
      if (e?.response?.data?.availableSlots) setAvailableSlots(e.response.data.availableSlots);
    }
  };

  const handleStatus = async (id: string, status: string) => {
    try { await appointmentsApi.updateStatus(id, { status }); loadAppointments(); }
    catch (e) { setError(getApiErrorMessage(e)); }
  };

  const selectedDoctor = doctors.find((d) => d._id === form.doctor);

  return (
    <div className="max-w-5xl space-y-5">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-2"><CalendarDays className="w-6 h-6 text-[#8B5CF6]" /> Appointments</h1>
          <p className="page-subtitle">Schedule, manage, and track patient appointments</p>
        </div>
        <button onClick={() => { setView(view === "book" ? "list" : "book"); setStep(0); setError(""); setSuccess(""); }} className="btn btn-primary btn-md gap-2">
          <Plus className="w-4 h-4" />
          {view === "book" ? "View List" : "New Appointment"}
        </button>
      </div>

      {/* Alerts */}
      {error && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}
      {success && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-sm"><CheckCircle2 className="w-4 h-4 flex-shrink-0" />{success}</div>}

      {/* Booking Wizard */}
      {view === "book" && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-5">Book New Appointment</h2>
          {/* Step indicators */}
          <div className="flex items-center gap-2 mb-6">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${i === step ? "bg-[#8B5CF6] text-white shadow-sm" : i < step ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#F1F5F9] dark:bg-[#1E2535] text-[#94A3B8]"}`}>
                  {i < step ? <CheckCircle2 className="w-3 h-3" /> : <span>{i + 1}</span>}
                  <span className="hidden sm:inline">{s}</span>
                </div>
                {i < STEPS.length - 1 && <div className={`w-6 h-px ${i < step ? "bg-[#22C55E]" : "bg-[#E2E8F0] dark:bg-[#1E2535]"}`} />}
              </div>
            ))}
          </div>

          {/* Step 0: Department */}
          {step === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="form-group">
                <label className="label">Select Department</label>
                <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value, doctor: "" })} className="select">
                  <option value="">Choose a department...</option>
                  {departments.map((d) => <option key={d._id} value={d.name}>{d.name}{d.floor ? ` — ${d.floor}` : ""}</option>)}
                </select>
              </div>
              <button disabled={!form.department} onClick={() => setStep(1)} className="btn btn-primary btn-md">Next <ChevronRight className="w-4 h-4" /></button>
            </motion.div>
          )}

          {/* Step 1: Doctor */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="form-group">
                <label className="label">Select Doctor</label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {doctors.map((d) => (
                    <button key={d._id} onClick={() => setForm({ ...form, doctor: d._id })} className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${form.doctor === d._id ? "border-[#8B5CF6] bg-[#F5F3FF] dark:bg-[#1E2535]" : "border-[#E2E8F0] dark:border-[#1E2535] hover:border-[#CBD5E1] dark:hover:border-[#252D3D]"}`}>
                      <div className="avatar w-10 h-10 text-sm flex-shrink-0">{d.name?.[0]}</div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">{d.name}</p>
                        <p className="text-xs text-[#94A3B8] truncate">{d.specialty}</p>
                        <p className="text-xs text-[#8B5CF6] font-medium">₹{d.consultationFee}</p>
                      </div>
                      {form.doctor === d._id && <CheckCircle2 className="w-4 h-4 text-[#8B5CF6] ml-auto flex-shrink-0" />}
                    </button>
                  ))}
                </div>
                {doctors.length === 0 && <p className="text-sm text-[#94A3B8] py-4 text-center">No doctors found for this department</p>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStep(0)} className="btn btn-outline btn-md">Back</button>
                <button disabled={!form.doctor} onClick={() => setStep(2)} className="btn btn-primary btn-md">Next <ChevronRight className="w-4 h-4" /></button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Date & Slot */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="label">Select Date</label>
                  <input type="date" value={form.date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setForm({ ...form, date: e.target.value, slotTime: "" })} className="input" />
                </div>
                <div className="form-group">
                  <label className="label">Consultation Type</label>
                  <select value={form.consultationType} onChange={(e) => setForm({ ...form, consultationType: e.target.value })} className="select">
                    <option value="in-person">In-Person Visit</option>
                    <option value="teleconsultation">Teleconsultation</option>
                  </select>
                </div>
              </div>
              {form.date && (
                <div className="form-group">
                  <label className="label">Available Time Slots</label>
                  {availableSlots.length === 0 ? (
                    <p className="text-sm text-[#94A3B8] py-3">No slots available. Try another date.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {availableSlots.map((s) => (
                        <button key={s} onClick={() => setForm({ ...form, slotTime: s })} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all ${form.slotTime === s ? "bg-[#8B5CF6] text-white border-[#8B5CF6] shadow-sm" : "border-[#E2E8F0] dark:border-[#1E2535] text-[#475569] dark:text-[#94A3B8] hover:border-[#CBD5E1]"}`}>
                          <Clock className="w-3 h-3" />{s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={() => setStep(1)} className="btn btn-outline btn-md">Back</button>
                <button disabled={!form.date || !form.slotTime} onClick={() => setStep(3)} className="btn btn-primary btn-md">Next <ChevronRight className="w-4 h-4" /></button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="bg-[#F8FAFC] dark:bg-[#1E2535] rounded-xl p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Booking Summary</h3>
                {[
                  { label: "Department", value: form.department },
                  { label: "Doctor", value: selectedDoctor?.name + (selectedDoctor ? ` (₹${selectedDoctor.consultationFee})` : "") },
                  { label: "Date", value: form.date ? new Date(form.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "" },
                  { label: "Slot", value: form.slotTime },
                  { label: "Type", value: form.consultationType },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-sm">
                    <span className="text-[#94A3B8]">{row.label}</span>
                    <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">{row.value || "—"}</span>
                  </div>
                ))}
              </div>
              <div className="form-group">
                <label className="label">Reason for visit <span className="font-normal normal-case text-[#CBD5E1]">(optional)</span></label>
                <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Describe your symptoms or reason..." className="input" />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setStep(2)} className="btn btn-outline btn-md">Back</button>
                <button onClick={handleBook} className="btn btn-primary btn-md flex-1 justify-center">Confirm Booking</button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Appointments List */}
      {view === "list" && (
        <div>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {["", "pending", "approved", "completed", "cancelled"].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`text-xs px-3 py-1.5 rounded-xl border font-medium transition-all ${statusFilter === s ? "bg-[#8B5CF6] text-white border-[#8B5CF6]" : "border-[#E2E8F0] dark:border-[#1E2535] text-[#475569] dark:text-[#94A3B8] hover:border-[#CBD5E1]"}`}>
                {s ? s.charAt(0).toUpperCase() + s.slice(1) : "All"}
              </button>
            ))}
            <button onClick={loadAppointments} className="ml-auto btn btn-ghost btn-sm"><RefreshCw className="w-3.5 h-3.5" /></button>
          </div>

          {loading && <div className="text-center py-8 text-[#94A3B8] text-sm">Loading appointments...</div>}

          {!loading && appointments.length === 0 && (
            <div className="empty-state card">
              <CalendarDays className="w-12 h-12 text-[#E2E8F0] dark:text-[#1E2535] mb-3" />
              <p className="text-sm font-medium text-[#475569] dark:text-[#94A3B8]">No appointments found</p>
              <button onClick={() => setView("book")} className="btn btn-primary btn-md mt-3">Book your first appointment</button>
            </div>
          )}

          <div className="space-y-2.5">
            {appointments.map((a) => {
              const cfg = STATUS_CONFIG[a.status] ?? { label: a.status, className: "badge-gray" };
              return (
                <motion.div key={a._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-4 flex flex-wrap items-center justify-between gap-3 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="avatar w-10 h-10 text-sm flex-shrink-0">{a.doctor?.name?.[0] ?? "D"}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{a.doctor?.name ?? "—"}</p>
                      <p className="text-xs text-[#94A3B8]">{a.doctor?.specialty} · {new Date(a.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {a.slotTime}</p>
                      <p className="text-xs text-[#94A3B8] capitalize">{a.consultationType}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`badge ${cfg.className}`}>{cfg.label}</span>
                    {canManageAppointments && a.status === "pending" && (
                      <>
                        <button onClick={() => handleStatus(a._id, "approved")} className="btn btn-success btn-sm">Approve</button>
                        <button onClick={() => handleStatus(a._id, "rejected")} className="btn btn-danger btn-sm">Reject</button>
                      </>
                    )}
                    {!["cancelled", "completed", "rejected"].includes(a.status) && (
                      <button onClick={() => appointmentsApi.cancel(a._id).then(loadAppointments).catch((e) => setError(getApiErrorMessage(e)))} className="btn btn-outline btn-sm">Cancel</button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
