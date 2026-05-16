import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bot,
  BrainCircuit,
  CheckSquare,
  Command,
  LayoutDashboard,
  MailPlus,
  MessageSquareText,
  Search,
  Settings,
  Sparkles,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const actions = [
  { label: "Open Dashboard", hint: "Workspace metrics", href: "/app/dashboard", icon: LayoutDashboard },
  { label: "Summarize Meeting", hint: "Notes into decisions", href: "/app/meeting-summarizer", icon: MessageSquareText },
  { label: "Extract Tasks", hint: "Text into structured work", href: "/app/task-extractor", icon: BrainCircuit },
  { label: "Open Task Board", hint: "Kanban delivery", href: "/app/tasks", icon: CheckSquare },
  { label: "View Analytics", hint: "Team productivity", href: "/app/analytics", icon: BarChart3 },
  { label: "Generate Email", hint: "Investor and customer drafts", href: "/app/email-generator", icon: MailPlus },
  { label: "Ask Founder AI", hint: "Strategy assistant", href: "/app/assistant", icon: Bot },
  { label: "Workspace Settings", hint: "Team and AI history", href: "/app/settings", icon: Settings }
];

export function CommandPalette({
  compact = false,
  className
}: {
  compact?: boolean;
  className?: string;
}) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }

      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredActions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return actions;
    }

    return actions.filter((action) =>
      `${action.label} ${action.hint}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  function runAction(href: string) {
    navigate(href);
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      <Button
        variant="secondary"
        size={compact ? "icon" : "sm"}
        onClick={() => setOpen(true)}
        className={cn(compact ? "inline-flex" : "hidden lg:inline-flex", className)}
        aria-label="Open command palette"
      >
        <Command className="h-4 w-4" />
        {compact ? null : (
          <>
            Command
            <span className="rounded-full border border-black/10 px-2 py-0.5 text-[11px] text-muted-foreground">⌘K</span>
          </>
        )}
      </Button>

      {open ? (
        <div className="fixed inset-0 z-[70] flex items-start justify-center bg-white/70 px-4 pt-24 backdrop-blur-xl">
          <button className="absolute inset-0" onClick={() => setOpen(false)} aria-label="Close command palette" />
          <div className="glass-panel premium-border relative w-full max-w-2xl overflow-hidden rounded-lg">
            <div className="flex items-center gap-3 border-b border-black/10 p-4">
              <Search className="h-5 w-5 text-primary" />
              <Input
                autoFocus
                placeholder="Search actions, pages, AI tools..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              />
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close command palette">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="max-h-[24rem] overflow-y-auto p-2">
              {filteredActions.map((action, index) => (
                <button
                  key={action.href}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-3 text-left transition",
                    index === 0 ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                  onClick={() => runAction(action.href)}
                >
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-md", index === 0 ? "bg-white text-foreground" : "bg-primary/10 text-primary")}>
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{action.label}</p>
                    <p className={cn("mt-0.5 text-xs", index === 0 ? "text-background/70" : "text-muted-foreground")}>{action.hint}</p>
                  </div>
                  <Sparkles className={cn("h-4 w-4", index === 0 ? "text-background/70" : "text-muted-foreground")} />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
