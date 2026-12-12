import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const LABELS = {
  COD: "COD",
  cash: "Cash",
  kpay: "KPay",
  wave: "Wave",
  banking: "Banking",
};

export default function PaymentChart({ paymentBreakdown = [], outstandingAmount = 0 }) {
  const data = useMemo(() => {
    const byMethod = {};
    (paymentBreakdown || []).forEach((r) => {
      const key = r.paymentMethod || "COD";
      if (!byMethod[key]) byMethod[key] = { name: LABELS[key] || key, revenue: 0, paid: 0, unpaid: 0 };
      byMethod[key].revenue += r.revenue || 0;
      if (r.paymentStatus === "paid") byMethod[key].paid += r.revenue || 0;
      else byMethod[key].unpaid += r.revenue || 0;
    });
    return Object.values(byMethod).sort((a, b) => b.revenue - a.revenue);
  }, [paymentBreakdown]);

  return (
    <div className="bg-white rounded-lg border border-slate-200/70 p-4 h-full">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[12px] font-normal text-slate-700">Revenue by Payment Method</h2>
          <p className="text-[11px] font-normal text-slate-400">For the selected period (Ks)</p>
        </div>
        {Number(outstandingAmount) > 0 && (
          <span className="text-[10px] font-normal text-rose-500 bg-rose-50 border border-rose-100 rounded-full px-2 py-0.5 whitespace-nowrap">
            Outstanding {Number(outstandingAmount).toLocaleString()} Ks
          </span>
        )}
      </div>

      {data.length ? (
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="35%">
              <CartesianGrid vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: "#fdf2f8" }}
                formatter={(value, name) => [`${Number(value || 0).toLocaleString()} Ks`, name]}
                contentStyle={{
                  fontSize: 11,
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="paid" name="Paid" stackId="a" fill="#ec4899" radius={[0, 0, 0, 0]} />
              <Bar dataKey="unpaid" name="Unpaid" stackId="a" fill="#fbcfe8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="text-[11px] font-normal text-slate-400 py-10 text-center">No payment data</p>
      )}

      <div className="flex gap-5 text-[11px] font-normal text-slate-500 mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pink-500" /> Paid
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pink-200" /> Unpaid
        </span>
      </div>
    </div>
  );
}
