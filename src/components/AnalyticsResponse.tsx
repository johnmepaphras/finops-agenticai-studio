import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { motion } from "framer-motion";
import {
  FileText,
  Table as TableIcon,
  Sparkles,
  Download,
  ChevronDown,
  Database,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";

export type ParsedAnalytics = {
  /** Raw markdown table from analytics_pipe.analytics_result */
  rawTable?: string;
  /** Full markdown report from write_report.analytics_report.report */
  report?: string;
  /** Parsed tabular rows */
  rows: Record<string, string>[];
  headers: string[];
  /** Any other unknown payload nodes – shown as raw JSON for transparency */
  extras: { key: string; value: unknown }[];
  /** Plain text fallback if nothing structured was found */
  fallbackText?: string;
};

/* --------------------------------------------------------------------------
 * Stream parser — handles SSE-style "data: {...}" frames as well as
 * already-aggregated JSON objects, plain strings, etc.
 * ------------------------------------------------------------------------ */
export function parseAnalyticsPayload(raw: unknown): ParsedAnalytics {
  const result: ParsedAnalytics = { rows: [], headers: [], extras: [] };

  const ingestObject = (obj: unknown) => {
    if (!obj || typeof obj !== "object") return;
    const o = obj as Record<string, unknown>;

    // analytics_pipe.analytics_result -> markdown table
    const pipe = o.analytics_pipe as Record<string, unknown> | undefined;
    if (pipe && typeof pipe.analytics_result === "string") {
      result.rawTable = pipe.analytics_result;
    }

    // write_report.analytics_report.report -> markdown report
    const wr = o.write_report as Record<string, unknown> | undefined;
    if (wr && typeof wr === "object") {
      const ar = wr.analytics_report as Record<string, unknown> | undefined;
      if (ar && typeof ar.report === "string") {
        result.report = ar.report;
      } else if (typeof wr.report === "string") {
        result.report = wr.report;
      }
    }

    // Top-level common shapes
    if (typeof o.report === "string" && !result.report) result.report = o.report;
    if (typeof o.analytics_result === "string" && !result.rawTable)
      result.rawTable = o.analytics_result;

    // Anything else we didn't recognise — keep for transparency
    for (const [k, v] of Object.entries(o)) {
      if (["analytics_pipe", "write_report", "report", "analytics_result"].includes(k))
        continue;
      result.extras.push({ key: k, value: v });
    }
  };

  if (typeof raw === "string") {
    const text = raw.trim();
    // SSE-style: split on lines starting with "data:"
    if (text.includes("data:")) {
      const frames = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .filter(Boolean);
      for (const f of frames) {
        try {
          ingestObject(JSON.parse(f));
        } catch {
          // ignore broken frame
        }
      }
    } else {
      // Maybe pure JSON
      try {
        ingestObject(JSON.parse(text));
      } catch {
        result.fallbackText = text;
      }
    }
  } else {
    ingestObject(raw);
  }

  // Build structured rows from rawTable (preferred) or from report's first table
  const tableSource = result.rawTable || extractFirstMarkdownTable(result.report || "");
  if (tableSource) {
    const parsed = parseMarkdownTable(tableSource);
    result.headers = parsed.headers;
    result.rows = parsed.rows;
  }

  return result;
}

function extractFirstMarkdownTable(md: string): string | undefined {
  const lines = md.split(/\r?\n/);
  const start = lines.findIndex((l) => /^\s*\|.*\|\s*$/.test(l));
  if (start < 0) return undefined;
  let end = start;
  while (end < lines.length && /^\s*\|.*\|\s*$/.test(lines[end])) end++;
  return lines.slice(start, end).join("\n");
}

function parseMarkdownTable(md: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = md
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"));
  if (lines.length < 2) return { headers: [], rows: [] };
  const splitRow = (l: string) =>
    l
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
  const headers = splitRow(lines[0]);
  const dataLines = lines.slice(1).filter((l) => !/^\|?\s*[-:| \s]+$/.test(l));
  const rows = dataLines.map((l) => {
    const cells = splitRow(l);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => (row[h] = cells[i] ?? ""));
    return row;
  });
  return { headers, rows };
}

/* --------------------------------------------------------------------------
 * Visual component
 * ------------------------------------------------------------------------ */
