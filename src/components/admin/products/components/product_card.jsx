import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  Box,
  ArrowUpRight,
  Edit,
  Trash2,
  DollarSignIcon,
  Tag,
} from "lucide-react";

import { Button } from "../../../ui/button";
import { DeleteAccountConfirmation } from "../../Dialogs/deleteAccount";

import { ProductService } from "../../../../services/PostService";
import customToast from "../../../customToast";
import ProductDetailDrawer from "../ProductDetailDrawer";

function ProductCard({ product, refresh }) {
  const navigate = useNavigate();
  const [isDeleteShow, setIsDeleteShow] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const isPermission = userData?.role == "admin";
  const totalStock =
    product?.variants?.reduce((sum, variant) => {
      return sum + (variant.remaining_stock ?? variant.initial_stock ?? 0);
    }, 0) ?? 0;

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/products/edit/${product._id}`);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setIsDeleteShow(true);
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      const res = await ProductService().deleteById(product._id);

      if (res?.data?.success) {
        customToast.success("Product Deleted Successfully");
        setIsDeleteShow(false);
        refresh?.();
      } else {
        customToast.error("Failed to delete product");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      customToast.error("Failed to delete product");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div
        onClick={() => setDrawerOpen(true)}
        className="bg-white p-3 border border-slate-200/70 rounded-lg hover:border-pink-200 transition-colors cursor-pointer group flex flex-col justify-between min-w-0"
      >
        <div>
          <div className="flex flex-row md:flex-col gap-3 items-start w-full min-w-0">
            <div className="relative flex-shrink-0 w-24 h-24 sm:w-28 sm:h-28 md:w-full md:h-36 rounded-lg overflow-hidden border border-slate-100 bg-slate-50 flex items-center justify-center">
              {product?.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <Package className="h-6 w-6 text-slate-300" />
              )}

              <div className="absolute top-1.5 right-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-normal ${
                    totalStock === 0
                      ? "bg-rose-50 text-rose-600 border border-rose-100"
                      : totalStock < 5
                      ? "bg-amber-50 text-amber-600 border border-amber-100"
                      : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                  }`}
                >
                  {totalStock === 0 ? "Out of stock" : `${totalStock} in stock`}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1 w-full min-w-0 md:mt-1">
              <h2 className="text-[13px] font-normal text-slate-800 truncate" title={product?.name}>
                {product?.name}
              </h2>

              <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-2 mt-1.5">
                <div className="text-[11px] font-normal flex items-center gap-1.5 text-slate-500">
                  <Tag className="h-3.5 w-3.5 flex-shrink-0 text-pink-400" />
                  <span className="truncate">{product?.category_id?.name || "General"}</span>
                </div>

                <div className="text-[11px] font-normal flex items-center gap-1.5 text-slate-500">
                  <DollarSignIcon className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
                  {product?.total_cost ? `${Number(product.total_cost).toLocaleString()} Ks` : "0 Ks"}
                </div>
              </div>
            </div>

            {isPermission && (
              <div className="flex flex-col md:flex-row justify-center items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg border-slate-200 text-slate-400 hover:text-pink-600 hover:border-pink-200 shadow-none"
                  onClick={handleEdit}
                >
                  <Edit className="h-3.5 w-3.5" />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-lg border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 shadow-none"
                  onClick={handleDeleteClick}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <ProductDetailDrawer
        productId={product?._id}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />

      <DeleteAccountConfirmation
        isOpen={isDeleteShow}
        data={product}
        loading={isDeleting}
        handleClose={() => setIsDeleteShow(false)}
        handleDelete={handleDelete}
      />
    </>
  );
}

export default ProductCard;
