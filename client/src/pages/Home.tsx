import { Navigate } from "react-router-dom";

// Redirect home to dashboard
export default function Home() {
  return <Navigate to="/" replace />;
}
