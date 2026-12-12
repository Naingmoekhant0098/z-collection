import { Button } from "../../ui/button";
import { Plus, PackageOpen, Search, File } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../ui/breadcrumb";
import { useEffect, useState } from "react";
import { Input } from "../../ui/input";
import customToast from "../../customToast";
import CustomPagination from "../../pagination/pagination";
import { ProductService } from "../../../services/PostService";
import { useNavigate } from "react-router-dom";
import ProductCard from "./components/product_card";
import { DatePickerWithRange } from "./components/date_picker";
import { format, toDate } from "date-fns";
import OrderCardSkeleton from "../../../pages/orders/components/order_loading";

export function ProductTable() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [date, setDate] = useState(null);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const isPermission = userData?.role == "admin";

  const [order, setOrder] = useState("desc");

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await ProductService().fetchAll({
        page,
        search: searchText,
        order,
        fromDate: date ? format(date.from, "yyyy-MM-dd") : undefined,
        toDate: date ? format(date.to, "yyyy-MM-dd") : undefined,
      });

      if (response.data?.success) {
        setProducts(response.data?.data?.products || []);
       
        setTotalPage(
          response?.data?.data?.totalPages ||
            Math.ceil(
              (response?.data?.data?.total || 0) /
                (response?.data?.data?.limit || 1)
            ) ||
            1
        );
      } else {
        customToast.error("Error Fetching Products", response?.message);
      }
    } catch (err) {
      customToast.error("Unexpected error");
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, [page, searchText, order, date]);

  const generateExcel = async () => {
    try {
      setIsExporting(true);
      const fromStr = date?.from ? format(date?.from, "yyyy-MM-dd") : undefined;
      const toStr = date?.to ? format(date?.to, "yyyy-MM-dd") : undefined;
      const blob = await await ProductService().generateExcelProduct({
        fromDate: fromStr,
        toDate: toStr,
      });
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Inventory_Report_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      setIsExporting(false);
    } catch (error) {
      setIsExporting(false);
      console.log(error);
      customToast.error("Export Failed", "Could not generate Excel file");
    }
  };

  const onPageChange = (page) => {
    setPage(page);
  };

  return (
    <div className="mt-11 md:mt-0 min-w-0">
      <Breadcrumb className="mb-3 md:mb-4">
        <BreadcrumbList className="text-[11px] gap-1.5">
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/"
              onClick={(e) => { e.preventDefault(); navigate("/"); }}
            >
              Dashboard
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="text-slate-700">Products</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap items-center gap-2 justify-between mb-3">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <Input
            className="pl-9 h-9 text-[11px] font-normal border-slate-200 rounded-lg bg-white"
            placeholder="Search product..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
          />
        </div>
        {isPermission && (
        <div className="flex gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={() => {
              generateExcel();
            }}
            className="h-9 text-[11px] font-normal text-slate-600 hover:text-pink-600 hover:border-pink-200 rounded-lg"
          >
            <File className="h-3.5 w-3.5" />
            Export
          </Button>

            <Button
              onClick={() => {
                navigate("/products/create");
              }}
              className="bg-pink-500 hover:bg-pink-600 text-white h-9 text-[11px] font-normal rounded-lg"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Button>
        </div> )}
      </div>
      <div className="flex flex-wrap gap-2 mb-3 [&>*]:flex-1 [&>*]:basis-44 [&>*]:min-w-[150px] max-w-xl">
        <DatePickerWithRange date={date} setDate={setDate} />

        <Select value={order} onValueChange={setOrder}>
          <SelectTrigger className="w-full min-w-0 h-9 text-[11px] font-normal text-slate-600 border-slate-200 rounded-lg bg-white hover:bg-slate-50 focus:ring-2 focus:ring-slate-100 transition-all outline-none">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>

          <SelectContent className="rounded-lg shadow-sm border-slate-100">
            <SelectItem
              value="desc"
              className="text-[11px] font-normal text-slate-600 cursor-pointer"
            >
              Newest first
            </SelectItem>
            <SelectItem
              value="asc"
              className="text-[11px] font-normal text-slate-600 cursor-pointer"
            >
              Oldest first
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 w-full min-w-0 gap-3 mb-4">
        {isLoading ? (
          [...Array(8)].map((_, i) => <OrderCardSkeleton key={i} />)
        ) : products?.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              refresh={fetchProducts}
            />
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-slate-400 text-[11px] font-normal bg-white border border-slate-200/70 rounded-lg">
            No products found
          </div>
        )}
      </div>

      <CustomPagination
        currentPage={page}
        totalPages={totalPage}
        onPageChange={onPageChange}
      />
    </div>
  );
}
