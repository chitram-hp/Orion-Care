import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center px-6">
        <div className="text-8xl font-black ai-gradient-text mb-4">404</div>
        <h1 className="text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-2">Page not found</h1>
        <p className="text-[#94A3B8] text-sm mb-8 max-w-sm mx-auto">The page you're looking for doesn't exist or has been moved.</p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => history.back()} className="btn btn-outline btn-md gap-2"><ArrowLeft className="w-4 h-4" /> Go back</button>
          <Link to="/" className="btn btn-primary btn-md gap-2"><Home className="w-4 h-4" /> Dashboard</Link>
        </div>
      </motion.div>
    </div>
  );
}
