import { useState, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import { useAuth } from "./context/AuthContext";
import { ROLES } from "./types";

// Pages
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Doctors from "./pages/Doctors";
import Departments from "./pages/Departments";
import Appointments from "./pages/Appointments";
import Patients from "./pages/Patients";
import Laboratory from "./pages/Laboratory";
import Pharmacy from "./pages/Pharmacy";
import BloodBank from "./pages/BloodBank";
import Emergency from "./pages/Emergency";
import Insurance from "./pages/Insurance";
import Feedback from "./pages/Feedback";
import FAQs from "./pages/FAQs";
import HospitalInfo from "./pages/HospitalInfo";
import AdminDashboard from "./pages/AdminDashboard";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

/* ─── page transition ─── */
function PageWrapper({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/* ─── app shell (sidebar + header + main) ─── */
function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebar-collapsed") === "true");
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { localStorage.setItem("sidebar-collapsed", String(collapsed)); }, [collapsed]);
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const sw = collapsed ? 72 : 272;

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0F1A]">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(p => !p)} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <Header sidebarCollapsed={collapsed} onMobileMenuToggle={() => setMobileOpen(true)} />

      {/* Desktop */}
      <motion.main animate={{ marginLeft: sw }} transition={{ duration: 0.25, ease: "easeInOut" }}
        className="hidden lg:block" style={{ paddingTop: "64px" }}>
        <div className="p-6 min-h-[calc(100vh-64px)]">
          <PageWrapper><AppRoutes /></PageWrapper>
        </div>
      </motion.main>

      {/* Mobile */}
      <main className="lg:hidden" style={{ paddingTop: "64px" }}>
        <div className="p-4 min-h-[calc(100vh-64px)]">
          <PageWrapper><AppRoutes /></PageWrapper>
        </div>
      </main>
    </div>
  );
}

/* ─── authenticated routes ─── */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/hospital" element={<HospitalInfo />} />
      <Route path="/doctors" element={<Doctors />} />
      <Route path="/departments" element={<Departments />} />
      <Route path="/faqs" element={<FAQs />} />
      <Route path="/feedback" element={<Feedback />} />
      <Route path="/emergency" element={<Emergency />} />
      <Route path="/insurance" element={<Insurance />} />
      <Route path="/pharmacy" element={<Pharmacy />} />
      <Route path="/blood-bank" element={<BloodBank />} />
      <Route path="/laboratory" element={<Laboratory />} />
      <Route path="/billing" element={<Insurance />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/appointments" element={<Appointments />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/patients" element={
        <RoleRoute roles={[ROLES.RECEPTIONIST, ROLES.NURSE, ROLES.DOCTOR, ROLES.ADMINISTRATOR, "admin"]}>
          <Patients />
        </RoleRoute>
      } />
      <Route path="/admin" element={
        <RoleRoute roles={[ROLES.ADMINISTRATOR, "admin"]}>
          <AdminDashboard />
        </RoleRoute>
      } />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

/* ─── root ─── */
export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0F1A]">
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.4, repeat: Infinity }}
          className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8B5CF6] flex items-center justify-center shadow-lg">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
          <span className="text-sm font-semibold text-[#94A3B8] tracking-wide">Orion Care</span>
        </motion.div>
      </div>
    );
  }

  // Public routes — always accessible
  const publicRoutes = ["/", "/login", "/register"];
  const isPublic = publicRoutes.includes(location.pathname);

  if (isPublic) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      </Routes>
    );
  }

  // Protected — require auth
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <AppShell />;
}
