import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function TopProductsReport() {
  const r = REPORT_MAP["top-products"];
  return (
    <ReportPage
      type="top-products"
      title={r.label}
      groupLabel={r.groupLabel}
      extraFilter={{
        name: "limit",
        label: "Show top",
        defaultValue: "20",
        options: [
          { value: "10", label: "Top 10" },
          { value: "20", label: "Top 20" },
          { value: "50", label: "Top 50" },
          { value: "100", label: "Top 100" },
        ],
      }}
    />
  );
}
