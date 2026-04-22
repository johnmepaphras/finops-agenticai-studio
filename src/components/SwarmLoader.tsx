import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Sparkles, CheckCircle2, Loader2, Cpu } from "lucide-react";

const AGENTS = [
  { name: "Hemingway", role: "Renowned Author", emoji: "🧔" },
  { name: "Parker", role: "Tactical Advisor", emoji: "🕵️" },
  { name: "Dr. Li", role: "Project Manager", emoji: "👨‍⚕️" },
  { name: "Zack", role: "Efficiency Optimizer", emoji: "🧑‍💻" },
  { name: "Yanis", role: "Trend Forecaster", emoji: "🧓" },
  { name: "Sartre", role: "Innovation Scout", emoji: "🎩" },
  { name: "Matt", role: "Language Optimizer", emoji: "👷" },
  { name: "Miles", role: "Business Consultant", emoji: "🧑‍💼" },
  { name: "Trey", role: "Data Analyst", emoji: "🧑‍🔬" },
  { name: "Rex", role: "Quality Control", emoji: "👨‍🚒" },
  { name: "Winston", role: "Logic Deduction Expert", emoji: "🤠" },
  { name: "Cyclops", role: "Chief Industry Researcher", emoji: "🧑‍🎤" },
  { name: "Toby", role: "Development Engineer", emoji: "🧑‍🔧" },
  { name: "Su", role: "Strategy Researcher", emoji: "🧑‍🏫" },
];

const TASK_TEMPLATES = [
  "Parsing query intent and entities",
  "Identifying relevant data domains",
  "Querying CRM transactional records",
  "Cross-referencing WMS fulfilment data",
  "Validating HSN tax mappings",
  "Reconciling settlement variances",
  "Computing pricing analytics",
  "Detecting anomalies & outliers",
  "Aggregating KPIs across channels",
  "Synthesising insights",
];

const PHASES = [
  "Spinning up agent swarm…",
  "Assigning parallel research tasks…",
  "Agents executing in parallel…",
  "Aggregating findings…",
  "Composing final answer…",
];

export function SwarmLoader({ query }: { query: string }) {
  const [phase, setPhase] = useState(0);
  const [visibleAgents, setVisibleAgents] = useState(0);
  const [visibleTasks, setVisibleTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);

  useEffect(() => {
    const phaseTimer = setInterval(() => {
      setPhase((p) => (p < PHASES.length - 1 ? p + 1 : p));
    }, 2200);

    const agentTimer = setInterval(() => {
      setVisibleAgents((a) => (a < AGENTS.length ? a + 2 : a));
    }, 180);

    const taskTimer = setInterval(() => {
      setVisibleTasks((t) => (t < TASK_TEMPLATES.length ? t + 1 : t));
    }, 600);

    const completeTimer = setInterval(() => {
      setCompletedTasks((c) => {
        if (c.length >= TASK_TEMPLATES.length) return c;
        const next = c.length;
        return [...c, next];
      });
    }, 1100);

    return () => {
      clearInterval(phaseTimer);
      clearInterval(agentTimer);
      clearInterval(taskTimer);
      clearInterval(completeTimer);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="h-8 w-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center shrink-0 shadow-sm animate-pulse-glow">
        <Sparkles className="h-4 w-4" />
      </div>

      <div className="flex-1 min-w-0 max-w-full">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-sm font-semibold">Slikk Swarm Protocol</span>
          <span className="text-[11px] text-muted-foreground">running…</span>
        </div>

        <div className="rounded-2xl rounded-tl-sm bg-card border border-border shadow-sm overflow-hidden">
          {/* Header strip */}
          <div className="px-5 py-3 border-b border-border bg-mesh flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Cpu className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-foreground">Slikk's Compute Cluster</div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-75 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                </span>
                {PHASES[phase]}
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground tabular-nums">
              {AGENTS.length} agents
            </div>
          </div>

          <div className="grid lg:grid-cols-[1fr_1.2fr] divide-y lg:divide-y-0 lg:divide-x divide-border">
            {/* Left: tasks */}
            <div className="p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Parallel Tasks
                </span>
                <span className="text-[11px] text-muted-foreground tabular-nums">
                  {completedTasks.length}/{TASK_TEMPLATES.length}
                </span>
              </div>
              <div className="space-y-1.5">
                {TASK_TEMPLATES.slice(0, visibleTasks).map((task, i) => {
                  const done = completedTasks.includes(i);
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-start gap-2 text-xs"
                    >
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
                      ) : (
                        <Loader2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5 animate-spin" />
                      )}
                      <span
                        className={
                          done ? "text-muted-foreground line-through" : "text-foreground"
                        }
                      >
                        {task}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
              {query && (
                <div className="mt-3 pt-3 border-t border-border">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground mb-1">
                    Query
                  </div>
                  <div className="text-xs text-foreground/80 line-clamp-3 italic">
                    "{query}"
                  </div>
                </div>
              )}
            </div>

            {/* Right: agent swarm grid */}
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Agent Swarm
                </span>
                <span className="text-[11px] text-muted-foreground">Generating parallel tasks…</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {AGENTS.slice(0, visibleAgents).map((a, i) => (
                  <motion.div
                    key={a.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25, delay: 0 }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md border border-border bg-background/60 hover:bg-muted/40 transition-colors"
                  >
                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border border-border flex items-center justify-center text-sm shrink-0">
                      {a.emoji}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold truncate leading-tight">
                        {a.name}
                      </div>
                      <div className="text-[10px] text-muted-foreground truncate leading-tight">
                        {a.role}
                      </div>
                    </div>
                    <span className="relative flex h-1.5 w-1.5 shrink-0">
                      <span
                        className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75 animate-ping"
                        style={{ animationDelay: `${i * 80}ms` }}
                      />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer progress */}
          <div className="h-1 bg-muted overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary via-accent to-primary"
              initial={{ width: "0%" }}
              animate={{ width: ["0%", "70%", "85%", "92%"] }}
              transition={{ duration: 8, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
