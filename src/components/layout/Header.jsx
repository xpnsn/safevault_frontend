import { NavLink, Link, useNavigate } from "react-router-dom";
import { ShieldCheck, LogOut, Landmark } from "lucide-react";
import { Button } from "../ui/button";
import { useAuth } from "../../context/AuthContext";
import { useTransactionSocket } from "../../context/WebSocketContext";

const navLinkClass = ({ isActive }) =>
  `px-3 py-2 text-sm font-medium rounded-md transition-colors ${
    isActive ? "text-slate-900 bg-slate-100" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
  }`;

export const Header = () => {
  const { isAuthenticated, verified, isAdmin, username, logout } = useAuth();
  const ws = useTransactionSocket();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/auth/login");
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to={isAuthenticated ? "/dashboard" : "/auth/login"} data-testid="header-logo-link" className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
            <ShieldCheck className="w-4.5 h-4.5 text-white" size={18} aria-hidden="true" />
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight text-slate-900">SafeVault</span>
        </Link>

        {isAuthenticated && verified && (
          <nav className="hidden md:flex items-center gap-1" data-testid="header-nav">
            <NavLink to="/dashboard" className={navLinkClass} data-testid="nav-dashboard-link">Dashboard</NavLink>
            <NavLink to="/accounts/create" className={navLinkClass} data-testid="nav-accounts-link">Accounts</NavLink>
            <NavLink to="/transactions" end className={navLinkClass} data-testid="nav-transactions-link">Transactions</NavLink>
            {isAdmin && (
              <>
                <NavLink to="/admin/accounts" className={navLinkClass} data-testid="nav-admin-accounts-link">Admin</NavLink>
                <NavLink to="/admin/security" className={navLinkClass} data-testid="nav-admin-security-link">Security</NavLink>
              </>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span
                data-testid="ws-status-indicator"
                title={ws?.connected ? "Live updates connected" : "Live updates offline"}
                className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
                  ws?.connected
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${ws?.connected ? "bg-emerald-500" : "bg-slate-400"}`} />
                {ws?.connected ? "Live" : "Offline"}
              </span>
              <span className="hidden sm:block text-sm text-slate-600" data-testid="header-username">{username}</span>
              <Button variant="outline" size="sm" onClick={handleLogout} data-testid="logout-button" className="rounded-full">
                <LogOut size={14} aria-hidden="true" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild data-testid="header-login-link">
                <Link to="/auth/login">Sign in</Link>
              </Button>
              <Button size="sm" asChild className="rounded-full bg-slate-900 hover:bg-slate-800" data-testid="header-register-link">
                <Link to="/auth/register"><Landmark size={14} aria-hidden="true" /> Open an account</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
