import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, KanbanSquare, LineChart, ShieldCheck } from "lucide-react";
import { STATUSES } from "@/constants/statuses";

const HERO_IMG = "https://images.unsplash.com/photo-1556761175-4b46a572b786?crop=entropy&cs=srgb&fm=jpg&q=80&w=1400";

const FEATURES = [
  { icon: KanbanSquare, title: "Pipeline board", text: "Drag applications from Wishlist to Offer. Every move is recorded on a timeline." },
  { icon: LineChart, title: "Honest numbers", text: "Response and interview rates computed from your own data - no guesswork." },
  { icon: ShieldCheck, title: "Private by default", text: "Each account only ever sees its own applications. Enforced on the server." },
];

export default function Landing() {
  return (
    <div className="min-h-screen" data-testid="landing-page">
      <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-xl border-b border-border/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="flex items-center gap-2 font-display text-xl font-bold"><Briefcase className="h-5 w-5" /> JobTrackr</span>
          <div className="flex items-center gap-2">
            <Link to="/sign-in" data-testid="landing-sign-in-link" className="px-4 py-2 text-sm font-medium rounded-full hover:bg-secondary transition-colors">Sign in</Link>
            <Link to="/sign-up" data-testid="landing-get-started-link" className="px-4 py-2 text-sm font-medium rounded-full bg-primary text-primary-foreground hover:bg-zinc-800 transition-colors">Get started</Link>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
        <div className="space-y-8 rise">
          <p className="eyebrow">Job search tracker</p>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
            Stop losing track of<br />where you applied.
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
            Spreadsheets get messy after the twentieth application. JobTrackr keeps every role, link, salary, note and status change in one place - so you always know who to follow up with.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/sign-up" data-testid="hero-cta-button" className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-zinc-800 active:scale-[0.98] transition-transform">
              Start tracking free <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link to="/sign-in" data-testid="hero-sign-in-button" className="inline-flex items-center px-6 py-3 rounded-full border border-border font-medium hover:bg-secondary transition-colors">I have an account</Link>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {STATUSES.map((s) => (
              <span key={s.id} className={`px-2.5 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 ${s.pill}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {s.label}
              </span>
            ))}
          </div>
        </div>
        <div className="relative rise" style={{ animationDelay: "120ms" }}>
          <img src={HERO_IMG} alt="Team working at a modern office" className="rounded-2xl w-full h-[420px] object-cover border border-border" />
          <div className="absolute -bottom-6 -left-6 hidden sm:block bg-card/90 backdrop-blur-xl border border-border rounded-xl p-5 shadow-xl w-60">
            <p className="eyebrow">Response rate</p>
            <p className="font-mono-num text-4xl font-bold mt-1">42%</p>
            <div className="flex h-1.5 mt-3 rounded-full overflow-hidden">
              {STATUSES.map((s, i) => <span key={s.id} className={s.bar} style={{ width: `${[10, 40, 25, 10, 15][i]}%` }} />)}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 grid md:grid-cols-3 gap-6">
        {FEATURES.map(({ icon: Icon, title, text }, i) => (
          <div key={title} className="rise bg-card border border-border rounded-xl p-6 hover:-translate-y-0.5 transition-transform" style={{ animationDelay: `${200 + i * 80}ms` }}>
            <Icon className="h-5 w-5 mb-4" />
            <h3 className="text-xl font-bold tracking-tight">{title}</h3>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
