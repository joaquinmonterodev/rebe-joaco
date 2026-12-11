import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAuth } from "./AuthContext";

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) {
    return <p>Cargando...</p>;
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  return children;
}