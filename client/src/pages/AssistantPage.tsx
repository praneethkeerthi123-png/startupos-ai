import { useRef, useState, type FormEvent } from "react";
import { Bot, BrainCircuit, Loader2, MessageCircle, Send, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Page, PageHeader } from "@/components/ui/page";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types";

const starters = [
  "What should we prioritize before our next seed investor update?",
  "Help me design a 2-week activation experiment.",
  "How should we structure our product review meeting?"
];

const modes = [
  { label: "Strategy", icon: BrainCircuit },
  { label: "Growth", icon: Zap },
  { label: "Ops", icon: Sparkles }
];

export function AssistantPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "I can help with product strategy, growth loops, investor updates, hiring plans, and operating cadence."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const trimmed = input.trim();

    if (!trimmed || loading) {
      return;
    }

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await api.post<{ result: { reply: string } }>("/ai/chat", {
        message: trimmed,
        history: messages.slice(-8)
      });
      setMessages((current) => [...current, { role: "assistant", content: response.result.reply }]);
    } catch (error) {
      toast({
        title: "Assistant unavailable",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  }

  function useStarter(prompt: string) {
    setInput(prompt);
    window.setTimeout(() => formRef.current?.requestSubmit(), 0);
  }

  return (
    <Page>
      <PageHeader
        eyebrow="Founder AI"
        title="Founder AI Assistant"
        description="Ask for crisp help on product, business strategy, operating rhythm, fundraising, and team decisions."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              Founder cockpit
            </CardTitle>
            <div className="hidden gap-2 sm:flex">
              {modes.map((mode) => (
                <span key={mode.label} className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-medium text-muted-foreground">
                  <mode.icon className="h-3.5 w-3.5 text-primary" />
                  {mode.label}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[59vh] min-h-[31rem] overflow-y-auto bg-gradient-to-b from-white/80 to-muted/60 p-4 sm:p-6">
              <div className="mx-auto max-w-3xl space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
                  >
                    <div
                      className={cn(
                        "max-w-[88%] rounded-lg border p-4 text-sm leading-6 shadow-lift",
                        message.role === "user"
                          ? "border-primary/20 bg-primary text-primary-foreground"
                          : "border-black/[0.08] bg-white text-muted-foreground"
                      )}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
                {loading ? (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 rounded-lg border border-black/[0.08] bg-white p-4 text-sm text-muted-foreground shadow-lift">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      Thinking
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="border-t border-black/[0.08] bg-white p-4 sm:p-6">
              <form ref={formRef} className="flex gap-3" onSubmit={sendMessage}>
                <Input
                  placeholder="Ask about a startup decision..."
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                />
                <Button size="icon" disabled={loading || !input.trim()} aria-label="Send message">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Prompt board</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {starters.map((starter) => (
                <Button key={starter} variant="secondary" className="h-auto justify-start whitespace-normal py-3 text-left" onClick={() => useStarter(starter)}>
                  {starter}
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Session signals</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <div>
                  <p className="text-xs text-muted-foreground">Messages</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{messages.length}</p>
                </div>
                <MessageCircle className="h-5 w-5 text-primary" />
              </div>
              <div className="rounded-lg border border-black/[0.08] bg-white p-4 shadow-lift">
                <p className="text-sm font-semibold text-foreground">Best questions</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Ask with context, goal, constraint, and the decision you need to make.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </Page>
  );
}
