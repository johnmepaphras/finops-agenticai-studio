import { Card } from "@/components/ui/card";
import { kpis, revenueTrend, channelMix, topSkus } from "@/data/mockData";
import { ArrowDown, ArrowUp, MoreHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";

export default function Overview() {
  return (
    <div className="p-4 lg:p-8 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Real-time pulse across CRM, WMS and HSN — last sync <span className="text-foreground font-medium">2 minutes ago</span>
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">Last 30 days</Button>
          <Button size="sm" className="gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Ask AI about this
          </Button>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <span className="text-xs text-muted-foreground font-medium">{k.label}</span>
              <button className="text-muted-foreground hover:text-foreground"><MoreHorizontal className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 font-display text-3xl font-semibold tracking-tight">{k.value}</div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded",
                  k.trend === "up" ? "text-success bg-success/10" : "text-destructive bg-destructive/10",
                )}
              >
                {k.trend === "up" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                {k.delta}
              </span>
              <span className="text-xs text-muted-foreground">{k.sub}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue trend */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-semibold">Revenue & settlement</h3>
              <p className="text-xs text-muted-foreground">Daily, ₹ in lakhs · last 21 days</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Revenue</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> Settled</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={revenueTrend} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="set" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#rev)" />
              <Area type="monotone" dataKey="settled" stroke="hsl(var(--accent))" strokeWidth={2.5} fill="url(#set)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Channel mix */}
        <Card className="p-5">
          <div className="mb-4">
            <h3 className="font-display text-lg font-semibold">Channel mix</h3>
            <p className="text-xs text-muted-foreground">Share of net revenue · MTD</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={channelMix} dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={2}>
                {channelMix.map((c) => (
                  <Cell key={c.name} fill={c.color} stroke="hsl(var(--card))" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1.5">
            {channelMix.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} />
                  {c.name}
                </span>
                <span className="font-mono font-medium">{c.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top SKUs */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-semibold">Top SKUs by revenue</h3>
            <p className="text-xs text-muted-foreground">April · all channels · reconciled</p>
          </div>
          <Button variant="outline" size="sm">Export</Button>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="py-2.5 pr-4 font-semibold">SKU</th>
                <th className="py-2.5 pr-4 font-semibold">Product</th>
                <th className="py-2.5 pr-4 font-semibold text-right">Units</th>
                <th className="py-2.5 pr-4 font-semibold text-right">Revenue</th>
                <th className="py-2.5 pr-4 font-semibold text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topSkus.map((s) => (
                <tr key={s.sku} className="hover:bg-muted/30">
                  <td className="py-3 pr-4 font-mono text-xs">{s.sku}</td>
                  <td className="py-3 pr-4 font-medium">{s.name}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{s.units.toLocaleString()}</td>
                  <td className="py-3 pr-4 text-right tabular-nums font-semibold">{s.revenue}</td>
                  <td className="py-3 pr-4 text-right">
                    <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-success/10 text-success font-semibold">
                      {s.margin}
                    </span>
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
