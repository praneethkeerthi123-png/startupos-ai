import { useState, type FormEvent } from "react";
import { Copy, Loader2, MailPlus, PenLine, SendHorizontal, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Page, PageHeader } from "@/components/ui/page";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import type { GeneratedEmail } from "@/types";

const useCases = ["Investor update", "Customer follow-up", "Hiring outreach", "Partnership note"];

export function EmailGeneratorPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    purpose: "",
    tone: "Professional",
    audience: "startup stakeholder"
  });
  const [email, setEmail] = useState<GeneratedEmail | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(false);

  const briefScore = Math.min(100, Math.max(18, form.purpose.trim().length));

  async function generate(event: FormEvent) {
    event.preventDefault();
    setLoading(true);

    try {
      const response = await api.post<{ result: GeneratedEmail; demoMode: boolean }>("/ai/email-generator", form);
      setEmail(response.result);
      setDemoMode(response.demoMode);
      toast({ title: "Email generated", description: "Draft saved to AI history.", type: "success" });
    } catch (error) {
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "Please try another prompt.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  async function copyEmail() {
    if (!email) {
      return;
    }

    await navigator.clipboard.writeText(`Subject: ${email.subject}\n\n${email.body}`);
    toast({ title: "Copied", description: "Email draft copied to clipboard.", type: "success" });
  }

  function setUseCase(label: string) {
    setForm((current) => ({
      ...current,
      purpose: current.purpose || `Write a ${label.toLowerCase()} for `,
      audience: label === "Investor update" ? "seed investors" : current.audience
    }));
  }

  return (
    <Page>
      <PageHeader
        eyebrow="AI workspace"
        title="AI Email Generator"
        description="Draft investor updates, customer follow-ups, hiring outreach, and internal operating notes."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr]">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <PenLine className="h-5 w-5 text-primary" />
                Brief composer
              </CardTitle>
              <Badge className="border-primary/20 bg-primary/10 text-primary">{form.tone}</Badge>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={generate}>
                <Textarea
                  className="min-h-[22rem]"
                  placeholder="Describe the email purpose, context, desired outcome, and any details the reader should know..."
                  value={form.purpose}
                  onChange={(event) => setForm((current) => ({ ...current, purpose: event.target.value }))}
                  required
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select value={form.tone} onChange={(event) => setForm((current) => ({ ...current, tone: event.target.value }))}>
                    <option>Professional</option>
                    <option>Warm</option>
                    <option>Direct</option>
                    <option>Investor-ready</option>
                    <option>Customer-friendly</option>
                  </Select>
                  <Input
                    placeholder="Audience"
                    value={form.audience}
                    onChange={(event) => setForm((current) => ({ ...current, audience: event.target.value }))}
                  />
                </div>
                <Button className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {loading ? "Writing..." : "Generate email"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="min-h-[34rem] overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <CardTitle className="flex items-center gap-2">
                <SendHorizontal className="h-5 w-5 text-primary" />
                Draft preview
              </CardTitle>
              <div className="flex gap-2">
                {demoMode ? <Badge className="border-warning/20 bg-warning/10 text-warning">Demo mode</Badge> : null}
                {email ? (
                  <Button size="sm" variant="secondary" onClick={copyEmail}>
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                ) : null}
              </div>
            </CardHeader>
            <CardContent>
              {email ? (
                <div className="space-y-4">
                  <div className="rounded-lg border border-black/[0.08] bg-white p-5 shadow-lift">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Subject</p>
                    <p className="mt-3 text-xl font-semibold text-foreground">{email.subject}</p>
                  </div>
                  <div className="whitespace-pre-wrap rounded-lg border border-black/[0.08] bg-white p-6 text-sm leading-7 text-muted-foreground shadow-lift">
                    {email.body}
                  </div>
                </div>
              ) : (
                <EmptyState icon={MailPlus} title="No draft yet" description="Generated email copy will appear here with a subject and body." />
              )}
            </CardContent>
          </Card>
        </section>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Delivery profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">Brief depth</span>
                  <span className="text-muted-foreground">{briefScore}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-foreground" style={{ width: `${briefScore}%` }} />
                </div>
              </div>
              <div className="rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  Recipient
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{form.audience || "Add an audience"}</p>
              </div>
              <div className="rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Voice
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{form.tone}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick starts</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {useCases.map((label) => (
                <Button key={label} type="button" variant="secondary" className="justify-start" onClick={() => setUseCase(label)}>
                  {label}
                </Button>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </Page>
  );
}
