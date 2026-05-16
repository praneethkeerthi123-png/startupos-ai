import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";

export function LoginPage() {
  const navigate = useNavigate();
  const { demoLogin, login } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);

    try {
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password
      });
      toast({ title: "Welcome back", description: "Your workspace is ready.", type: "success" });
      navigate("/app/dashboard");
    } catch (error) {
      toast({
        title: "Login failed",
        description: error instanceof Error ? error.message : "Check your credentials.",
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setDemoLoading(true);

    try {
      await demoLogin();
      await api.post("/workspace/seed");
      toast({ title: "Demo workspace opened", description: "You can explore the full product now.", type: "success" });
      navigate("/app/dashboard");
    } catch (error) {
      toast({
        title: "Demo login failed",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error"
      });
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background bg-radial-grid px-4 py-10">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-bold text-white">StartupOS AI</span>
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Continue into your startup command center.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-lg border border-white/10 bg-white/[0.055] p-4">
              <p className="text-sm font-semibold text-white">Want to enter instantly?</p>
              <p className="mt-1 text-sm text-muted-foreground">Open a preloaded workspace with tasks, team members, analytics, and AI history.</p>
              <Button className="mt-3 w-full" type="button" variant="secondary" onClick={handleDemoLogin} disabled={demoLoading}>
                <Wand2 className="h-4 w-4" />
                {demoLoading ? "Opening demo..." : "Continue with demo workspace"}
              </Button>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <Input
                type="text"
                inputMode="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
                autoComplete="email"
              />
              <Input
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                required
                minLength={1}
                autoComplete="current-password"
              />
              <Button className="w-full" disabled={loading}>
                {loading ? "Opening..." : "Login"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            <p className="mt-5 text-center text-sm text-muted-foreground">
              New workspace?{" "}
              <Link className="font-semibold text-primary hover:text-primary/80" to="/signup">
                Sign up
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
