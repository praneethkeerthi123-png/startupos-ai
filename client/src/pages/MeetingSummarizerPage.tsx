import { useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, FileText, ListChecks, Loader2, MessageSquareText, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Page, PageHeader } from "@/components/ui/page";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { priorityColor } from "@/lib/utils";
import type { MeetingSummary } from "@/types";

export function MeetingSummarizerPage() {
  const { toast } = useToast();
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState<MeetingSummary | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const notesScore = Math.min(100, Math.max(12, Math.round(notes.trim().length / 6)));
  const summaryStats = [
    { label: "Decisions", value: summary?.decisions.length ?? 0, icon: CheckCircle2 },
    { label: "Actions", value: summary?.actionItems.length ?? 0, icon: ListChecks },
    { label: "Blockers", value: summary?.blockers.length ?? 0, icon: AlertTriangle }
  ];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await api.post<{ result: MeetingSummary; demoMode: boolean }>("/ai/meeting-summary", { notes });
      setSummary(response.result);
      setDemoMode(response.demoMode);
      toast({ title: "Meeting summarized", description: "Summary saved to AI history.", type: "success" });
    } catch (error) {
      toast({
        title: "Summary failed",
        description: error instanceof Error ? error.message : "Please try shorter notes.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="AI workspace"
        title="AI Meeting Summarizer"
        description="Paste raw meeting notes and receive decisions, action items, blockers, and an operator-ready summary."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <MessageSquareText className="h-5 w-5 text-primary" />
                Meeting intake
              </CardTitle>
              <Badge className="border-primary/20 bg-primary/10 text-primary">{notesScore}% signal</Badge>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <Textarea
                  className="min-h-[31rem]"
                  placeholder="Paste notes from a founder sync, product review, customer call, or team standup..."
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  required
                  minLength={10}
                />
                <Button className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {loading ? "Summarizing..." : "Generate summary"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="min-h-[40rem] overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle>Operator brief</CardTitle>
              {demoMode ? <Badge className="border-warning/20 bg-warning/10 text-warning">Demo mode</Badge> : null}
            </CardHeader>
            <CardContent>
              {summary ? (
                <div className="space-y-5">
                  <section className="rounded-lg border border-black/[0.08] bg-white p-5 shadow-lift">
                    <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                      <FileText className="h-4 w-4" />
                      Executive summary
                    </div>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">{summary.summary}</p>
                  </section>

                  <section className="grid gap-4 md:grid-cols-2">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Decisions</h3>
                      <ul className="mt-3 space-y-2">
                        {summary.decisions.map((decision) => (
                          <li key={decision} className="rounded-lg border border-black/[0.08] bg-white p-3 text-sm text-muted-foreground shadow-lift">
                            {decision}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">Blockers</h3>
                      <ul className="mt-3 space-y-2">
                        {summary.blockers.map((blocker) => (
                          <li key={blocker} className="rounded-lg border border-black/[0.08] bg-white p-3 text-sm text-muted-foreground shadow-lift">
                            {blocker}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h3 className="text-sm font-semibold text-foreground">Action items</h3>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {summary.actionItems.map((item, index) => (
                        <div key={`${item.task}-${index}`} className="rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <p className="font-semibold text-foreground">{item.task}</p>
                            {item.priority ? <Badge className={priorityColor(item.priority)}>{item.priority}</Badge> : null}
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {item.owner ?? "Unassigned"} {item.deadline ? `- ${item.deadline}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              ) : (
                <EmptyState icon={FileText} title="No summary yet" description="Your structured meeting summary will appear here after generation." />
              )}
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Brief scorecard</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              {summaryStats.map((stat) => (
                <div key={stat.label} className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                  <div>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                    <p className="mt-1 text-2xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted text-foreground">
                    <stat.icon className="h-4 w-4" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Meeting shape</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-foreground" style={{ width: `${notesScore}%` }} />
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Longer notes usually give the assistant enough context to separate decisions from tasks and risks.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </Page>
  );
}
