import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BadgePercent, Eye, PencilLine, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CustomPagination from "../../components/pagination/pagination";
import customToast from "../../components/customToast";
import { ProductService } from "../../services/PostService";
import ProductDetailDrawer from "../../components/admin/products/ProductDetailDrawer";

const num = (v) => Number(v || 0).toLocaleString();

const lowestTier = (v) =>
  (v.wholesale_prices || []).reduce(
    (min, t) => (min == null || t.price < min.price ? t : min),
    null
  );

const discountPct = (v) => {
  const tier = lowestTier(v);
  if (!tier || !v.price) return null;
  return Math.round((1 - tier.price / v.price) * 100);
};

function TierChips({ variant }) {
  return (
    <span className="flex flex-wrap gap-1">
      {(variant.wholesale_prices || [])
        .slice()
        .sort((a, b) => a.min_qty - b.min_qty)
        .map((t, i) => (
          <span
            key={i}
            className="text-[10px] font-normal text-pink-600 bg-pink-50 border border-pink-100 rounded-full px-2 py-0.5 whitespace-nowrap"
          >
            {t.min_qty}+ · {num(t.price)} Ks
          </span>
        ))}
    </span>
  );
}

export default function WholesaleProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({
    totalProducts: 0,
    totalVariants: 0,
    totalTiers: 0,
  });
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const isPermission = userData?.role == "admin";

  const fetchWholesale = async () => {
    setIsLoading(true);
    try {
      const res = await ProductService().fetchWholesale({
        page,
        limit: 10,
        search: searchText,
      });
      if (res?.success) {
        setProducts(res.data?.products || []);
        setSummary(
          res.data?.summary || {
            totalProducts: 0,
            totalVariants: 0,
            totalTiers: 0,
          }
        );
        setTotalPage(res.data?.totalPages || 1);
      } else {
        customToast.error("Error fetching wholesale products");
      }
    } catch {
      customToast.error("Error fetching wholesale products");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWholesale();
  }, [page, searchText]);

  // Flatten to one row per variant that has wholesale tiers
  const rows = useMemo(
    () =>
      products.flatMap((p) =>
        (p.variants || [])
          .filter((v) => v.wholesale_prices?.length)
          .map((variant) => ({ product: p, variant }))
      ),
    [products]
  );

  const summaryCards = [
    { label: "Wholesale Products", value: summary.totalProducts },
    { label: "Variants with Wholesale", value: summary.totalVariants },
    { label: "Price Tiers", value: summary.totalTiers },
  ];

  return (
    <div className="overflow-y-auto overflow-x-hidden w-full min-w-0 mt-11 md:mt-0">
      <div className="w-full min-w-0 space-y-3 md:space-y-4">
        <Breadcrumb className="mb-1">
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
              <BreadcrumbLink
                href="/products"
                onClick={(e) => { e.preventDefault(); navigate("/products"); }}
              >
                Products
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-slate-700">Wholesale</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              className="pl-9 h-9 text-[11px] font-normal border-slate-200 rounded-lg bg-white"
              placeholder="Search wholesale product..."
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
            />
          </div>
          {isPermission && (
            <Button
              onClick={() => navigate("/products/create")}
              className="bg-pink-500 hover:bg-pink-600 text-white h-9 text-[11px] font-normal rounded-lg shrink-0"
            >
              <Plus className="h-3.5 w-3.5" /> Add Product
            </Button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 md:gap-3">
          {summaryCards.map((c) => (
            <div
              key={c.label}
              className="p-3 rounded-lg border border-slate-200/70 bg-white min-w-0"
            >
              <p className="flex items-center gap-1.5 text-[10px] font-normal uppercase tracking-wide text-slate-400">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-pink-400 shrink-0" />
                <span className="truncate">{c.label}</span>
              </p>
              <p className="text-[15px] font-normal text-slate-800 mt-1 truncate">
                {num(c.value)}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg border border-slate-200/70 p-3 min-w-0">
          {isLoading ? (
            <div className="space-y-2 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-10 bg-slate-100 rounded-md" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <p className="text-[11px] font-normal text-slate-400 py-12 text-center">
              No wholesale products found
            </p>
          ) : (
            <>
              {/* Mobile stacked cards */}
              <div className="md:hidden space-y-2">
                {rows.map(({ product, variant }, i) => (
                  <div
                    key={`${product._id}-${variant._id || i}`}
                    onClick={() => {
                      setSelectedProductId(product._id);
                      setDrawerOpen(true);
                    }}
                    className="border border-slate-200/70 rounded-lg p-3 space-y-2 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-normal text-slate-800 leading-snug break-words min-w-0">
                        {product.name}
                      </p>
                      <span className="text-[10px] font-normal text-pink-600 bg-pink-50 border border-pink-100 rounded-full px-2 py-0.5 shrink-0">
                        {variant.size} · {variant.color}
                      </span>
                    </div>
                    <TierChips variant={variant} />
                    <div className="flex flex-wrap gap-x-3 text-[11px] font-normal text-slate-400">
                      <span>Retail <span className="text-slate-700">{num(variant.price)} Ks</span></span>
                      <span>Cost <span className="text-slate-700">{num(variant.initial_price)} Ks</span></span>
                      <span>Stock <span className="text-slate-700">{num(variant.remaining_stock)}</span></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent border-slate-100">
                      {["Product", "Variant", "Retail", "Cost", "Wholesale Tiers", "Max Discount", "Stock", "Actions"].map(
                        (h) => (
                          <TableHead
                            key={h}
                            className="text-[10px] font-normal uppercase tracking-wide text-slate-400 whitespace-nowrap"
                          >
                            {h}
                          </TableHead>
                        )
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map(({ product, variant }, i) => {
                      const pct = discountPct(variant);
                      return (
                        <TableRow key={`${product._id}-${variant._id || i}`} className="border-slate-100">
                          <TableCell className="min-w-[180px]">
                            <div className="flex items-center gap-2.5">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt=""
                                  className="w-8 h-8 rounded-md object-cover border border-slate-100 shrink-0"
                                />
                              ) : (
                                <span className="w-8 h-8 rounded-md bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0">
                                  <BadgePercent className="w-4 h-4 text-pink-400" />
                                </span>
                              )}
                              <div className="min-w-0 leading-tight">
                                <p className="text-[11px] font-normal text-slate-700 truncate max-w-[220px]">
                                  {product.name}
                                </p>
                                <p className="text-[10px] font-normal text-slate-400 truncate max-w-[220px]">
                                  {product.category_id?.name || "General"}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-[11px] font-normal text-slate-600 whitespace-nowrap">
                            {variant.size} · {variant.color}
                          </TableCell>
                          <TableCell className="text-[11px] font-normal text-slate-700 whitespace-nowrap">
                            {num(variant.price)} Ks
                          </TableCell>
                          <TableCell className="text-[11px] font-normal text-slate-500 whitespace-nowrap">
                            {num(variant.initial_price)} Ks
                          </TableCell>
                          <TableCell className="min-w-[190px]">
                            <TierChips variant={variant} />
                          </TableCell>
                          <TableCell className="text-[11px] font-normal text-pink-600 whitespace-nowrap">
                            {pct != null && pct > 0 ? `${pct}% off` : "-"}
                          </TableCell>
                          <TableCell
                            className={`text-[11px] font-normal whitespace-nowrap ${
                              (variant.remaining_stock || 0) < 5 ? "text-rose-500" : "text-slate-600"
                            }`}
                          >
                            {num(variant.remaining_stock)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5">
                              <Button
                                variant="outline"
                                size="icon"
                                title="View product"
                                className="h-8 w-8 rounded-lg border-slate-200 text-slate-400 hover:text-pink-600 hover:border-pink-200 shadow-none"
                                onClick={() => {
                                  setSelectedProductId(product._id);
                                  setDrawerOpen(true);
                                }}
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                              {isPermission && (
                                <Button
                                  variant="outline"
                                  size="icon"
                                  title="Edit tiers"
                                  className="h-8 w-8 rounded-lg border-slate-200 text-slate-400 hover:text-pink-600 hover:border-pink-200 shadow-none"
                                  onClick={() => navigate(`/products/edit/${product._id}`)}
                                >
                                  <PencilLine className="h-3.5 w-3.5" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </div>

        <CustomPagination currentPage={page} totalPages={totalPage} onPageChange={setPage} />

        <ProductDetailDrawer
          productId={selectedProductId}
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
        />
      </div>
    </div>
  );
}
