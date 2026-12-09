import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { copy } from "../translations.js";

export default function ProtectedRoute({ children, lang }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const t = copy[lang];

  if (loading) return <main className="auth-shell"><div className="auth-card auth-loading">{t.authLoading}</div></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }}/>;
  return children;
}
