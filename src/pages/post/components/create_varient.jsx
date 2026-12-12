 


import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Ruler,
  Palette,
  Package,
  Banknote,
  Edit3,
  Shirt,
  Trash,
  Plus,
} from "lucide-react";
import customToast from "../../../components/customToast/index";

export function ProductVariantDialog({
  isOpen,
  handleClose,
  type = "create",
  variantData,
  submitVariant,
}) {
  const [formData, setFormData] = useState({
    size: "",
    color: "",
    initial_stock: "",
    remaining_stock: "",
    price: "",
    initial_price: "",
    wholesale_prices: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [tier, setTier] = useState({ min_qty: "", price: "" });

  // Keep track of the original initial stock loaded from database for editing
  const [baseInitialStock, setBaseInitialStock] = useState(0);
  const [baseRemainingStock, setBaseRemainingStock] = useState(0);

  useEffect(() => {
    if (isOpen) {
      if (type === "edit" && variantData) {
        const initial = variantData.initial_stock ?? 0;
        const remaining = variantData.remaining_stock ?? initial;
        
        setBaseInitialStock(initial);
        setBaseRemainingStock(remaining);

        setFormData({
          size: variantData.size || "",
          color: variantData.color || "",
          price: variantData.price || "",
          initial_stock: initial,
          remaining_stock: remaining,
          initial_price: variantData.initial_price || "",
          wholesale_prices: variantData.wholesale_prices || [],
        });
      } else {
        setBaseInitialStock(0);
        setBaseRemainingStock(0);
        setFormData({
          size: "",
          color: "",
          initial_stock: "",
          remaining_stock: "",
          price: "",
          initial_price: "",
          wholesale_prices: [],
        });
      }
    }
  }, [variantData, isOpen, type]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData((prev) => {
      const updatedData = { ...prev, [name]: value };

      if (name === "initial_stock") {
        const newInitial = Number(value) || 0;

        if (type === "create") {
          // In create mode, remaining stock automatically matches initial stock
          updatedData.remaining_stock = value;
        } else if (type === "edit") {
          // In edit mode, calculate the difference (delta) added/removed from the initial stock
          const diff = newInitial - baseInitialStock;
          const calculatedRemaining = baseRemainingStock + diff;
          // Ensure remaining stock doesn't drop below 0
          updatedData.remaining_stock = Math.max(0, calculatedRemaining);
        }
      }

      return updatedData;
    });
  };

  const addTier = () => {
    if (!tier.min_qty || !tier.price) {
      customToast.error("Fill tier info");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      wholesale_prices: [
        ...prev.wholesale_prices,
        { min_qty: Number(tier.min_qty), price: Number(tier.price) },
      ],
    }));
    setTier({ min_qty: "", price: "" });
  };

  const removeTier = (index) => {
    setFormData((prev) => ({
      ...prev,
      wholesale_prices: prev.wholesale_prices.filter((_, i) => i !== index),
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (
      !formData.size ||
      !formData.color ||
      formData.price === "" ||
      formData.remaining_stock === "" ||
      formData.initial_price === "" ||
      formData.wholesale_prices.length === 0
    ) {
      customToast.error(
        "Missing Info",
        "Please fill in all details and add at least one wholesale tier."
      );
      setIsLoading(false);
      return;
    }

    const payload = {
      ...formData,
      price: Number(formData.price),
      initial_stock: Number(formData.initial_stock),
      remaining_stock: Number(formData.remaining_stock),
      initial_price: Number(formData.initial_price),
      wholesale_prices: formData.wholesale_prices,
    };

    submitVariant(payload);
    setIsLoading(false);
    handleClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] rounded-lg p-0 overflow-hidden border border-slate-200/70">
        <form onSubmit={handleSave}>
          <DialogHeader className="p-4 pb-2">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-pink-50 border border-pink-100 rounded-lg text-pink-600">
                {type === "edit" ? (
                  <Edit3 className="w-3.5 h-3.5" />
                ) : (
                  <Shirt className="w-3.5 h-3.5" />
                )}
              </div>
              <DialogTitle className="text-[13px] font-normal text-slate-800">
                {type === "edit" ? "Update Variant" : "New Variant"}
              </DialogTitle>
            </div>
          </DialogHeader>

          <div className="p-4 space-y-4 bg-white max-h-[70vh] overflow-y-auto">
            {/* Size & Color Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                  Size
                </Label>
                <div className="relative">
                  <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5 z-10" />
                  <Select
                    value={formData.size}
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, size: value }))
                    }
                  >
                    <SelectTrigger className="pl-9 w-full h-9 border-slate-200 rounded-lg text-[11px] font-normal text-slate-600 bg-white">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="Free">Free</SelectItem>
                      <SelectItem value="XS">XS</SelectItem>
                      <SelectItem value="S">S</SelectItem>
                      <SelectItem value="M">M</SelectItem>
                      <SelectItem value="L">L</SelectItem>
                      <SelectItem value="XL">XL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                  Color
                </Label>
                <div className="relative">
                  <Palette className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
                  <Input
                    name="color"
                    placeholder="Red..."
                    value={formData.color}
                    onChange={handleInputChange}
                    className="pl-9 h-9 border-slate-200 rounded-lg text-[11px] font-normal text-slate-600 bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                  Initial Stock
                </Label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
                  <Input
                    name="initial_stock"
                    placeholder="Eg : 20"
                    type="number"
                    value={formData.initial_stock}
                    onChange={handleInputChange}
                    className="pl-9 h-9 border-slate-200 rounded-lg text-[11px] font-normal text-slate-600 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                  Remaining Stock
                </Label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
                  <Input
                    name="remaining_stock"
                    placeholder="Eg : 5"
                    type="number"
                    value={formData.remaining_stock}
                    onChange={handleInputChange}
                    disabled={type === "edit"} // Keep it automatic or enable if you want manual control
                    className="pl-9 h-9 border-slate-200 rounded-lg text-[11px] font-normal text-slate-600 bg-slate-50"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                Initial Price (Ks)
              </Label>
              <div className="relative">
                <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
                <Input
                  name="initial_price"
                  placeholder="Eg : 17000"
                  type="number"
                  value={formData.initial_price}
                  onChange={handleInputChange}
                  className="pl-9 h-9 text-[11px] font-normal text-slate-600 border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                Sell Price (Ks)
              </Label>
              <div className="relative">
                <Banknote className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
                <Input
                  name="price"
                  placeholder="Eg : 12000"
                  type="number"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="pl-9 h-9 text-[11px] font-normal text-slate-600 border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            {/* Wholesale Pricing Section with Display */}
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                Wholesale Pricing
              </Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min Qty"
                  value={tier.min_qty}
                  onChange={(e) =>
                    setTier((p) => ({ ...p, min_qty: e.target.value }))
                  }
                />
                <Input
                  type="number"
                  placeholder="Price"
                  value={tier.price}
                  onChange={(e) =>
                    setTier((p) => ({ ...p, price: e.target.value }))
                  }
                />
                <Button type="button" onClick={addTier}>
                  <Plus />
                </Button>
              </div>
              <div className="space-y-1 mt-2">
                {formData.wholesale_prices.map((t, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center text-[11px] font-normal text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100"
                  >
                    <span className="font-medium text-slate-700">
                      Min Qty: {t.min_qty}+ → <strong className="text-pink-600">{t.price.toLocaleString()} Ks</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTier(i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="p-4 pt-3 bg-white border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="h-9 rounded-lg text-[11px] font-normal text-slate-500 hover:text-slate-800"
            >
              Close
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-pink-500 hover:bg-pink-600 text-white h-9 text-[11px] font-normal rounded-lg"
            >
              {isLoading ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : type === "edit" ? (
                "Update Details"
              ) : (
                "Add Variant"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default ProductVariantDialog;