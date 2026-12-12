import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

const LABELS = {
  tiktok: "TikTok",
  facebook: "Facebook",
  telegram: "Telegram",
  viber: "Viber",
  other: "Other",
};

const SHADES = ["#ec4899", "#f472b6", "#f9a8d4", "#fbcfe8", "#e2e8f0"];

export default function PlatformChart({ platformSales = [] }) {
  const data = (platformSales || []).map((p) => ({
    name: LABELS[p.platform] || p.platform || "Other",
    revenue: p.revenue || 0,
    orders: p.orders || 0,
  }));

  return (
    <div className="bg-white rounded-lg border border-slate-200/70 p-4 h-full">
      <div className="mb-3">
        <h2 className="text-[12px] font-normal text-slate-700">Revenue by Platform</h2>
        <p className="text-[11px] font-normal text-slate-400">For the selected period (Ks)</p>
      </div>

      {data.length ? (
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                axisLine={false}
                tickLine={false}
                width={68}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <Tooltip
                cursor={{ fill: "#fdf2f8" }}
                formatter={(value, name, props) => [
                  `${Number(value || 0).toLocaleString()} Ks · ${props.payload.orders} orders`,
                  "Revenue",
                ]}
                contentStyle={{
                  fontSize: 11,
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="revenue" radius={[0, 6, 6, 0]} barSize={16}>
                {data.map((entry, i) => (
                  <Cell key={entry.name} fill={SHADES[i % SHADES.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="text-[11px] font-normal text-slate-400 py-10 text-center">No platform data</p>
      )}
    </div>
  );
}
