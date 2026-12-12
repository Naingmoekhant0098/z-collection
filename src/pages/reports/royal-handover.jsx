import ReportPage from "./components/ReportPage";
import { REPORT_MAP } from "./reports.config";

export default function RoyalHandoverReport() {
  const r = REPORT_MAP["royal-handover"];
  return (
    <ReportPage
      type="royal-handover"
      title={r.label}
      groupLabel={r.groupLabel}
      showSearch
      searchPlaceholder="Search customer name, royal no. or order no.…"
    />
  );
}
