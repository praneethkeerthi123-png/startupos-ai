import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle2,
  CheckSquare,
  MailPlus,
  MessageSquareText,
  Sparkles,
  Users
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const features = [
  { icon: MessageSquareText, label: "Meeting summaries" },
  { icon: CheckSquare, label: "Task extraction" },
  { icon: BarChart3, label: "Team analytics" },
  { icon: MailPlus, label: "Email generation" },
  { icon: Bot, label: "Founder assistant" },
  { icon: Users, label: "Team workspace" }
];

const metrics = [
  ["Runway", "14.6 mo", "+2.1"],
  ["Completion", "74%", "+16%"],
  ["Velocity", "9.4", "weekly"]
];

const bars = [42, 68, 55, 82, 74, 92, 78, 96, 88, 100];

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-premium-shell text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-radial-grid opacity-60" />
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-foreground text-background shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-sm font-bold text-foreground">StartupOS AI</span>
        </Link>
        <nav className="flex items-center gap-2 rounded-full border border-black/10 bg-white/80 p-1 shadow-lift backdrop-blur-2xl">
          <Link className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-9")} to="/login">
            Login
          </Link>
          <Link className={cn(buttonVariants({ variant: "primary", size: "sm" }), "h-9")} to="/signup">
            Start
            <ArrowRight className="h-4 w-4" />
          </Link>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-7xl flex-col justify-center px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-5xl text-center"
          >
            <Badge className="border-black/10 bg-white/80 px-4 py-1.5 text-foreground shadow-lift backdrop-blur-2xl">
              AI operating system for ambitious startup teams
            </Badge>
            <h1 className="apple-headline mt-7 text-5xl font-extrabold leading-none sm:text-6xl md:text-8xl lg:text-9xl">
              StartupOS AI
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-muted-foreground md:text-xl">
              A beautiful command center for meetings, tasks, analytics, email, and founder decisions, designed to feel effortless from the first click.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link className={cn(buttonVariants({ size: "lg" }), "w-full px-7 sm:w-auto")} to="/signup">
                Create workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full px-7 sm:w-auto")} to="/login">
                Open dashboard
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.55 }}
            className="screen-reflection premium-border mx-auto mt-12 w-full max-w-6xl overflow-hidden rounded-lg border border-black/10 bg-white/90 shadow-panel"
          >
            <div className="grid border-b border-black/10 bg-muted/70 px-4 py-3 md:grid-cols-[1fr_auto] md:items-center">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="h-3 w-3 rounded-full bg-danger" />
                <span className="h-3 w-3 rounded-full bg-warning" />
                <span className="h-3 w-3 rounded-full bg-success" />
                <span className="ml-3 hidden sm:inline">Northstar Labs workspace</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2 md:mt-0">
                {features.slice(0, 4).map((item) => (
                  <span key={item.label} className="rounded-full border border-black/10 bg-white px-3 py-1 text-xs text-muted-foreground">
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="grid gap-4 p-4 lg:grid-cols-[0.76fr_1.24fr]">
              <aside className="hidden rounded-lg border border-black/10 bg-muted/60 p-4 lg:block">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-foreground text-background">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">StartupOS</p>
                    <p className="text-xs text-muted-foreground">Live operating layer</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {features.slice(0, 5).map((feature, index) => (
                    <div
                      key={feature.label}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm",
                        index === 0 ? "bg-foreground text-background" : "text-muted-foreground"
                      )}
                    >
                      <feature.icon className="h-4 w-4" />
                      <span>{feature.label}</span>
                    </div>
                  ))}
                </div>
              </aside>

              <div className="grid gap-4">
                <div className="grid gap-4 md:grid-cols-3">
                  {metrics.map(([label, value, meta]) => (
                    <div key={label} className="rounded-lg border border-black/10 bg-white p-4 shadow-lift">
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <div className="mt-4 flex items-end justify-between">
                        <span className="text-3xl font-bold text-foreground">{value}</span>
                        <span className="text-xs text-accent">{meta}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
                  <div className="rounded-lg border border-black/10 bg-white p-5 shadow-lift">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Execution trend</p>
                        <p className="mt-1 text-xs text-muted-foreground">Weekly delivery velocity</p>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    </div>
                    <div className="flex h-40 items-end gap-2">
                      {bars.map((height, index) => (
                        <motion.div
                          key={index}
                          initial={{ height: 0 }}
                          animate={{ height: `${height}%` }}
                          transition={{ delay: 0.25 + index * 0.035, duration: 0.55 }}
                          className="flex-1 rounded-t-md bg-primary"
                          style={{ opacity: 0.42 + index / 24 }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-black/10 bg-white p-5 shadow-lift">
                    <div className="mb-4 flex items-center gap-2">
                      <Bot className="h-5 w-5 text-primary" />
                      <p className="font-semibold text-foreground">Founder AI</p>
                    </div>
                    <div className="space-y-3">
                      {[
                        "Prioritize activation before outbound scale.",
                        "Draft Friday's investor update.",
                        "Create sprint tasks from the standup."
                      ].map((item) => (
                        <div key={item} className="rounded-lg border border-black/10 bg-muted p-3 text-sm leading-6 text-muted-foreground">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-4">
                  {["Todo", "In Progress", "Review", "Done"].map((status, index) => (
                    <div key={status} className="min-h-24 rounded-lg border border-black/10 bg-muted/70 p-3">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs font-semibold text-foreground">{status}</p>
                        <span className="text-xs text-muted-foreground">{[8, 12, 5, 13][index]}</span>
                      </div>
                      <div className="space-y-2">
                        <div className="h-2 rounded-full bg-black/10" />
                        <div className="h-2 w-2/3 rounded-full bg-black/5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="border-t border-black/10 bg-white px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.label} className="premium-border flex items-center gap-3 rounded-lg border border-black/10 bg-white p-5 shadow-lift">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted text-foreground">
                  <feature.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-foreground">{feature.label}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
