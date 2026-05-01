import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Download,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatINR,
  getCategoryMix,
  getDaily,
  getGeography,
  getKpis,
  getMoM,
  getSkuSales,
} from "@/data/dashboardData";
import { IndiaBubbleMap } from "@/components/IndiaBubbleMap";

const RANGES = ["Today", "7D", "30D", "MTD", "QTD"] as const;

const PIE_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--info))",
  "hsl(var(--success))",
  "hsl(var(--warning))",
  "hsl(var(--primary-glow))",
];

export default function Dashboards() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("30D");

  const kpis = useMemo(() => getKpis(), []);
  const mom = useMemo(() => getMoM(), []);
  const daily = useMemo(() => getDaily(), []);
  const skus = useMemo(() => getSkuSales(), []);
  const mix = useMemo(() => getCategoryMix(), []);
  const geo = useMemo(() => getGeography(), []);

  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Sales Performance</h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            Auto-refreshing · last sync 1 day ago · CRM + WMS
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-border bg-card p-0.5">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded transition-colors",
                  range === r
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> Apr 2026
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button size="sm" className="gap-1.5">
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4 relative overflow-hidden">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
              {k.label}
            </div>
            <div className="mt-1.5 text-xl font-bold tracking-tight">{k.value}</div>
            <div className="mt-2 flex items-center justify-between">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs font-semibold rounded-full px-1.5 py-0.5",
                  k.delta >= 0
                    ? "text-success bg-success/10"
                    : "text-destructive bg-destructive/10",
                )}
              >
                {k.delta >= 0 ? (
                  <ArrowUp className="h-3 w-3" />
                ) : (
                  <ArrowDown className="h-3 w-3" />
                )}
                {Math.abs(k.delta).toFixed(1)}%
              </span>
              <span className="text-[10px] text-muted-foreground">{k.helper}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* MoM + Category mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold">Month-on-Month Sales</h3>
              <p className="text-xs text-muted-foreground">Net sales vs target</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-success bg-success/10 px-2 py-1 rounded-full">
              <Sparkles className="h-3 w-3" /> +12.4% MoM
            </span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={mom} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="salesArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => formatINR(v)} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(v: number) => formatINR(v)}
              />
              <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#salesArea)" name="Net Sales" />
              <Line type="monotone" dataKey="target" stroke="hsl(var(--accent))" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Target" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold">Category Mix</h3>
          <p className="text-xs text-muted-foreground mb-2">Sales by sub-category</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={mix} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                {mix.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(v: number) => formatINR(v)}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {mix.map((m, i) => (
              <div key={m.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span className="text-muted-foreground">{m.name}</span>
                </div>
                <span className="font-mono font-medium">{formatINR(m.value)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Daily sales line */}
      <Card className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold">Daily Sales — last 30 days</h3>
            <p className="text-xs text-muted-foreground">Net sales and order volume</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={daily} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} axisLine={false} tickLine={false} interval={2} />
            <YAxis yAxisId="left" tickFormatter={(v) => formatINR(v)} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(v: number, name: string) => (name === "sales" ? formatINR(v) : v)}
            />
            <Line yAxisId="left" type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} name="sales" />
            <Line yAxisId="right" type="monotone" dataKey="orders" stroke="hsl(var(--accent))" strokeWidth={2} dot={false} name="orders" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Geography map + state table */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="lg:col-span-3 p-5 bg-mesh">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-semibold">Geography-wide Sales</h3>
              <p className="text-xs text-muted-foreground">Net sales by customer state</p>
            </div>
          </div>
          <IndiaBubbleMap data={geo} />
        </Card>

        <Card className="lg:col-span-2 p-5">
          <h3 className="font-semibold mb-3">Top States</h3>
          <div className="space-y-2.5">
            {geo.slice(0, 10).map((g, i) => {
              const max = geo[0].sales;
              const pct = (g.sales / max) * 100;
              return (
                <div key={g.state}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground w-4">{i + 1}</span>
                      <span className="font-medium">{g.state}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">{g.orders} ord</span>
                      <span className="font-mono font-semibold w-20 text-right">{formatINR(g.sales)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-primary-glow rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* SKU-wide sales */}
      <Card className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-semibold">SKU-wide Sales — Top 10</h3>
            <p className="text-xs text-muted-foreground">Best-selling SKUs by net sales</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={skus} layout="vertical" margin={{ left: 8, right: 8 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => formatINR(v)} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="sku" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
                formatter={(v: number) => formatINR(v)}
              />
              <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>

          <div className="overflow-hidden rounded-lg border border-border">
            <table className="w-full text-xs">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="text-left px-3 py-2 font-semibold">SKU</th>
                  <th className="text-left px-3 py-2 font-semibold">Item</th>
                  <th className="text-right px-3 py-2 font-semibold">Qty</th>
                  <th className="text-right px-3 py-2 font-semibold">Sales</th>
                  <th className="text-right px-3 py-2 font-semibold">Returns</th>
                </tr>
              </thead>
              <tbody>
                {skus.map((s) => (
                  <tr key={s.sku} className="border-t border-border hover:bg-muted/30">
                    <td className="px-3 py-2 font-mono">{s.sku}</td>
                    <td className="px-3 py-2 truncate max-w-[160px]">{s.item}</td>
                    <td className="px-3 py-2 text-right">{s.qty}</td>
                    <td className="px-3 py-2 text-right font-semibold">{formatINR(s.sales)}</td>
                    <td className="px-3 py-2 text-right">
                      <span className={cn(
                        "px-1.5 py-0.5 rounded",
                        s.returns > 2 ? "bg-destructive/10 text-destructive" : "text-muted-foreground",
                      )}>
                        {s.returns}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );
}
