import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

const num = (v) => Number(v || 0).toLocaleString();
const date = (v) => (v ? new Date(v).toLocaleDateString("en-GB") : "-");

function InventoryVariantCard(row) {
  const out = !row.remainingStock;
  const low = !out && row.isLowStock;
  const stats = [
    ["Remaining", num(row.remainingStock)],
    ["Initial", num(row.initialStock)],
    ["Sale Price", `${num(row.salePrice)} Ks`],
    ["Cost", `${num(row.costPrice)} Ks`],
    ["Stock Value", `${num(row.stockValueAtSale)} Ks`],
    ["Last Sold", date(row.lastSoldAt)],
  ];
  return (
    <div className="border border-slate-200/70 rounded-lg p-3 space-y-2 bg-white">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] font-normal text-slate-800 leading-snug break-words min-w-0">
          {row.productName || "-"}
        </p>
        {out ? (
          <span className="text-[10px] font-normal text-rose-600 bg-rose-50 border border-rose-100 rounded-full px-2 py-0.5 whitespace-nowrap">
            Out of stock
          </span>
        ) : low ? (
          <span className="text-[10px] font-normal text-amber-600 bg-amber-50 border border-amber-100 rounded-full px-2 py-0.5 whitespace-nowrap">
            Low stock
          </span>
        ) : null}
      </div>
      <p className="text-[11px] font-normal text-slate-400">
        {[row.category, row.size, row.color].filter(Boolean).join(" · ")}
      </p>
      <div className="grid grid-cols-3 gap-x-2 gap-y-2 pt-1">
        {stats.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <p className="text-[10px] font-normal uppercase tracking-wide text-slate-400 truncate">
              {label}
            </p>
            <p className="text-[11px] font-normal text-slate-700 truncate">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function InventoryReport() {
  const r = REPORT_MAP["inventory"];
  return (
    <ReportPage
      type="inventory"
      title={r.label}
      groupLabel={r.groupLabel}
      mobileCardRender={InventoryVariantCard}
    />
  );
}
