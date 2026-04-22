import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { dataSources } from "@/data/mockData";
import { CheckCircle2, RefreshCw, Database, ArrowRight, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DataSources() {
  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          3 sources connected · ingestion via API · normalised on <span className="font-mono text-foreground">order_id + sku</span>
        </p>
        <Button className="gap-1.5"><Database className="h-4 w-4" /> Connect new source</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {dataSources.map((s) => (
          <Card key={s.id} className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="h-11 w-11 rounded-lg bg-brand-gradient text-primary-foreground flex items-center justify-center font-display font-bold text-lg shadow-sm">
                {s.id.toUpperCase()}
              </div>
              <span className={cn(
                "inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider px-2 py-1 rounded",
                s.status === "healthy" ? "bg-success/10 text-success" : "bg-warning/10 text-warning-foreground",
              )}>
                {s.status === "healthy" ? <CheckCircle2 className="h-3 w-3" /> : <RefreshCw className="h-3 w-3 animate-spin" />}
                {s.status}
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold leading-tight">{s.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">{s.type}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-muted/40 px-3 py-2">
                <div className="text-muted-foreground">Records</div>
                <div className="font-mono font-semibold text-base mt-0.5">{(s.records / 1_000_000).toFixed(2)}M</div>
              </div>
              <div className="rounded-lg bg-muted/40 px-3 py-2">
                <div className="text-muted-foreground">Daily volume</div>
                <div className="font-mono font-semibold text-base mt-0.5">{s.dailyVolume.toLocaleString()}</div>
              </div>
            </div>

            <div className="mt-4 text-xs">
              <div className="text-muted-foreground mb-1.5 font-semibold uppercase tracking-wider text-[10px]">Schema fields</div>
              <div className="flex flex-wrap gap-1">
                {s.schema.map((f) => (
                  <span key={f} className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Activity className="h-3 w-3" /> Synced {s.lastSync}
              </span>
              <button className="text-primary font-medium hover:underline flex items-center gap-1">
                Inspect <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Pipeline visualisation */}
      <Card className="p-6">
        <h3 className="font-display text-lg font-semibold">Unified data pipeline</h3>
        <p className="text-xs text-muted-foreground mt-1">L1 Ingestion → L2 Normalisation → Reconciled Store</p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
          <div className="md:col-span-1 space-y-2">
            {dataSources.map((s) => (
              <div key={s.id} className="rounded-lg border border-border bg-muted/30 px-3 py-2 flex items-center gap-2 text-xs">
                <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span className="font-mono font-semibold">{s.id.toUpperCase()}</span>
                <span className="text-muted-foreground ml-auto">API</span>
              </div>
            ))}
          </div>

          <div className="hidden md:flex justify-center">
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 p-5 text-center">
            <Database className="h-8 w-8 mx-auto text-primary" />
            <div className="mt-2 font-display font-semibold">Normalisation Engine</div>
            <div className="text-[11px] text-muted-foreground mt-1">Dedupe · Match · Enrich</div>
          </div>

          <div className="hidden md:flex justify-center">
            <ArrowRight className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="rounded-xl bg-brand-gradient text-primary-foreground p-5 text-center shadow-brand">
            <CheckCircle2 className="h-8 w-8 mx-auto text-accent" />
            <div className="mt-2 font-display font-semibold">Reconciled Store</div>
            <div className="text-[11px] text-primary-foreground/70 mt-1">2.28M records · Single source of truth</div>
          </div>
        </div>
      </Card>
    </div>
  );
}
