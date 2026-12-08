import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-ink-faint dark:text-ink-dark-faint">
        Cargando…
      </div>
    );
  }
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
