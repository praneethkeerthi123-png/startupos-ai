import { Navigate, Outlet } from "react-router-dom";
import { Loader } from "@/components/ui/loader";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute() {
  const { loading, user } = useAuth();

  if (loading) {
    return <Loader className="min-h-screen" label="Opening StartupOS AI" />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
