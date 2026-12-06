import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 text-center">
      <div className="glass-card p-8 rounded-2xl border border-slate-800 max-w-md">
        <ShieldAlert className="w-12 h-12 text-sky-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">404 — Page Not Found</h2>
        <p className="text-sm text-slate-400 mb-6">The requested page could not be located in the Paywatch portal.</p>
        <Link
          href="/dashboard"
          className="inline-flex px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm rounded-xl transition-all shadow-lg shadow-sky-600/20"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
