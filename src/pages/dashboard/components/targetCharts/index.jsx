import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";

export default function OrderStatusChart({ orderStatus }) {
  const get = (id) => orderStatus?.find((os) => os._id === id)?.count || 0;
  // Backend statuses are pending / delivered / cancelled ("completed" never existed)
  const data = [
    { name: "Delivered", value: get("delivered"), fill: "#10b981" },
    { name: "Pending", value: get("pending"), fill: "#f59e0b" },
    { name: "Cancelled", value: get("cancelled"), fill: "#f43f5e" },
  ];
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="bg-white rounded-lg border border-slate-200/70 p-4 h-full">
      <div className="mb-3">
        <h2 className="text-[12px] font-normal text-slate-700">Order Status</h2>
        <p className="text-[11px] font-normal text-slate-400">For the selected period</p>
      </div>

      <div className="relative h-[170px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={3}
              cornerRadius={4}
              stroke="none"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${Number(value || 0).toLocaleString()} orders`, name]}
              contentStyle={{
                fontSize: 11,
                border: "1px solid #f1f5f9",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                borderRadius: "8px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[16px] font-normal text-slate-800">{total.toLocaleString()}</span>
          <span className="text-[10px] font-normal text-slate-400">total orders</span>
        </div>
      </div>

      <div className="space-y-1.5 mt-3">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-2 text-[11px] font-normal text-slate-500">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: d.fill }} />
            <span className="flex-1">{d.name}</span>
            <span className="text-slate-700">{d.value.toLocaleString()}</span>
            <span className="text-slate-400 w-9 text-right">
              {total ? `${Math.round((d.value / total) * 100)}%` : "0%"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
