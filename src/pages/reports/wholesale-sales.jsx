import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function WholesaleVsRetailReport() {
  const r = REPORT_MAP["wholesale-sales"];
  return <ReportPage type="wholesale-sales" title={r.label} groupLabel={r.groupLabel} />;
}
