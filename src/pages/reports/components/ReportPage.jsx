import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileSpreadsheet, Printer, Search, X } from "lucide-react";
import { format } from "date-fns";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { DatePickerWithRange } from "../../../components/admin/products/components/date_picker";
import customToast from "../../../components/customToast";
import { ReportService, downloadBlob } from "../../../services/ReportService";
import ReportTable, { fmtCell, fmtKey } from "./ReportTable";

// Same preset pills as the Dashboard filter bar
const PRESETS = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "year", label: "This Year" },
  { key: "last_30_days", label: "Last 30 Days" },
  { key: "last_90_days", label: "Last 90 Days" },
];

const presetRange = (p) => {
  const today = new Date();
  const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  switch (p) {
    case "today":
      return { from: startOf(today), to: today };
    case "week": {
      const from = startOf(today);
      from.setDate(from.getDate() - from.getDay());
      return { from, to: today };
    }
    case "month":
      return { from: new Date(today.getFullYear(), today.getMonth(), 1), to: today };
    case "year":
      return { from: new Date(today.getFullYear(), 0, 1), to: today };
    case "last_90_days": {
      const from = startOf(today);
      from.setDate(from.getDate() - 89);
      return { from, to: today };
    }
    case "last_30_days":
    default: {
      const from = startOf(today);
      from.setDate(from.getDate() - 29);
      return { from, to: today };
    }
  }
};

const selectTriggerCls =
  "w-full min-w-0 h-9 text-[11px] font-normal text-slate-600 border-slate-200 rounded-lg bg-white hover:bg-slate-50 focus:ring-2 focus:ring-slate-100 transition-all outline-none";
const selectItemCls = "text-[11px] font-normal text-slate-600 cursor-pointer";

// Minimal status dot for summary cards (keeps cards plain white)
const dotTone = (key) => {
  const k = key.toLowerCase();
  if (k.includes("outstanding") || k.includes("outofstock") || k.includes("neversold"))
    return "bg-rose-400";
  if (k.includes("paid") && !k.includes("unpaid")) return "bg-emerald-400";
  if (k.includes("lowstock") || k.includes("unpaid")) return "bg-amber-400";
  return "bg-slate-300";
};

