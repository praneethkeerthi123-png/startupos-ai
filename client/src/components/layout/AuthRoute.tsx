import { Navigate, Outlet } from "react-router-dom";
import { Loader } from "@/components/ui/loader";
import { useAuth } from "@/context/AuthContext";

export function AuthRoute() {
  const { loading, user } = useAuth();

  if (loading) {
    return <Loader className="min-h-screen" label="Checking workspace" />;
  }

  if (user) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <Outlet />;
}
