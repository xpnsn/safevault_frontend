import { Navigate, Outlet } from "react-router-dom";
import { Header } from "./Header";
import { useAuth } from "../../context/AuthContext";

export const Footer = () => (
  <footer className="border-t border-slate-200 bg-white mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
      <p className="text-sm text-slate-500" data-testid="footer-copy">© {new Date().getFullYear()} SafeVault. Banking, secured.</p>
      <p className="text-xs text-slate-400">FDIC-style peace of mind, demo build.</p>
    </div>
  </footer>
);

export const AppShell = () => (
  <div className="min-h-screen flex flex-col bg-slate-50">
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export const ProtectedRoute = () => {
  const { isAuthenticated, verified, checking } = useAuth();
    console.log("ProtectedRoute", { isAuthenticated, verified, checking });
  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;
  if (checking) return null;
  if (!verified) return <Navigate to="/auth/verify" replace />;
  return <Outlet />;
};

export const AdminRoute = () => {
  const { isAuthenticated, verified, checking, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/auth/login" replace />;
  if (checking) return null;
  if (!verified) return <Navigate to="/auth/verify" replace />;
  return isAdmin ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

export const PageHeader = ({ eyebrow, title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
    <div>
      {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">{eyebrow}</p>}
      <h1 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);
