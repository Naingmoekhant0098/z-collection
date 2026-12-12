import { Calendar, Edit, ShirtIcon, Trash2 } from "lucide-react";
import React from "react";
import { Button } from "../../../components/ui/button";

function CategoryCard({ category, handleDelete, handleEdit }) {
  const joined = category?.created_at
    ? new Date(category.created_at).toLocaleDateString("en-GB")
    : "-";

  return (
    <div className="group bg-white p-4 rounded-lg border border-slate-200/70 hover:border-pink-200 transition-colors flex flex-col justify-between min-w-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2 rounded-lg bg-pink-50 border border-pink-100 text-pink-500 shrink-0">
          <ShirtIcon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-[13px] font-normal text-slate-800 truncate">
            {category.name}
          </h3>
          <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-normal mt-0.5">
            <Calendar className="w-3 h-3" />
            <span>{joined}</span>
          </div>
        </div>
        <span
          className={`text-[10px] font-normal capitalize px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
            category.is_active
              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
              : "bg-slate-50 text-slate-500 border-slate-200"
          }`}
        >
          {category.is_active ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="flex gap-2 mt-3 border-t border-slate-100 pt-3">
        <Button
          variant="outline"
          size="sm"
          title="Edit category"
          onClick={() => handleEdit("edit", category)}
          className="flex-1 h-8 rounded-lg border border-slate-200 text-[11px] font-normal text-slate-500 hover:text-pink-600 hover:border-pink-200 shadow-none"
        >
          <Edit className="h-3.5 w-3.5" /> Edit
        </Button>

        <Button
          variant="outline"
          size="sm"
          title="Delete category"
          onClick={() => handleDelete(category._id)}
          className="flex-1 h-8 rounded-lg border border-slate-200 text-[11px] font-normal text-slate-500 hover:text-rose-600 hover:border-rose-200 shadow-none"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </Button>
      </div>
    </div>
  );
}

export default CategoryCard;
