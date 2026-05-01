import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Download,
  Search,
  Plus,
  Columns3,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  TrendingUp,
  TrendingDown,
  X,
  FileSpreadsheet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  REPORTS,
  ALL_COLUMNS,
  generateMockRows,
  type ReportColumn,
  type ReportRow,
} from "@/data/erpReports";

type SortDir = "asc" | "desc" | null;

const formatCell = (val: unknown, type: ReportColumn["type"]): string => {
  if (val === null || val === undefined || val === "") return "—";
  switch (type) {
    case "currency":
      return "₹" + Number(val).toLocaleString("en-IN", { maximumFractionDigits: 0 });
    case "percent":
      return Number(val).toFixed(1) + "%";
    case "number":
      return Number(val).toLocaleString("en-IN", { maximumFractionDigits: 3 });
    default:
      return String(val);
  }
};

const formatNum = (n: number): string => {
  if (Math.abs(n) >= 1_00_00_000) return "₹" + (n / 1_00_00_000).toFixed(2) + " Cr";
  if (Math.abs(n) >= 1_00_000) return "₹" + (n / 1_00_000).toFixed(2) + " L";
  if (Math.abs(n) >= 1_000) return "₹" + (n / 1_000).toFixed(1) + "k";
  return "₹" + n.toLocaleString("en-IN");
};

