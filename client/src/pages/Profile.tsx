import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, CheckCircle2, AlertCircle, Camera } from "lucide-react";
import { profileApi } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, refreshSession } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const saveProfile = async () => {
    setSaving(true); setMsg(""); setErr("");
    try { await profileApi.update(form); await refreshSession(); setMsg("Profile updated successfully."); }
    catch (e: any) { setErr(e?.response?.data?.message || "Update failed."); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) { setErr("Passwords do not match."); return; }
    if (pwForm.newPassword.length < 6) { setErr("Password must be at least 6 characters."); return; }
    setPwSaving(true); setMsg(""); setErr("");
    try { await profileApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }); setMsg("Password changed successfully."); setPwForm({ currentPassword: "", newPassword: "", confirm: "" }); }
    catch (e: any) { setErr(e?.response?.data?.message || "Password change failed."); }
    finally { setPwSaving(false); }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><User className="w-6 h-6 text-[#8B5CF6]" /> My Profile</h1>
        <p className="page-subtitle">Manage your personal information and security settings</p>
      </div>

      {msg && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-sm"><CheckCircle2 className="w-4 h-4 flex-shrink-0" />{msg}</div>}
      {err && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] text-sm"><AlertCircle className="w-4 h-4 flex-shrink-0" />{err}</div>}

      {/* Avatar */}
      <div className="card p-5 flex items-center gap-4">
        <div className="relative">
          <div className="avatar w-16 h-16 text-xl">{user?.name?.[0]?.toUpperCase()}</div>
          <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#8B5CF6] flex items-center justify-center"><Camera className="w-3 h-3 text-white" /></button>
        </div>
        <div>
          <p className="font-bold text-[#0F172A] dark:text-[#F1F5F9]">{user?.name}</p>
          <p className="text-sm text-[#94A3B8]">{user?.email}</p>
          <span className="badge badge-secondary mt-1 capitalize">{user?.role?.replace(/_/g, " ")}</span>
        </div>
      </div>

      {/* Profile form */}
      <div className="card p-5">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-4">Personal Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="form-group">
            <label className="label">Full Name</label>
            <div className="relative"><User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input pl-10" /></div>
          </div>
          <div className="form-group">
            <label className="label">Phone Number</label>
            <div className="relative"><Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input pl-10" /></div>
          </div>
          <div className="form-group sm:col-span-2">
            <label className="label">Email Address</label>
            <div className="relative"><Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input value={user?.email} disabled className="input pl-10 opacity-60 cursor-not-allowed" /></div>
          </div>
        </div>
        <button onClick={saveProfile} disabled={saving} className="btn btn-primary btn-md mt-4">{saving ? "Saving..." : "Save Changes"}</button>
      </div>

      {/* Password */}
      <div className="card p-5">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-4">Change Password</h2>
        <div className="space-y-3">
          {[
            { label: "Current Password", key: "currentPassword" as const },
            { label: "New Password", key: "newPassword" as const },
            { label: "Confirm New Password", key: "confirm" as const },
          ].map((f) => (
            <div key={f.key} className="form-group">
              <label className="label">{f.label}</label>
              <div className="relative"><Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                <input type="password" value={pwForm[f.key]} onChange={(e) => setPwForm({ ...pwForm, [f.key]: e.target.value })} className="input pl-10" placeholder="••••••••" /></div>
            </div>
          ))}
        </div>
        <button onClick={changePassword} disabled={pwSaving} className="btn btn-secondary btn-md mt-4">{pwSaving ? "Updating..." : "Update Password"}</button>
      </div>
    </div>
  );
}
