import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Building2, Users, Stethoscope, CalendarDays,
  FlaskConical, Pill, Droplets, AlertCircle, FileText, BarChart3,
  Settings, LogOut, Bot, Brain, Sparkles, ShieldCheck, Activity,
  ClipboardList, Receipt, TrendingUp, ChevronDown, ChevronsLeft,
  ChevronsRight, Heart, Globe, Zap, PieChart, Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { usePermissions } from "../hooks/usePermissions";

/* ─── Nav structure ─── */
interface NavItem { id: string; label: string; icon: React.ElementType; to: string; badge?: string; badgeColor?: "red" | "violet" | "green"; }
interface NavGroup { id: string; label: string; items: NavItem[]; }

const buildNav = (isAdmin: boolean, isStaff: boolean): NavGroup[] => [
  {
    id: "hospital", label: "Hospital",
    items: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, to: "/dashboard" },
      { id: "doctors", label: "Doctors", icon: Stethoscope, to: "/doctors" },
      { id: "departments", label: "Departments", icon: Building2, to: "/departments" },
      { id: "hospital-info", label: "Overview", icon: Activity, to: "/hospital" },
    ],
  },
  {
    id: "patient-care", label: "Patient Care",
    items: [
      ...(isStaff ? [{ id: "patients", label: "Patients", icon: Heart, to: "/patients" }] : []),
      { id: "appointments", label: "Appointments", icon: CalendarDays, to: "/appointments" },
      { id: "emergency", label: "Emergency", icon: AlertCircle, to: "/emergency", badge: "24/7", badgeColor: "red" as const },
    ],
  },
  {
    id: "clinical", label: "Clinical",
    items: [
      { id: "laboratory", label: "Laboratory", icon: FlaskConical, to: "/laboratory" },
      { id: "radiology", label: "Radiology", icon: Globe, to: "/laboratory" },
      { id: "pharmacy", label: "Pharmacy", icon: Pill, to: "/pharmacy" },
      { id: "blood-bank", label: "Blood Bank", icon: Droplets, to: "/blood-bank" },
    ],
  },
  {
    id: "finance", label: "Finance",
    items: [
      { id: "billing", label: "Billing", icon: Receipt, to: "/billing" },
      { id: "insurance", label: "Insurance", icon: ShieldCheck, to: "/insurance" },
      { id: "revenue", label: "Revenue", icon: TrendingUp, to: "/billing" },
    ],
  },
  {
    id: "management", label: "Management",
    items: [
      { id: "inventory", label: "Inventory", icon: ClipboardList, to: "/feedback" },
      { id: "reports", label: "Reports", icon: BarChart3, to: isAdmin ? "/admin" : "/faqs" },
      { id: "analytics", label: "Analytics", icon: PieChart, to: isAdmin ? "/admin" : "/faqs" },
    ],
  },
  {
    id: "ai", label: "AI",
    items: [
      { id: "ai-assistant", label: "AI Assistant", icon: Bot, to: "/chat", badge: "AI", badgeColor: "violet" as const },
      { id: "ai-insights", label: "AI Insights", icon: Brain, to: "/chat" },
      { id: "predictions", label: "Predictions", icon: Zap, to: "/chat" },
    ],
  },
  {
    id: "administration", label: "Administration",
    items: [
      { id: "settings", label: "Settings", icon: Settings, to: "/settings" },
      ...(isAdmin ? [{ id: "users", label: "Users & Roles", icon: Users, to: "/admin" }] : []),
    ],
  },
];

