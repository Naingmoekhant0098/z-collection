import {
  ShoppingCart,
  TrendingUp,
  Package,
  Users,
  Wallet,
  CheckCircle2,
} from "lucide-react";

const fmt = (v) => Number(v || 0).toLocaleString();

export function MetricCards({ metricData }) {
  const metricsConfig = [
    {
      key: "revenue",
      title: "Total Revenue (Ks)",
      icon: Wallet,
      chip: "bg-pink-50 text-pink-600",
      value: fmt(metricData?.revenue),
    },
    {
      key: "orders",
      title: "Orders",
      icon: ShoppingCart,
      chip: "bg-emerald-50 text-emerald-600",
      value: fmt(metricData?.orders),
    },
    {
      key: "avgOrderValue",
      title: "Avg Order Value (Ks)",
      icon: TrendingUp,
      chip: "bg-indigo-50 text-indigo-600",
      value: fmt(metricData?.avgOrderValue),
    },
    {
      key: "quantity",
      title: "Items Sold",
      icon: Package,
      chip: "bg-amber-50 text-amber-600",
      value: fmt(metricData?.quantity),
    },
    {
      key: "deliveredOrders",
      title: "Delivered",
      icon: CheckCircle2,
      chip: "bg-teal-50 text-teal-600",
      value: fmt(metricData?.deliveredOrders),
    },
    {
      key: "customers",
      title: "New Customers",
      icon: Users,
      chip: "bg-cyan-50 text-cyan-600",
      value: fmt(metricData?.customers),
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 md:gap-3">
      {metricsConfig.map((metric) => (
        <div key={metric.key} className="bg-white rounded-lg border border-slate-200/70 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[15px] font-normal text-slate-800 truncate">
                {metric.value}
              </p>
              <p className="text-[11px] font-normal text-slate-400 mt-0.5">
                {metric.title}
              </p>
            </div>
            <div className={`p-1.5 rounded-md shrink-0 ${metric.chip}`}>
              <metric.icon className="w-4 h-4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
