// Mock dataset for the FinOps prototype.
// Inspired by Urbanic's CRM (orders/customers), WMS (warehouse) and HSN (tax) data.

export const dataSources = [
  {
    id: "crm",
    name: "CRM — Order Management",
    type: "Salesforce Commerce Cloud",
    status: "healthy" as const,
    lastSync: "2 min ago",
    records: 1284506,
    dailyVolume: 18420,
    schema: ["order_id", "customer_id", "sku", "qty", "gross_amount", "discount", "channel", "created_at"],
  },
  {
    id: "wms",
    name: "WMS — Warehouse Operations",
    type: "Unicommerce WMS",
    status: "healthy" as const,
    lastSync: "5 min ago",
    records: 987232,
    dailyVolume: 17980,
    schema: ["shipment_id", "order_id", "sku", "warehouse", "courier", "weight", "lm_cost", "shipped_at"],
  },
  {
    id: "hsn",
    name: "HSN — Tax & Classification",
    type: "GST Network Feed",
    status: "syncing" as const,
    lastSync: "12 min ago",
    records: 14820,
    dailyVolume: 240,
    schema: ["sku", "hsn_code", "gst_slab", "cess", "category", "effective_from"],
  },
];

export const kpis = [
  { label: "Net Revenue (MTD)", value: "₹14.82 Cr", delta: "+12.4%", trend: "up" as const, sub: "vs ₹13.18 Cr last month" },
  { label: "Settled Amount", value: "₹11.96 Cr", delta: "+8.1%", trend: "up" as const, sub: "80.7% settlement rate" },
  { label: "Open Exceptions", value: "247", delta: "-18", trend: "down" as const, sub: "₹38.4 L unreconciled" },
  { label: "COD Collected", value: "₹4.12 Cr", delta: "+3.7%", trend: "up" as const, sub: "92.1% collection rate" },
];

export const revenueTrend = [
  { day: "Apr 01", revenue: 42, settled: 35 },
  { day: "Apr 03", revenue: 48, settled: 40 },
  { day: "Apr 05", revenue: 51, settled: 43 },
  { day: "Apr 07", revenue: 47, settled: 41 },
  { day: "Apr 09", revenue: 56, settled: 47 },
  { day: "Apr 11", revenue: 62, settled: 52 },
  { day: "Apr 13", revenue: 58, settled: 49 },
  { day: "Apr 15", revenue: 65, settled: 55 },
  { day: "Apr 17", revenue: 71, settled: 60 },
  { day: "Apr 19", revenue: 68, settled: 58 },
  { day: "Apr 21", revenue: 74, settled: 62 },
];

export const channelMix = [
  { name: "Urbanic App", value: 48, color: "hsl(340 55% 22%)" },
  { name: "Web Direct", value: 24, color: "hsl(340 45% 38%)" },
  { name: "Myntra", value: 14, color: "hsl(68 70% 50%)" },
  { name: "Ajio", value: 9, color: "hsl(38 90% 55%)" },
  { name: "Other", value: 5, color: "hsl(340 15% 70%)" },
];

export const topSkus = [
  { sku: "URB-DRS-2417", name: "Floral Wrap Midi Dress", units: 4820, revenue: "₹62.6 L", margin: "42%" },
  { sku: "URB-TOP-1188", name: "Linen Crop Shirt", units: 3942, revenue: "₹39.4 L", margin: "48%" },
  { sku: "URB-JNS-9021", name: "High-Rise Wide-Leg Jeans", units: 3104, revenue: "₹46.5 L", margin: "37%" },
  { sku: "URB-SET-5577", name: "Co-ord Linen Set", units: 2870, revenue: "₹57.4 L", margin: "44%" },
  { sku: "URB-ACC-3310", name: "Oversized Sunglasses", units: 2655, revenue: "₹13.2 L", margin: "61%" },
];

export const reconciliations = [
  { id: "PG-2410-0142", type: "Payment Gateway", source: "Razorpay", expected: "₹4,82,140", received: "₹4,76,520", variance: "-₹5,620", status: "exception" as const, age: "2d" },
  { id: "COD-2410-0987", type: "COD Collection", source: "Delhivery", expected: "₹1,24,800", received: "₹1,24,800", variance: "₹0", status: "matched" as const, age: "1d" },
  { id: "LM-2410-0331", type: "Last-Mile Cost", source: "Bluedart", expected: "₹38,420", received: "₹41,210", variance: "+₹2,790", status: "exception" as const, age: "3d" },
  { id: "PG-2410-0144", type: "Payment Gateway", source: "PayU", expected: "₹2,18,900", received: "₹2,18,900", variance: "₹0", status: "matched" as const, age: "1d" },
  { id: "COD-2410-0991", type: "COD Collection", source: "Ecom Express", expected: "₹86,420", received: "₹84,100", variance: "-₹2,320", status: "review" as const, age: "1d" },
  { id: "LM-2410-0340", type: "Last-Mile Cost", source: "Shadowfax", expected: "₹52,840", received: "₹52,840", variance: "₹0", status: "matched" as const, age: "0d" },
  { id: "PG-2410-0148", type: "Payment Gateway", source: "Cashfree", expected: "₹3,42,180", received: "₹3,38,400", variance: "-₹3,780", status: "exception" as const, age: "4d" },
];

export const reportTemplates = [
  { id: "r1", name: "Daily Sales Summary", category: "Sales", lastRun: "Today, 6:00 AM", schedule: "Daily", owner: "Aanya M." },
  { id: "r2", name: "Settlement Report", category: "Finance", lastRun: "Today, 6:00 AM", schedule: "Daily", owner: "Aanya M." },
  { id: "r3", name: "SKU-Level P&L", category: "Finance", lastRun: "Yesterday", schedule: "Weekly", owner: "Rohan K." },
  { id: "r4", name: "PG Reconciliation", category: "Reconciliation", lastRun: "Today, 7:00 AM", schedule: "Daily", owner: "Finance Bot" },
  { id: "r5", name: "COD Collection Report", category: "Reconciliation", lastRun: "Today, 7:15 AM", schedule: "Daily", owner: "Finance Bot" },
  { id: "r6", name: "Last-Mile Cost Variance", category: "Operations", lastRun: "Yesterday", schedule: "Daily", owner: "Priya S." },
  { id: "r7", name: "GST / HSN Compliance", category: "Compliance", lastRun: "3 days ago", schedule: "Weekly", owner: "Tax Team" },
  { id: "r8", name: "Channel Performance", category: "Sales", lastRun: "Today", schedule: "Daily", owner: "Aanya M." },
];
