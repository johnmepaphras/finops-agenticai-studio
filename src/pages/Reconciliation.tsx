import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Copy,
  Download,
  FileSearch,
  Filter,
  Mail,
  RefreshCw,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getReconSummary,
  reconcile,
  type ReconRow,
  type ReconStatus,
} from "@/data/reconciliationData";

const TABS: { id: "all" | ReconStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "matched", label: "Matched" },
  { id: "amount_mismatch", label: "Amount mismatch" },
  { id: "missing_in_pg", label: "Missing in PG" },
  { id: "missing_in_crm", label: "Missing in CRM" },
  { id: "duplicate_pg", label: "Duplicate" },
  { id: "refund", label: "Refund" },
];

const STATUS_META: Record<ReconStatus, { label: string; cls: string; icon: React.ElementType }> = {
  matched: { label: "Matched", cls: "bg-success/10 text-success", icon: CheckCircle2 },
  amount_mismatch: { label: "Amount mismatch", cls: "bg-destructive/10 text-destructive", icon: AlertTriangle },
  missing_in_pg: { label: "Missing in PG", cls: "bg-warning/15 text-warning-foreground", icon: XCircle },
  missing_in_crm: { label: "Missing in CRM", cls: "bg-info/10 text-info", icon: FileSearch },
  duplicate_pg: { label: "Duplicate PG", cls: "bg-accent/30 text-accent-foreground", icon: Copy },
  refund: { label: "Refund", cls: "bg-muted text-muted-foreground", icon: ArrowLeftRight },
};

const inr = (n: number | null) =>
  n === null
    ? "—"
    : n >= 1e7
      ? `₹${(n / 1e7).toFixed(2)} Cr`
      : n >= 1e5
        ? `₹${(n / 1e5).toFixed(2)} L`
        : `₹${n.toLocaleString("en-IN")}`;

const inrFull = (n: number | null) =>
  n === null ? "—" : `₹${n.toLocaleString("en-IN")}`;

