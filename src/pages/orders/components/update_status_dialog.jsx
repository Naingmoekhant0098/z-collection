"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Button } from "../../../components/ui/button";

export function UpdateStatusDialog({ isOpen, handleClose, order, onUpdate }) {
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  useEffect(() => {
    if (order) {
      setStatus(order.status ?? "");
      setPaymentStatus(order.payment_status ?? "");
      setPaymentMethod(order.payment_method ?? "");
    }
  }, [order]);

  console.log(order?.payment_status);
  const handleSubmit = () => {
    onUpdate({
      status,
      payment_status: paymentStatus,
      payment_method: paymentMethod,
    });

    handleClose(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md rounded-3xl!">
        <DialogHeader>
          <DialogTitle>Update Order Status</DialogTitle>
          <DialogDescription>
            Update the fulfillment, payment status, and payment method.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger
              className="
    w-full 
    h-10 
    text-xs 
    text-slate-700 
    border-slate-200 
    rounded-lg 
    bg-slate-50/50 
    hover:bg-white 
    focus:bg-white 
    focus:ring-2 
    focus:ring-slate-100 
    transition-all 
    outline-none
  "
            >
              <SelectValue placeholder="Fulfillment Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem className=" text-xs" value="pending">
                Pending
              </SelectItem>
              
              <SelectItem className=" text-xs" value="delivered">
                Delivered
              </SelectItem>
              <SelectItem className=" text-xs" value="cancelled">
                Cancelled
              </SelectItem>
            </SelectContent>
          </Select>

          <Select value={paymentStatus} onValueChange={setPaymentStatus}>
            <SelectTrigger
              className="
    w-full 
    h-10 
    text-xs 
    text-slate-700 
    border-slate-200 
    rounded-lg 
    bg-slate-50/50 
    hover:bg-white 
    focus:bg-white 
    focus:ring-2 
    focus:ring-slate-100 
    transition-all 
    outline-none
  "
            >
              <SelectValue placeholder="Payment Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem className=" text-xs" value="unpaid">
                Unpaid
              </SelectItem>
              <SelectItem className=" text-xs" value="paid">
                Paid
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Payment Method */}
          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger
              className="
    w-full 
    h-10 
    text-xs 
    text-slate-700 
    border-slate-200 
    rounded-lg 
    bg-slate-50/50 
    hover:bg-white 
    focus:bg-white 
    focus:ring-2 
    focus:ring-slate-100 
    transition-all 
    outline-none
  "
            >
              <SelectValue placeholder="Payment Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem className=" text-xs" value="COD">
                Cash on Delivery (COD)
              </SelectItem>
              <SelectItem className=" text-xs" value="cash">
                Cash
              </SelectItem>
              <SelectItem className=" text-xs" value="kpay">
                KPay
              </SelectItem>
              <SelectItem className=" text-xs" value="wave">
                Wave Pay
              </SelectItem>
              <SelectItem className=" text-xs" value="banking">
                Mobile Banking
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button
            size={"sm"}
            variant="outline"
            onClick={() => handleClose(false)}
          >
           <div className=" text-xs"> Cancel</div>
          </Button>

          <Button size={"sm"} onClick={handleSubmit}>
            <span className="  font-medium! text-xs">Update Status</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
