import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function PlatformSalesReport() {
  const r = REPORT_MAP["platform-sales"];
  return <ReportPage type="platform-sales" title={r.label} groupLabel={r.groupLabel} />;
}
