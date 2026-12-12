import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import { Badge } from "../../../../components/ui/badge";

const STATUS_CLS = {
  delivered: "bg-emerald-50 text-emerald-600 border-emerald-100",
  pending: "bg-amber-50 text-amber-600 border-amber-100",
  cancelled: "bg-rose-50 text-rose-600 border-rose-100",
};

export function RecentOrderTable({ recentOrders = [] }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200/70 p-4 h-full">
      <div className="mb-3">
        <h2 className="text-[12px] font-normal text-slate-700">Recent Orders</h2>
        <p className="text-[11px] font-normal text-slate-400">Latest customer orders</p>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-slate-100">
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Order No</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Items</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Amount</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Status</TableHead>
              <TableHead className="text-[10px] font-normal uppercase tracking-wide text-slate-400">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentOrders.length > 0 ? (
              recentOrders.map((order) => (
                <TableRow key={order._id} className="border-slate-100">
                  <TableCell className="text-[11px] font-normal text-slate-700 whitespace-nowrap">
                    {order.order_number}
                  </TableCell>
                  <TableCell className="text-[11px] font-normal text-slate-500 whitespace-nowrap">
                    {order.items?.length || 0}
                  </TableCell>
                  <TableCell className="text-[11px] font-normal text-slate-700 whitespace-nowrap">
                    {Number(order.total_amount).toLocaleString()} Ks
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-[10px] font-normal capitalize ${STATUS_CLS[order.status] || ""}`}>
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[11px] font-normal text-slate-400 whitespace-nowrap">
                    {new Date(order.created_at).toLocaleDateString("en-GB")}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-[11px] font-normal py-6 text-slate-400">
                  No recent orders found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
