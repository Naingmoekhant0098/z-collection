import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function RevenueChart({ yearCompareData = [] }) {
  const currentYear = new Date().getFullYear();

  return (
    <div className="bg-white rounded-lg border border-slate-200/70 p-4 h-full">
      <div className="mb-3">
        <h2 className="text-[12px] font-normal text-slate-700">
          Revenue — Last 6 Months
        </h2>
        <p className="text-[11px] font-normal text-slate-400">
          {currentYear - 1} vs {currentYear} (Ks)
        </p>
      </div>

      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={yearCompareData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="pinkRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ec4899" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#ec4899" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              interval={0}
            />
            <YAxis hide />
            <Tooltip
              formatter={(value) => [`${Number(value || 0).toLocaleString()} Ks`]}
              contentStyle={{
                fontSize: 11,
                border: "1px solid #f1f5f9",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                borderRadius: "8px",
              }}
            />
            <Area
              type="monotone"
              dataKey={String(currentYear - 1)}
              name={String(currentYear - 1)}
              stroke="#cbd5e1"
              strokeWidth={1.5}
              strokeDasharray="5 5"
              fill="transparent"
              dot={false}
            />
            <Area
              type="monotone"
              dataKey={String(currentYear)}
              name={String(currentYear)}
              stroke="#ec4899"
              strokeWidth={2}
              fill="url(#pinkRevenue)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="flex gap-5 text-[11px] font-normal text-slate-500 mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-pink-500" /> {currentYear}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-slate-300" /> {currentYear - 1}
        </span>
      </div>
    </div>
  );
}
