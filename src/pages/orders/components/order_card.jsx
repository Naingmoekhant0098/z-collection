// components/order_card.jsx
import React, { useState } from "react";
import {
  ShoppingBag,
  ChevronDown,
  Edit3,
  Trash2,
  Eye,
  RefreshCcw,
  ArrowRightLeftIcon,
  Package,
} from "lucide-react";
import { format, isValid, set } from "date-fns";
import { useNavigate } from "react-router-dom";
import { DeleteAccountConfirmation } from "../../../components/admin/Dialogs/deleteAccount";
import { OrderService } from "../../../services/OrderService";
import customToast from "../../../components/customToast";
import { UpdateStatusDialog } from "./update_status_dialog";
export default function OrderCard({
  order,
  isLoading,
  onEdit,
  onDelete,
  refresh,
}) {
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
        // navigate("/orders");
      }
    } catch (error) {
      console.error("Error deleting order:", error);
    }
  };

  const navigate = useNavigate();
  if (isLoading || !order) {
    return (
      <div className="bg-white p-5 rounded-xl border border-slate-100 animate-pulse h-[160px]" />
    );
  }
  const statusConfig = {
    pending: {
      label: "Pending",
      color: "text-amber-500 bg-amber-50/60 border-amber-100",
    },
    delivered: {
      label: "Delivered",
      color: "text-sky-500 bg-sky-50/60 border-sky-100",
    },
    cancelled: {
      label: "Cancelled",
      color: "text-rose-400 bg-rose-50/60 border-rose-100",
    },
  };

  const normalizedStatus = order?.status?.toLowerCase() || "new";
  const badge = statusConfig[normalizedStatus] || statusConfig.new;

  const totalItems =
    order?.items?.reduce((acc, item) => acc + (item?.quantity || 0), 0) || 0;
  const displayAmount = order?.total_amount
    ? order.total_amount.toLocaleString()
    : "0";

  const orderSlug = order?.order_number?.includes("-")
    ? order.order_number.split("-")[1]
    : order?.order_number?.slice(-6) || "4237";

  const orderDate = order?.created_at ? new Date(order.created_at) : new Date();
  const formattedDate = isValid(orderDate)
    ? format(orderDate, "MM/dd/yyyy")
    : "—";

  return (
    <div>
      <DeleteAccountConfirmation
        isOpen={isDeleteShow}
        data={order}
        handleClose={() => {
          setIsDeleteShow(false);
        }}
        handleDelete={handleDelete}
      />
      <div
        onClick={() => navigate(`/orders/${order._id}`)}
        className="bg-white p-4 hover:shadow-sm active:scale-[0.99] active:bg-white/10 rounded-3xl border border-slate-200  flex flex-col justify-between text-slate-800"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full bg-amber-100/80 flex items-center justify-center text-amber-600 border border-amber-200/40">
              <ShoppingBag className="h-4 w-4 fill-amber-500/20" />
              <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-1 h-1.5 border-r border-b border-white rotate-45 transform -translate-y-[0.5px]" />
              </div>
            </div>

            <div>
              <h4 className="font-bold tracking-wider text-xs text-slate-900 leading-tight">
                {order?.royal_order_number || order.external_deli_number}
              </h4>
              <p className="text-[11px] font-mono font-medium text-slate-400 mt-0.5 uppercase">
                CREATED DATE {formattedDate}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border tracking-wide ${badge.color}`}
            >
              {badge.label}
            </span>
          </div>
        </div>
        <div className="my-1.5 flex items-center justify-between gap-4">
          <div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">
              {displayAmount}
            </span>
            <span className="text-xs font-bold text-slate-900 ml-1">Ks</span>
          </div>
          <div className="flex text-[11px]  items-center">
            <span className=" font-medium">No of dresses :</span>
            <span className="text-slate-700 font-semibold"> {totalItems}</span>
          </div>
        </div>

        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-1.5 py-1.5 border-t border-slate-50"
        >
          <span className="text-[10px]     uppercase tracking-wider">
            Platform
          </span>

          <div className=" text-[10px] capitalize  bg-green-100 text-green-500 px-2 rounded-full">
            {order?.platform ? order?.platform : "Unknow"}
          </div>
        </div>

        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-1.5 py-1.5 border-t border-slate-50"
        >
          <span className="text-[10px]     uppercase tracking-wider">
            Payment Status
          </span>

          <div
            className={`text-[10px]  capitalize  ${
              order?.payment_status == "unpaid"
                ? "text-red-500 bg-red-100"
                : "text-blue-500 bg-blue-100"
            }  px-2 rounded-full`}
          >
            {order?.payment_status ? order?.payment_status : "Unknow"}
          </div>
        </div>

        {isPermission && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-50"
          >
            <span className="text-[10px]     uppercase tracking-wider">
              Actions
            </span>

            <div className="flex items-center gap-1">

            {/* <button
                type="button"
                title="Manage Stock"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(!open);
                  setSelectedOrder(order);
                }}
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
              >
                <Package className="w-3.5 h-3.5" />
              </button> */}


              <button
                type="button"
                title="Edit Order"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(!open);
                  setSelectedOrder(order);
                }}
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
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
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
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
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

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
    </div>
  );
}
