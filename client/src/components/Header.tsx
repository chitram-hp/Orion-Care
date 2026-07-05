import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, BellRing, Sparkles, Moon, Sun, Menu, ChevronDown,
  User, Settings, LogOut, X, Command, Calendar,
  Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { searchApi } from "../services/api";

interface HeaderProps { sidebarCollapsed: boolean; onMobileMenuToggle: () => void; }

const NOTIFICATIONS = [
  { id: 1, title: "New appointment request", desc: "Dr. Sharma — Patient #P-1042", time: "2 min ago", dot: "bg-violet-500", unread: true },
  { id: 2, title: "Emergency alert", desc: "Ambulance dispatch — Gate 2", time: "5 min ago", dot: "bg-red-500", unread: true },
  { id: 3, title: "Lab report ready", desc: "Blood CBC — Patient John D.", time: "12 min ago", dot: "bg-emerald-500", unread: true },
  { id: 4, title: "Low stock alert", desc: "Insulin (20 units remaining)", time: "1 hr ago", dot: "bg-amber-500", unread: false },
];

export default function Header({ sidebarCollapsed, onMobileMenuToggle }: HeaderProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" });

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.length < 2) { setResults(null); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try { setResults(await searchApi.global(query)); }
      catch { setResults(null); }
      finally { setSearching(false); }
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) { setSearchOpen(false); setQuery(""); setResults(null); }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  // Keyboard shortcut Cmd+K
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen(true); }
      if (e.key === "Escape") { setSearchOpen(false); setQuery(""); setResults(null); }
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, []);

  const unreadCount = NOTIFICATIONS.filter(n => n.unread).length;

  return (
    <header
      className="fixed top-0 right-0 z-40 flex items-center justify-between px-4 lg:px-6 bg-white/95 dark:bg-[#0F1117]/95 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 transition-all duration-250"
      style={{ height: "64px", left: 0, paddingLeft: sidebarCollapsed ? "calc(72px + 20px)" : "calc(272px + 28px)" }}
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button onClick={onMobileMenuToggle} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          <Calendar className="w-3.5 h-3.5" />
          <span className="font-medium">{dateStr}</span>
        </div>
      </div>

      {/* Center — search */}
      <div ref={searchRef} className="flex-1 max-w-md mx-4 relative">
        {/* Trigger button (always visible) */}
        {!searchOpen && (
          <button
            onClick={() => setSearchOpen(true)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600 transition-all text-left"
          >
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className="flex-1 text-sm text-slate-400">Quick search…</span>
            <div className="hidden sm:flex items-center gap-0.5 text-2xs text-slate-400 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 flex-shrink-0">
              <Command className="w-2.5 h-2.5" /><span>K</span>
            </div>
          </button>
        )}

        {/* Active search input */}
        {searchOpen && (
          <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-indigo-400 ring-2 ring-indigo-400/20 bg-white dark:bg-slate-800 transition-all">
            <Search className="w-4 h-4 text-indigo-400 flex-shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Escape" && (setSearchOpen(false), setQuery(""), setResults(null))}
              placeholder="Search doctors, patients, medicines…"
              className="flex-1 text-sm bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 outline-none min-w-0"
            />
            {query && (
              <button
                onClick={() => { setQuery(""); setResults(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Dropdown */}
        <AnimatePresence>
          {searchOpen && (searching || results || query.length >= 2) && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}
              className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-[#141824] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-50">
              {searching
                ? <div className="p-4 text-center text-sm text-slate-400">Searching…</div>
                : results && Object.entries(results).some(([, v]: any) => (v as any[])?.length) ? (
                  <div className="max-h-80 overflow-y-auto py-2">
                    {Object.entries(results).map(([key, items]: [string, any]) =>
                      items?.length ? (
                        <div key={key}>
                          <p className="px-4 py-1.5 text-2xs font-bold uppercase tracking-widest text-slate-400">{key}</p>
                          {items.slice(0, 3).map((item: any) => (
                            <button key={item._id || item.id}
                              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 text-left transition-colors"
                              onClick={() => {
                                setSearchOpen(false); setQuery(""); setResults(null);
                                navigate(key === "doctors" ? "/doctors" : key === "departments" ? "/departments" : key === "medicines" ? "/pharmacy" : "/laboratory");
                              }}>
                              <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center flex-shrink-0">
                                <Search className="w-3.5 h-3.5 text-indigo-500" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{item.name || item.question}</p>
                                {item.specialty && <p className="text-xs text-slate-400 truncate">{item.specialty}</p>}
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : null
                    )}
                  </div>
                ) : query.length >= 2 ? (
                  <div className="p-4 text-center text-sm text-slate-400">No results found for "<span className="font-semibold">{query}</span>"</div>
                ) : null
              }
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {/* Right */}
      <div className="flex items-center gap-1">
        {/* AI button */}
        <Link to="/chat" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white text-xs font-bold shadow-sm hover:shadow-md hover:shadow-indigo-500/25 hover:-translate-y-px transition-all">
          <Sparkles className="w-3.5 h-3.5" /> AI
        </Link>

        {/* Theme */}
        <motion.button onClick={toggleTheme} whileTap={{ scale: 0.9 }}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors">
          <AnimatePresence mode="wait">
            {theme === "dark"
              ? <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><Sun className="w-4.5 h-4.5" style={{ width: "18px", height: "18px" }} /></motion.div>
              : <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Moon className="w-4.5 h-4.5" style={{ width: "18px", height: "18px" }} /></motion.div>
            }
          </AnimatePresence>
        </motion.button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors">
        <BellRing style={{ width: "18px", height: "18px" }} />
            {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 border-2 border-white dark:border-[#0F1117]" />}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.96 }}
                className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#141824] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                  <p className="text-sm font-bold text-slate-800 dark:text-white">Notifications</p>
                  <span className="text-2xs bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">{unreadCount} new</span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {NOTIFICATIONS.map(n => (
                    <div key={n.id} className={`flex items-start gap-3 px-4 py-3 border-b border-slate-50 dark:border-slate-800 last:border-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${n.unread ? "" : "opacity-60"}`}>
                      <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${n.dot}`} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{n.title}</p>
                        <p className="text-xs text-slate-400 truncate">{n.desc}</p>
                        <p className="text-2xs text-slate-300 dark:text-slate-600 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800">
                  <button className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Mark all as read</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        {user && (
          <div ref={profileRef} className="relative">
            <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight max-w-20 truncate">{user.name}</p>
                <p className="text-2xs text-slate-400 capitalize">{user.role?.replace(/_/g, " ")}</p>
              </div>
              <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-slate-400" />
            </button>
            <AnimatePresence>
              {profileOpen && (
                <motion.div initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.96 }}
                  className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-[#141824] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{user.name}</p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  </div>
                  <div className="py-1.5">
                    {[{ icon: User, label: "Profile", to: "/profile" }, { icon: Settings, label: "Settings", to: "/settings" }].map(item => (
                      <Link key={item.to} to={item.to} onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors">
                        <item.icon className="w-4 h-4" />{item.label}
                      </Link>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800 py-1.5">
                    <button onClick={() => { logout(); navigate("/login"); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                      <LogOut className="w-4 h-4" />Sign out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Guest */}
        {!user && (
          <div className="flex items-center gap-2">
            <Link to="/login" className="text-sm font-semibold text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Login</Link>
            <Link to="/register" className="text-sm font-bold bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-1.5 rounded-xl shadow-sm hover:shadow-md transition-all">Sign Up</Link>
          </div>
        )}
      </div>
    </header>
  );
}


