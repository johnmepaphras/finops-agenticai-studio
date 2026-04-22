import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Package,
  Truck,
  CreditCard,
  Heart,
  ShieldCheck,
  Paperclip,
  Mic,
  Plus,
  History,
  Star,
  Database,
  ChevronRight,
  Copy,
  Download,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Pin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { suggestedPrompts, pickResponse, AiResponse } from "@/data/aiResponses";
import { SwarmLoader } from "@/components/SwarmLoader";
import { AnalyticsResponse } from "@/components/AnalyticsResponse";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  response?: AiResponse;
  /** Raw API payload (string for SSE / object for JSON) — rendered by AnalyticsResponse */
  apiPayload?: unknown;
  ts: string;
};

const ICON_MAP = { TrendingUp, AlertTriangle, Package, Truck, CreditCard, Heart, ShieldCheck, RefreshCw };

const recentChats = [
  { id: "c1", title: "Pricing analytics deep-dive", time: "Today, 9:42 AM", pinned: true },
  { id: "c2", title: "Fulfillment SLA review", time: "Today, 8:15 AM" },
  { id: "c3", title: "Return & refund trends Q2", time: "Yesterday" },
  { id: "c4", title: "Payment gateway analytics", time: "Yesterday" },
  { id: "c5", title: "Loyalty cohort analysis", time: "2 days ago" },
  { id: "c6", title: "QC defect rate forecast", time: "5 days ago" },
];

const THREAD_KEY = "urbanic_ai_thread_id";
const API_URL = "https://urb-api.nomospro.in/analytics";

