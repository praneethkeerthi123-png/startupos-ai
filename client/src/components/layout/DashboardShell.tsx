import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bot,
  BrainCircuit,
  CheckSquare,
  Gauge,
  LayoutDashboard,
  LogOut,
  MailPlus,
  Menu,
  MessageSquareText,
  Settings,
  Sparkles,
  Users,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { useAuth } from "@/context/AuthContext";
import { initials, cn } from "@/lib/utils";

const navigation = [
  { label: "Dashboard", href: "/app/dashboard", icon: LayoutDashboard },
  { label: "Meeting Summarizer", href: "/app/meeting-summarizer", icon: MessageSquareText },
  { label: "Task Extractor", href: "/app/task-extractor", icon: BrainCircuit },
  { label: "Task Board", href: "/app/tasks", icon: CheckSquare },
  { label: "Team Analytics", href: "/app/analytics", icon: BarChart3 },
  { label: "Email Generator", href: "/app/email-generator", icon: MailPlus },
  { label: "Founder Assistant", href: "/app/assistant", icon: Bot },
  { label: "Settings", href: "/app/settings", icon: Settings }
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="flex h-full flex-col">
      <Link to="/app/dashboard" onClick={onNavigate} className="flex items-center gap-3 px-4 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-foreground text-background shadow-glow">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-bold text-foreground">StartupOS AI</p>
          <p className="text-xs text-muted-foreground">{user?.companyName ?? "Workspace"}</p>
        </div>
      </Link>

      <nav className="mt-2 flex-1 space-y-1 px-3">
        {navigation.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "focus-ring flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition",
                isActive
                  ? "bg-foreground text-background shadow-lift"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-black/10 p-4">
        <div className="premium-border flex items-center gap-3 rounded-lg border border-black/10 bg-white p-3 shadow-lift">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent text-sm font-bold text-accent-foreground shadow-glow">
            {initials(user?.name ?? "Founder")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.role}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Log out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DashboardShell() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-premium-shell">
      <div className="pointer-events-none fixed inset-0 bg-radial-grid opacity-70" />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-black/10 bg-white/86 backdrop-blur-2xl lg:block">
        <SidebarContent />
      </aside>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-black/20" onClick={() => setOpen(false)} aria-label="Close navigation" />
          <aside className="absolute inset-y-0 left-0 w-[min(88vw,20rem)] border-r border-black/10 bg-white">
            <div className="absolute right-3 top-3">
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close navigation">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <div className="sticky top-0 z-30 hidden border-b border-black/10 bg-white/75 backdrop-blur-2xl lg:block">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-end px-8">
            <CommandPalette />
          </div>
        </div>
        <header className="sticky top-0 z-30 border-b border-black/10 bg-white/80 backdrop-blur-2xl lg:hidden">
          <div className="flex h-16 items-center justify-between px-4">
            <button
              className="focus-ring rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <Gauge className="h-5 w-5 text-primary" />
              <span className="text-sm font-bold text-foreground">StartupOS AI</span>
            </div>
            <div className="flex items-center gap-2">
              <CommandPalette compact />
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-foreground text-xs font-bold text-background">
                {initials(user?.name ?? "FO")}
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
