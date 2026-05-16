import { useState, type FormEvent } from "react";
import { CalendarClock, ClipboardList, Layers3, Loader2, Save, Sparkles, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Page, PageHeader } from "@/components/ui/page";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { taskPriorities } from "@/lib/constants";
import { parseFlexibleDate, priorityColor } from "@/lib/utils";
import type { ExtractedTasks, Task, TaskPriority } from "@/types";

export function TaskExtractorPage() {
  const { toast } = useToast();
  const [text, setText] = useState("");
  const [result, setResult] = useState<ExtractedTasks | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const extractedCount = result?.tasks.length ?? 0;
  const datedCount = result?.tasks.filter((task) => task.deadline).length ?? 0;
  const urgentCount = result?.tasks.filter((task) => task.priority === "Urgent" || task.priority === "High").length ?? 0;
  const priorityBuckets = taskPriorities
    .map((priority) => ({
      priority,
      tasks: result?.tasks.filter((task) => task.priority === priority) ?? []
    }))
    .filter((bucket) => bucket.tasks.length);

  async function extract(event: FormEvent) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await api.post<{ result: ExtractedTasks; demoMode: boolean }>("/ai/task-extract", { text });
      setResult(response.result);
      setDemoMode(response.demoMode);
      toast({ title: "Tasks extracted", description: "Structured tasks saved to AI history.", type: "success" });
    } catch (error) {
      toast({
        title: "Extraction failed",
        description: error instanceof Error ? error.message : "Please try with more explicit notes.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  async function saveTasks() {
    if (!result?.tasks.length) {
      return;
    }

    setSaving(true);

    try {
      const created = await Promise.all(
        result.tasks.map((task) =>
          api.post<{ task: Task }>("/tasks", {
            title: task.title,
            description: task.description,
            priority: taskPriorities.includes(task.priority) ? task.priority : ("Medium" satisfies TaskPriority),
            dueDate: parseFlexibleDate(task.deadline),
            status: "Todo",
            source: "ai"
          })
        )
      );

      toast({ title: "Tasks saved", description: `${created.length} tasks added to the board.`, type: "success" });
    } catch (error) {
      toast({
        title: "Save failed",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="AI workspace"
        title="AI Task Extractor"
        description="Turn planning docs, meeting notes, customer feedback, and founder thoughts into structured execution tasks."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr]">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-primary" />
                Source capture
              </CardTitle>
              <Badge className="border-primary/20 bg-primary/10 text-primary">{text.trim().length} chars</Badge>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={extract}>
                <Textarea
                  className="min-h-[31rem]"
                  placeholder="Paste product notes, customer feedback, sprint planning text, or a long founder brain dump..."
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  required
                  minLength={10}
                />
                <Button className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {loading ? "Extracting..." : "Extract tasks"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="min-h-[40rem] overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <Layers3 className="h-5 w-5 text-primary" />
                Task packet
              </CardTitle>
              <div className="flex gap-2">
                {demoMode ? <Badge className="border-warning/20 bg-warning/10 text-warning">Demo mode</Badge> : null}
                {result?.tasks.length ? (
                  <Button size="sm" variant="secondary" onClick={saveTasks} disabled={saving}>
                    <Save className="h-4 w-4" />
                    {saving ? "Saving..." : "Save all"}
                  </Button>
                ) : null}
              </div>
            </CardHeader>
            <CardContent>
              {result?.tasks.length ? (
                <div className="space-y-5">
                  {priorityBuckets.map((bucket) => (
                    <section key={bucket.priority}>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-foreground">{bucket.priority} priority</h3>
                        <Badge className={priorityColor(bucket.priority)}>{bucket.tasks.length}</Badge>
                      </div>
                      <div className="grid gap-3 md:grid-cols-2">
                        {bucket.tasks.map((task, index) => (
                          <div key={`${task.title}-${index}`} className="rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <h3 className="font-semibold text-foreground">{task.title}</h3>
                              <Badge className={priorityColor(task.priority)}>{task.priority}</Badge>
                            </div>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{task.description}</p>
                            {task.deadline ? <p className="mt-3 text-xs font-medium text-primary">{task.deadline}</p> : null}
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : (
                <EmptyState icon={ClipboardList} title="No tasks extracted" description="Extracted tasks with priority and deadlines will appear here." />
              )}
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Extraction brief</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <div>
                  <p className="text-xs text-muted-foreground">Tasks found</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{extractedCount}</p>
                </div>
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <div>
                  <p className="text-xs text-muted-foreground">Priority items</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{urgentCount}</p>
                </div>
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <div>
                  <p className="text-xs text-muted-foreground">With deadline</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{datedCount}</p>
                </div>
                <CalendarClock className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Button className="w-full" onClick={saveTasks} disabled={!result?.tasks.length || saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save packet to board"}
          </Button>
        </aside>
      </div>
    </Page>
  );
}