interface SidebarProps { collapsed: boolean; onToggle: () => void; mobileOpen: boolean; onMobileClose: () => void; }

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const { isAdmin, isStaff } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["hospital", "patient-care", "clinical", "ai"]));

  const navGroups = buildNav(isAdmin, isStaff);
  const toggle = (id: string) => setExpanded(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const isActive = (to: string) => to === "/dashboard" ? location.pathname === "/dashboard" : location.pathname.startsWith(to);
  const handleLogout = () => { logout(); navigate("/login"); };

  const badgeClass = (c?: "red" | "violet" | "green") =>
    c === "red" ? "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400" :
    c === "violet" ? "bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400" :
    "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600";

  const content = (
    <div className="flex flex-col h-full relative">
      {/* Logo */}
      <div className={`flex items-center px-4 py-[18px] border-b border-slate-100 dark:border-slate-800 ${collapsed ? "justify-center" : "gap-3"}`}>
        <motion.div whileHover={{ scale: 1.06, rotate: 4 }} transition={{ type: "spring", stiffness: 400 }}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/25">
          <Activity className="w-5 h-5 text-white" />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
              <p className="font-black text-sm text-slate-900 dark:text-white leading-tight whitespace-nowrap">Orion<span className="text-indigo-600 dark:text-indigo-400">Care</span></p>
              <p className="text-2xs text-slate-400 dark:text-slate-500 whitespace-nowrap">Hospital ERP v2.0</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-px">
        {navGroups.map(group => {
          const open = expanded.has(group.id);
          return (
            <div key={group.id}>
              {!collapsed ? (
                <button onClick={() => toggle(group.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 mt-3 mb-0.5 text-2xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-500 transition-colors">
                  <span>{group.label}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${open ? "" : "-rotate-90"}`} />
                </button>
              ) : (
                <div className="h-px bg-slate-100 dark:bg-slate-800 my-2 mx-1" />
              )}

              <AnimatePresence initial={false}>
                {(open || collapsed) && (
                  <motion.div initial={collapsed ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2, ease: "easeInOut" }} className="overflow-hidden">
                    {group.items.map(item => {
                      const active = isActive(item.to);
                      return (
                        <NavLink key={item.id} to={item.to} onClick={onMobileClose}
                          className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-sm font-medium transition-all duration-150 mb-0.5 group ${collapsed ? "justify-center" : ""} ${
                            active
                              ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                          }`}
                          title={collapsed ? item.label : undefined}
                        >
                          {active && <motion.div layoutId="sidebar-active" className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-indigo-500" />}
                          <item.icon style={{ width: "16px", height: "16px" }} className={`flex-shrink-0 ${active ? "text-indigo-600 dark:text-indigo-400" : ""}`} />
                          {!collapsed && (
                            <>
                              <span className="flex-1 truncate">{item.label}</span>
                              {item.badge && <span className={`text-2xs px-1.5 py-0.5 rounded-full font-bold ${badgeClass(item.badgeColor)}`}>{item.badge}</span>}
                            </>
                          )}
                          {collapsed && (
                            <div className="absolute left-full ml-2.5 px-2.5 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                              {item.label}
                            </div>
                          )}
                        </NavLink>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="border-t border-slate-100 dark:border-slate-800 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-2.5 px-1 py-1.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user?.name?.[0]?.toUpperCase() ?? "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{user?.name}</p>
              <p className="text-2xs text-slate-400 truncate capitalize">{user?.role?.replace(/_/g, " ")}</p>
            </div>
            <button onClick={handleLogout} title="Logout"
              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-500 transition-colors">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button onClick={handleLogout} title="Logout"
            className="w-full flex justify-center p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-slate-400 hover:text-red-500 transition-colors">
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Collapse toggle */}
      <button onClick={onToggle}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors z-10"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
        {collapsed ? <ChevronsRight className="w-3 h-3" /> : <ChevronsLeft className="w-3 h-3" />}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <motion.aside animate={{ width: collapsed ? 72 : 272 }} transition={{ duration: 0.25, ease: "easeInOut" }}
        className="hidden lg:flex flex-col fixed left-0 top-0 h-full bg-white dark:bg-[#0F1117] border-r border-slate-100 dark:border-slate-800 z-50 overflow-visible">
        {content}
      </motion.aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden" onClick={onMobileClose} />
            <motion.aside initial={{ x: -272 }} animate={{ x: 0 }} exit={{ x: -272 }} transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="fixed left-0 top-0 h-full w-[272px] bg-white dark:bg-[#0F1117] border-r border-slate-100 dark:border-slate-800 z-50 overflow-visible lg:hidden">
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
