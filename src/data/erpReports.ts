// ERP-style report definitions and mock data derived from the
// Urbanic CRM (Order Management) + WMS (Warehouse) data points
// shown in the source spreadsheets (CRM.xlsx, WMS.xlsx).

export type ColumnType = "text" | "number" | "currency" | "percent" | "date" | "badge";

export type ReportColumn = {
  key: string;
  label: string;
  type: ColumnType;
  source: "CRM" | "WMS" | "Derived";
  group: string; // for grouping in the column picker
  defaultVisible?: boolean;
  align?: "left" | "right" | "center";
};

export type ReportDef = {
  id: string;
  name: string;
  description: string;
  category: "Sales" | "Variance" | "Returns" | "Operations";
  columns: ReportColumn[];
};

// ------------------------------------------------------------------
// Master column catalogue — mirrors fields visible in CRM/WMS sheets
// ------------------------------------------------------------------
export const ALL_COLUMNS: ReportColumn[] = [
  // CRM - Order
  { key: "orderNumber", label: "Order Number", type: "text", source: "CRM", group: "Order", defaultVisible: true },
  { key: "orderTime", label: "Order Time", type: "date", source: "CRM", group: "Order", defaultVisible: true },
  { key: "paymentMode", label: "Payment Mode", type: "badge", source: "CRM", group: "Order", defaultVisible: true },
  { key: "trackingNo", label: "Tracking No.", type: "text", source: "CRM", group: "Order" },
  { key: "shipTime", label: "Ship Time", type: "date", source: "CRM", group: "Order" },
  // Customer
  { key: "customerState", label: "State", type: "text", source: "CRM", group: "Customer", defaultVisible: true },
  { key: "city", label: "City", type: "text", source: "CRM", group: "Customer" },
  { key: "pinCode", label: "Pin Code", type: "text", source: "CRM", group: "Customer" },
  // Product
  { key: "skuId", label: "SKU ID", type: "text", source: "CRM", group: "Product", defaultVisible: true },
  { key: "goodsId", label: "Goods ID", type: "text", source: "CRM", group: "Product" },
  { key: "itemDescription", label: "Item", type: "text", source: "WMS", group: "Product", defaultVisible: true },
  { key: "primaryClass", label: "Category", type: "text", source: "CRM", group: "Product", defaultVisible: true },
  { key: "secondaryClass", label: "Sub-category", type: "text", source: "CRM", group: "Product" },
  { key: "tertiaryClass", label: "Type", type: "text", source: "CRM", group: "Product" },
  // Pricing
  { key: "mrp", label: "MRP", type: "currency", source: "CRM", group: "Pricing", defaultVisible: true, align: "right" },
  { key: "unitPrice", label: "Unit Price", type: "currency", source: "CRM", group: "Pricing", align: "right" },
  { key: "orderedQty", label: "Qty", type: "number", source: "CRM", group: "Pricing", defaultVisible: true, align: "right" },
  { key: "finalSales", label: "Final Sales", type: "currency", source: "CRM", group: "Pricing", defaultVisible: true, align: "right" },
  { key: "discountPct", label: "Discount %", type: "percent", source: "Derived", group: "Pricing", defaultVisible: true, align: "right" },
  // WMS
  { key: "warehouse", label: "Warehouse", type: "text", source: "WMS", group: "Fulfilment" },
  { key: "shippingMethod", label: "Shipping Method", type: "text", source: "WMS", group: "Fulfilment" },
  { key: "packedTime", label: "Packed Time", type: "date", source: "WMS", group: "Fulfilment" },
  { key: "shippedTime", label: "Shipped Time", type: "date", source: "WMS", group: "Fulfilment" },
  { key: "shipmentWeight", label: "Weight (kg)", type: "number", source: "WMS", group: "Fulfilment", align: "right" },
  // Returns / Variance (derived)
  { key: "isReturned", label: "Returned", type: "badge", source: "Derived", group: "Returns", defaultVisible: true },
  { key: "returnReason", label: "Return Reason", type: "text", source: "Derived", group: "Returns" },
  { key: "salesVariance", label: "Sales Variance", type: "currency", source: "Derived", group: "Variance", align: "right" },
  { key: "variancePct", label: "Variance %", type: "percent", source: "Derived", group: "Variance", align: "right" },
];

