import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function CategorySalesReport() {
  const r = REPORT_MAP["category-sales"];
  return <ReportPage type="category-sales" title={r.label} groupLabel={r.groupLabel} />;
}
