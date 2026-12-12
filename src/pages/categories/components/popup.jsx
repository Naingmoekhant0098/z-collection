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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  Tag,
  Link2,
  AlignLeft,
  Layers,
  Edit3,
  Plus,
  Edit,
  UserPlus,
  TagIcon, // Import Plus icon
} from "lucide-react";
import customToast from "../../../components/customToast";
import { CategoryService } from "../../../services/CategoryService";

export function CategoryDialog({
  isOpen,
  handleClose,
  type = "create", // "create" or "edit"
  selectedCategory,
  onRefresh,
}) {
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    is_active: true,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (selectedCategory && type === "edit") {
      setFormData({
        name: selectedCategory.name || "",

        description: selectedCategory.description || "",
        is_active: selectedCategory.is_active ?? true,
      });
    } else {
      setFormData({
        name: "",

        description: "",
        is_active: true,
      });
    }
  }, [selectedCategory, isOpen, type]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      customToast.error("Required Fields", "Name and Slug are required.");
      return;
    }
    setIsLoading(true);
    try {
      const res =
        type === "edit"
          ? await CategoryService().updateById(selectedCategory._id, formData)
          : await CategoryService().createTwo(formData);

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Operation failed");
      }
      customToast.success(
        "Success",
        `Category ${type === "edit" ? "updated" : "created"} successfully`
      );
      onRefresh();
      handleClose();
    } catch (error) {
      customToast.error("Error", "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[450px] rounded-lg p-0 overflow-hidden border border-slate-200/70">
        <form onSubmit={handleSave}>
        <DialogHeader className="p-4 pb-2">
            <div className="flex items-center gap-3  border-b pb-3">
              <div className="p-1.5 rounded-lg bg-pink-50 border border-pink-100 text-pink-600 ">
                {type === "edit" ? (
                  <Edit className="w-4 h-4" />
                ) : (
                  <TagIcon className="w-4 h-4" />
                )}
              </div>

              <DialogTitle className="text-[13px] font-normal text-slate-800">
                {type === "edit" ? "Edit Category" : "Create Category"}
              </DialogTitle>
            </div>
          </DialogHeader>
          <div className="p-4 pt-2 space-y-4 bg-white">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                Name
              </Label>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-3.5 w-3.5" />
                <Input
                  name="name"
                  placeholder="e.g. Casual Wear"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="pl-9 h-9 border-slate-200 rounded-lg text-[11px] font-normal text-slate-600 bg-white focus:ring-2 focus:ring-pink-100"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-normal tracking-wide text-slate-400 ml-1">
                Description
              </Label>
              <div className="relative">
                <AlignLeft className="absolute left-3 top-3 text-slate-400 h-3.5 w-3.5" />
                <Textarea
                  placeholder="Type your description here."
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="pl-9 min-h-[90px] border-slate-200 rounded-lg text-[11px] font-normal text-slate-600 focus:ring-2 focus:ring-pink-100"
                />
              </div>
            </div>
            
          </div>

          <DialogFooter className="p-4 pt-3 bg-white border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              className="h-9 text-[11px] font-normal rounded-lg text-slate-500 px-4"
            >
              Cancel
            </Button>

            {/* Dynamic Button UI */}
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-pink-500 hover:bg-pink-600 text-white h-9 px-5 rounded-lg text-[11px] font-normal transition-colors"
            >
              {isLoading ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : type === "edit" ? (
                <>Update Category</>
              ) : (
                <>Add Category</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
