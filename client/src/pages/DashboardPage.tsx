import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, CalendarClock, CheckCircle2, Plus, ShieldCheck, Sparkles, Target, Users, Wand2, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Loader, Skeleton } from "@/components/ui/loader";
import { Page, PageHeader } from "@/components/ui/page";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { avatarColors } from "@/lib/constants";
import { initials, priorityColor, statusColor } from "@/lib/utils";
import type { Analytics, Task, TeamMember, WorkspaceBrief } from "@/types";
import { useToast } from "@/context/ToastContext";

interface DashboardState {
  analytics: Analytics | null;
  brief: WorkspaceBrief | null;
  tasks: Task[];
  members: TeamMember[];
}

const initialMember = {
  name: "",
  email: "",
  role: "",
  department: "Product",
  avatarColor: avatarColors[0]
};

export function DashboardPage() {
  const { toast } = useToast();
  const [state, setState] = useState<DashboardState>({ analytics: null, brief: null, tasks: [], members: [] });
  const [loading, setLoading] = useState(true);
  const [memberForm, setMemberForm] = useState(initialMember);
  const [savingMember, setSavingMember] = useState(false);
  const [seeding, setSeeding] = useState(false);

  async function loadDashboard() {
    setLoading(true);

    try {
      const [analytics, tasks, team] = await Promise.all([
        api.get<Analytics>("/analytics"),
        api.get<{ tasks: Task[] }>("/tasks"),
        api.get<{ members: TeamMember[] }>("/team-members")
      ]);
      const brief = await api.get<WorkspaceBrief>("/workspace/brief");

      setState({ analytics, brief, tasks: tasks.tasks, members: team.members });
    } catch (error) {
      toast({
        title: "Dashboard unavailable",
        description: error instanceof Error ? error.message : "Could not load workspace metrics.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleAddMember(event: FormEvent) {
    event.preventDefault();
    setSavingMember(true);

    try {
      const response = await api.post<{ member: TeamMember }>("/team-members", memberForm);
      setState((current) => ({ ...current, members: [response.member, ...current.members] }));
      setMemberForm(initialMember);
      toast({ title: "Team member added", description: `${response.member.name} is now in the workspace.`, type: "success" });
      loadDashboard();
    } catch (error) {
      toast({
        title: "Could not add member",
        description: error instanceof Error ? error.message : "Please check the team member details.",
        type: "error"
      });
    } finally {
      setSavingMember(false);
    }
  }

  async function seedDemoWorkspace() {
    setSeeding(true);

    try {
      const response = await api.post<{ seeded: boolean; message: string; tasksCreated: number; membersCreated: number }>("/workspace/seed");
      toast({
        title: response.seeded ? "Demo workspace loaded" : "Workspace already loaded",
        description: response.seeded
          ? `${response.tasksCreated} tasks and ${response.membersCreated} members added.`
          : response.message,
        type: "success"
      });
      await loadDashboard();
    } catch (error) {
      toast({
        title: "Could not load demo workspace",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
    } finally {
      setSeeding(false);
    }
  }

  const recentTasks = useMemo(() => state.tasks.slice(0, 5), [state.tasks]);

  const metricCards = [
    {
      label: "Total tasks",
      value: state.analytics?.metrics.totalTasks ?? 0,
      icon: Target,
      meta: `${state.analytics?.metrics.inFlightTasks ?? 0} active`
    },
    {
      label: "Completion",
      value: `${state.analytics?.metrics.completionRate ?? 0}%`,
      icon: CheckCircle2,
      meta: `${state.analytics?.metrics.completedTasks ?? 0} done`
    },
    {
      label: "Team members",
      value: state.analytics?.metrics.teamMembers ?? 0,
      icon: Users,
      meta: "operators"
    },
    {
      label: "AI history",
      value: state.tasks.filter((task) => task.source === "ai").length,
      icon: Zap,
      meta: "AI-created tasks"
    }
  ];

  return (
    <Page>
      <PageHeader
        eyebrow="Command center"
        title="Dashboard"
        description="Live execution metrics, recent work, and team capacity for your startup workspace."
        action={
          <div className="flex flex-wrap gap-2">
            <Button onClick={seedDemoWorkspace} variant="primary" disabled={seeding}>
              <Wand2 className="h-4 w-4" />
              {seeding ? "Loading..." : "Load demo"}
            </Button>
            <Button onClick={loadDashboard} variant="secondary">
              <CalendarClock className="h-4 w-4" />
              Refresh
            </Button>
          </div>
        }
      />

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="grid gap-0 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="border-b border-white/10 p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-white text-black shadow-glow">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Operating health</p>
                  <p className="text-4xl font-bold text-white">{state.brief?.healthScore ?? 72}</p>
                </div>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${state.brief?.healthScore ?? 72}%` }}
                />
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Focus now: <span className="font-semibold text-white">{state.brief?.focus ?? "Create the first execution task"}</span>
              </p>
            </div>
            <div className="grid gap-4 p-6 md:grid-cols-2">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  <h3 className="text-sm font-semibold text-white">Risks</h3>
                </div>
                <div className="space-y-2">
                  {(state.brief?.risks.length ? state.brief.risks : ["No critical risks detected yet. Add tasks and owners to sharpen the brief."]).slice(0, 3).map((risk) => (
                    <div key={risk} className="rounded-md border border-white/10 bg-black/20 p-3 text-sm leading-6 text-muted-foreground">
                      {risk}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-semibold text-white">Recommendations</h3>
                </div>
                <div className="space-y-2">
                  {(state.brief?.recommendations ?? []).slice(0, 3).map((item) => (
                    <div key={item} className="rounded-md border border-white/10 bg-white/[0.05] p-3 text-sm leading-6 text-muted-foreground">
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((metric) => (
            <Card key={metric.label} className="overflow-hidden p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="mt-3 text-4xl font-bold text-white">{metric.value}</p>
                  <p className="mt-2 text-xs text-accent">{metric.meta}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-white text-black shadow-glow">
                  <metric.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-white" style={{ width: `${Math.max(12, Number.parseInt(String(metric.value), 10) || 38)}%` }} />
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Task completion</CardTitle>
          </CardHeader>
          <CardContent>
            {state.analytics ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={state.analytics.taskCompletion}>
                    <defs>
                      <linearGradient id="completion" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: "#0f1724", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8 }} />
                    <Area type="monotone" dataKey="completed" stroke="#22d3ee" fill="url(#completion)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <Loader className="h-72" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add team member</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={handleAddMember}>
              <Input
                placeholder="Name"
                value={memberForm.name}
                onChange={(event) => setMemberForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
              <Input
                type="text"
                inputMode="email"
                placeholder="Email"
                value={memberForm.email}
                onChange={(event) => setMemberForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  placeholder="Role"
                  value={memberForm.role}
                  onChange={(event) => setMemberForm((current) => ({ ...current, role: event.target.value }))}
                  required
                />
                <Select
                  value={memberForm.department}
                  onChange={(event) => setMemberForm((current) => ({ ...current, department: event.target.value }))}
                >
                  <option>Product</option>
                  <option>Engineering</option>
                  <option>Growth</option>
                  <option>Design</option>
                  <option>Operations</option>
                </Select>
              </div>
              <Button className="w-full" disabled={savingMember}>
                <Plus className="h-4 w-4" />
                {savingMember ? "Adding..." : "Add member"}
              </Button>
            </form>

            <div className="mt-5 space-y-3">
              {state.members.slice(0, 4).map((member) => (
                <div key={member._id} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.06] p-3 shadow-lift">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {initials(member.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{member.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{member.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {recentTasks.length ? (
            <div className="space-y-3">
              {recentTasks.map((task) => (
                <div key={task._id} className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.06] p-4 shadow-lift md:flex-row md:items-center md:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">{task.title}</p>
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{task.description || "No description"}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge className={statusColor(task.status)}>{task.status}</Badge>
                    <Badge className={priorityColor(task.priority)}>{task.priority}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Target} title="No tasks yet" description="Create tasks manually or extract them with AI to start tracking execution." />
          )}
        </CardContent>
      </Card>
    </Page>
  );
}
