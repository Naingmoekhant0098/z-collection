import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import { Badge } from "../../../../components/ui/badge";

export function CustomerTable({ recentCustomers = [] }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200/70 p-4 h-full">
      <div className="mb-3">
        <h2 className="text-[12px] font-normal text-slate-700">Recent Customers</h2>
        <p className="text-[11px] font-normal text-slate-400">Latest registered customers</p>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-100">
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Name</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Phone</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Status</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Joined</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentCustomers?.length > 0 ? (
              recentCustomers.map((customer) => (
                <TableRow key={customer._id} className="border-slate-100">
                  <TableCell className="text-[11px] font-normal text-slate-700 whitespace-nowrap">
                    {customer.name}
                  </TableCell>
                  <TableCell className="text-[11px] font-normal text-slate-500 whitespace-nowrap">
                    {customer.phone}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-normal capitalize ${
                        customer.status == "active"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                          : "bg-slate-50 text-slate-500 border-slate-200"
                      }`}
                    >
                      {customer.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[11px] font-normal text-slate-400 whitespace-nowrap">
                    {new Date(customer.created_at).toLocaleDateString("en-GB")}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-[11px] font-normal py-6 text-slate-400">
                  No customers found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
