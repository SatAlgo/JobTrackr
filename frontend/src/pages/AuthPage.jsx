import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";

export default function AuthPage({ children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="hidden lg:flex relative grain flex-col justify-between bg-zinc-950 text-zinc-50 p-12 overflow-hidden">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold" data-testid="auth-brand-link">
          <Briefcase className="h-5 w-5" /> JobTrackr
        </Link>
        <div className="space-y-4 max-w-md">
          <p className="eyebrow text-zinc-400">Your search, organised</p>
          <h2 className="text-4xl font-bold tracking-tight leading-tight">Every application, every stage, one calm board.</h2>
        </div>
        <p className="text-sm text-zinc-500">Built with MongoDB, Express, React and Node.</p>
      </aside>
      <main className="flex items-center justify-center p-6">{children}</main>
    </div>
  );
}
