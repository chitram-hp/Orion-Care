import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Activity, Bot, Brain, CalendarDays, ChevronDown, ChevronRight,
  Droplets, FlaskConical, Heart, Mail, MapPin,
  Phone, Pill, Shield, Sparkles, Stethoscope, TrendingUp, Users,
  Zap, CheckCircle2, ArrowRight, Play, Star, Building2,
  BarChart3, Clock, Cpu, Database, Globe, Lock, Moon, Sun,
  FileText, X, Menu, Github, Linkedin, Send,
  BedDouble, AlertCircle, Boxes, Receipt, ChevronUp,
  ImageOff, Search,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";

/* ═══════════════════════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════════════════════ */
function useCounter(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);
  return { count, ref };
}

function FadeIn({ children, delay = 0, y = 20, className = "" }: any) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.25, 0.1, 0.25, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

function SectionTag({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 mb-4">
      <Sparkles className="w-3 h-3" />{text}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   IMAGE PLACEHOLDER — configurable dashboard preview
═══════════════════════════════════════════════════════════ */
interface ImagePlaceholderProps {
  src?: string;
  alt?: string;
  className?: string;
  contain?: boolean;
}

function ImagePlaceholder({
  src = "/assets/dashboard-preview.png",
  alt = "Hospital Management Dashboard",
  className = "",
  contain = false,
}: ImagePlaceholderProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <motion.div
      className={`relative w-full overflow-hidden ${className}`}
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* Shimmer while loading */}
      {!loaded && !error && (
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 dark:from-indigo-950/30 dark:via-violet-950/20 dark:to-slate-900">
          <div className="absolute inset-0 shimmer opacity-60" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        </div>
      )}

      {/* Error fallback */}
      {error && (
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-violet-50/80 to-purple-50 dark:from-indigo-950/30 dark:via-violet-950/20 dark:to-slate-900 flex flex-col items-center justify-center gap-3 p-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-xl shadow-indigo-500/30">
            <ImageOff className="w-7 h-7 text-white" />
          </div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 text-center">Dashboard preview loading…</p>
          <div className="flex gap-1.5 mt-1">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      )}

      {/* Actual image */}
      {!error && (
        <motion.img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={`w-full h-full transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"} ${contain ? "object-contain object-center p-2" : "object-cover object-top"}`}
        />
      )}
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   HERO ILLUSTRATION — clean image, no browser frame
═══════════════════════════════════════════════════════════ */
function HeroIllustration() {
  const [loaded, setLoaded] = useState(false);
  const [error, setError]   = useState(false);

  return (
    <motion.div
      className="relative w-full flex items-center justify-center"
      animate={{ y: [0, -10, 0] }}
      transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
    >
      {/* Soft ambient glow — blends with both light & dark themes */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[70%] bg-indigo-400/10 dark:bg-indigo-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/4 right-0 w-48 h-48 bg-violet-400/8 dark:bg-violet-500/6 rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-1/4 w-40 h-40 bg-blue-400/8 dark:bg-blue-500/5 rounded-full blur-2xl" />
      </div>

      {/* Loading dots */}
      {!loaded && !error && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex gap-2">
            {[0, 150, 300].map(d => (
              <div key={d} className="w-2 h-2 rounded-full bg-indigo-400/60 animate-bounce" style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
        </div>
      )}

      {/* Error fallback */}
      {error && (
        <div className="flex flex-col items-center justify-center gap-4 py-16 px-8">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-2xl shadow-indigo-500/30">
            <Activity className="w-10 h-10 text-white" />
          </div>
          <div className="text-center">
            <p className="text-base font-black text-slate-700 dark:text-slate-200">OrionCare HMS</p>
            <p className="text-sm text-slate-400 mt-1">AI-Powered Healthcare Platform</p>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {["Patients", "Doctors", "Lab", "Pharmacy", "Billing", "AI"].map(m => (
              <span key={m} className="px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-bold border border-indigo-100 dark:border-indigo-900">{m}</span>
            ))}
          </div>
        </div>
      )}

      {/* The actual illustration */}
      {!error && (
        <motion.img
          src="/assets/orioncare-illustration.png"
          alt="OrionCare — AI-Powered Hospital Management System"
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={`
            w-full h-auto max-w-full
            object-contain object-center
            transition-opacity duration-700
            ${loaded ? "opacity-100" : "opacity-0"}
            drop-shadow-2xl
          `}
          style={{ maxHeight: "520px" }}
        />
      )}
    </motion.div>
  );
}
/* ═══════════════════════════════════════════════════════════
   LANDING SEARCH — local search across sections
═══════════════════════════════════════════════════════════ */
const SEARCHABLE_DATA = [
  { category: "Features", items: ["AI Automation","Patient Management","Smart Scheduling","Laboratory","Billing & Finance","Inventory Control","Analytics & Reports","Emergency Management","Pharmacy","Role-Based Access","Cloud Storage","Predictive Analytics"] },
  { category: "AI Agents", items: ["Appointment AI","Inventory AI","Billing AI","Lab Report AI","Analytics AI","Emergency AI","Bed Manager AI","Follow-up AI","Doctor Schedule AI"] },
  { category: "Modules", items: ["Patients","Doctors","Departments","Appointments","Laboratory","Radiology","Blood Bank","Pharmacy","Inventory","Billing","Insurance","Operation Theatre","Ward Management","Analytics","Reports"] },
  { category: "FAQs", items: ["What is Orion Care HMS?","Is patient data secure?","How does AI booking work?","Is there a free trial?","What roles are supported?","Can it integrate with existing software?"] },
];

function useLandingSearch(query: string) {
  if (!query.trim() || query.length < 2) return [];
  const q = query.toLowerCase();
  const results: { category: string; item: string; href: string }[] = [];
  const sectionMap: Record<string, string> = {
    "Features": "#features", "AI Agents": "#ai", "Modules": "#modules", "FAQs": "#faq",
  };
  for (const group of SEARCHABLE_DATA) {
    for (const item of group.items) {
      if (item.toLowerCase().includes(q)) {
        results.push({ category: group.category, item, href: sectionMap[group.category] || "#" });
      }
    }
  }
  return results.slice(0, 8);
}

/* ═══════════════════════════════════════════════════════════
   NAVBAR
═══════════════════════════════════════════════════════════ */
function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchResults = useLandingSearch(searchQuery);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  // Close search on outside click
  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
      if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); }
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, []);

  const handleSearchOpen = () => {
    setSearchOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "AI Agents", href: "#ai" },
    { label: "Modules", href: "#modules" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <motion.nav initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/90 dark:bg-[#0B0F1A]/90 backdrop-blur-xl shadow-sm border-b border-slate-100 dark:border-slate-800" : "bg-transparent"}`}>
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-black text-base text-slate-900 dark:text-white tracking-tight">Orion</span>
            <span className="font-black text-base text-indigo-600 dark:text-indigo-400 tracking-tight">Care</span>
          </div>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-6 flex-1 justify-center">
          {navLinks.map(l => (
            <a key={l.label} href={l.href} className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors whitespace-nowrap">
              {l.label}
            </a>
          ))}
        </div>

        {/* Search + Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Search bar */}
          <div ref={searchRef} className="relative">
            <button
              onClick={handleSearchOpen}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-slate-400 text-xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="text-slate-400">Search…</span>
              <kbd className="hidden lg:flex items-center gap-0.5 ml-1 px-1.5 py-0.5 text-2xs bg-slate-100 dark:bg-slate-700 text-slate-400 rounded border border-slate-200 dark:border-slate-600 font-mono">
                ⌘K
              </kbd>
            </button>
            {/* Mobile search icon */}
            <button onClick={handleSearchOpen} className="sm:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
              <Search className="w-4 h-4" />
            </button>

            {/* Search overlay */}
            <AnimatePresence>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50"
                >
                  {/* Input */}
                  <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                    <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <input
                      ref={inputRef}
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder="Search features, modules, AI agents…"
                      className="flex-1 text-sm text-slate-800 dark:text-white placeholder:text-slate-400 bg-transparent outline-none"
                      autoFocus
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery("")} className="text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Results */}
                  <div className="max-h-64 overflow-y-auto">
                    {!searchQuery.trim() && (
                      <div className="px-4 py-6 text-center text-xs text-slate-400">
                        Start typing to search features, modules, and more…
                      </div>
                    )}
                    {searchQuery.trim() && searchResults.length === 0 && (
                      <div className="px-4 py-6 text-center text-xs text-slate-400">
                        No matching results found for "<span className="font-semibold text-slate-600 dark:text-slate-300">{searchQuery}</span>"
                      </div>
                    )}
                    {searchResults.length > 0 && (
                      <div className="py-2">
                        {searchResults.map((r, i) => (
                          <a
                            key={i}
                            href={r.href}
                            onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                            className="flex items-center justify-between px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center flex-shrink-0">
                                <Search className="w-3 h-3 text-indigo-500" />
                              </div>
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{r.item}</span>
                            </div>
                            <span className="text-2xs text-slate-400 flex-shrink-0 ml-2 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">
                              {r.category}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-2xs text-slate-400">Press <kbd className="font-mono">Esc</kbd> to close</span>
                    <span className="text-2xs text-slate-400">{searchResults.length} result{searchResults.length !== 1 ? "s" : ""}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors">
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link to="/login" className="hidden sm:inline-flex text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-indigo-600 px-4 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all">
            Sign In
          </Link>
          <Link to="/register" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-2 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-px transition-all">
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400">
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-white dark:bg-[#0B0F1A] border-t border-slate-100 dark:border-slate-800 px-6 pb-4">
            <div className="pt-3 space-y-1">
              {navLinks.map(l => (
                <a key={l.label} href={l.href} onClick={() => setMenuOpen(false)}
                  className="block py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600">{l.label}</a>
              ))}
              <div className="flex gap-2 pt-3">
                <Link to="/login" className="flex-1 text-center py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-300">Sign In</Link>
                <Link to="/register" className="flex-1 text-center py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl">Get Started</Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 1 — HERO
═══════════════════════════════════════════════════════════ */
function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-20">
      {/* Background blobs */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-400/10 dark:bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-400/10 dark:bg-violet-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-pink-400/8 dark:bg-pink-500/5 rounded-full blur-3xl" />
        {/* Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:60px_60px] dark:bg-[linear-gradient(rgba(99,102,241,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.05)_1px,transparent_1px)]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-16 items-center w-full">
        {/* Left */}
        <div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 mb-6">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              AI-Powered Hospital Management · v2.0
            </span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl lg:text-6xl font-black text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-6">
            Next Generation<br />
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
              AI-Powered HMS
            </span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed mb-8 max-w-xl">
            Manage Patients, Doctors, Pharmacy, Laboratory, Billing, Appointments, Emergency, and Hospital Operations with <strong className="text-slate-700 dark:text-slate-200">Autonomous AI Agents</strong>.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-0.5 transition-all">
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-600 transition-all">
              Sign In
            </Link>
            <a href="#features" className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-slate-500 dark:text-slate-400 font-semibold text-sm hover:text-indigo-600 transition-colors">
              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <Play className="w-3 h-3 ml-0.5" />
              </div>
              Watch Demo
            </a>
          </motion.div>

          {/* Badges */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-3 mt-8">
            {["HIPAA Ready", "256-bit Encryption", "99.9% Uptime", "GDPR Compliant"].map(b => (
              <div key={b} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />{b}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right — OrionCare Illustration (clean, no browser frame) */}
        <motion.div
          initial={{ opacity: 0, x: 40, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative flex items-center justify-center"
        >
          <HeroIllustration />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-slate-400">
        <span className="text-xs">Scroll</span>
        <ChevronDown className="w-4 h-4" />
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 2 — STATS / TRUSTED BY
═══════════════════════════════════════════════════════════ */
function StatsSection() {
  const stats = [
    { label: "Hospitals Managed", value: 240, suffix: "+", icon: Building2 },
    { label: "Patients Served", value: 850000, suffix: "+", icon: Users },
    { label: "Appointments Done", value: 2400000, suffix: "+", icon: CalendarDays },
    { label: "Doctors Connected", value: 12000, suffix: "+", icon: Stethoscope },
  ];
  return (
    <section className="py-16 bg-gradient-to-b from-slate-50 dark:from-slate-900/50 to-white dark:to-transparent border-y border-slate-100 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-10">
          <p className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Trusted by healthcare providers across India</p>
        </FadeIn>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => {
            const { count, ref } = useCounter(s.value);
            return (
              <FadeIn key={s.label} delay={i * 0.1} className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center mx-auto mb-3">
                  <s.icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-4xl font-black text-slate-900 dark:text-white mb-1">
                  <span ref={ref}>{count >= 1000000 ? `${(count / 1000000).toFixed(1)}M` : count >= 1000 ? `${(count / 1000).toFixed(0)}K` : count}</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{s.suffix}</span>
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{s.label}</p>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 3 — WHY CHOOSE
═══════════════════════════════════════════════════════════ */
function WhyChooseSection() {
  const features = [
    { icon: Bot, title: "AI Automation", desc: "Autonomous agents handle scheduling, billing, inventory, and analytics — 24/7 without manual intervention.", color: "from-indigo-500 to-violet-500" },
    { icon: Heart, title: "Patient Management", desc: "Complete patient lifecycle from registration to discharge. Medical records, vitals, history, and reports.", color: "from-rose-500 to-pink-500" },
    { icon: CalendarDays, title: "Smart Scheduling", desc: "Intelligent appointment booking with conflict detection, slot optimization, and automated reminders.", color: "from-amber-500 to-orange-500" },
    { icon: FlaskConical, title: "Laboratory", desc: "Lab test booking, result tracking, report generation, and automated abnormality detection.", color: "from-emerald-500 to-teal-500" },
    { icon: Receipt, title: "Billing & Finance", desc: "Automated billing, insurance claim processing, revenue analytics, and financial reporting.", color: "from-blue-500 to-cyan-500" },
    { icon: Boxes, title: "Inventory Control", desc: "Real-time medicine and equipment tracking with AI-powered demand forecasting and reorder alerts.", color: "from-violet-500 to-purple-500" },
    { icon: BarChart3, title: "Analytics & Reports", desc: "Comprehensive dashboards, custom report generation, and predictive hospital occupancy insights.", color: "from-pink-500 to-rose-500" },
    { icon: AlertCircle, title: "Emergency Management", desc: "Real-time emergency alerts, ICU bed management, ambulance tracking, and critical patient routing.", color: "from-red-500 to-orange-500" },
    { icon: Pill, title: "Pharmacy", desc: "Integrated pharmacy management with prescription verification, stock alerts, and dispensing records.", color: "from-teal-500 to-emerald-500" },
    { icon: Lock, title: "Role-Based Access", desc: "Granular permissions for Admins, Doctors, Nurses, Receptionists, Lab Staff, and Pharmacists.", color: "from-slate-600 to-slate-700" },
    { icon: Database, title: "Cloud Storage", desc: "Secure cloud-based storage with end-to-end encryption, automatic backups, and 99.9% uptime.", color: "from-sky-500 to-blue-500" },
    { icon: TrendingUp, title: "Predictive Analytics", desc: "ML-powered predictions for patient volume, revenue trends, staffing needs, and medicine demand.", color: "from-indigo-500 to-blue-500" },
  ];
  return (
    <section id="features" className="py-24 bg-white dark:bg-[#0B0F1A]">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Why Choose Orion Care" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Everything your hospital needs</h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">One platform to manage your entire hospital operations — from patient check-in to discharge.</p>
        </FadeIn>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <FadeIn key={f.title} delay={i * 0.04}>
              <motion.div whileHover={{ y: -4, scale: 1.02 }} transition={{ type: "spring", stiffness: 400 }}
                className="group p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-indigo-100 dark:hover:border-indigo-900 hover:shadow-lg hover:shadow-indigo-500/5 transition-all">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-sm group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-1.5">{f.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 4 — AI AGENTS
═══════════════════════════════════════════════════════════ */
function AIAgentSection() {
  const [activeStep, setActiveStep] = useState(0);
  const steps = [
    { icon: Users, label: "Patient Registration", desc: "Patient arrives & registers at reception" },
    { icon: Brain, label: "AI Analysis", desc: "AI analyses symptoms and medical history" },
    { icon: Building2, label: "Department Suggestion", desc: "AI routes to the correct department" },
    { icon: Stethoscope, label: "Doctor Match", desc: "Best available doctor is identified" },
    { icon: CalendarDays, label: "Slot Booking", desc: "Appointment automatically booked" },
    { icon: FileText, label: "Record Creation", desc: "Patient record created in the system" },
    { icon: Clock, label: "Wait Prediction", desc: "AI predicts waiting time accurately" },
    { icon: Bell, label: "Notifications", desc: "Doctor & patient notified instantly" },
  ];

  useEffect(() => {
    const t = setInterval(() => setActiveStep(p => (p + 1) % steps.length), 1800);
    return () => clearInterval(t);
  }, []);

  const agents = [
    { icon: CalendarDays, name: "Appointment AI", desc: "Books & reschedules appointments autonomously", color: "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600" },
    { icon: Boxes, name: "Inventory AI", desc: "Predicts shortages and auto-generates orders", color: "bg-violet-50 dark:bg-violet-950/50 text-violet-600" },
    { icon: Receipt, name: "Billing AI", desc: "Creates invoices and detects duplicate charges", color: "bg-rose-50 dark:bg-rose-950/50 text-rose-600" },
    { icon: FlaskConical, name: "Lab Report AI", desc: "Reads reports & highlights abnormalities", color: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600" },
    { icon: BarChart3, name: "Analytics AI", desc: "Forecasts revenue and hospital occupancy", color: "bg-amber-50 dark:bg-amber-950/50 text-amber-600" },
    { icon: AlertCircle, name: "Emergency AI", desc: "Prioritizes critical cases & alerts doctors", color: "bg-red-50 dark:bg-red-950/50 text-red-600" },
    { icon: BedDouble, name: "Bed Manager AI", desc: "Optimises bed allocation in real-time", color: "bg-sky-50 dark:bg-sky-950/50 text-sky-600" },
    { icon: Heart, name: "Follow-up AI", desc: "Tracks patient recovery & sends reminders", color: "bg-pink-50 dark:bg-pink-950/50 text-pink-600" },
    { icon: Stethoscope, name: "Doctor Schedule AI", desc: "Balances workload & suggests availability", color: "bg-teal-50 dark:bg-teal-950/50 text-teal-600" },
  ];

  return (
    <section id="ai" className="py-24 bg-slate-50 dark:bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-16">
          <SectionTag text="Autonomous AI Agents" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">AI that works while you focus on care</h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">10 specialized AI agents observe, reason, plan, and execute — automating the most time-consuming hospital operations.</p>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Workflow */}
          <FadeIn>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-sm">
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-500" /> AI Agent Workflow
              </h3>
              <div className="space-y-3">
                {steps.map((step, i) => (
                  <motion.div key={step.label} animate={{ opacity: i === activeStep ? 1 : 0.45, x: i === activeStep ? 6 : 0 }}
                    className="flex items-center gap-4 p-3 rounded-xl transition-colors"
                    style={{ background: i === activeStep ? "linear-gradient(135deg,#EEF2FF,#F5F3FF)" : undefined }}>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${i === activeStep ? "bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/30" : "bg-slate-100 dark:bg-slate-800"}`}>
                      <step.icon className={`w-4 h-4 ${i === activeStep ? "text-white" : "text-slate-400"}`} />
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${i === activeStep ? "text-indigo-700 dark:text-indigo-400" : "text-slate-600 dark:text-slate-400"}`}>{step.label}</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{step.desc}</p>
                    </div>
                    {i === activeStep && <div className="ml-auto w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />}
                  </motion.div>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Agents grid */}
          <FadeIn delay={0.15}>
            <div className="grid grid-cols-3 gap-3">
              {agents.map((a, i) => (
                <motion.div key={a.name} whileHover={{ scale: 1.04, y: -2 }} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
                  <div className={`w-10 h-10 rounded-xl ${a.color} flex items-center justify-center mx-auto mb-2`}>
                    <a.icon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{a.name}</p>
                  <p className="text-2xs text-slate-400 mt-1 leading-tight">{a.desc.split(" ").slice(0, 5).join(" ")}…</p>
                </motion.div>
              ))}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

// Bell is needed, add it here as workaround
function Bell({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>;
}

/* ═══════════════════════════════════════════════════════════
   SECTION 5 — MODULES
═══════════════════════════════════════════════════════════ */
function ModulesSection() {
  const modules = [
    { icon: Heart, name: "Patients", desc: "Registration, history & records", color: "text-rose-600", bg: "bg-rose-50 dark:bg-rose-950/40" },
    { icon: Stethoscope, name: "Doctors", desc: "Profiles, schedules & availability", color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-950/40" },
    { icon: Building2, name: "Departments", desc: "Floor-wise department management", color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/40" },
    { icon: CalendarDays, name: "Appointments", desc: "Booking, rescheduling & tracking", color: "text-violet-600", bg: "bg-violet-50 dark:bg-violet-950/40" },
    { icon: FlaskConical, name: "Laboratory", desc: "Tests, reports & result delivery", color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/40" },
    { icon: Globe, name: "Radiology", desc: "Imaging, MRI, CT & X-ray records", color: "text-sky-600", bg: "bg-sky-50 dark:bg-sky-950/40" },
    { icon: Droplets, name: "Blood Bank", desc: "Stock, donation & emergency requests", color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/40" },
    { icon: Pill, name: "Pharmacy", desc: "Inventory, prescriptions & dispensing", color: "text-teal-600", bg: "bg-teal-50 dark:bg-teal-950/40" },
    { icon: Boxes, name: "Inventory", desc: "Equipment & supply chain tracking", color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-950/40" },
    { icon: Receipt, name: "Billing", desc: "Invoice generation & payment tracking", color: "text-green-600", bg: "bg-green-50 dark:bg-green-950/40" },
    { icon: Shield, name: "Insurance", desc: "Cashless claims & policy management", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950/40" },
    { icon: Cpu, name: "Operation Theatre", desc: "OT scheduling & surgery logs", color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950/40" },
    { icon: BedDouble, name: "Ward Management", desc: "Bed allocation & ward status", color: "text-cyan-600", bg: "bg-cyan-50 dark:bg-cyan-950/40" },
    { icon: BarChart3, name: "Analytics", desc: "Trends, KPIs & performance reports", color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-950/40" },
    { icon: FileText, name: "Reports", desc: "Custom reports & data exports", color: "text-slate-600", bg: "bg-slate-100 dark:bg-slate-800" },
  ];
  return (
    <section id="modules" className="py-24 bg-white dark:bg-[#0B0F1A]">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-14">
          <SectionTag text="Hospital Modules" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">15 integrated modules</h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto">Every department, every workflow — all connected in one unified platform.</p>
        </FadeIn>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {modules.map((m, i) => (
            <FadeIn key={m.name} delay={i * 0.03}>
              <motion.div whileHover={{ y: -4, scale: 1.03 }} className="group p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-indigo-100 dark:hover:border-indigo-900 hover:shadow-lg hover:shadow-slate-200/60 dark:hover:shadow-slate-900/60 transition-all text-center cursor-pointer">
                <div className={`w-12 h-12 rounded-2xl ${m.bg} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                  <m.icon className={`w-5.5 h-5.5 ${m.color}`} style={{ width: "22px", height: "22px" }} />
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-white mb-1">{m.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-snug">{m.desc}</p>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 6 — AI FEATURES
═══════════════════════════════════════════════════════════ */
function AIFeaturesSection() {
  const features = [
    { icon: CalendarDays, name: "Appointment AI", desc: "Books appointments, avoids conflicts, predicts wait times, and sends automated reminders.", benefits: ["Zero double-bookings", "Auto-rescheduling", "Wait time predictions"], color: "from-indigo-500 to-violet-500" },
    { icon: Boxes, name: "Inventory AI", desc: "Tracks medicine levels, predicts demand, auto-generates purchase orders before stockouts.", benefits: ["Shortage prediction", "Auto PO creation", "Demand forecasting"], color: "from-amber-500 to-orange-500" },
    { icon: Receipt, name: "Billing AI", desc: "Verifies bills, detects duplicates, suggests insurance coverage, creates accurate invoices.", benefits: ["Duplicate detection", "Insurance mapping", "Instant invoicing"], color: "from-emerald-500 to-teal-500" },
    { icon: FileText, name: "Medical Report AI", desc: "Reads lab reports, summarises findings, highlights abnormal values, creates discharge summaries.", benefits: ["Abnormality detection", "Auto summaries", "Discharge notes"], color: "from-rose-500 to-pink-500" },
    { icon: BarChart3, name: "Analytics AI", desc: "Predicts occupancy, forecasts revenue, analyses patient trends and suggests operational improvements.", benefits: ["Revenue forecasting", "Occupancy prediction", "Trend analysis"], color: "from-sky-500 to-blue-500" },
    { icon: AlertCircle, name: "Emergency AI", desc: "Prioritises critical patients, suggests ICU beds, alerts doctors, and tracks ambulance locations.", benefits: ["Triage automation", "Bed suggestions", "Doctor alerts"], color: "from-red-500 to-orange-500" },
  ];
  return (
    <section className="py-24 bg-slate-50 dark:bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-14">
          <SectionTag text="AI Feature Suite" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Powered by GPT-4o + RAG</h2>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">Each AI module is purpose-built for a specific hospital workflow, with live database context and vector knowledge retrieval.</p>
        </FadeIn>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <FadeIn key={f.name} delay={i * 0.07}>
              <motion.div whileHover={{ y: -4 }} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 transition-all">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-md`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2">{f.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">{f.desc}</p>
                <div className="space-y-1.5">
                  {f.benefits.map(b => (
                    <div key={b} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />{b}
                    </div>
                  ))}
                </div>
              </motion.div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 8 — TESTIMONIALS
═══════════════════════════════════════════════════════════ */
function TestimonialsSection() {
  const items = [
    { name: "Dr. Priya Sharma", role: "Chief of Medicine, Apollo Hospitals", text: "Orion Care reduced our appointment no-shows by 40% within the first month. The AI scheduling is remarkably accurate.", stars: 5 },
    { name: "Ramesh Nair", role: "Hospital Administrator, Fortis", text: "The inventory AI alone saved us ₹8L in the first quarter by predicting medicine shortages before they happened.", stars: 5 },
    { name: "Kavitha Rajan", role: "Head Nurse, AIIMS Delhi", text: "The patient management workflow is intuitive. Our nursing team adapted to it within a day — zero training required.", stars: 5 },
    { name: "Dr. Anand Krishnan", role: "Cardiologist, Manipal Hospitals", text: "I can see my full schedule, patient history, and lab reports in one click. Genuinely saves me 45 minutes every day.", stars: 5 },
    { name: "Sita Menon", role: "Billing Manager, Kokilaben Hospital", text: "Billing errors dropped to near zero after deploying the AI billing module. Insurance claims are now processed 3x faster.", stars: 5 },
    { name: "Ajay Patel", role: "Patient, Gujarat", text: "Booked my appointment via the AI chat at 11pm, got confirmation instantly, and received reminders on time. Excellent experience.", stars: 5 },
  ];
  const [page, setPage] = useState(0);
  const perPage = 3;
  const pages = Math.ceil(items.length / perPage);
  const visible = items.slice(page * perPage, page * perPage + perPage);

  return (
    <section id="testimonials" className="py-24 bg-slate-50 dark:bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-14">
          <SectionTag text="Testimonials" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Loved by healthcare professionals</h2>
        </FadeIn>
        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="grid sm:grid-cols-3 gap-6 mb-8">
            {visible.map((t) => (
              <div key={t.name} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
                <div className="flex mb-3">{[...Array(t.stars)].map((_, i) => <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />)}</div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">{t.name[0]}</div>
                  <div><p className="text-sm font-bold text-slate-800 dark:text-white">{t.name}</p><p className="text-xs text-slate-400">{t.role}</p></div>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
        <div className="flex justify-center gap-2">
          {[...Array(pages)].map((_, i) => (
            <button key={i} onClick={() => setPage(i)} className={`w-2 h-2 rounded-full transition-all ${i === page ? "bg-indigo-600 w-6" : "bg-slate-300 dark:bg-slate-600"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 9 — FAQ
═══════════════════════════════════════════════════════════ */
function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  const faqs = [
    { q: "What is Orion Care HMS?", a: "Orion Care is an AI-powered, enterprise-grade Hospital Management System that automates patient care, appointments, billing, inventory, laboratory, and analytics using autonomous AI agents." },
    { q: "Do I need a large team to use it?", a: "No. Orion Care is designed for hospitals of all sizes — from small clinics to large multi-specialty hospitals. The AI agents handle repetitive tasks automatically." },
    { q: "Is patient data secure?", a: "Yes. All data is encrypted at rest (AES-256) and in transit (TLS 1.3). We follow HIPAA guidelines and provide role-based access control to ensure only authorized personnel can access sensitive information." },
    { q: "How does the AI booking work?", a: "The Appointment AI analyses doctor availability, patient history, department requirements, and existing schedule load to book the optimal slot. It avoids conflicts and predicts consultation duration accurately." },
    { q: "Can it integrate with existing hospital software?", a: "Yes. Orion Care provides REST APIs for integration with existing HIS, LIMS, PACS, and billing systems. Custom integrations are available on enterprise plans." },
    { q: "Is there a free trial?", a: "Yes, you can register and explore the full system with our demo seed data. No credit card required for the trial period." },
    { q: "What roles are supported?", a: "Orion Care supports Administrator, Doctor, Nurse, Receptionist, Lab Technician, Pharmacist, and Patient roles — each with a tailored dashboard and granular permissions." },
  ];
  return (
    <section id="faq" className="py-24 bg-white dark:bg-[#0B0F1A]">
      <div className="max-w-3xl mx-auto px-6">
        <FadeIn className="text-center mb-12">
          <SectionTag text="FAQ" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Common questions</h2>
        </FadeIn>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <FadeIn key={i} delay={i * 0.04}>
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                <button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center justify-between px-5 py-4 text-left">
                  <span className="text-sm font-semibold text-slate-800 dark:text-white pr-4">{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {open === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                      <p className="px-5 pb-4 text-sm text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 10 — CONTACT (fully functional)
═══════════════════════════════════════════════════════════ */
function ContactSection() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setErrorMsg("Please fill in all fields."); setStatus("error"); return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (!emailOk) { setErrorMsg("Please enter a valid email address."); setStatus("error"); return; }

    setStatus("loading"); setErrorMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Submission failed");
      setStatus(data.emailSent ? "success" : "saved");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      setErrorMsg(err.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  const reset = () => { setStatus("idle"); setErrorMsg(""); };

  return (
    <section id="contact" className="py-24 bg-slate-50 dark:bg-slate-900/30">
      <div className="max-w-7xl mx-auto px-6">
        <FadeIn className="text-center mb-14">
          <SectionTag text="Contact Us" />
          <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Let's talk</h2>
          <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto">Have a question or want to schedule a demo? Reach out directly.</p>
        </FadeIn>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Developer Card */}
          <FadeIn>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-sm h-full">
              <div className="flex items-center gap-5 mb-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-indigo-500/30">C</div>
                <div>
                  <p className="text-xs font-semibold text-indigo-500 uppercase tracking-wider mb-0.5">Application Developer</p>
                  <h3 className="text-xl font-black text-slate-800 dark:text-white">Chitra M</h3>
                  <p className="text-sm text-slate-400 mt-0.5">Full Stack & AI Engineer</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { icon: Mail,   label: "Email",    value: "chitramuthuvinayagam@gmail.com", href: "mailto:chitramuthuvinayagam@gmail.com" },
                  { icon: Phone,  label: "Phone",    value: "7397114399",                     href: "tel:+917397114399" },
                  { icon: MapPin, label: "Location", value: "Tamil Nadu, India",              href: "#" },
                ].map(c => (
                  <a key={c.label} href={c.href} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors group">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center shadow-sm group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 transition-colors">
                      <c.icon className="w-4 h-4 text-indigo-500" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold">{c.label}</p>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{c.value}</p>
                    </div>
                  </a>
                ))}
              </div>
              <div className="flex gap-3 mt-6">
                {[
                  { icon: Github,   label: "GitHub",    href: "https://github.com/chitram-hp",            target: "_blank" },
                  { icon: Linkedin, label: "LinkedIn",  href: "https://www.linkedin.com/in/chitra-mv/",   target: "_blank" },
                  { icon: Globe,    label: "Portfolio", href: "https://chitra-portfolio-ochre.vercel.app/", target: "_blank" },
                ].map(s => (
                  <a key={s.label} href={s.href} target={s.target} rel={s.target === "_blank" ? "noopener noreferrer" : undefined}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:border-indigo-200 dark:hover:border-indigo-800 hover:text-indigo-600 transition-all">
                    <s.icon className="w-4 h-4" />{s.label}
                  </a>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Contact Form */}
          <FadeIn delay={0.15}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-8 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Send a message</h3>

              {/* Success */}
              <AnimatePresence mode="wait">
                {(status === "success" || status === "saved") && (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.93 }}
                    className="flex flex-col items-center justify-center py-12 gap-5 text-center">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
                      className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    </motion.div>
                    <div>
                      <p className="text-xl font-black text-slate-800 dark:text-white mb-2">Thank you!</p>
                      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        {status === "success" ? "Your message has been sent successfully." : "Your message has been saved successfully."}
                      </p>
                      <p className="text-sm text-slate-400">
                        {status === "success" ? "We'll get back to you as soon as possible." : "Our team will contact you shortly."}
                      </p>
                    </div>
                    <button onClick={reset} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-semibold">Send another message</button>
                  </motion.div>
                )}

                {/* Form */}
                {(status === "idle" || status === "loading" || status === "error") && (
                  <motion.form key="form" onSubmit={handleSubmit} className="space-y-4"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {/* Error */}
                    {status === "error" && (
                      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 text-red-600 text-xs">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />{errorMsg}
                      </motion.div>
                    )}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Your Name *</label>
                        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Chitra M" className="input" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Email Address *</label>
                        <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="you@hospital.com" className="input" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Subject *</label>
                      <input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required placeholder="Demo request / Question / Feedback" className="input" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Message *</label>
                      <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required rows={5} placeholder="Tell me about your project or question…" className="input resize-none" />
                    </div>
                    <motion.button type="submit" disabled={status === "loading"} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-px transition-all disabled:opacity-60">
                      {status === "loading"
                        ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Sending…</>
                        : <><Send className="w-4 h-4" />Send Message</>
                      }
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════
   SECTION 11 — FOOTER
═══════════════════════════════════════════════════════════ */
function Footer() {
  const cols = [
    { title: "Hospital Modules", links: ["Patients", "Doctors", "Appointments", "Laboratory", "Pharmacy", "Blood Bank", "Billing", "Insurance"] },
    { title: "Support", links: ["Documentation", "API Reference", "System Status", "Help Center", "Community Forum"] },
    { title: "Company", links: ["About Orion Care", "Privacy Policy", "Terms of Service", "Security", "Compliance"] },
  ];
  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-10 pb-10 border-b border-slate-800">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div><span className="font-black text-white">Orion</span><span className="font-black text-indigo-400">Care</span></div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-5">Enterprise AI-powered Hospital Management System built for the future of healthcare.</p>
            <div className="flex gap-2">
              {[
                { Icon: Github, href: "https://github.com/chitram-hp" },
                { Icon: Linkedin, href: "https://www.linkedin.com/in/chitra-mv/" },
                { Icon: Globe, href: "#" },
                { Icon: Mail, href: "mailto:chitramuthuvinayagam@gmail.com" },
              ].map((s, i) => (
                <a key={i} href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white transition-all">
                  <s.Icon className="w-3.5 h-3.5" />
                </a>
              ))}
            </div>
          </div>
          {/* Link cols */}
          {cols.map(col => (
            <div key={col.title}>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map(l => (
                  <li key={l}><a href="#" className="text-sm text-slate-400 hover:text-white transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">© 2026 Orion Care HMS. Developed by <a href="mailto:chitramuthuvinayagam@gmail.com" className="text-indigo-400 hover:text-indigo-300">Chitra M</a>. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <a href="#" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Terms</a>
            <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/><span>All systems operational</span></div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ═══════════════════════════════════════════════════════════
   ROOT EXPORT — LANDING PAGE
═══════════════════════════════════════════════════════════ */
export default function LandingPage() {
  // Scroll to top on mount
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bg-white dark:bg-[#0B0F1A] font-sans">
      <LandingNav />
      <HeroSection />
      <StatsSection />
      <WhyChooseSection />
      <AIAgentSection />
      <ModulesSection />
      <AIFeaturesSection />
      <TestimonialsSection />
      <FAQSection />
      <ContactSection />
      <Footer />

      {/* Back to top */}
      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-6 w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 hover:-translate-y-1 transition-all z-50">
        <ChevronUp className="w-5 h-5" />
      </button>
    </div>
  );
}
