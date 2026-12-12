import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function PaymentReport() {
  const r = REPORT_MAP["payment"];
  return <ReportPage type="payment" title={r.label} groupLabel={r.groupLabel} />;
}