export function AnalyticsResponse({ payload }: { payload: unknown }) {
  const parsed = useMemo(() => parseAnalyticsPayload(payload), [payload]);
  const [tab, setTab] = useState<"summary" | "data" | "report">(() =>
    parsed.report ? "summary" : parsed.rows.length ? "data" : "summary",
  );
  const [showRaw, setShowRaw] = useState(false);

  const hasData = parsed.rows.length > 0;
  const hasReport = !!parsed.report;

  // Heuristic: detect numeric columns for KPI / chart
  const numericCols = useMemo(() => detectNumericColumns(parsed.rows, parsed.headers), [parsed]);
  const kpis = useMemo(() => buildKpis(parsed.rows, numericCols), [parsed.rows, numericCols]);
  const chartData = useMemo(
    () => buildChartData(parsed.rows, parsed.headers, numericCols),
    [parsed.rows, parsed.headers, numericCols],
  );

  if (!hasData && !hasReport && parsed.fallbackText) {
    return (
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{parsed.fallbackText}</ReactMarkdown>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border -mx-1 px-1">
        <TabBtn active={tab === "summary"} onClick={() => setTab("summary")} icon={Sparkles}>
          Summary
        </TabBtn>
        {hasData && (
          <TabBtn active={tab === "data"} onClick={() => setTab("data")} icon={TableIcon}>
            Data <span className="ml-1 text-[10px] opacity-70">({parsed.rows.length})</span>
          </TabBtn>
        )}
        {hasReport && (
          <TabBtn active={tab === "report"} onClick={() => setTab("report")} icon={FileText}>
            Full report
          </TabBtn>
        )}
        <div className="ml-auto" />
        <button
          onClick={() => setShowRaw((v) => !v)}
          className="text-[11px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted"
        >
          <Database className="h-3 w-3" /> Raw
          <ChevronDown className={cn("h-3 w-3 transition-transform", showRaw && "rotate-180")} />
        </button>
      </div>

      {/* Summary tab */}
      {tab === "summary" && (
        <motion.div
          key="summary"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {kpis.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {kpis.map((k) => (
                <div
                  key={k.label}
                  className="rounded-lg border border-border bg-background/70 p-3"
                >
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                    {k.label}
                  </div>
                  <div className="text-lg font-display font-semibold mt-1 tabular-nums">
                    {k.value}
                  </div>
                  {k.hint && (
                    <div className="text-[10px] text-muted-foreground mt-0.5">{k.hint}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {chartData && (
            <div className="rounded-xl border border-border bg-background p-3">
              <div className="text-xs font-semibold mb-2 text-muted-foreground">
                {chartData.title}
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData.data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="label"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tick={{ fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  {chartData.series.map((s, i) => (
                    <Bar
                      key={s}
                      dataKey={s}
                      fill={i === 0 ? "hsl(var(--primary))" : "hsl(var(--accent))"}
                      radius={[4, 4, 0, 0]}
                    >
                      {chartData.data.map((_, idx) => (
                        <Cell key={idx} />
                      ))}
                    </Bar>
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {hasReport && (
            <div className="rounded-xl border border-border bg-background/50 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Key insights
                </span>
              </div>
              <ReportMarkdown content={extractInsightsSection(parsed.report!)} compact />
              <button
                onClick={() => setTab("report")}
                className="mt-2 text-xs text-primary hover:underline inline-flex items-center gap-1"
              >
                Read full report <ChevronDown className="h-3 w-3 -rotate-90" />
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Data tab */}
      {tab === "data" && hasData && (
        <motion.div
          key="data"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Showing {parsed.rows.length} row{parsed.rows.length !== 1 && "s"} ·{" "}
              {parsed.headers.length} column{parsed.headers.length !== 1 && "s"}
            </div>
            <button
              onClick={() => downloadCsv(parsed.headers, parsed.rows)}
              className="text-[11px] inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground"
            >
              <Download className="h-3 w-3" /> CSV
            </button>
          </div>
          <div className="rounded-xl border border-border overflow-hidden bg-background">
            <div className="max-h-[420px] overflow-auto scrollbar-thin">
              <table className="w-full text-xs">
                <thead className="bg-muted/60 sticky top-0">
                  <tr>
                    {parsed.headers.map((h) => (
                      <th
                        key={h}
                        className="text-left font-semibold px-3 py-2 whitespace-nowrap text-muted-foreground border-b border-border"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {parsed.rows.map((row, i) => (
                    <tr
                      key={i}
                      className="border-b border-border/60 last:border-0 hover:bg-muted/40 transition-colors"
                    >
                      {parsed.headers.map((h) => {
                        const val = row[h] ?? "";
                        const num = numericCols.includes(h);
                        const cmp = compareCellInRow(row, h, numericCols);
                        return (
                          <td
                            key={h}
                            className={cn(
                              "px-3 py-2 whitespace-nowrap",
                              num && "tabular-nums text-right",
                            )}
                          >
                            <span className="inline-flex items-center gap-1">
                              {cmp === "up" && (
                                <TrendingUp className="h-3 w-3 text-success" />
                              )}
                              {cmp === "down" && (
                                <TrendingDown className="h-3 w-3 text-destructive" />
                              )}
                              {cmp === "eq" && <Minus className="h-3 w-3 text-muted-foreground" />}
                              {val || <span className="text-muted-foreground/50">—</span>}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Report tab */}
      {tab === "report" && hasReport && (
        <motion.div
          key="report"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-background p-5"
        >
          <ReportMarkdown content={parsed.report!} />
        </motion.div>
      )}

      {/* Raw drawer */}
      {showRaw && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="rounded-xl border border-border bg-muted/30 overflow-hidden"
        >
          <div className="px-3 py-2 border-b border-border flex items-center gap-2 text-[11px] text-muted-foreground">
            <AlertCircle className="h-3 w-3" /> Raw API payload
          </div>
          <pre className="text-[10.5px] leading-relaxed p-3 overflow-auto max-h-72 scrollbar-thin">
            {typeof payload === "string" ? payload : JSON.stringify(payload, null, 2)}
          </pre>
        </motion.div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
 * Helpers
 * ------------------------------------------------------------------------ */
function TabBtn({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 -mb-px transition-colors",
        active
          ? "border-primary text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {children}
    </button>
  );
}

function ReportMarkdown({ content, compact }: { content: string; compact?: boolean }) {
  return (
    <div
      className={cn(
        "prose prose-sm dark:prose-invert max-w-none",
        "prose-headings:font-display prose-headings:font-semibold",
        "prose-h1:text-xl prose-h2:text-base prose-h3:text-sm",
        "prose-p:text-sm prose-p:leading-relaxed",
        "prose-li:text-sm prose-li:my-0.5",
        "prose-strong:text-foreground",
        "prose-table:text-xs prose-th:bg-muted/60 prose-th:font-semibold",
        "prose-td:py-1.5 prose-th:py-1.5",
        "prose-hr:border-border",
        compact && "prose-h1:hidden prose-h2:text-sm prose-h2:mt-2",
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

function extractInsightsSection(report: string): string {
  // Try to grab from "Key Business Insights" through "Action Items" or end
  const lower = report.toLowerCase();
  const startMatch = lower.indexOf("## key");
  if (startMatch < 0) {
    // First 600 chars as preview
    return report.split("\n").slice(0, 8).join("\n");
  }
  const endCandidates = ["## action", "---", "## recommend"];
  let end = report.length;
  for (const c of endCandidates) {
    const idx = lower.indexOf(c, startMatch + 10);
    if (idx > 0 && idx < end) end = idx;
  }
  return report.slice(startMatch, end).trim();
}

function detectNumericColumns(rows: Record<string, string>[], headers: string[]): string[] {
  if (!rows.length) return [];
  return headers.filter((h) => {
    const sample = rows.slice(0, 10);
    const numericCount = sample.filter((r) => {
      const v = (r[h] ?? "").replace(/,/g, "").trim();
      return v !== "" && !isNaN(Number(v));
    }).length;
    return numericCount / sample.length > 0.7;
  });
}

function buildKpis(rows: Record<string, string>[], numericCols: string[]) {
  const kpis: { label: string; value: string; hint?: string }[] = [];
  kpis.push({ label: "Records", value: String(rows.length) });
  for (const col of numericCols.slice(0, 3)) {
    const vals = rows
      .map((r) => Number((r[col] ?? "").replace(/,/g, "")))
      .filter((n) => !isNaN(n));
    if (!vals.length) continue;
    const sum = vals.reduce((a, b) => a + b, 0);
    const avg = sum / vals.length;
    kpis.push({
      label: col,
      value: formatNum(avg),
      hint: `avg · sum ${formatNum(sum)}`,
    });
  }
  return kpis;
}

function buildChartData(
  rows: Record<string, string>[],
  headers: string[],
  numericCols: string[],
) {
  if (rows.length === 0 || numericCols.length === 0) return null;
  const labelCol = headers.find((h) => !numericCols.includes(h));
  if (!labelCol) return null;
  const series = numericCols.slice(0, 2);
  const data = rows.slice(0, 12).map((r, i) => {
    const labelRaw = r[labelCol] ?? `#${i + 1}`;
    const label = labelRaw.length > 14 ? "…" + labelRaw.slice(-10) : labelRaw;
    const obj: Record<string, string | number> = { label };
    for (const s of series) {
      obj[s] = Number((r[s] ?? "").replace(/,/g, "")) || 0;
    }
    return obj;
  });
  return {
    title: `${series.join(" vs ")} by ${labelCol}`,
    data,
    series,
  };
}

function compareCellInRow(
  row: Record<string, string>,
  col: string,
  numericCols: string[],
): "up" | "down" | "eq" | null {
  if (numericCols.length < 2 || !numericCols.includes(col)) return null;
  // Convention: compare last two numeric cols (e.g. Final vs Actual)
  const [a, b] = numericCols.slice(-2);
  if (col !== b) return null; // only annotate the "final" column
  const av = Number((row[a] ?? "").replace(/,/g, ""));
  const bv = Number((row[b] ?? "").replace(/,/g, ""));
  if (isNaN(av) || isNaN(bv)) return null;
  if (bv > av) return "up";
  if (bv < av) return "down";
  return "eq";
}

function formatNum(n: number): string {
  if (Math.abs(n) >= 1_00_00_000) return (n / 1_00_00_000).toFixed(2) + " Cr";
  if (Math.abs(n) >= 1_00_000) return (n / 1_00_000).toFixed(2) + " L";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function downloadCsv(headers: string[], rows: Record<string, string>[]) {
  const esc = (s: string) =>
    /[\",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  const csv = [
    headers.map(esc).join(","),
    ...rows.map((r) => headers.map((h) => esc(r[h] ?? "")).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `analytics_${Date.now()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