// ------------------------------------------------------------------
// Reports (each report picks a default subset of the catalogue)
// ------------------------------------------------------------------
const pick = (keys: string[]) =>
  ALL_COLUMNS.map((c) => ({ ...c, defaultVisible: keys.includes(c.key) }));

export const REPORTS: ReportDef[] = [
  {
    id: "daily-sales",
    name: "Daily Sales Report",
    description:
      "Order-level sales for the selected day. Mirrors CRM Order Management with WMS fulfilment join.",
    category: "Sales",
    columns: pick([
      "orderNumber",
      "orderTime",
      "paymentMode",
      "customerState",
      "skuId",
      "itemDescription",
      "primaryClass",
      "orderedQty",
      "mrp",
      "finalSales",
      "discountPct",
    ]),
  },
  {
    id: "sales-variance",
    name: "Sales Variance Report",
    description: "MRP vs Final Sales price variance per order line — flags discounting drift.",
    category: "Variance",
    columns: pick([
      "orderNumber",
      "skuId",
      "itemDescription",
      "primaryClass",
      "mrp",
      "unitPrice",
      "finalSales",
      "salesVariance",
      "variancePct",
      "customerState",
    ]),
  },
  {
    id: "sales-returns",
    name: "Sales & Return % Report",
    description: "Sales versus returns by category / SKU with return rate per line.",
    category: "Returns",
    columns: pick([
      "orderNumber",
      "skuId",
      "itemDescription",
      "primaryClass",
      "secondaryClass",
      "orderedQty",
      "finalSales",
      "isReturned",
      "returnReason",
      "customerState",
    ]),
  },
];

// ------------------------------------------------------------------
// Mock dataset — rows are shaped exactly like the CRM/WMS export
// ------------------------------------------------------------------
export type ReportRow = Record<string, string | number | boolean | null>;

const STATES = [
  ["Delhi", "Delhi", "110015"],
  ["Karnataka", "Bangalore", "560048"],
  ["Telangana", "Hyderabad", "500090"],
  ["Rajasthan", "Jaipur", "302004"],
  ["West Bengal", "Kolkata", "700157"],
  ["Maharashtra", "Pune", "412101"],
  ["Uttar Pradesh", "Noida", "201304"],
  ["Kerala", "Thalassery", "670103"],
  ["Punjab", "Ludhiana", "141002"],
  ["Haryana", "Gurgaon", "122012"],
  ["Tripura", "Amarpur", "799101"],
  ["Assam", "Guwahati", "781035"],
];

const ITEMS: [string, string, string, string, number][] = [
  // sku, item, primary, secondary, mrp
  ["1126120", "Sheer Bodycon Dress", "Women", "Clothing", 1290],
  ["1091680", "Jacquard Knit Pullover", "Women", "Knitwear", 1190],
  ["1024843", "Embroidered Corduroy Shirt", "Women", "Clothing", 1190],
  ["1118138", "Wash Straight Leg Jeans", "Women", "Clothing", 1990],
  ["1046996", "Button Co-ord Set", "Women", "Clothing", 1050],
  ["1016674", "Metal Detail Retro Sunglasses", "Women", "Clothing", 1390],
  ["892399", "Pocket Windbreaker Jacket", "Women", "Clothing", 790],
  ["1080494", "Patchwork Leggings", "Women", "Clothing", 1990],
  ["986468", "Crossed Co-ord Set", "Women", "Clothing", 1290],
  ["1045324", "Contrast Straight Leg Pants", "Women", "Denim", 1390],
  ["1033653", "Pullover Sweatshirt", "Women", "Clothing", 1190],
  ["1038749", "High Waist Graphic Print Vintage", "Women", "Clothing", 990],
  ["948925", "Contrast Johnny Collar Top", "Women", "Clothing", 1190],
  ["1084518", "Bow Pullover Sweatshirt", "Women", "Denim", 1790],
  ["1039774", "Scallop Edge Top", "Women", "Clothing", 1090],
  ["849502", "Lace-trimmed Bell Sleeve Top", "Women", "Clothing", 1990],
  ["1014688", "Bodycon Tie-up Dress", "Women", "Clothing", 590],
  ["898301", "Applique Cocktail Dress", "Women", "Clothing", 1150],
  ["1074648", "Printed Co-ord Set", "Women", "Clothing", 2590],
  ["1082685", "Faux Leather Jacket", "Women", "Clothing", 890],
];

