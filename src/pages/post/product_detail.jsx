import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  DollarSign,
  PieChart,
  Layers,
  Trash,
  Trash2,
  Edit,
  Edit2,
} from "lucide-react";
import { ProductService } from "../../services/PostService";

function ProductDetail() {
  const { id } = useParams();
  const [product, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalRevenue, setTotalRevenue] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      fetchProductById(id);
    }
  }, [id]);

  const fetchProductById = async (id) => {
    try {
      setLoading(true);
      const res = await ProductService().getById(id);
      if (res.data?.success) {
        setData(res.data?.data);
        setTotalRevenue(res.data?.data?.salesStats?.totalRevenue || 0);
      }
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-xs font-mono text-slate-400 uppercase tracking-widest animate-pulse">
        Loading Document...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8 text-xs font-mono text-red-500 uppercase tracking-widest">
        Document Not Found.
      </div>
    );
  }

  const variants = product.variants || [];

  const totalInitialStock = variants.reduce(
    (acc, v) => acc + (v.initial_stock || 0),
    0
  );

  const totalRemainingStock = variants.reduce(
    (acc, v) => acc + (v.remaining_stock || 0),
    0
  );

  const totalSoldUnits = variants.reduce((acc, v) => {
    return acc + ((v.initial_stock || 0) - (v.remaining_stock || 0));
  }, 0);

  // Cost of goods sold: units actually sold (initial - remaining) x cost price
  const totalCogs = variants.reduce((acc, v) => {
    const sold = Math.max((v.initial_stock || 0) - (v.remaining_stock || 0), 0);
    return acc + sold * (v.initial_price || 0);
  }, 0);

  const totalCost = Number(product.total_cost) || 0;

  const profit = (totalRevenue || 0) - totalCogs;

  return (
    <main className="flex-1 mt-11 md:mt-0 overflow-y-auto overflow-x-hidden min-w-0 min-h-screen">
      <div className="flex items-center justify-between mb-4 md:mb-0">
        <div
          onClick={() => navigate(-1)}
          className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0 mt-0.5 shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8 items-start">
        <div className="lg:col-span-4 space-y-3 lg:sticky">
          <div className="border border-slate-200/80  overflow-hidden rounded-xl">
            <div className="aspect-[4/2] w-full bg-slate-50 overflow-hidden">
              <img
                src={
                  product.image ||
                  "https://cdn.shopify.com/s/files/1/0070/7032/articles/Clothing-Photography_1ce4a4bc-0651-43df-8260-f6d8f01628f4.jpg?v=1747247930"
                }
                alt={product.name}
                className="w-full h-full object-cover filter grayscale-[10%] contrast-[105%]"
              />
            </div>
          </div>

          <div>
            <span className="text-[10px] font-normal tracking-wide text-pink-600 uppercase">
              Product Name
            </span>

            <h1 className="text-[16px] font-normal tracking-tight text-slate-800 mt-0.5">
              {product.name}
            </h1>

            <p className="text-[11px] font-normal text-slate-500 leading-relaxed mt-1">
              {product.description || "No internal logs written."}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4 md:space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-200 bg-white py-4 border border-slate-200 rounded-2xl overflow-hidden">
            <StatBlock
              icon={<Layers className="w-3.5 h-3.5 text-slate-400" />}
              label="Category"
              value={product.category_id?.name || "Unassigned"}
            />

            <StatBlock
              icon={<DollarSign className="w-3.5 h-3.5 text-slate-400" />}
              label="Cost / Unit (အရင်း)"
              value={`${totalCost.toLocaleString()} Ks`}
            />

            <StatBlock
              icon={<Package className="w-3.5 h-3.5 text-slate-400" />}
              label="Remaining Units"
              value={`${totalRemainingStock} / ${totalInitialStock} Dress`}
              isStatus
              isActive={true}
            />

            <StatBlock
              icon={<PieChart className="w-3.5 h-3.5 text-slate-400" />}
              label="Operational Status"
              value={product.is_active ? "Active" : "Inactive"}
              isStatus
              isActive={product.is_active}
            />
            {/* <StatBlock
              icon={<DollarSign className="w-3.5 h-3.5 text-slate-400" />}
              label="Revenue"
              value={`${totalRevenue.toLocaleString()} Ks`}
            /> */}

            <StatBlock
              icon={<PieChart className="w-3.5 h-3.5 text-slate-400" />}
              label="Net Profit"
              value={`${profit.toLocaleString()} Ks`}
              isStatus
              isActive={profit >= 0}
            />

            <StatBlock
              icon={<PieChart className="w-3.5 h-3.5 text-slate-400" />}
              label="Unpaid Orders"
              value={`${Number(product?.salesStats?.unpaidOrders) || 0}`}
              isStatus
              isActive={true}
            />
             <StatBlock
              icon={<PieChart className="w-3.5 h-3.5 text-slate-400" />}
              label="Paid Orders"
              value={`${Number(product?.salesStats?.paidOrders) || 0}`}
              isStatus
              isActive={true}
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
            {variants.map((variant) => {
              const initial = variant.initial_stock || 0;
              const remaining = variant.remaining_stock || 0;
              const sold = Math.max(initial - remaining, 0);

              const price = variant.price || 0;
              const costPrice = variant.initial_price || 0;
              const variantProfit = sold * (price - costPrice);
              return (
                <div
                  key={variant._id}
                  className="flex items-center justify-between px-3 py-2.5 hover:bg-slate-50 transition"
                >
                  {/* LEFT */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600 text-[11px] font-normal shrink-0">
                      {variant.size}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[13px] font-normal text-slate-800 truncate">
                        {variant.size} · {variant.color}
                      </p>

                      <div className="flex flex-wrap gap-x-3 mt-0.5 text-[11px] font-normal text-slate-400">
                        <span>
                          Stock:{" "}
                          <span className="text-slate-600">{initial}</span>
                        </span>
                        <span>
                          Remaining:{" "}
                          <span className={remaining < 5 ? "text-rose-500" : "text-pink-600"}>{remaining}</span>
                        </span>
                        <span>
                          Sold: <span className="text-emerald-600">{sold}</span>
                        </span>
                        {variant.wholesale_prices?.length > 0 && (
                          <span className="text-pink-600">
                            Wholesale:{" "}
                            {variant.wholesale_prices
                              .slice()
                              .sort((a, b) => a.min_qty - b.min_qty)
                              .map((t) => `${t.min_qty}+ → ${Number(t.price).toLocaleString()} Ks`)
                              .join(" · ")}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 leading-tight">
                    <p className="text-[13px] font-normal text-slate-800">
                      {price.toLocaleString()} Ks
                    </p>

                    <p className="text-[11px] font-normal text-slate-400">
                      Cost {costPrice.toLocaleString()} Ks
                    </p>

                    <p
                      className={`text-[11px] font-normal ${
                        variantProfit >= 0 ? "text-emerald-600" : "text-rose-500"
                      }`}
                    >
                      Profit {variantProfit.toLocaleString()} Ks
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-6 justify-end text-[10px] font-mono text-slate-400 uppercase">
            <span>
              Doc_Created:{" "}
              {product.created_at
                ? new Date(product.created_at).toLocaleDateString()
                : "-"}
            </span>

            <span>
              Doc_Updated:{" "}
              {product.updated_at
                ? new Date(product.updated_at).toLocaleDateString()
                : "-"}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

function StatBlock({ icon, label, value, isStatus, isActive }) {
  return (
    <div className="px-6 py-2 flex flex-col gap-1 rounded-2xl">
      <span className="text-[10px] font-normal uppercase text-slate-400 tracking-wide flex items-center gap-1.5">
        {icon} {label}
      </span>

      {isStatus ? (
        <span
          className={`text-[11px] font-normal ${
            isActive ? "text-emerald-600" : "text-slate-400"
          }`}
        >
          ● {value}
        </span>
      ) : (
        <span className="text-[13px] font-normal text-slate-800">{value}</span>
      )}
    </div>
  );
}

export default ProductDetail;
