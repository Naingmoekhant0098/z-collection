import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function CustomerReport() {
  const r = REPORT_MAP["customers"];
  return (
    <ReportPage
      type="customers"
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
