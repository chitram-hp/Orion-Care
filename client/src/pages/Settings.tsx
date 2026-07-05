import { useState } from "react";
import { motion } from "framer-motion";
import { Settings as SettingsIcon, Moon, Sun, Bell, Shield, Globe, CheckCircle2 } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState({ appointments: true, lab: true, emergency: true, reminders: false });
  const [saved, setSaved] = useState(false);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="page-title flex items-center gap-2"><SettingsIcon className="w-6 h-6 text-[#94A3B8]" /> Settings</h1>
        <p className="page-subtitle">Customize your experience and preferences</p>
      </div>

      {saved && <div className="flex items-center gap-2 p-3 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-sm"><CheckCircle2 className="w-4 h-4" />Settings saved!</div>}

      {/* Appearance */}
      <div className="card p-5">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-4 flex items-center gap-2"><Globe className="w-4 h-4 text-[#8B5CF6]" /> Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">Theme</p>
            <p className="text-xs text-[#94A3B8]">Switch between light and dark mode</p>
          </div>
          <div className="flex items-center gap-2 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#1E2535]">
            <button onClick={() => theme === "dark" && toggleTheme()} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${theme === "light" ? "bg-white dark:bg-[#141824] shadow-sm text-[#0F172A]" : "text-[#94A3B8]"}`}>
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
            <button onClick={() => theme === "light" && toggleTheme()} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${theme === "dark" ? "bg-white dark:bg-[#141824] shadow-sm text-[#0F172A] dark:text-[#F1F5F9]" : "text-[#94A3B8]"}`}>
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="card p-5">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-4 flex items-center gap-2"><Bell className="w-4 h-4 text-[#F59E0B]" /> Notifications</h2>
        <div className="space-y-3">
          {[
            { key: "appointments" as const, label: "Appointment Reminders", desc: "Get notified before scheduled appointments" },
            { key: "lab" as const, label: "Lab Report Ready", desc: "Notify when lab reports are available" },
            { key: "emergency" as const, label: "Emergency Alerts", desc: "Critical hospital emergency notifications" },
            { key: "reminders" as const, label: "Medicine Reminders", desc: "Daily medication reminders" },
          ].map((n) => (
            <div key={n.key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">{n.label}</p>
                <p className="text-xs text-[#94A3B8]">{n.desc}</p>
              </div>
              <button onClick={() => setNotifications((p) => ({ ...p, [n.key]: !p[n.key] }))} className={`relative w-10 h-5.5 rounded-full transition-colors ${notifications[n.key] ? "bg-[#22C55E]" : "bg-[#E2E8F0] dark:bg-[#252D3D]"}`} style={{ height: "22px" }}>
                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${notifications[n.key] ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Account Info */}
      <div className="card p-5">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-4 flex items-center gap-2"><Shield className="w-4 h-4 text-[#EF4444]" /> Account</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-[#94A3B8]">Account ID</span><span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8]">{user?.id?.slice(-8).toUpperCase()}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Role</span><span className="capitalize font-medium">{user?.role?.replace(/_/g, " ")}</span></div>
          <div className="flex justify-between"><span className="text-[#94A3B8]">Email</span><span className="text-[#475569] dark:text-[#94A3B8]">{user?.email}</span></div>
        </div>
      </div>

      <button onClick={save} className="btn btn-primary btn-lg w-full justify-center">Save Settings</button>
    </div>
  );
}
