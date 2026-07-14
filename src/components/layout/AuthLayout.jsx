import { ShieldCheck } from "lucide-react";

const HERO_URL =
  "https://images.unsplash.com/photo-1574848296471-28f79a036f79?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBiYW5rJTIwYXJjaGl0ZWN0dXJlJTIwYnVpbGRpbmd8ZW58MHx8fHwxNzgzODQwNDM5fDA&ixlib=rb-4.1.0&q=85";

export const AuthLayout = ({ children, title, subtitle }) => (
  <div className="min-h-[calc(100vh-8rem)] grid lg:grid-cols-2">
    <div className="flex items-center justify-center px-4 sm:px-8 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <span className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center">
            <ShieldCheck className="text-white" size={18} aria-hidden="true" />
          </span>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">SafeVault</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500 mt-2 mb-8">{subtitle}</p>
        {children}
      </div>
    </div>
    <div className="hidden lg:block relative">
      <img src={HERO_URL} alt="Modern bank architecture" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-slate-900/40" />
      <div className="absolute bottom-12 left-12 right-12 text-white">
        <p className="font-heading text-2xl font-medium tracking-tight" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>
          Your money, engineered for safety.
        </p>
        <p className="text-sm text-white/80 mt-2" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}>
          Real-time transfers, verified accounts, bank-grade security.
        </p>
      </div>
    </div>
  </div>
);
