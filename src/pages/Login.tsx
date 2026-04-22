import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UrbanicLogo } from "@/components/UrbanicLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Eye, EyeOff, Loader2, Sparkles, ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@urbanic.ai");
  const [password, setPassword] = useState("Client123!");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) {
      const dest = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? "/ai-studio";
      navigate(dest, { replace: true });
    } else {
      setError(res.error ?? "Login failed");
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Left: brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-brand-gradient text-primary-foreground overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-60" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-primary-glow/30 blur-3xl" />

        <div className="relative z-10">
          <UrbanicLogo variant="light" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-lg"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 backdrop-blur px-3 py-1 text-xs font-medium ring-1 ring-primary-foreground/20 mb-6">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            FinOps & Data Management Platform
          </div>
          <h1 className="font-display text-5xl xl:text-6xl font-semibold leading-[1.05] tracking-tight text-balance">
            From data silos to a single source of <span className="italic text-accent">truth</span>.
          </h1>
          <p className="mt-6 text-lg text-primary-foreground/75 max-w-md leading-relaxed">
            Unify CRM, WMS and HSN data into one reconciled ledger. Ask questions in plain English. Close the books before breakfast.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: ShieldCheck, label: "Enterprise-grade governance & audit trails" },
              { icon: Zap, label: "80%+ automation across reconciliation workflows" },
              { icon: Sparkles, label: "Conversational AI grounded in your data" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 text-sm text-primary-foreground/85">
                <div className="h-8 w-8 rounded-md bg-primary-foreground/10 ring-1 ring-primary-foreground/15 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-accent" />
                </div>
                {label}
              </div>
            ))}
          </div>
        </motion.div>

        <div className="relative z-10 text-xs text-primary-foreground/50">
          Built by Slikk AI · v0.1 prototype
        </div>
      </div>

      {/* Right: form */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-6">
          <div className="lg:hidden">
            <UrbanicLogo />
          </div>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-sm"
          >
            <h2 className="font-display text-3xl font-semibold tracking-tight">Welcome back</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to the Urbanic FinOps Studio.
            </p>

            <div className="mt-6 rounded-lg border border-dashed border-primary/30 bg-primary/5 p-3 text-xs">
              <div className="font-semibold text-primary mb-1">Demo credentials</div>
              <div className="font-mono text-foreground/80">admin@urbanic.ai</div>
              <div className="font-mono text-foreground/80">Client123!</div>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm px-3 py-2">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full h-11 text-base shadow-brand">
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-2">
                <button type="button" className="hover:text-foreground">Forgot password?</button>
                <span>SSO via Okta · Coming soon</span>
              </div>
            </form>
          </motion.div>
        </div>

        <div className="p-6 text-center text-xs text-muted-foreground border-t">
          © 2026 Urbanic · Powered by Slikk AI · Prototype build
        </div>
      </div>
    </div>
  );
}
