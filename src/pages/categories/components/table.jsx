

import { useEffect, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  LayoutGrid,
  Search,
  Shirt,
  ShirtIcon,
} from "lucide-react";
import { CardContent, CardHeader } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import customToast from "../../../components/customToast";
import { CategoryService } from "../../../services/CategoryService";
import { CategoryDialog } from "./popup";
import CategoryCard from "./card";

export function CategoryTable() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [order, setOrder] = useState("desc");

  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState("create");
  const [selectedCategory, setSelectedCategory] = useState(null);

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const response = await CategoryService().fetchAll({
        order,
        search: searchText,
      });
      if (response.data?.success) {
        setCategories(response.data?.data || []);
      }
    } catch (error) {
      customToast.error("Error Fetching Categories");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [searchText, order]);

  const handleCloseDialog = () => {
    setIsOpen(false);
    setSelectedCategory(null);
    setType("create");
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this category?")) {
      try {
        await CategoryService().deleteById(id);
        customToast.success("Success", "Category removed");
        fetchCategories();
      } catch (error) {
        customToast.error("Failed to delete");
      }
    }
  };
const handleEdit=async(status,selectedCategory)=>{
  setType(status);
  setSelectedCategory(selectedCategory);
  setIsOpen(true);

}
  return (
    <div className="w-full min-w-0">
      <div className="flex flex-wrap items-center gap-2 justify-between mb-3">
        <div className="flex flex-wrap gap-2 flex-1 min-w-0 [&>*]:flex-1 [&>*]:basis-44 [&>*]:min-w-[150px] max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search categories..."
              className="pl-9 h-9 text-[11px] font-normal border-slate-200 rounded-lg bg-white"
            />
          </div>
          <Select value={order} onValueChange={setOrder}>
            <SelectTrigger className="w-full min-w-0 h-9 text-[11px] font-normal text-slate-600 border-slate-200 rounded-lg bg-white hover:bg-slate-50 focus:ring-2 focus:ring-slate-100 transition-all outline-none">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent className="rounded-lg shadow-sm border-slate-100">
              <SelectItem value="desc" className="text-[11px] font-normal text-slate-600 cursor-pointer">
                Newest first
              </SelectItem>
              <SelectItem value="asc" className="text-[11px] font-normal text-slate-600 cursor-pointer">
                Oldest first
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          onClick={() => {
            setType("create");
            setSelectedCategory(null);
            setIsOpen(true);
          }}
          className="bg-pink-500 hover:bg-pink-600 text-white h-9 text-[11px] font-normal rounded-lg shrink-0"
        >
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Category
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 min-w-0">
        {isLoading ? (
          [...Array(8)].map((_, i) => (
            <div key={i} className="h-[104px] bg-slate-100 rounded-lg animate-pulse" />
          ))
        ) : categories.length > 0 ? (
          categories.map((category) => (
            <CategoryCard key={category._id} handleEdit={handleEdit} category={category} handleDelete={handleDelete} />
          ))
        ) : (
          <div className="col-span-full py-12 text-center bg-white rounded-lg border border-slate-200/70 text-slate-400 text-[11px] font-normal">
            No categories found.
          </div>
        )}
      </div>

      <CategoryDialog
        isOpen={isOpen}
        handleClose={handleCloseDialog}
        type={type}
        selectedCategory={selectedCategory}
        onRefresh={fetchCategories}
      />
    </div>
  );
}
