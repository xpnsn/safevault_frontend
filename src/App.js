import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { WebSocketProvider } from "./context/WebSocketContext";
import { AppShell, ProtectedRoute, AdminRoute } from "./components/layout/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyIdentity from "./pages/VerifyIdentity";
import Dashboard from "./pages/Dashboard";
import CreateAccount from "./pages/CreateAccount";
import AccountDetails from "./pages/AccountDetails";
import Transactions from "./pages/Transactions";
import NewTransaction from "./pages/NewTransaction";
import AdminAccounts from "./pages/AdminAccounts";
import AdminSecurity from "./pages/AdminSecurity";
import NotFound from "./pages/NotFound";

const RootRedirect = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? "/dashboard" : "/auth/login"} replace />;
};

function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<RootRedirect />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/register" element={<Register />} />
              <Route path="/auth/verify" element={<VerifyIdentity />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/accounts/create" element={<CreateAccount />} />
                <Route path="/accounts/:accountId" element={<AccountDetails />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/transactions/new" element={<NewTransaction />} />
              </Route>
              <Route element={<AdminRoute />}>
                <Route path="/admin/accounts" element={<AdminAccounts />} />
                <Route path="/admin/security" element={<AdminSecurity />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" richColors />
      </WebSocketProvider>
    </AuthProvider>
  );
}

export default App;
