import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function DailySalesReport() {
  const r = REPORT_MAP["daily-sales"];
  return <ReportPage type="daily-sales" title={r.label} groupLabel={r.groupLabel} />;
}
