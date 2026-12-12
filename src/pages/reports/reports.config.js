import {
  BadgePercent,
  BarChart3,
  CreditCard,
  Crown,
  Files,
  Landmark,
  ShoppingBag,
  Tags,
  TrendingUp,
  Users,
} from "lucide-react";

// Report navigation grouped by purpose. Used by the reports landing page
// and by each report page (keyed lookup). `path` is the route for the page.
export const REPORT_GROUPS = [
  {
    id: "sales",
    label: "Sales Reports",
    items: [
      {
        key: "daily-sales",
        path: "/reports/daily-sales",
        label: "Daily Sales",
        desc: "Day-by-day orders, quantity & revenue",
        icon: BarChart3,
        chip: "bg-emerald-50 text-emerald-600",
      },
      {
        key: "platform-sales",
        path: "/reports/platform-sales",
        label: "Sales by Platform",
        desc: "TikTok / Facebook / Telegram / Viber revenue",
        icon: TrendingUp,
        chip: "bg-blue-50 text-blue-600",
      },
      {
        key: "category-sales",
        path: "/reports/category-sales",
        label: "Sales by Category",
        desc: "Revenue and quantity per category",
        icon: Tags,
        chip: "bg-purple-50 text-purple-600",
      },
      {
        key: "top-products",
        path: "/reports/top-products",
        label: "Top Products",
        desc: "Best-selling variants by revenue",
        icon: ShoppingBag,
        chip: "bg-amber-50 text-amber-600",
      },
      {
        key: "wholesale-sales",
        path: "/reports/wholesale-sales",
        label: "Wholesale vs Retail",
        desc: "Items & revenue sold at wholesale vs retail, by product",
        icon: BadgePercent,
        chip: "bg-pink-50 text-pink-600",
      },
    ],
  },
  {
    id: "payments",
    label: "Payments",
    items: [
      {
        key: "payment",
        path: "/reports/payments",
        label: "Payments & Outstanding",
        desc: "By payment method, plus delivered-but-unpaid COD follow-up",
        icon: CreditCard,
        chip: "bg-indigo-50 text-indigo-600",
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      {
        key: "royal-handover",
        path: "/reports/royal-handover",
        label: "Royal Handover Sheet",
        desc: "Orders handed to Royal Express in the selected range",
        icon: Crown,
        chip: "bg-rose-50 text-rose-600",
      },
      {
        key: "delivered-orders",
        path: "/report",
        label: "Delivered Orders Report",
        desc: "Delivered orders with paid / unpaid breakdown",
        icon: Files,
        chip: "bg-slate-100 text-slate-600",
      },
    ],
  },
  {
    id: "customers-stock",
    label: "Customers & Inventory",
    items: [
      {
        key: "customers",
        path: "/reports/customers",
        label: "Customers",
        desc: "Top customers by spend, plus sales by city",
        icon: Users,
        chip: "bg-cyan-50 text-cyan-600",
      },
      {
        key: "inventory",
        path: "/reports/inventory",
        label: "Inventory / Stock",
        desc: "Stock value, low-stock and out-of-stock variants",
        icon: Landmark,
        chip: "bg-teal-50 text-teal-600",
      },
    ],
  },
];

export const REPORT_MAP = Object.fromEntries(
  REPORT_GROUPS.flatMap((g) =>
    g.items.map((item) => [item.key, { ...item, groupLabel: g.label }])
  )
);