const PAYMENTS = ["COD", "Juspay", "Wallet"];
const WAREHOUSES = ["IN2 - Gurgaon", "IN3 - Bangalore", "IN1 - Delhi"];
const SHIP_METHODS = ["CP-SFX-NML-SAVANA", "CP-ATS-SAVANA", "DEL-IN-SAVANA", "XB-CP-SAVANA"];
const RETURN_REASONS = ["Size issue", "Color mismatch", "Quality concern", "Late delivery", "Changed mind"];

function pad(n: number, w = 2) {
  return String(n).padStart(w, "0");
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateMockRows(count = 60, seed = 42): ReportRow[] {
  const r = rng(seed);
  const rows: ReportRow[] = [];
  for (let i = 0; i < count; i++) {
    const [state, city, pin] = STATES[Math.floor(r() * STATES.length)];
    const [skuId, item, primary, secondary, mrp] = ITEMS[Math.floor(r() * ITEMS.length)];
    const qty = 1;
    // Final sales price is usually <= MRP, occasionally > (variance flag)
    const drift = r();
    const factor = drift < 0.08 ? 1 + r() * 0.05 : 0.4 + r() * 0.55;
    const finalSales = Math.round(mrp * factor);
    const unitPrice = mrp;
    const variance = finalSales - mrp;
    const variancePct = (variance / mrp) * 100;
    const discountPct = Math.max(0, ((mrp - finalSales) / mrp) * 100);
    const returned = r() < 0.18;
    const minute = Math.floor(r() * 60);
    const hour = 8 + Math.floor(r() * 14);
    const orderTime = `2026-04-30 ${pad(hour)}:${pad(minute)}:${pad(Math.floor(r() * 60))}`;
    const shipTime = `2026-04-30 ${pad(hour + 2)}:${pad(minute)}:00`;
    rows.push({
      orderNumber: `S0112602022${pad(40000 + i, 7)}`,
      orderTime,
      shipTime,
      trackingNo: `SF${Math.floor(r() * 1e10)}`,
      paymentMode: PAYMENTS[Math.floor(r() * PAYMENTS.length)],
      customerState: state,
      city,
      pinCode: pin,
      skuId,
      goodsId: String(2000000 + Math.floor(r() * 100000)),
      itemDescription: item,
      primaryClass: primary,
      secondaryClass: secondary,
      tertiaryClass: ["Dresses", "Tops", "Jeans", "Co-ords", "Jackets"][Math.floor(r() * 5)],
      mrp,
      unitPrice,
      orderedQty: qty,
      finalSales,
      discountPct: Number(discountPct.toFixed(1)),
      warehouse: WAREHOUSES[Math.floor(r() * WAREHOUSES.length)],
      shippingMethod: SHIP_METHODS[Math.floor(r() * SHIP_METHODS.length)],
      packedTime: orderTime,
      shippedTime: shipTime,
      shipmentWeight: Number((0.1 + r() * 0.6).toFixed(3)),
      isReturned: returned,
      returnReason: returned ? RETURN_REASONS[Math.floor(r() * RETURN_REASONS.length)] : "",
      salesVariance: variance,
      variancePct: Number(variancePct.toFixed(1)),
    });
  }
  return rows;
}
