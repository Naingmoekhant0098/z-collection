import { Users, UserCheck, UserX } from "lucide-react";
// import { PostTable } from "../../components/admin/products";
import { CustomerTable } from "./components/table/table";

export default function Customer() {
  return (
    <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 mt-11 md:mt-0">
      <div className=" space-y-3 md:space-y-4 min-w-0">
        <CustomerTable />
      </div>
    </main>
  );
}
