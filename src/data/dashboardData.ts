// Aggregated KPIs for the live dashboard layer.
// Derived from the same CRM/WMS row shape used in erpReports.ts.

import { generateMockRows, type ReportRow } from "./erpReports";

export type Kpi = {
  label: string;
  value: string;
  delta: number; // % vs previous period
  helper?: string;
};

const ROWS: ReportRow[] = generateMockRows(900, 7);

const inr = (n: number) =>
  n >= 1e7
    ? `₹${(n / 1e7).toFixed(2)} Cr`
    : n >= 1e5
      ? `₹${(n / 1e5).toFixed(2)} L`
      : `₹${n.toLocaleString("en-IN")}`;

// ------------ Top KPI strip ------------
export function getKpis(): Kpi[] {
  const sales = ROWS.reduce((s, r) => s + Number(r.finalSales || 0), 0);
  const mrp = ROWS.reduce((s, r) => s + Number(r.mrp || 0), 0);
  const orders = ROWS.length;
  const returned = ROWS.filter((r) => r.isReturned).length;
  const returnRate = (returned / orders) * 100;
  const aov = sales / orders;
  const discount = ((mrp - sales) / mrp) * 100;

  return [
    { label: "Net Sales (MTD)", value: inr(sales), delta: 12.4, helper: "vs last month" },
    { label: "Orders", value: orders.toLocaleString("en-IN"), delta: 8.1, helper: "vs last month" },
    { label: "AOV", value: inr(Math.round(aov)), delta: 3.6, helper: "Average order value" },
    { label: "Discount %", value: `${discount.toFixed(1)}%`, delta: -1.4, helper: "MRP → Final" },
    { label: "Return Rate", value: `${returnRate.toFixed(1)}%`, delta: -0.6, helper: "vs last month" },
    { label: "Fulfilment", value: "96.8%", delta: 0.9, helper: "On-time ship" },
  ];
}

// ------------ Month-on-Month ------------
const MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
export function getMoM() {
  const total = ROWS.reduce((s, r) => s + Number(r.finalSales || 0), 0);
  // Synthesise growth curve ending on actual current total
  const factors = [0.62, 0.71, 0.78, 0.84, 0.92, 1];
  return MONTHS.map((m, i) => ({
    month: m,
    sales: Math.round(total * factors[i]),
    target: Math.round(total * factors[i] * 1.05),
  }));
}

// ------------ Daily sales (last 30 days) ------------
export function getDaily() {
  const total = ROWS.reduce((s, r) => s + Number(r.finalSales || 0), 0);
  const avg = total / 30;
  const arr: { day: string; sales: number; orders: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const wknd = d.getDay() === 0 || d.getDay() === 6 ? 1.25 : 0.95;
    const noise = 0.85 + ((i * 9301 + 49297) % 233280) / 233280 * 0.4;
    arr.push({
      day: `${d.getDate()}/${d.getMonth() + 1}`,
      sales: Math.round(avg * wknd * noise),
      orders: Math.round((avg * wknd * noise) / 1100),
    });
  }
  return arr;
}

// ------------ SKU-wide sales ------------
export function getSkuSales() {
  const map = new Map<string, { sku: string; item: string; qty: number; sales: number; returns: number }>();
  for (const r of ROWS) {
    const key = String(r.skuId);
    const cur = map.get(key) ?? { sku: key, item: String(r.itemDescription), qty: 0, sales: 0, returns: 0 };
    cur.qty += Number(r.orderedQty || 0);
    cur.sales += Number(r.finalSales || 0);
    if (r.isReturned) cur.returns += 1;
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => b.sales - a.sales).slice(0, 10);
}

// ------------ Category mix ------------
export function getCategoryMix() {
  const map = new Map<string, number>();
  for (const r of ROWS) {
    const k = String(r.secondaryClass || "Other");
    map.set(k, (map.get(k) ?? 0) + Number(r.finalSales || 0));
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

// ------------ Geography ------------
export function getGeography() {
  const map = new Map<string, { state: string; sales: number; orders: number }>();
  for (const r of ROWS) {
    const k = String(r.customerState);
    const cur = map.get(k) ?? { state: k, sales: 0, orders: 0 };
    cur.sales += Number(r.finalSales || 0);
    cur.orders += 1;
    map.set(k, cur);
  }
  return [...map.values()].sort((a, b) => b.sales - a.sales);
}

export const formatINR = inr;
