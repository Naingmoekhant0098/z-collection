import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Package, PencilLine } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ProductService } from "../../../services/PostService";

const num = (v) => Number(v || 0).toLocaleString();

export default function ProductDetailDrawer({ productId, open, onOpenChange }) {
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open || !productId) return;
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      setProduct(null);
      try {
        const res = await ProductService().getById(productId);
        if (!cancelled) setProduct(res?.data?.data || null);
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, productId]);

  const variants = product?.variants || [];
  const totalInitial = variants.reduce((s, v) => s + (v.initial_stock || 0), 0);
  const totalRemaining = variants.reduce((s, v) => s + (v.remaining_stock || 0), 0);
  const totalSold = Math.max(totalInitial - totalRemaining, 0);
  const cogs = variants.reduce(
    (s, v) =>
      s +
      Math.max((v.initial_stock || 0) - (v.remaining_stock || 0), 0) *
        (v.initial_price || 0),
    0
  );
  const revenue = Number(product?.salesStats?.totalRevenue) || 0;
  const profit = revenue - cogs;

  const stats = [
    ["Cost / Unit", `${num(product?.total_cost)} Ks`],
    ["Stock Left", `${num(totalRemaining)} / ${num(totalInitial)}`],
    ["Sold Units", num(totalSold)],
    ["Revenue", `${num(revenue)} Ks`],
    ["Paid Orders", num(product?.salesStats?.paidOrders)],
    ["Unpaid Orders", num(product?.salesStats?.unpaidOrders)],
    ["Net Profit", `${num(profit)} Ks`],
    ["Status", product?.is_active ? "Active" : "Inactive"],
  ];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 overflow-y-auto border-l border-slate-200/70"
      >
        {isLoading ? (
          <div className="p-4 space-y-3 animate-pulse">
            <div className="h-44 bg-slate-100 rounded-lg" />
            <div className="h-4 bg-slate-100 rounded w-2/3" />
            <div className="h-4 bg-slate-100 rounded w-1/2" />
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-14 bg-slate-100 rounded-lg" />
            ))}
          </div>
        ) : !product ? (
          <div className="p-6 text-[11px] font-normal text-slate-400 text-center">
            Product not found
          </div>
        ) : (
          <>
            <div className="h-44 bg-slate-50 border-b border-slate-100 overflow-hidden">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-8 h-8 text-slate-300" />
                </div>
              )}
            </div>

            <SheetHeader className="px-4 pt-3 pb-0 text-left space-y-1">
              <p className="text-[10px] font-normal uppercase tracking-wide text-pink-600">
                {product.category_id?.name || "General"}
              </p>
              <SheetTitle className="text-[15px] font-normal text-slate-800 leading-snug">
                {product.name}
              </SheetTitle>
              {product.description && (
                <SheetDescription className="text-[11px] font-normal text-slate-400 leading-relaxed">
                  {product.description}
                </SheetDescription>
              )}
            </SheetHeader>

            <div className="px-4 py-3">
              <div className="grid grid-cols-2 gap-2">
                {stats.map(([label, value]) => (
                  <div
                    key={label}
                    className="border border-slate-200/70 rounded-lg px-3 py-2 min-w-0"
                  >
                    <p className="text-[10px] font-normal uppercase tracking-wide text-slate-400 truncate">
                      {label}
                    </p>
                    <p className="text-[12px] font-normal text-slate-800 truncate mt-0.5">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 pb-3">
              <h3 className="text-[11px] font-normal uppercase tracking-wide text-slate-400 mb-2">
                Pricing & Variants
              </h3>
              <div className="space-y-2">
                {variants.map((variant) => {
                  const initial = variant.initial_stock || 0;
                  const remaining = variant.remaining_stock || 0;
                  const sold = Math.max(initial - remaining, 0);
                  const price = Number(variant.price) || 0;
                  const costPrice = Number(variant.initial_price) || 0;
                  const variantProfit = sold * (price - costPrice);
                  return (
                    <div
                      key={variant._id}
                      className="border border-slate-200/70 rounded-lg p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="h-7 w-7 rounded-md bg-pink-50 border border-pink-100 text-pink-600 text-[11px] font-normal flex items-center justify-center shrink-0">
                            {variant.size}
                          </span>
                          <span className="text-[12px] font-normal text-slate-800 truncate">
                            {variant.size} · {variant.color}
                          </span>
                        </span>
                        <span className="text-[12px] font-normal text-slate-800 whitespace-nowrap">
                          {num(price)} Ks
                        </span>
                      </div>
                      <p className="text-[11px] font-normal text-slate-400">
                        Stock <span className="text-slate-600">{num(initial)}</span>
                        {" · "}Remaining{" "}
                        <span className={remaining < 5 ? "text-rose-500" : "text-pink-600"}>
                          {num(remaining)}
                        </span>
                        {" · "}Sold <span className="text-emerald-600">{num(sold)}</span>
                        {" · "}Cost <span className="text-slate-600">{num(costPrice)} Ks</span>
                        {" · "}Profit{" "}
                        <span className={variantProfit >= 0 ? "text-emerald-600" : "text-rose-500"}>
                          {num(variantProfit)} Ks
                        </span>
                      </p>
                      {variant.wholesale_prices?.length > 0 && (
                        <p className="text-[11px] font-normal text-pink-600">
                          Wholesale:{" "}
                          {variant.wholesale_prices
                            .slice()
                            .sort((a, b) => a.min_qty - b.min_qty)
                            .map((t) => `${t.min_qty}+ → ${num(t.price)} Ks`)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  );
                })}
                {variants.length === 0 && (
                  <p className="text-[11px] font-normal text-slate-400">No variants</p>
                )}
              </div>
            </div>

            <div className="sticky bottom-0 flex gap-2 px-4 py-3 bg-white border-t border-slate-100">
              <Button
                variant="outline"
                className="flex-1 h-9 text-[11px] font-normal text-slate-600 hover:text-pink-600 hover:border-pink-200 rounded-lg"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/products/${product._id}`);
                }}
              >
                <ExternalLink className="w-3.5 h-3.5" /> Full Page
              </Button>
              <Button
                className="flex-1 bg-pink-500 hover:bg-pink-600 text-white h-9 text-[11px] font-normal rounded-lg"
                onClick={() => {
                  onOpenChange(false);
                  navigate(`/products/edit/${product._id}`);
                }}
              >
                <PencilLine className="w-3.5 h-3.5" /> Edit Product
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