export default function ReportPage({
  type,
  title,
  groupLabel,
  extraFilter, // optional { name, label, options: [{value,label}], defaultValue }
  mobileCardRender, // optional (row) => JSX, stacked cards on small screens instead of the wide table
  showSearch = false, // optional free-text search filter (debounced, sent as `search`)
  searchPlaceholder = "Search…",
}) {
  const navigate = useNavigate();
  const [preset, setPreset] = useState("last_30_days");
  const [date, setDate] = useState(() => presetRange("last_30_days"));
  const [platform, setPlatform] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [status, setStatus] = useState("");
  const [extra, setExtra] = useState(extraFilter?.defaultValue || "");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const params = {
    from: date?.from ? format(date.from, "yyyy-MM-dd") : undefined,
    to: date?.to ? format(date.to, "yyyy-MM-dd") : undefined,
    platform: platform || undefined,
    paymentMethod: paymentMethod || undefined,
    paymentStatus: paymentStatus || undefined,
    status: status || undefined,
    search: showSearch && search ? search : undefined,
    ...(extraFilter?.name && extra ? { [extraFilter.name]: extra } : {}),
  };

  const fetchReport = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await ReportService().fetch(type, params);
      setData(res?.data ?? null);
    } catch {
      customToast.error("Error loading report");
      setData(null);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, params.from, params.to, params.platform, params.paymentMethod, params.paymentStatus, params.status, params.search, extra]);

  // Debounce the search box so typing doesn't fire a request per keystroke.
  useEffect(() => {
    if (!showSearch) return;
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput, showSearch]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const applyPreset = (p) => {
    setPreset(p);
    setDate(presetRange(p));
  };

  const generateExcel = async () => {
    setIsExporting(true);
    try {
      const blob = await ReportService().exportExcel(type, params);
      downloadBlob(blob, `${title.replace(/\s+/g, "_")}_Report_${Date.now()}.xlsx`);
    } catch {
      customToast.error("Export Failed", "Could not generate Excel file");
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    const rows = data?.rows || [];
    const cols = rows.length ? Object.keys(rows[0]) : [];
    const esc = (s) =>
      String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html><head><title>${esc(title)}</title>
      <style>body{font-family:Arial,sans-serif}table{border-collapse:collapse;width:100%;font-size:12px}th,td{border:1px solid #ccc;padding:6px;text-align:left}th{background:#f8fafc}</style></head>
      <body><h2>${esc(title)} — Z Collection</h2>
      <p>${esc(params.from || "...")} to ${esc(params.to || "today")}</p>
      <table><tr><th>#</th>${cols.map((c) => `<th>${esc(fmtKey(c))}</th>`).join("")}</tr>
      ${rows.map((r, i) => `<tr><td>${i + 1}</td>${cols.map((c) => `<td>${esc(fmtCell(c, r[c]))}</td>`).join("")}</tr>`).join("")}
      </table></body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="overflow-y-auto overflow-x-hidden w-full min-w-0 mt-11 md:mt-0">
      <div className="w-full min-w-0 space-y-3 md:space-y-4">
        <Breadcrumb className="mb-3 md:mb-4">
          <BreadcrumbList className="text-[11px] gap-1.5">
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/"
                onClick={(e) => { e.preventDefault(); navigate("/"); }}
              >
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/reports"
                onClick={(e) => { e.preventDefault(); navigate("/reports"); }}
              >
                Reports
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/reports"
                onClick={(e) => { e.preventDefault(); navigate("/reports"); }}
              >
                {groupLabel}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-slate-700">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Preset pills (same as Dashboard FilterBar) */}
        <div className="sticky overflow-x-auto no-scrollbar">
          <div className="flex gap-3 w-max px-1">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                onClick={() => applyPreset(p.key)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-normal transition-colors ${
                  preset === p.key
                    ? "bg-pink-50 text-pink-600 border border-pink-200"
                    : "bg-white text-slate-500 border border-slate-200 hover:bg-pink-50 hover:text-pink-600 hover:border-pink-200"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters (same controls as Orders / Delivered Orders report) */}
        <div className="flex items-center flex-wrap-reverse gap-3 justify-end md:justify-between">
          <div className="flex flex-wrap gap-2 flex-1 min-w-0 [&>*]:flex-1 [&>*]:basis-40 [&>*]:min-w-[140px]">
            {showSearch && (
              <div className="relative min-w-0">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label="Search"
                  className="h-9 w-full min-w-0 rounded-lg border border-slate-200 bg-white pl-8 pr-8 text-[11px] font-normal text-slate-600 outline-none transition-all placeholder:text-slate-400 hover:bg-slate-50 focus:ring-2 focus:ring-slate-100"
                />
                {searchInput && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchInput("");
                      setSearch("");
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 transition-colors hover:text-slate-500"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            )}

            <DatePickerWithRange
              date={date}
              setDate={(d) => {
                setDate(d);
                setPreset("");
              }}
            />

            <Select value={platform || "all"} onValueChange={(v) => setPlatform(v === "all" ? "" : v)}>
              <SelectTrigger className={selectTriggerCls}>
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent className="rounded-lg shadow-sm border-slate-100">
                <SelectItem value="all" className={selectItemCls}>All Platforms</SelectItem>
                <SelectItem value="tiktok" className={selectItemCls}>TikTok</SelectItem>
                <SelectItem value="facebook" className={selectItemCls}>Facebook</SelectItem>
                <SelectItem value="telegram" className={selectItemCls}>Telegram</SelectItem>
                <SelectItem value="viber" className={selectItemCls}>Viber</SelectItem>
                <SelectItem value="other" className={selectItemCls}>Other</SelectItem>
              </SelectContent>
            </Select>

            <Select value={status || "all"} onValueChange={(v) => setStatus(v === "all" ? "" : v)}>
              <SelectTrigger className={selectTriggerCls}>
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>
              <SelectContent className="rounded-lg shadow-sm border-slate-100">
                <SelectItem value="all" className={selectItemCls}>All Status</SelectItem>
                <SelectItem value="pending" className={selectItemCls}>Pending</SelectItem>
                <SelectItem value="delivered" className={selectItemCls}>Delivered</SelectItem>
                <SelectItem value="cancelled" className={selectItemCls}>Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={paymentMethod || "all"} onValueChange={(v) => setPaymentMethod(v === "all" ? "" : v)}>
              <SelectTrigger className={selectTriggerCls}>
                <SelectValue placeholder="Select Method" />
              </SelectTrigger>
              <SelectContent className="rounded-lg shadow-sm border-slate-100">
                <SelectItem value="all" className={selectItemCls}>All Methods</SelectItem>
                <SelectItem value="COD" className={selectItemCls}>Cash on Delivery (COD)</SelectItem>
                <SelectItem value="cash" className={selectItemCls}>Cash</SelectItem>
                <SelectItem value="kpay" className={selectItemCls}>KPay</SelectItem>
                <SelectItem value="wave" className={selectItemCls}>Wave Pay</SelectItem>
                <SelectItem value="banking" className={selectItemCls}>Mobile Banking</SelectItem>
              </SelectContent>
            </Select>

            <Select value={paymentStatus || "all"} onValueChange={(v) => setPaymentStatus(v === "all" ? "" : v)}>
              <SelectTrigger className={selectTriggerCls}>
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>
              <SelectContent className="rounded-lg shadow-sm border-slate-100">
                <SelectItem value="all" className={selectItemCls}>All Payment</SelectItem>
                <SelectItem value="unpaid" className={selectItemCls}>Unpaid</SelectItem>
                <SelectItem value="paid" className={selectItemCls}>Paid</SelectItem>
              </SelectContent>
            </Select>

            {extraFilter && (
              <Select value={extra || "all"} onValueChange={(v) => setExtra(v === "all" ? "" : v)}>
                <SelectTrigger className={selectTriggerCls}>
                  <SelectValue placeholder={extraFilter.label} />
                </SelectTrigger>
                <SelectContent className="rounded-lg shadow-sm border-slate-100">
                  {extraFilter.options.map((o) => (
                    <SelectItem key={o.value} value={o.value} className={selectItemCls}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="flex gap-2 w-full md:w-auto shrink-0">
            <Button variant="outline" size="sm" className="h-9 text-[11px] font-normal text-slate-600 hover:text-slate-900" onClick={handlePrint} disabled={!data?.rows?.length}>
              <Printer className="h-3.5 w-3.5" /> Print
            </Button>
            <Button variant="outline" size="sm" className="h-9 text-[11px] font-normal text-slate-600 hover:text-slate-900" onClick={generateExcel} disabled={isExporting}>
              <FileSpreadsheet className="h-3.5 w-3.5" /> {isExporting ? "Exporting…" : "Export Excel"}
            </Button>
          </div>
        </div>

        {/* Summary cards (same style as Delivered Orders report) */}
        {data?.summary && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2">
            {Object.entries(data.summary).map(([k, v]) => (
              <div key={k} className="p-3 rounded-lg border border-slate-200/70 bg-white">
                <p className="flex items-center gap-1.5 text-[10px] font-normal uppercase tracking-wide text-slate-400">
                  <span className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${dotTone(k)}`} />
                  {fmtKey(k)}
                </p>
                <p className="text-[15px] font-normal text-slate-800 mt-1 truncate">
                  {typeof v === "number"
                    ? /Pct$/.test(k)
                      ? `${v.toLocaleString()}%`
                      : /revenue|amount|price|cost|spent|profit|value/i.test(k)
                        ? `${v.toLocaleString()} Ks`
                        : v.toLocaleString()
                    : v}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg border border-slate-200/70 p-3 min-w-0">
          {isLoading ? (
            <div className="space-y-2 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-8 bg-slate-100 rounded-md" />
              ))}
            </div>
          ) : (
            <>
              <ReportTable rows={data?.rows} mobileCardRender={mobileCardRender} />
              {data?.secondaryRows?.length > 0 && (
                <div className="mt-8">
                  <ReportTable title={data.secondaryTitle} rows={data.secondaryRows} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
