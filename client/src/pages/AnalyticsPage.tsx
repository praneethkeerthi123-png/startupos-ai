import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Activity, BarChart3, CheckCircle2, Gauge, Target, TrendingUp, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Loader } from "@/components/ui/loader";
import { Page, PageHeader } from "@/components/ui/page";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import type { Analytics } from "@/types";

const palette = ["#0071e3", "#10b981", "#f59e0b", "#f43f5e"];

export function AnalyticsPage() {
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await api.get<Analytics>("/analytics");
        setAnalytics(response);
      } catch (error) {
        toast({
          title: "Analytics unavailable",
          description: error instanceof Error ? error.message : "Could not load charts.",
          type: "error"
        });
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const metricCards = [
    { label: "Total tasks", value: analytics?.metrics.totalTasks ?? 0, icon: Target },
    { label: "In flight", value: analytics?.metrics.inFlightTasks ?? 0, icon: Activity },
    { label: "Completed", value: analytics?.metrics.completedTasks ?? 0, icon: CheckCircle2 },
    { label: "Team", value: analytics?.metrics.teamMembers ?? 0, icon: Users }
  ];

  if (loading) {
    return <Loader className="min-h-[60vh]" label="Loading analytics" />;
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Team intelligence"
        title="Team Analytics"
        description="Track completion trends, team productivity, task status, and priority distribution."
      />

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
            <div className="border-b border-black/[0.08] p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Gauge className="h-4 w-4" />
                Workspace momentum
              </div>
              <p className="mt-4 text-6xl font-bold text-foreground">{analytics?.metrics.completionRate ?? 0}%</p>
              <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                Completion rate across the current workspace, calculated from all delivery lanes.
              </p>
              <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-foreground" style={{ width: `${analytics?.metrics.completionRate ?? 0}%` }} />
              </div>
            </div>
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              {metricCards.map((metric) => (
                <div key={metric.label} className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                  <div>
                    <p className="text-xs text-muted-foreground">{metric.label}</p>
                    <p className="mt-1 text-3xl font-bold text-foreground">{metric.value}</p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-md bg-muted text-foreground">
                    <metric.icon className="h-5 w-5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {!analytics?.metrics.totalTasks ? (
        <EmptyState icon={BarChart3} title="No analytics yet" description="Create tasks and team members to populate charts." />
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-[1.12fr_0.88fr]">
            <Card className="xl:row-span-2">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <CardTitle>Completion trend</CardTitle>
                <TrendingUp className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="h-[28rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.taskCompletion}>
                      <CartesianGrid stroke="rgba(0,0,0,0.08)" vertical={false} />
                      <XAxis dataKey="date" stroke="#6e6e73" tickLine={false} axisLine={false} />
                      <YAxis stroke="#6e6e73" tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.10)", borderRadius: 8 }} />
                      <Bar dataKey="completed" fill="#0071e3" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Priority mix</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={analytics.priorityDistribution} dataKey="count" nameKey="priority" innerRadius={60} outerRadius={95} paddingAngle={4}>
                        {analytics.priorityDistribution.map((entry, index) => (
                          <Cell key={entry.priority} fill={palette[index % palette.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.10)", borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Status pulse</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.statusDistribution.map((item, index) => (
                    <div key={item.status}>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">{item.status}</span>
                        <span className="text-muted-foreground">{item.count}</span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${analytics.metrics.totalTasks ? (item.count / analytics.metrics.totalTasks) * 100 : 0}%`,
                            backgroundColor: palette[index % palette.length]
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Team productivity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.teamProductivity}>
                    <CartesianGrid stroke="rgba(0,0,0,0.08)" vertical={false} />
                    <XAxis dataKey="name" stroke="#6e6e73" tickLine={false} axisLine={false} />
                    <YAxis stroke="#6e6e73" tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid rgba(0,0,0,0.10)", borderRadius: 8 }} />
                    <Bar dataKey="completed" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="active" stackId="a" fill="#0071e3" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </Page>
  );
}
