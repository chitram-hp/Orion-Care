import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface Props {
  children: React.ReactNode;
  roles?: string[];
}

export default function RoleRoute({ children, roles }: Props) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-center opacity-60">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role) && user.role !== "administrator" && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}
