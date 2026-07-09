import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Plus, History, Target, LogOut, BookOpen, BarChart2, User } from "lucide-react";
import { base44 } from "@/api/base44Client";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/log", icon: Plus, label: "Log Workout" },
  { path: "/history", icon: History, label: "History" },
  { path: "/goals", icon: Target, label: "Goals" },
  { path: "/exercise-library", icon: BookOpen, label: "Exercises" },
  { path: "/monthly-reports", icon: BarChart2, label: "Reports" },
  { path: "/profile-settings", icon: User, label: "Profile" },
];

export default function AppLayout() {
  const location = useLocation();

  const handleLogout = () => {
    base44.auth.logout("/login");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="border-b border-border/50 px-4 py-3 flex items-center justify-between backdrop-blur-sm bg-card/80 sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="hsl(217 91% 60%)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8a2 2 0 1 1 4 0v1a2 2 0 0 1-4 0V8z"/>
              <path d="M2 8a2 2 0 1 1 4 0v1a2 2 0 0 1-4 0V8z"/>
              <path d="M6 8.5h12"/>
              <path d="M6 9h12"/>
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight text-foreground">FitTrack</span>
        </div>
        <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-secondary">
          <LogOut size={18} />
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20 md:pb-6">
        <Outlet />
      </main>

      {/* Bottom nav - mobile */}
      <nav className="fixed bottom-0 left-0 right-0 md:hidden border-t border-border/50 bg-card/95 backdrop-blur-md z-50">
        <div className="flex items-center justify-around py-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path;
            return (
              <Link key={path} to={path} className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-all ${active ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Side nav - desktop */}
      <nav className="hidden md:flex fixed left-0 top-[57px] bottom-0 w-56 border-r border-border/50 bg-card/50 flex-col p-3 gap-1">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}>
              <Icon size={18} strokeWidth={active ? 2.5 : 1.8} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop content offset */}
      <style>{`
        @media (min-width: 768px) {
          main { margin-left: 14rem; }
        }
      `}</style>
    </div>
  );
}