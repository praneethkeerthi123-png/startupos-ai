import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Database, History, Trash2, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Loader } from "@/components/ui/loader";
import { Page, PageHeader } from "@/components/ui/page";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { initials } from "@/lib/utils";
import type { AIHistoryItem, TeamMember } from "@/types";

export function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [history, setHistory] = useState<AIHistoryItem[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadSettings() {
    setLoading(true);

    try {
      const [historyResponse, memberResponse] = await Promise.all([
        api.get<{ history: AIHistoryItem[] }>("/ai/history"),
        api.get<{ members: TeamMember[] }>("/team-members")
      ]);
      setHistory(historyResponse.history);
      setMembers(memberResponse.members);
    } catch (error) {
      toast({
        title: "Settings unavailable",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function deleteMember(member: TeamMember) {
    try {
      await api.delete(`/team-members/${member._id}`);
      setMembers((current) => current.filter((item) => item._id !== member._id));
      toast({ title: "Team member removed", description: member.name, type: "success" });
    } catch (error) {
      toast({
        title: "Remove failed",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
    }
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Review account details, team members, and AI history saved in MongoDB."
      />

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-md bg-accent text-base font-bold text-accent-foreground">
                  {initials(user?.name ?? "Founder")}
                </div>
                <div>
                  <p className="font-semibold text-white">{user?.name}</p>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 text-sm">
                <div className="flex justify-between rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <span className="text-muted-foreground">Company</span>
                  <span className="font-medium text-white">{user?.companyName}</span>
                </div>
                <div className="flex justify-between rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <span className="text-muted-foreground">Role</span>
                  <span className="font-medium text-white">{user?.role}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Team</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader className="h-40" />
              ) : members.length ? (
                <div className="space-y-3">
                  {members.map((member) => (
                    <div key={member._id} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-md text-xs font-bold text-white"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {initials(member.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{member.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => deleteMember(member)} aria-label="Remove team member">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState icon={UserRound} title="No team members" description="Add members from the dashboard to assign work and view productivity." />
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>AI history</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Loader className="h-72" />
            ) : history.length ? (
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item._id} className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Database className="h-4 w-4 text-primary" />
                        <p className="text-sm font-semibold text-white">{item.type.replace("_", " ")}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.metadata?.demoMode ? <Badge className="border-warning/20 bg-warning/10 text-warning">Demo</Badge> : null}
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                    <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-black/25 p-3 text-xs leading-5 text-muted-foreground">
                      {JSON.stringify(item.output, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState icon={History} title="No AI history" description="AI outputs generated in the workspace are saved here." />
            )}
          </CardContent>
        </Card>
      </div>
    </Page>
  );
}