export default function Reconciliation() {
  const rows = useMemo(() => reconcile(), []);
  const summary = useMemo(() => getReconSummary(rows), [rows]);
  const [tab, setTab] = useState<"all" | ReconStatus>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ReconRow | null>(null);

  const filtered = useMemo(() => {
    let r = rows;
    if (tab !== "all") r = r.filter((x) => x.status === tab);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      r = r.filter(
        (x) =>
          x.orderNumber.toLowerCase().includes(q) ||
          (x.utr ?? "").toLowerCase().includes(q) ||
          (x.pgTxnId ?? "").toLowerCase().includes(q),
      );
    }
    return r;
  }, [rows, tab, search]);

  const stats = [
    { label: "CRM expected", value: inr(summary.crmTotal), sub: `${rows.filter(r => r.crmAmount !== null).length} CRM orders`, color: "" },
    { label: "PG settled (gross)", value: inr(summary.pgTotal), sub: `Net ${inr(summary.netSettled)} after fees`, color: "info" },
    { label: "Variance", value: inr(summary.variance), sub: `${summary.counts.exceptions} exceptions`, color: summary.variance === 0 ? "success" : "destructive" },
    { label: "Match rate", value: `${summary.matchRate.toFixed(1)}%`, sub: `${summary.counts.matched} of ${summary.counts.total} reconciled`, color: "success" },
  ];

  const exportCsv = () => {
    const headers = ["Order Number", "Order Time", "Payment Mode", "State", "CRM Amount", "PG Amount", "Variance", "Status", "Gateway", "UTR", "PG Txn", "Settlement Date", "Reason"];
    const lines = filtered.map(r => [
      r.orderNumber, r.orderTime ?? "", r.paymentMode ?? "", r.customerState ?? "",
      r.crmAmount ?? "", r.pgAmount ?? "", r.variance, r.status,
      r.gateway ?? "", r.utr ?? "", r.pgTxnId ?? "", r.settlementDate ?? "", r.reason,
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    const csv = [headers.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `reconciliation-${tab}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Order ↔ Payment Gateway Reconciliation</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Joining <span className="font-medium text-foreground">CRM Order Number</span> with{" "}
            <span className="font-medium text-foreground">PG settlement report</span> · auto-flagged exceptions
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            Last sync 1 day ago · CRM (Urbanic) · PG (Juspay, Razorpay) · COD orders excluded (settled via 3PL)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5"><RefreshCw className="h-3.5 w-3.5" /> Re-run</Button>
          <Button variant="outline" size="sm" className="gap-1.5"><Mail className="h-3.5 w-3.5" /> Email exceptions</Button>
          <Button size="sm" className="gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Ask AI to investigate</Button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{s.label}</div>
            <div className="mt-2 font-display text-3xl font-semibold tracking-tight">{s.value}</div>
            <div className={cn(
              "mt-2 text-xs font-medium",
              s.color === "success" && "text-success",
              s.color === "destructive" && "text-destructive",
              s.color === "info" && "text-info",
              !s.color && "text-muted-foreground",
            )}>
              {s.sub}
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs + table */}
      <Card>
        <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1">
            {TABS.map((t) => {
              const count =
                t.id === "all"
                  ? summary.counts.total
                  : (summary.counts as Record<string, number>)[t.id];
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                >
                  {t.label}
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-mono",
                    active ? "bg-primary-foreground/20" : "bg-muted",
                  )}>{count}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Order ID / UTR / PG Txn"
                className="pl-8 h-9 w-64 text-xs"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-1.5"><Filter className="h-3.5 w-3.5" /> Filters</Button>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={exportCsv}><Download className="h-3.5 w-3.5" /> Export</Button>
          </div>
        </div>

        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr className="text-left text-[11px] uppercase tracking-wider">
                <th className="px-4 py-3 font-semibold">Order Number</th>
                <th className="px-4 py-3 font-semibold">Pay Mode</th>
                <th className="px-4 py-3 font-semibold">Gateway</th>
                <th className="px-4 py-3 font-semibold text-right">CRM (Final Sales)</th>
                <th className="px-4 py-3 font-semibold text-right">PG (Gross)</th>
                <th className="px-4 py-3 font-semibold text-right">Fee</th>
                <th className="px-4 py-3 font-semibold text-right">Net Settled</th>
                <th className="px-4 py-3 font-semibold text-right">Variance</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.slice(0, 50).map((r) => {
                const meta = STATUS_META[r.status];
                const Icon = meta.icon;
                return (
                  <tr key={r.orderNumber + r.status} className="hover:bg-muted/20 cursor-pointer" onClick={() => setSelected(r)}>
                    <td className="px-4 py-2.5 font-mono text-[11px]">{r.orderNumber}</td>
                    <td className="px-4 py-2.5">{r.paymentMode ?? "—"}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{r.gateway ?? "—"}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">{inrFull(r.crmAmount)}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">{inrFull(r.pgAmount)}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-muted-foreground">{inrFull(r.fee)}</td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums">{inrFull(r.netSettled)}</td>
                    <td className={cn(
                      "px-4 py-2.5 text-right font-mono tabular-nums font-semibold",
                      r.variance < 0 && "text-destructive",
                      r.variance > 0 && "text-warning-foreground",
                      r.variance === 0 && "text-success",
                    )}>
                      {r.variance === 0 ? "₹0" : `${r.variance > 0 ? "+" : ""}${inrFull(r.variance)}`}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded", meta.cls)}>
                        <Icon className="h-3 w-3" /> {meta.label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs">Resolve</Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={10} className="px-4 py-12 text-center text-muted-foreground">No rows match this filter</td></tr>
              )}
            </tbody>
          </table>
          {filtered.length > 50 && (
            <div className="px-4 py-3 text-xs text-muted-foreground border-t border-border">
              Showing 50 of {filtered.length} rows · use filters or export to see all
            </div>
          )}
        </div>
      </Card>

      {/* Detail drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-foreground/30 backdrop-blur-sm" onClick={() => setSelected(null)}>
          <div
            className="w-full max-w-md bg-card border-l border-border h-full overflow-y-auto p-6 space-y-5 animate-in slide-in-from-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Reconciliation detail</div>
                <div className="font-mono text-sm mt-1">{selected.orderNumber}</div>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            <div className={cn("p-3 rounded-lg border", STATUS_META[selected.status].cls.replace("text-", "border-").replace("bg-", "bg-"))}>
              <div className="flex items-center gap-2 font-semibold text-sm">
                {(() => { const I = STATUS_META[selected.status].icon; return <I className="h-4 w-4" />; })()}
                {STATUS_META[selected.status].label}
              </div>
              <p className="text-xs mt-1 opacity-90">{selected.reason}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg border border-border">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">CRM</div>
                <div className="text-lg font-bold mt-1">{inrFull(selected.crmAmount)}</div>
                <div className="text-[10px] text-muted-foreground mt-1">Order Time: {selected.orderTime ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">Pay Mode: {selected.paymentMode ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">State: {selected.customerState ?? "—"}</div>
              </div>
              <div className="p-3 rounded-lg border border-border">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Payment Gateway</div>
                <div className="text-lg font-bold mt-1">{inrFull(selected.pgAmount)}</div>
                <div className="text-[10px] text-muted-foreground mt-1">Gateway: {selected.gateway ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">PG Txn: {selected.pgTxnId ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">UTR: {selected.utr ?? "—"}</div>
                <div className="text-[10px] text-muted-foreground">Settled: {selected.settlementDate ?? "—"}</div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-muted/40">
              <div className="flex justify-between text-xs"><span className="text-muted-foreground">Gross</span><span className="font-mono">{inrFull(selected.pgAmount)}</span></div>
              <div className="flex justify-between text-xs mt-1"><span className="text-muted-foreground">PG Fee + GST</span><span className="font-mono">- {inrFull(selected.fee)}</span></div>
              <div className="flex justify-between text-xs mt-1 pt-1 border-t border-border"><span className="font-semibold">Net Settled</span><span className="font-mono font-semibold">{inrFull(selected.netSettled)}</span></div>
              <div className="flex justify-between text-xs mt-2 pt-2 border-t border-border"><span className="font-semibold">Variance vs CRM</span>
                <span className={cn("font-mono font-bold",
                  selected.variance < 0 && "text-destructive",
                  selected.variance > 0 && "text-warning-foreground",
                  selected.variance === 0 && "text-success",
                )}>
                  {selected.variance === 0 ? "₹0" : `${selected.variance > 0 ? "+" : ""}${inrFull(selected.variance)}`}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button size="sm" className="flex-1 gap-1.5"><Sparkles className="h-3.5 w-3.5" /> AI investigate</Button>
              <Button size="sm" variant="outline" className="flex-1">Mark resolved</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
