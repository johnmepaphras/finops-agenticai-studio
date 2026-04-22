// Suggested prompts and canned AI responses for the prototype demo.

export type AiResponse = {
  text: string;
  insight?: string;
  chart?: { type: "bar" | "line"; data: Array<Record<string, number | string>>; xKey: string; yKeys: string[] };
  table?: { columns: string[]; rows: (string | number)[][] };
  followups?: string[];
  sources?: string[];
};

export const suggestedPrompts = [
  { icon: "TrendingUp", title: "Revenue performance", prompt: "What was our total settled revenue last week and how does it compare to the previous week?" },
  { icon: "AlertTriangle", title: "Open exceptions", prompt: "Show me the top 5 unreconciled payment gateway exceptions from this month." },
  { icon: "Package", title: "Top SKUs", prompt: "Which SKUs drove the most revenue in April across all channels?" },
  { icon: "Truck", title: "LM cost variance", prompt: "Break down last-mile cost variance by courier partner for the last 30 days." },
];

export const cannedResponses: Record<string, AiResponse> = {
  default: {
    text:
      "I've analysed the reconciled data store across CRM, WMS, and HSN feeds. Here's what I found.",
    insight:
      "Net settled revenue for the trailing 7 days is ₹3.42 Cr, up 11.8% week-on-week. Settlement velocity improved by 1.4 days, primarily driven by faster Razorpay reconciliation cycles.",
    chart: {
      type: "line",
      xKey: "day",
      yKeys: ["revenue", "settled"],
      data: [
        { day: "Mon", revenue: 48, settled: 41 },
        { day: "Tue", revenue: 52, settled: 44 },
        { day: "Wed", revenue: 49, settled: 42 },
        { day: "Thu", revenue: 58, settled: 49 },
        { day: "Fri", revenue: 64, settled: 55 },
        { day: "Sat", revenue: 71, settled: 60 },
        { day: "Sun", revenue: 67, settled: 58 },
      ],
    },
    followups: [
      "Break this down by payment gateway",
      "Why did Friday spike?",
      "Compare to same week last year",
    ],
    sources: ["CRM • orders", "Razorpay settlement feed", "PG Reconciliation Engine"],
  },
  exceptions: {
    text:
      "There are 247 open exceptions worth ₹38.4 L across PG, COD, and LM Cost categories. Here are the top 5 PG exceptions for this month.",
    table: {
      columns: ["Recon ID", "Gateway", "Expected", "Received", "Variance", "Age"],
      rows: [
        ["PG-2410-0142", "Razorpay", "₹4,82,140", "₹4,76,520", "-₹5,620", "2d"],
        ["PG-2410-0148", "Cashfree", "₹3,42,180", "₹3,38,400", "-₹3,780", "4d"],
        ["PG-2410-0156", "Razorpay", "₹2,98,720", "₹2,95,140", "-₹3,580", "5d"],
        ["PG-2410-0161", "PayU", "₹2,14,500", "₹2,11,920", "-₹2,580", "3d"],
        ["PG-2410-0173", "Cashfree", "₹1,89,400", "₹1,87,250", "-₹2,150", "2d"],
      ],
    },
    insight:
      "Razorpay accounts for 62% of total PG variance this month. Most exceptions trace back to MDR rounding on partial refunds — recommend escalating ticket #SLK-4421.",
    followups: ["Open ticket with Razorpay", "Show by SKU", "Export to Excel"],
    sources: ["PG Reconciliation Engine", "Razorpay API", "Cashfree settlement feed"],
  },
  topSkus: {
    text: "Top revenue-driving SKUs across all channels in April:",
    table: {
      columns: ["SKU", "Product", "Units", "Net Revenue", "Margin"],
      rows: [
        ["URB-DRS-2417", "Floral Wrap Midi Dress", 4820, "₹62.6 L", "42%"],
        ["URB-SET-5577", "Co-ord Linen Set", 2870, "₹57.4 L", "44%"],
        ["URB-JNS-9021", "High-Rise Wide-Leg Jeans", 3104, "₹46.5 L", "37%"],
        ["URB-TOP-1188", "Linen Crop Shirt", 3942, "₹39.4 L", "48%"],
        ["URB-ACC-3310", "Oversized Sunglasses", 2655, "₹13.2 L", "61%"],
      ],
    },
    insight:
      "Linen category contributes 41% of top-5 revenue and carries the highest blended margin (46%). Demand is up 22% MoM — recommend reviewing inventory cover before next drop.",
    followups: ["Forecast next 30 days", "Compare to March", "Show returns rate"],
    sources: ["CRM • orders", "WMS • shipments", "HSN • product master"],
  },
  lmCost: {
    text: "Last-mile cost variance by courier partner over the past 30 days:",
    chart: {
      type: "bar",
      xKey: "courier",
      yKeys: ["budgeted", "actual"],
      data: [
        { courier: "Delhivery", budgeted: 42, actual: 44 },
        { courier: "Bluedart", budgeted: 38, actual: 41 },
        { courier: "Ecom Express", budgeted: 28, actual: 27 },
        { courier: "Shadowfax", budgeted: 22, actual: 24 },
        { courier: "XpressBees", budgeted: 18, actual: 17 },
      ],
    },
    insight:
      "Bluedart is over budget by 7.9% — ₹2.79 L cumulative variance, mostly on volumetric weight reclassifications. Ecom Express and XpressBees came in under budget.",
    followups: ["Renegotiate Bluedart rates", "Show by warehouse", "Drill into surcharges"],
    sources: ["WMS • shipments", "Courier invoice ingestion", "LM Reconciliation Engine"],
  },
};

export function pickResponse(prompt: string): AiResponse {
  const p = prompt.toLowerCase();
  if (p.includes("exception") || p.includes("unreconcil") || p.includes("gateway")) return cannedResponses.exceptions;
  if (p.includes("sku") || p.includes("product") || p.includes("top")) return cannedResponses.topSkus;
  if (p.includes("last-mile") || p.includes("courier") || p.includes("lm cost") || p.includes("variance")) return cannedResponses.lmCost;
  return cannedResponses.default;
}
