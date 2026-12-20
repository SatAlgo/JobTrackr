import { Briefcase, Plus } from "lucide-react";
import { UserButton } from "@clerk/react";
import { Button } from "@/components/ui/button";

export default function Header({ onNew }) {
  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-xl border-b border-border/80" data-testid="main-navigation-bar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2 font-display text-xl font-bold" data-testid="brand-logo-link">
          <Briefcase className="h-5 w-5" /> JobTrackr
        </a>
        <div className="flex items-center gap-3">
          <Button onClick={onNew} className="hidden sm:inline-flex rounded-full active:scale-[0.98] transition-transform" data-testid="header-new-application-button">
            <Plus className="h-4 w-4 mr-1" /> New application
          </Button>
          <div data-testid="header-user-profile-button"><UserButton /></div>
        </div>
      </div>
    </header>
  );
}
