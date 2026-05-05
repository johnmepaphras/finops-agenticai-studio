// CRM <> Payment Gateway reconciliation engine.
// CRM rows come from the same shape as the Urbanic CRM export
// (Order Number, Payment Mode, Final Sales, Order Time...).
// PG rows are a synthetic Payment Gateway settlement report
// (Juspay-style) keyed on Order Number.

import { generateMockRows, type ReportRow } from "./erpReports";

export type PgRow = {
  pgTxnId: string;
  orderNumber: string;
  gateway: "Juspay" | "Razorpay" | "PayU" | "COD-Partner";
  grossAmount: number;
  fee: number;
  gst: number;
  netSettled: number;
  settlementDate: string;
  utr: string;
  status: "SUCCESS" | "REFUND" | "CHARGEBACK";
};

export type ReconStatus =
  | "matched"
  | "amount_mismatch"
  | "missing_in_pg"
  | "missing_in_crm"
  | "duplicate_pg"
  | "refund";

export type ReconRow = {
  orderNumber: string;
  orderTime?: string;
  paymentMode?: string;
  customerState?: string;
  crmAmount: number | null;
  pgAmount: number | null;
  fee: number | null;
  netSettled: number | null;
  variance: number;
  gateway?: string;
  utr?: string;
  pgTxnId?: string;
  settlementDate?: string;
  status: ReconStatus;
  reason: string;
};

// COD orders settle through the courier/3PL, not the online Payment Gateway,
// so they are excluded from PG reconciliation entirely.
const CRM_ROWS = generateMockRows(120, 11).filter(
  (r) => String(r.paymentMode).toUpperCase() !== "COD",
);

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const GATEWAYS: Record<string, PgRow["gateway"]> = {
  Juspay: "Juspay",
  Wallet: "Razorpay",
  COD: "COD-Partner",
};

function buildPg(crm: ReportRow[]): PgRow[] {
  const r = rng(99);
  const pg: PgRow[] = [];
  crm.forEach((row, i) => {
    const drop = r();
    // 8% of CRM orders missing in PG settlement (real-world delay/fail)
    if (drop < 0.08) return;

    const gross = Number(row.finalSales);
    const gateway = GATEWAYS[String(row.paymentMode)] ?? "Juspay";

    // PG amount drift — fees, partial captures, deductions
    let pgGross = gross;
    const variance = r();
    if (variance < 0.06) pgGross = gross - Math.round(5 + r() * 40); // short
    else if (variance < 0.09) pgGross = gross + Math.round(2 + r() * 15); // over-credit

    const feeRate = gateway === "COD-Partner" ? 0.018 : 0.022;
    const fee = Math.round(pgGross * feeRate);
    const gst = Math.round(fee * 0.18);
    const netSettled = pgGross - fee - gst;

    const settleOffset = 1 + Math.floor(r() * 3);
    const d = new Date(2026, 3, 28 + (i % 3));
    d.setDate(d.getDate() + settleOffset);

    pg.push({
      pgTxnId: `PG${gateway.slice(0, 2).toUpperCase()}${1000000 + i}`,
      orderNumber: String(row.orderNumber),
      gateway,
      grossAmount: pgGross,
      fee,
      gst,
      netSettled,
      settlementDate: d.toISOString().slice(0, 10),
      utr: `UTR${Math.floor(r() * 1e10)}`,
      status: r() < 0.04 ? "REFUND" : "SUCCESS",
    });

    // 2% duplicate settlement entries
    if (r() < 0.02) {
      pg.push({
        ...pg[pg.length - 1],
        pgTxnId: `PG-DUP${i}`,
      });
    }
  });

  // Inject a few "missing in CRM" PG rows (orphans)
  for (let k = 0; k < 4; k++) {
    pg.push({
      pgTxnId: `PGORPHAN${k}`,
      orderNumber: `S0112602022999${String(k).padStart(4, "0")}`,
      gateway: "Juspay",
      grossAmount: 500 + Math.round(r() * 2000),
      fee: 12,
      gst: 2,
      netSettled: 486,
      settlementDate: "2026-04-30",
      utr: `UTR${Math.floor(r() * 1e10)}`,
      status: "SUCCESS",
    });
  }
  return pg;
}

const PG_ROWS: PgRow[] = buildPg(CRM_ROWS);

