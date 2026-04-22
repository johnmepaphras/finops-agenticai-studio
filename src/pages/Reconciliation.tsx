import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { reconciliations } from "@/data/mockData";
import { AlertTriangle, CheckCircle2, Clock, Mail, Filter, Download, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const stats = [
  { label: "Total reconciled", value: "₹11.96 Cr", sub: "80.7% of expected", color: "success" },
  { label: "Open exceptions", value: "247", sub: "₹38.4 L variance", color: "destructive" },
  { label: "Under review", value: "62", sub: "Assigned to 4 owners", color: "warning" },
  { label: "Auto-matched today", value: "1,842", sub: "94% match rate", color: "info" },
];

const statusStyle: Record<string, string> = {
  matched: "bg-success/10 text-success",
  exception: "bg-destructive/10 text-destructive",
  review: "bg-warning/10 text-warning-foreground",
};

export default function Reconciliation() {
  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Last nightly run · <span className="text-foreground font-medium">Today, 03:42 AM IST</span> · 1,842 entries auto-matched
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5"><Mail className="h-3.5 w-3.5" /> Email exceptions</Button>
          <Button size="sm" className="gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Ask AI to investigate</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="text-xs text-muted-foreground font-medium">{s.label}</div>
            <div className="mt-2 font-display text-3xl font-semibold tracking-tight">{s.value}</div>
            <div className={cn(
              "mt-2 text-xs font-medium",
              s.color === "success" && "text-success",
              s.color === "destructive" && "text-destructive",
              s.color === "warning" && "text-warning-foreground",
              s.color === "info" && "text-info",
            )}>
              {s.sub}
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <div className="p-5 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold">Reconciliation queue</h3>
            <p className="text-xs text-muted-foreground">PG · COD · Last-mile cost — auto-matched against source feeds</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5"><Filter className="h-3.5 w-3.5" /> Filters</Button>
            <Button variant="outline" size="sm" className="gap-1.5"><Download className="h-3.5 w-3.5" /> Export</Button>
          </div>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead className="bg-muted/40">
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Recon ID</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Source</th>
                <th className="px-5 py-3 font-semibold text-right">Expected</th>
                <th className="px-5 py-3 font-semibold text-right">Received</th>
                <th className="px-5 py-3 font-semibold text-right">Variance</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Age</th>
                <th className="px-5 py-3 font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reconciliations.map((r) => (
                <tr key={r.id} className="hover:bg-muted/20">
                  <td className="px-5 py-3 font-mono text-xs">{r.id}</td>
                  <td className="px-5 py-3">{r.type}</td>
                  <td className="px-5 py-3 text-muted-foreground">{r.source}</td>
                  <td className="px-5 py-3 text-right tabular-nums font-mono">{r.expected}</td>
                  <td className="px-5 py-3 text-right tabular-nums font-mono">{r.received}</td>
                  <td className={cn(
                    "px-5 py-3 text-right tabular-nums font-mono font-semibold",
                    r.variance.startsWith("-") && "text-destructive",
                    r.variance.startsWith("+") && "text-warning-foreground",
                    r.variance === "₹0" && "text-success",
                  )}>{r.variance}</td>
                  <td className="px-5 py-3">
                    <span className={cn("inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-1 rounded", statusStyle[r.status])}>
                      {r.status === "matched" && <CheckCircle2 className="h-3 w-3" />}
                      {r.status === "exception" && <AlertTriangle className="h-3 w-3" />}
                      {r.status === "review" && <Clock className="h-3 w-3" />}
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{r.age}</td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="sm">Resolve</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