function getOrCreateThreadId(): string {
  let id = sessionStorage.getItem(THREAD_KEY);
  if (!id) {
    id = `thread_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(THREAD_KEY, id);
  }
  return id;
}

export default function AiStudio() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [pendingQuery, setPendingQuery] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const threadIdRef = useRef<string>(getOrCreateThreadId());

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const send = async (prompt: string) => {
    const text = prompt.trim();
    if (!text) return;
    const userMsg: Message = {
      id: Math.random().toString(36).slice(2),
      role: "user",
      content: text,
      ts: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setPendingQuery(text);
    setThinking(true);

    let apiPayload: unknown = null;
    let apiOk = false;
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
        body: JSON.stringify({ query: text, thread_id: threadIdRef.current }),
      });
      if (res.ok) {
        // Read as text first so SSE-style "data: {...}" frames are preserved.
        const raw = await res.text();
        // Try JSON first; if it parses, use the object; otherwise keep raw text.
        try {
          apiPayload = JSON.parse(raw);
        } catch {
          apiPayload = raw;
        }
        apiOk = !!raw;
      }
    } catch (err) {
      console.error("Analytics API error:", err);
    }

    const fallback = pickResponse(text);
    const aiMsg: Message = {
      id: Math.random().toString(36).slice(2),
      role: "assistant",
      content: apiOk ? "" : fallback.text,
      response: apiOk ? undefined : fallback,
      apiPayload: apiOk ? apiPayload : undefined,
      ts: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((m) => [...m, aiMsg]);
    setThinking(false);
    setPendingQuery("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-muted/30">
      {/* Conversation history sidebar */}
      <aside className="hidden xl:flex flex-col w-72 border-r border-border bg-card/50">
        <div className="p-4 border-b border-border">
          <Button
            className="w-full justify-start gap-2 shadow-sm"
            onClick={() => {
              setMessages([]);
              sessionStorage.removeItem(THREAD_KEY);
              threadIdRef.current = getOrCreateThreadId();
            }}
          >
            <Plus className="h-4 w-4" /> New conversation
          </Button>
        </div>
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent</span>
          <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
            <History className="h-3 w-3" /> All
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin px-2 space-y-0.5">
          {recentChats.map((c) => (
            <button
              key={c.id}
              className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-muted/60 transition-colors group"
            >
              <div className="flex items-start gap-2">
                {c.pinned && <Star className="h-3.5 w-3.5 text-accent fill-accent shrink-0 mt-0.5" />}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{c.title}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{c.time}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
        <div className="p-3 border-t border-border">
          <div className="rounded-lg bg-mesh border border-border p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <Database className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold">Connected sources</span>
            </div>
            <div className="space-y-1 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> CRM · synced 2m ago
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> WMS · synced 5m ago
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-warning animate-pulse" /> HSN · syncing
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin">
          {isEmpty ? (
            <EmptyState onPick={send} userName={user?.name?.split(" ")[0] ?? "there"} />
          ) : (
            <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8 space-y-6">
              <AnimatePresence initial={false}>
                {messages.map((m) =>
                  m.role === "user" ? <UserBubble key={m.id} m={m} avatar={user?.avatar ?? "U"} /> : <AiBubble key={m.id} m={m} onFollowup={send} />,
                )}
              </AnimatePresence>
              {thinking && <SwarmLoader query={pendingQuery} />}
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-border bg-card/80 backdrop-blur">
          <div className="max-w-4xl mx-auto px-4 lg:px-8 py-4">
            <div className="rounded-2xl border border-border bg-background shadow-md focus-within:ring-2 focus-within:ring-ring transition-all">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Ask about settlement variance, SKU performance, exceptions… anything in your reconciled data"
                className="min-h-[60px] max-h-48 border-0 focus-visible:ring-0 resize-none px-4 pt-3 text-sm bg-transparent"
              />
              <div className="flex items-center justify-between px-3 pb-2.5">
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md" aria-label="Attach">
                    <Paperclip className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md" aria-label="Voice">
                    <Mic className="h-4 w-4" />
                  </Button>
                  <div className="ml-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Sparkles className="h-3 w-3 text-accent" />
                    <span className="font-medium">Slikk-Reasoner v2</span>
                    <span>·</span>
                    <span>Grounded in 3 sources</span>
                  </div>
                </div>
                <Button
                  onClick={() => send(input)}
                  disabled={!input.trim() || thinking}
                  size="sm"
                  className="rounded-lg gap-1.5 shadow-sm"
                >
                  <Send className="h-3.5 w-3.5" /> Send
                </Button>
              </div>
            </div>
            <div className="mt-2 text-center text-[11px] text-muted-foreground">
              Responses are grounded only in your reconciled data store. No hallucinations on financial figures.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onPick, userName }: { onPick: (p: string) => void; userName: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-10 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-75 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
          AI Studio · 3 sources connected · last sync 2 min ago
        </div>

        <h2 className="mt-6 font-display text-4xl lg:text-5xl font-semibold tracking-tight text-balance">
          Hi {userName}, what would you like to{" "}
          <span className="italic text-primary">unpack</span> today?
        </h2>
        <p className="mt-3 text-muted-foreground text-lg max-w-2xl">
          Ask anything about your reconciled CRM, WMS and HSN data — in plain English. I'll generate the answer, the chart, and the source.
        </p>

        <div className="mt-10 grid sm:grid-cols-2 gap-3">
          {suggestedPrompts.map((p) => {
            const Icon = ICON_MAP[p.icon as keyof typeof ICON_MAP];
            return (
              <button
                key={p.title}
                onClick={() => onPick(p.prompt)}
                className="group relative text-left p-5 rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/8 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold">{p.title}</div>
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.prompt}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Try also:</span>
          {[
            "Show me settlement aging buckets",
            "Forecast revenue for next week",
            "Top 10 SKUs by return rate",
          ].map((q) => (
            <button
              key={q}
              onClick={() => onPick(q)}
              className="px-2.5 py-1 rounded-full border border-border bg-card hover:bg-muted transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function UserBubble({ m, avatar }: { m: Message; avatar: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 justify-end"
    >
      <div className="max-w-[85%] sm:max-w-[75%]">
        <div className="rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-3 shadow-sm">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>
        </div>
        <div className="mt-1 text-[11px] text-muted-foreground text-right">{m.ts}</div>
      </div>
      <div className="h-8 w-8 rounded-full bg-brand-gradient text-primary-foreground flex items-center justify-center font-semibold text-xs shrink-0 shadow-sm">
        {avatar}
      </div>
    </motion.div>
  );
}

function AiBubble({ m, onFollowup }: { m: Message; onFollowup: (p: string) => void }) {
  const r = m.response;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="h-8 w-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center shrink-0 shadow-sm">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="max-w-[90%] sm:max-w-[85%] flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-sm font-semibold">Slikk Reasoner</span>
          <span className="text-[11px] text-muted-foreground">{m.ts}</span>
        </div>
        <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-5 py-4 shadow-sm space-y-4">
          {m.content && <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.content}</p>}

          {m.apiPayload !== undefined && <AnalyticsResponse payload={m.apiPayload} />}

          {r?.chart && <ChartBlock chart={r.chart} />}
          {r?.table && <TableBlock table={r.table} />}

          {r?.insight && (
            <div className="rounded-lg border border-accent/30 bg-accent/8 p-3 flex gap-3">
              <Sparkles className="h-4 w-4 text-accent-foreground/70 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <span className="font-semibold">Insight · </span>
                {r.insight}
              </div>
            </div>
          )}

          {r?.sources && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Sources</span>
              {r.sources.map((s) => (
                <span key={s} className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Action toolbar */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <ActionBtn icon={Copy} label="Copy" />
            <ActionBtn icon={Pin} label="Pin to dashboard" />
            <ActionBtn icon={Download} label="Export" />
            <ActionBtn icon={RefreshCw} label="Regenerate" />
          </div>
          <div className="flex items-center gap-1">
            <ActionBtn icon={ThumbsUp} label="" />
            <ActionBtn icon={ThumbsDown} label="" />
          </div>
        </div>

        {r?.followups && (
          <div className="mt-3 flex flex-wrap gap-2">
            {r.followups.map((f) => (
              <button
                key={f}
                onClick={() => onFollowup(f)}
                className="text-xs px-3 py-1.5 rounded-full border border-border bg-card hover:border-primary/40 hover:bg-muted transition-colors"
              >
                {f}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function ActionBtn({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <button
      className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground hover:bg-muted px-2 py-1 rounded-md transition-colors"
      title={label || undefined}
    >
      <Icon className="h-3.5 w-3.5" />
      {label && <span>{label}</span>}
    </button>
  );
}

function ChartBlock({ chart }: { chart: NonNullable<AiResponse["chart"]> }) {
  return (
    <div className="rounded-xl border border-border bg-background p-4">
      <ResponsiveContainer width="100%" height={240}>
        {chart.type === "line" ? (
          <LineChart data={chart.data} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey={chart.xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {chart.yKeys.map((k, i) => (
              <Line
                key={k}
                type="monotone"
                dataKey={k}
                stroke={i === 0 ? "hsl(var(--primary))" : "hsl(var(--accent))"}
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        ) : (
          <BarChart data={chart.data} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey={chart.xKey} stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {chart.yKeys.map((k, i) => (
              <Bar key={k} dataKey={k} fill={i === 0 ? "hsl(var(--primary))" : "hsl(var(--accent))"} radius={[6, 6, 0, 0]} />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

function TableBlock({ table }: { table: NonNullable<AiResponse["table"]> }) {
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              {table.columns.map((c) => (
                <th key={c} className="text-left px-3 py-2.5 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {table.rows.map((row, i) => (
              <tr key={i} className="hover:bg-muted/30">
                {row.map((cell, j) => (
                  <td key={j} className={cn("px-3 py-2.5 whitespace-nowrap", j === 0 && "font-mono text-xs", j > 2 && "tabular-nums")}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ThinkingBubble() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
      <div className="h-8 w-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center shrink-0 shadow-sm animate-pulse-glow">
        <Sparkles className="h-4 w-4" />
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
          <span className="text-sm text-muted-foreground">Querying reconciled data store…</span>
        </div>
      </div>
    </motion.div>
  );
}
