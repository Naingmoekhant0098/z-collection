// components/order_card.jsx
import React, { useState } from "react";
import { ArrowRightLeftIcon, Edit3, ShoppingBag, Trash2 } from "lucide-react";
import { format, isValid } from "date-fns";
import { useNavigate } from "react-router-dom";
import { DeleteAccountConfirmation } from "../../../components/admin/Dialogs/deleteAccount";
import { OrderService } from "../../../services/OrderService";
import customToast from "../../../components/customToast";
import { UpdateStatusDialog } from "./update_status_dialog";

const STATUS_CLS = {
  delivered: "bg-emerald-50 text-emerald-600 border-emerald-100",
  pending: "bg-amber-50 text-amber-600 border-amber-100",
  cancelled: "bg-rose-50 text-rose-600 border-rose-100",
};

export default function OrderCard({ order, isLoading, onEdit, refresh }) {
  const [isDeleteShow, setIsDeleteShow] = useState(false);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const [open, setOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const isPermission = userData?.role == "admin";

  const handleDelete = async () => {
    try {
      const res = await OrderService().deleteById(order?._id);
      if (res.data?.success) {
        customToast.success("Order Deleted Successfully");
        refresh();
      }
    } catch (error) {
      console.error("Error deleting order:", error);
    }
  };

  const navigate = useNavigate();
  if (isLoading || !order) {
    return (
      <div className="bg-white p-3 rounded-lg border border-slate-200/70 animate-pulse h-[132px]" />
    );
  }

  const normalizedStatus = order?.status?.toLowerCase() || "pending";
  const badgeCls =
    STATUS_CLS[normalizedStatus] || STATUS_CLS.pending;

  const totalItems =
    order?.items?.reduce((acc, item) => acc + (item?.quantity || 0), 0) || 0;
  const displayAmount = Number(order?.total_amount || 0).toLocaleString();

  // Card title identifier: external orders show their order number,
  // internal (Royal) orders show the Royal number (fallback: order number)
  const titleId = order?.is_external
    ? order?.order_number
    : order?.royal_order_number || order?.order_number;
  const deliNumber = order?.is_external
    ? order?.external_deli_number
    : null;

  const orderDate = order?.created_at ? new Date(order.created_at) : new Date();
  const formattedDate = isValid(orderDate)
    ? format(orderDate, "dd/MM/yyyy")
    : "—";

  const iconBtn =
    "h-7 w-7 rounded-md border border-slate-200 bg-white text-slate-400 flex items-center justify-center transition-colors cursor-pointer shadow-none";

  const dialogs = (
    <>
      <DeleteAccountConfirmation
        isOpen={isDeleteShow}
        data={order}
        handleClose={() => {
          setIsDeleteShow(false);
        }}
        handleDelete={handleDelete}
      />
      <UpdateStatusDialog
        isOpen={open}
        handleClose={() => setOpen(false)}
        order={selectedOrder}
        onUpdate={async (data) => {
          console.log(data);
          await OrderService().updateOrderStatus(selectedOrder._id, data);
          refresh();
          customToast.success("Update Success");
        }}
      />
    </>
  );

  return (
    <div className="min-w-0">
      {dialogs}

      <div
        onClick={() => navigate(`/orders/${order._id}`)}
        className="bg-white p-3 rounded-lg border border-slate-200/70 hover:border-pink-200 transition-colors cursor-pointer min-w-0 space-y-2"
      >
        {/* Header: order number + status */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-9 h-9 rounded-full bg-amber-100/80 flex items-center justify-center text-amber-600 border border-amber-200/40 shrink-0">
              <ShoppingBag className="h-4 w-4 fill-amber-500/20" />
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-1 h-1.5 border-r border-b border-white rotate-45 transform -translate-y-[0.5px]" />
              </div>
            </div>
            <div className="min-w-0">
              <h4 className="text-[12px] font-normal text-slate-800 truncate">
                {titleId || "—"}
              </h4>
              <p className="text-[10px] font-normal text-slate-400">
                Created {formattedDate}
              </p>
            </div>
          </div>
          <span
            className={`text-[10px] font-normal capitalize px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${badgeCls}`}
          >
            {order?.status || "pending"}
          </span>
        </div>

        {/* Amount + item count */}
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[14px] font-normal text-slate-800">
              {displayAmount}
            </span>{" "}
            <span className="text-[11px] font-normal text-slate-400">Ks</span>
          </div>
          <span className="text-[11px] font-normal text-slate-400 whitespace-nowrap">
            Items <span className="text-slate-700">{totalItems}</span>
          </span>
        </div>

        {/* Meta rows */}
        <div className="space-y-1 border-t border-slate-100 pt-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-normal uppercase tracking-wide text-slate-400">
              Platform
            </span>
            <span className="text-[10px] font-normal capitalize bg-pink-50 text-pink-600 border border-pink-100 px-2 py-0.5 rounded-full">
              {order?.platform || "Unknown"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-normal uppercase tracking-wide text-slate-400">
              Payment
            </span>
            <span
              className={`text-[10px] font-normal capitalize px-2 py-0.5 rounded-full border ${
                order?.payment_status === "paid"
                  ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                  : "bg-amber-50 text-amber-600 border-amber-100"
              }`}
            >
              {order?.payment_method ? `${order.payment_method} · ` : ""}
              {order?.payment_status || "Unknown"}
            </span>
          </div>
          {deliNumber && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-normal uppercase tracking-wide text-slate-400">
                External Deli
              </span>
              <span className="text-[11px] font-normal text-pink-600 truncate">
                {deliNumber}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        {isPermission && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2"
          >
            <span className="text-[10px] font-normal uppercase tracking-wide text-slate-400">
              Actions
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                title="Update Status"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(!open);
                  setSelectedOrder(order);
                }}
                className={`${iconBtn} hover:text-pink-600 hover:border-pink-200`}
              >
                <ArrowRightLeftIcon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Edit Order"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onEdit) onEdit(order._id);
                  else navigate(`/orders/edit/${order._id}`);
                }}
                className={`${iconBtn} hover:text-pink-600 hover:border-pink-200`}
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Delete Order"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDeleteShow(true);
                }}
                className={`${iconBtn} hover:text-rose-600 hover:border-rose-200`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