export default function Reports() {
  const [reportId, setReportId] = useState(REPORTS[0].id);
  const report = useMemo(() => REPORTS.find((r) => r.id === reportId)!, [reportId]);

  // Visible column keys — initialised from report's defaults, persisted per report
  const [visibleByReport, setVisibleByReport] = useState<Record<string, Set<string>>>(() => {
    const out: Record<string, Set<string>> = {};
    for (const r of REPORTS) {
      out[r.id] = new Set(r.columns.filter((c) => c.defaultVisible).map((c) => c.key));
    }
    return out;
  });
  const visible = visibleByReport[reportId];
  const setVisible = (next: Set<string>) =>
    setVisibleByReport((prev) => ({ ...prev, [reportId]: next }));

  const [search, setSearch] = useState("");
  const [stateFilter, setStateFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [sort, setSort] = useState<{ key: string; dir: SortDir }>({ key: "", dir: null });

  // Mock data — generated once
  const allRows = useMemo(() => generateMockRows(80, 7), []);

  // Filter
  const filteredRows = useMemo(() => {
    let rows = allRows;
    if (reportId === "sales-returns") {
      // include both returned and non-returned but bias visualization
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter((r) =>
        Object.values(r).some((v) => String(v).toLowerCase().includes(q)),
      );
    }
    if (stateFilter !== "all") rows = rows.filter((r) => r.customerState === stateFilter);
    if (paymentFilter !== "all") rows = rows.filter((r) => r.paymentMode === paymentFilter);
    if (sort.key && sort.dir) {
      const dir = sort.dir === "asc" ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }
    return rows;
  }, [allRows, search, stateFilter, paymentFilter, sort, reportId]);

  // KPIs (computed from filtered rows)
  const kpis = useMemo(() => {
    const totalSales = filteredRows.reduce((s, r) => s + Number(r.finalSales || 0), 0);
    const totalMrp = filteredRows.reduce((s, r) => s + Number(r.mrp || 0), 0);
    const variance = totalSales - totalMrp;
    const returned = filteredRows.filter((r) => r.isReturned).length;
    const returnRate = filteredRows.length ? (returned / filteredRows.length) * 100 : 0;
    return {
      orders: filteredRows.length,
      totalSales,
      totalMrp,
      variance,
      variancePct: totalMrp ? (variance / totalMrp) * 100 : 0,
      returned,
      returnRate,
      avgOrder: filteredRows.length ? totalSales / filteredRows.length : 0,
    };
  }, [filteredRows]);

  const visibleCols = report.columns.filter((c) => visible.has(c.key));

  const toggleSort = (key: string) => {
    setSort((cur) => {
      if (cur.key !== key) return { key, dir: "asc" };
      if (cur.dir === "asc") return { key, dir: "desc" };
      return { key: "", dir: null };
    });
  };

  const exportCsv = () => {
    const header = visibleCols.map((c) => `"${c.label}"`).join(",");
    const lines = filteredRows.map((r) =>
      visibleCols
        .map((c) => {
          const v = r[c.key];
          const s = v === null || v === undefined ? "" : String(v);
          return `"${s.replace(/"/g, '""')}"`;
        })
        .join(","),
    );
    const csv = [header, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.id}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const states = useMemo(
    () => Array.from(new Set(allRows.map((r) => String(r.customerState)))).sort(),
    [allRows],
  );

  return (
    <div className="p-4 lg:p-8 space-y-5 max-w-[1700px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">
            <span>Reports</span>
            <span>·</span>
            <span>{report.category}</span>
          </div>
          <h1 className="font-display text-2xl font-semibold mt-1">{report.name}</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{report.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> Apr 30, 2026
          </Button>
          <Button size="sm" className="gap-1.5" onClick={exportCsv}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" /> New
          </Button>
        </div>
      </div>

      {/* Report tabs */}
      <div className="flex flex-wrap gap-1 border-b border-border">
        {REPORTS.map((r) => (
          <button
            key={r.id}
            onClick={() => setReportId(r.id)}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors",
              r.id === reportId
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {r.name}
          </button>
        ))}
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Kpi label="Orders" value={kpis.orders.toLocaleString()} />
        <Kpi label="Total Sales" value={formatNum(kpis.totalSales)} sub={`Avg ${formatNum(kpis.avgOrder)}`} />
        <Kpi
          label="Variance vs MRP"
          value={formatNum(kpis.variance)}
          sub={`${kpis.variancePct.toFixed(1)}%`}
          tone={kpis.variance >= 0 ? "up" : "down"}
        />
        <Kpi
          label="Return Rate"
          value={kpis.returnRate.toFixed(1) + "%"}
          sub={`${kpis.returned} returned`}
          tone={kpis.returnRate > 15 ? "down" : "up"}
        />
      </div>

      {/* Toolbar */}
      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search orders, SKUs, items…"
              className="pl-9 h-9"
            />
          </div>

          <Select value={stateFilter} onValueChange={setStateFilter}>
            <SelectTrigger className="h-9 w-[160px]">
              <SelectValue placeholder="State" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All states</SelectItem>
              {states.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={paymentFilter} onValueChange={setPaymentFilter}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="Payment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payments</SelectItem>
              <SelectItem value="COD">COD</SelectItem>
              <SelectItem value="Juspay">Juspay</SelectItem>
              <SelectItem value="Wallet">Wallet</SelectItem>
            </SelectContent>
          </Select>

          <div className="ml-auto flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5 h-9">
                  <Columns3 className="h-3.5 w-3.5" /> Columns
                  <span className="ml-1 text-[10px] font-semibold bg-muted px-1.5 py-0.5 rounded">
                    {visible.size}/{report.columns.length}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-[340px] p-0">
                <ColumnPicker
                  columns={report.columns}
                  visible={visible}
                  onChange={setVisible}
                  onReset={() =>
                    setVisible(
                      new Set(report.columns.filter((c) => c.defaultVisible).map((c) => c.key)),
                    )
                  }
                />
              </PopoverContent>
            </Popover>
            <Button variant="outline" size="sm" className="gap-1.5 h-9">
              <Filter className="h-3.5 w-3.5" /> Saved views
            </Button>
          </div>
        </div>

        {/* Active filter chips */}
        {(stateFilter !== "all" || paymentFilter !== "all" || search) && (
          <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-border">
            {search && (
              <Chip onRemove={() => setSearch("")}>Search: {search}</Chip>
            )}
            {stateFilter !== "all" && (
              <Chip onRemove={() => setStateFilter("all")}>State: {stateFilter}</Chip>
            )}
            {paymentFilter !== "all" && (
              <Chip onRemove={() => setPaymentFilter("all")}>Payment: {paymentFilter}</Chip>
            )}
          </div>
        )}
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="px-4 py-2.5 border-b border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            Showing <span className="text-foreground font-semibold">{filteredRows.length}</span>{" "}
            rows · {visibleCols.length} columns
          </span>
          <span className="text-muted-foreground">
            Sources:{" "}
            <span className="text-foreground font-semibold">
              {Array.from(new Set(visibleCols.map((c) => c.source))).join(" + ")}
            </span>
          </span>
        </div>
        <div className="overflow-auto max-h-[560px] scrollbar-thin">
          <table className="w-full text-xs">
            <thead className="bg-muted/60 sticky top-0 z-10">
              <tr>
                {visibleCols.map((c) => (
                  <th
                    key={c.key}
                    onClick={() => toggleSort(c.key)}
                    className={cn(
                      "px-3 py-2.5 font-semibold text-muted-foreground border-b border-border whitespace-nowrap cursor-pointer hover:text-foreground select-none",
                      c.align === "right" ? "text-right" : "text-left",
                    )}
                  >
                    <span className="inline-flex items-center gap-1">
                      {c.label}
                      {sort.key === c.key && sort.dir === "asc" && <ArrowUp className="h-3 w-3" />}
                      {sort.key === c.key && sort.dir === "desc" && (
                        <ArrowDown className="h-3 w-3" />
                      )}
                      {sort.key !== c.key && (
                        <ArrowUpDown className="h-3 w-3 opacity-30" />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-colors"
                >
                  {visibleCols.map((c) => (
                    <td
                      key={c.key}
                      className={cn(
                        "px-3 py-2 whitespace-nowrap",
                        c.align === "right" && "text-right tabular-nums",
                      )}
                    >
                      <Cell row={row} col={c} />
                    </td>
                  ))}
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan={visibleCols.length}
                    className="text-center text-muted-foreground py-12 text-sm"
                  >
                    No rows match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ---------- bits ---------- */

function Kpi({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "up" | "down";
}) {
  return (
    <Card className="p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
        {label}
      </div>
      <div className="text-xl font-display font-semibold mt-1 tabular-nums flex items-center gap-1.5">
        {value}
        {tone === "up" && <TrendingUp className="h-4 w-4 text-success" />}
        {tone === "down" && <TrendingDown className="h-4 w-4 text-destructive" />}
      </div>
      {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
    </Card>
  );
}

function Chip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] bg-muted px-2 py-1 rounded-md">
      {children}
      <button onClick={onRemove} className="hover:text-destructive">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function Cell({ row, col }: { row: ReportRow; col: ReportColumn }) {
  const val = row[col.key];

  if (col.key === "isReturned") {
    return val ? (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-destructive/10 text-destructive">
        Returned
      </span>
    ) : (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-success/10 text-success">
        Delivered
      </span>
    );
  }

  if (col.key === "paymentMode") {
    const map: Record<string, string> = {
      COD: "bg-warning/15 text-warning-foreground",
      Juspay: "bg-info/15 text-info",
      Wallet: "bg-accent/20 text-accent-foreground",
    };
    return (
      <span
        className={cn(
          "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold",
          map[String(val)] || "bg-muted text-foreground",
        )}
      >
        {String(val)}
      </span>
    );
  }

  if (col.key === "salesVariance" || col.key === "variancePct") {
    const n = Number(val);
    const positive = n > 0;
    const negative = n < 0;
    return (
      <span
        className={cn(
          "inline-flex items-center gap-0.5 tabular-nums",
          positive && "text-destructive",
          negative && "text-success",
        )}
      >
        {positive && <TrendingUp className="h-3 w-3" />}
        {negative && <TrendingDown className="h-3 w-3" />}
        {formatCell(val, col.type)}
      </span>
    );
  }

  if (col.key === "discountPct") {
    const n = Number(val);
    const intensity = Math.min(100, Math.round(n));
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="w-10 h-1 bg-muted rounded-full overflow-hidden inline-block">
          <span
            className="h-full block bg-primary"
            style={{ width: `${intensity}%` }}
          />
        </span>
        {n.toFixed(1)}%
      </span>
    );
  }

  return <span>{formatCell(val, col.type)}</span>;
}

function ColumnPicker({
  columns,
  visible,
  onChange,
  onReset,
}: {
  columns: ReportColumn[];
  visible: Set<string>;
  onChange: (next: Set<string>) => void;
  onReset: () => void;
}) {
  const groups = useMemo(() => {
    const map = new Map<string, ReportColumn[]>();
    for (const c of columns) {
      if (!map.has(c.group)) map.set(c.group, []);
      map.get(c.group)!.push(c);
    }
    return Array.from(map.entries());
  }, [columns]);

  const toggle = (key: string) => {
    const next = new Set(visible);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange(next);
  };

  return (
    <div>
      <div className="px-3 py-2.5 border-b border-border flex items-center justify-between">
        <div className="text-xs font-semibold">Choose columns</div>
        <button
          onClick={onReset}
          className="text-[11px] text-primary hover:underline"
        >
          Reset
        </button>
      </div>
      <div className="max-h-[360px] overflow-auto scrollbar-thin">
        {groups.map(([group, cols]) => (
          <div key={group} className="px-3 py-2 border-b border-border/60 last:border-0">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">
              {group}
            </div>
            <div className="space-y-1">
              {cols.map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 text-xs py-1 px-1 rounded hover:bg-muted cursor-pointer"
                >
                  <Checkbox
                    checked={visible.has(c.key)}
                    onCheckedChange={() => toggle(c.key)}
                  />
                  <span className="flex-1">{c.label}</span>
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground">
                    {c.source}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