export function reconcile(): ReconRow[] {
  const pgByOrder = new Map<string, PgRow[]>();
  for (const p of PG_ROWS) {
    const arr = pgByOrder.get(p.orderNumber) ?? [];
    arr.push(p);
    pgByOrder.set(p.orderNumber, arr);
  }

  const rows: ReconRow[] = [];
  const matchedOrders = new Set<string>();

  for (const c of CRM_ROWS) {
    const order = String(c.orderNumber);
    const crmAmount = Number(c.finalSales);
    const pg = pgByOrder.get(order);

    if (!pg || pg.length === 0) {
      rows.push({
        orderNumber: order,
        orderTime: String(c.orderTime),
        paymentMode: String(c.paymentMode),
        customerState: String(c.customerState),
        crmAmount,
        pgAmount: null,
        fee: null,
        netSettled: null,
        variance: -crmAmount,
        status: "missing_in_pg",
        reason: "No settlement entry found in Payment Gateway report",
      });
      continue;
    }

    matchedOrders.add(order);
    const primary = pg[0];

    if (pg.length > 1) {
      rows.push({
        orderNumber: order,
        orderTime: String(c.orderTime),
        paymentMode: String(c.paymentMode),
        customerState: String(c.customerState),
        crmAmount,
        pgAmount: pg.reduce((s, p) => s + p.grossAmount, 0),
        fee: pg.reduce((s, p) => s + p.fee, 0),
        netSettled: pg.reduce((s, p) => s + p.netSettled, 0),
        variance: pg.reduce((s, p) => s + p.grossAmount, 0) - crmAmount,
        gateway: primary.gateway,
        utr: primary.utr,
        pgTxnId: pg.map((p) => p.pgTxnId).join(", "),
        settlementDate: primary.settlementDate,
        status: "duplicate_pg",
        reason: `Duplicate PG entries (${pg.length}) for the same Order ID`,
      });
      continue;
    }

    if (primary.status === "REFUND") {
      rows.push({
        orderNumber: order,
        orderTime: String(c.orderTime),
        paymentMode: String(c.paymentMode),
        customerState: String(c.customerState),
        crmAmount,
        pgAmount: primary.grossAmount,
        fee: primary.fee,
        netSettled: primary.netSettled,
        variance: -crmAmount,
        gateway: primary.gateway,
        utr: primary.utr,
        pgTxnId: primary.pgTxnId,
        settlementDate: primary.settlementDate,
        status: "refund",
        reason: "PG entry marked REFUND — order paid out and reversed",
      });
      continue;
    }

    const variance = primary.grossAmount - crmAmount;
    if (Math.abs(variance) > 0) {
      rows.push({
        orderNumber: order,
        orderTime: String(c.orderTime),
        paymentMode: String(c.paymentMode),
        customerState: String(c.customerState),
        crmAmount,
        pgAmount: primary.grossAmount,
        fee: primary.fee,
        netSettled: primary.netSettled,
        variance,
        gateway: primary.gateway,
        utr: primary.utr,
        pgTxnId: primary.pgTxnId,
        settlementDate: primary.settlementDate,
        status: "amount_mismatch",
        reason:
          variance < 0
            ? `Short credit of ₹${Math.abs(variance)} vs CRM`
            : `Over credit of ₹${variance} vs CRM`,
      });
      continue;
    }

    rows.push({
      orderNumber: order,
      orderTime: String(c.orderTime),
      paymentMode: String(c.paymentMode),
      customerState: String(c.customerState),
      crmAmount,
      pgAmount: primary.grossAmount,
      fee: primary.fee,
      netSettled: primary.netSettled,
      variance: 0,
      gateway: primary.gateway,
      utr: primary.utr,
      pgTxnId: primary.pgTxnId,
      settlementDate: primary.settlementDate,
      status: "matched",
      reason: "CRM ↔ PG amounts agree",
    });
  }

  // Orphan PG rows (missing in CRM)
  for (const [order, entries] of pgByOrder) {
    if (matchedOrders.has(order)) continue;
    const p = entries[0];
    rows.push({
      orderNumber: order,
      crmAmount: null,
      pgAmount: p.grossAmount,
      fee: p.fee,
      netSettled: p.netSettled,
      variance: p.grossAmount,
      gateway: p.gateway,
      utr: p.utr,
      pgTxnId: p.pgTxnId,
      settlementDate: p.settlementDate,
      status: "missing_in_crm",
      reason: "PG settlement received for an Order ID not present in CRM",
    });
  }

  return rows;
}

export function getReconSummary(rows: ReconRow[]) {
  const by = (s: ReconStatus) => rows.filter((r) => r.status === s);
  const sum = (arr: ReconRow[], k: keyof ReconRow) =>
    arr.reduce((s, r) => s + (Number(r[k]) || 0), 0);

  const crmTotal = sum(rows, "crmAmount");
  const pgTotal = sum(rows, "pgAmount");
  const matched = by("matched");
  const exceptions = rows.filter((r) => r.status !== "matched");

  return {
    crmTotal,
    pgTotal,
    netSettled: sum(rows, "netSettled"),
    feeTotal: sum(rows, "fee"),
    variance: pgTotal - crmTotal,
    matchRate: (matched.length / rows.length) * 100,
    counts: {
      total: rows.length,
      matched: matched.length,
      amount_mismatch: by("amount_mismatch").length,
      missing_in_pg: by("missing_in_pg").length,
      missing_in_crm: by("missing_in_crm").length,
      duplicate_pg: by("duplicate_pg").length,
      refund: by("refund").length,
      exceptions: exceptions.length,
    },
  };
}
