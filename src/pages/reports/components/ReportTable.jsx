import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const fmtKey = (k) =>
  k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

export const fmtCell = (key, v) => {
  if (v == null || v === "") return "-";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number") {
    const n = v.toLocaleString();
    if (/Pct$/.test(key)) return `${n}%`;
    if (/revenue|amount|price|cost|spent|profit|value/i.test(key))
      return `${n} Ks`;
    return n;
  }
  if (typeof v === "string" && /(Date|At)$/.test(key)) {
    const d = new Date(v);
    if (!isNaN(d)) return d.toLocaleDateString("en-GB");
  }
  if (typeof v === "object") return JSON.stringify(v);
  return v;
};

export default function ReportTable({ title, rows, mobileCardRender }) {
  const columns = useMemo(() => {
    if (!rows?.length) return [];
    const keys = [];
    rows.forEach((r) =>
      Object.keys(r).forEach((k) => !keys.includes(k) && keys.push(k))
    );
    return keys;
  }, [rows]);

  if (!rows?.length)
    return (
      <div className="py-12 text-center text-slate-400 text-[11px]">
        No data found for the selected filters
      </div>
    );

  return (
    <>
      {mobileCardRender && (
        <div className="md:hidden space-y-2">
          {title && <h3 className="text-xs font-normal text-slate-500 mb-2">{title}</h3>}
          {rows.map((row, i) => (
            <div key={i}>{mobileCardRender(row)}</div>
          ))}
        </div>
      )}
      <div className={mobileCardRender ? "hidden md:block overflow-x-auto" : "overflow-x-auto"}>
      {title && <h3 className="text-xs font-normal text-slate-500 mb-2">{title}</h3>}
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-slate-100">
            <TableHead className="w-10 text-[10px] font-normal text-slate-400">#</TableHead>
            {columns.map((c) => (
              <TableHead key={c} className="text-[10px] font-normal text-slate-400 whitespace-nowrap uppercase tracking-wide">
                {fmtKey(c)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={i} className="border-slate-100">
              <TableCell className="text-[11px] font-normal text-slate-300">{i + 1}</TableCell>
              {columns.map((c) => (
                <TableCell key={c} className="text-[11px] font-normal text-slate-600 whitespace-nowrap">
                  {fmtCell(c, row[c])}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </>
  );
}
