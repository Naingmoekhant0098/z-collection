import { OrderReportTable } from "./components/report-table";
import { OrderTable } from "./components/table";
export default function ReportOrder() {
  return (
    <div className="overflow-y-auto w-full mt-4 md:mt-0 ">
      <div className=" w-full space-y-3 md:space-y-6">
        <OrderReportTable />
      </div>
    </div>
  );
}
