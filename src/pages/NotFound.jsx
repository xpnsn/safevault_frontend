import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { Button } from "../components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4" data-testid="not-found-page">
      <div className="text-center max-w-md">
        <span className="inline-flex w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-6">
          <Compass size={26} className="text-slate-500" aria-hidden="true" />
        </span>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-2">Error 404</p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-slate-900">This vault doesn't exist</h1>
        <p className="text-sm text-slate-500 mt-3 mb-8">The page you're looking for was moved, deleted, or never opened.</p>
        <Button asChild className="rounded-full bg-slate-900 hover:bg-slate-800" data-testid="not-found-home-link">
          <Link to="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
