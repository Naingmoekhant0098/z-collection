// import { useEffect, useState } from "react";
// import { Search, File, Plus } from "lucide-react";
// import { Input } from "../../../components/ui/input";
// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbLink,
//   BreadcrumbList,
//   BreadcrumbPage,
//   BreadcrumbSeparator,
// } from "../../../components/ui/breadcrumb";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../../../components/ui/select";
// import CustomPagination from "../../../components/pagination/pagination";
// import customToast from "../../../components/customToast";
// import OrderCard from "./order_card";
// import { DatePickerWithRange } from "../../../components/admin/products/components/date_picker";
// import { format } from "date-fns";
// import { OrderService } from "../../../services/OrderService";
// import { Button } from "../../../components/ui/button";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import OrderCardSkeleton from "./order_loading";
// import { ProductService } from "../../../services/PostService";

// export function OrderReportTable() {
//   const [orders, setOrders] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);

//   // Reporting summary states including paid/unpaid breakdowns
//   const [totalAmount, setTotalAmount] = useState(0);
//   const [totalReportOrders, setTotalReportOrders] = useState(0);
//   const [paidOrdersCount, setPaidOrdersCount] = useState(0);
//   const [paidOrdersAmount, setPaidOrdersAmount] = useState(0);
//   const [unpaidOrdersCount, setUnpaidOrdersCount] = useState(0);
//   const [unpaidOrdersAmount, setUnpaidOrdersAmount] = useState(0);

//   const [searchParams, setSearchParams] = useSearchParams();
//   const [searchText, setSearchText] = useState("");
//   const [payment_method, setPaymentMethod] = useState("");
//   const [paymentStatus, setPaymentStatus] = useState("");

//   const [page, setPage] = useState(1);
//   const [totalPage, setTotalPage] = useState(1);
  
//   // Delivered date range state
//   const [deliveredDateRange, setDeliveredDateRange] = useState(null);
  
//   const navigate = useNavigate();
//   const userData = JSON.parse(localStorage.getItem("userData"));
//   const isPermission = userData?.role == "admin";

//   const [products, setProducts] = useState([]);
//   const selectedProduct = searchParams.get("productId") || "";

//   // Fetch Report Data for Delivered Orders with a Date Range
//   const fetchReportData = async () => {
//     try {
//       setIsLoading(true);
//       const response = await OrderService().getProductReport({
//         page,
//         search: searchText,
//         paymentStatus,
//         paymentMethod: payment_method,
//         productId: selectedProduct,
//         status: "delivered",
//         deliveredFrom: deliveredDateRange?.from ? format(deliveredDateRange.from, "yyyy-MM-dd") : undefined,
//         deliveredTo: deliveredDateRange?.to ? format(deliveredDateRange.to, "yyyy-MM-dd") : undefined,
//       });

//       if (response?.success) {
//         const reportData = response.data;
//         setOrders(reportData?.orders || []);
//         setTotalPage(reportData?.totalPages || 1);
        
//         // Capture total and segmented metrics from backend facet result
//         setTotalAmount(reportData?.totalAmount || 0);
//         setTotalReportOrders(reportData?.totalOrders || reportData?.orders?.length || 0);
//         setPaidOrdersCount(reportData?.paidOrdersCount || 0);
//         setPaidOrdersAmount(reportData?.paidOrdersAmount || 0);
//         setUnpaidOrdersCount(reportData?.unpaidOrdersCount || 0);
//         setUnpaidOrdersAmount(reportData?.unpaidOrdersAmount || 0);
//       }
//     } catch (err) {
//       customToast.error("Error loading delivered order report");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchProducts = async () => {
//     try {
//       const response = await ProductService().fetchAll();
//       if (response.data?.success) {
//         setProducts(response.data?.data?.products || []);
//       } else {
//         customToast.error("Error Fetching Products", response?.message);
//       }
//     } catch (err) {
//       customToast.error("Unexpected error");
//     }
//   };

//   const generateExcel = async () => {
//     try {
//       const deliveredFromStr = deliveredDateRange?.from ? format(deliveredDateRange.from, "yyyy-MM-dd") : undefined;
//       const deliveredToStr = deliveredDateRange?.to ? format(deliveredDateRange.to, "yyyy-MM-dd") : undefined;

//       const blob = await OrderService().generateExcelProduct({
//         status: "delivered",
//         deliveredFrom: deliveredFromStr,
//         deliveredTo: deliveredToStr,
//         search: searchText,
//         paymentStatus,
//         paymentMethod: payment_method,
//         productId: selectedProduct,
//       });
//       const url = window.URL.createObjectURL(new Blob([blob]));
//       const link = document.createElement("a");
//       link.href = url;
//       link.setAttribute("download", `Delivered_Orders_Report_${Date.now()}.xlsx`);
//       document.body.appendChild(link);
//       link.click();
//       link.parentNode.removeChild(link);
//       window.URL.revokeObjectURL(url);
//     } catch (error) {
//       console.log(error);
//       customToast.error("Export Failed", "Could not generate Excel file");
//     }
//   };

//   useEffect(() => {
//     fetchProducts();
//   }, []);

//   useEffect(() => {
//     fetchReportData();
//   }, [
//     page,
//     searchText,
//     deliveredDateRange,
//     paymentStatus,
//     payment_method,
//     selectedProduct,
//   ]);

//   return (
//     <div className="mt-11 md:mt-0">
//       {/* <Breadcrumb className="mb-5">
//         <BreadcrumbList>
//           <BreadcrumbItem>
//             <BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
//           </BreadcrumbItem>
//           <BreadcrumbSeparator />
//           <BreadcrumbItem>
//             <BreadcrumbPage>Delivered Orders Report</BreadcrumbPage>
//           </BreadcrumbItem>
//         </BreadcrumbList>
//       </Breadcrumb> */}

//       <div>
//         <div className="flex items-center flex-wrap-reverse gap-3 justify-end md:justify-between">
//           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 w-full md:w-auto">
//             {/* Delivered Date Range Picker */}
//             <DatePickerWithRange 
//               date={deliveredDateRange} 
//               setDate={(d) => {
//                 setDeliveredDateRange(d);
//                 setPage(1);
//               }} 
//             />

//             <Select
//               value={payment_method}
//               onValueChange={(val) => {
//                 setPaymentMethod(val === "all" ? "" : val);
//                 setPage(1);
//               }}
//             >
//               <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all outline-none">
//                 <SelectValue placeholder="Select Method" />
//               </SelectTrigger>
//               <SelectContent className="rounded-lg shadow-sm border-slate-100">
//                 <SelectItem value="all" className="text-xs text-blue-700 cursor-pointer">All Methods</SelectItem>
//                 <SelectItem value="COD" className="text-xs text-slate-700 cursor-pointer">Cash on Delivery (COD)</SelectItem>
//                 <SelectItem value="cash" className="text-xs text-slate-700 cursor-pointer">Cash</SelectItem>
//                 <SelectItem value="kpay" className="text-xs text-slate-700 cursor-pointer">KPay</SelectItem>
//                 <SelectItem value="wave" className="text-xs text-slate-700 cursor-pointer">Wave Pay</SelectItem>
//                 <SelectItem value="banking" className="text-xs text-slate-700 cursor-pointer">Mobile Banking</SelectItem>
//               </SelectContent>
//             </Select>

//             <Select
//               value={paymentStatus}
//               onValueChange={(val) => {
//                 setPaymentStatus(val === "all" ? "" : val);
//                 setPage(1);
//               }}
//             >
//               <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all outline-none">
//                 <SelectValue placeholder="Select Payment Status" />
//               </SelectTrigger>
//               <SelectContent className="rounded-lg shadow-sm border-slate-100">
//                 <SelectItem value="all" className="text-xs text-blue-700 cursor-pointer">All</SelectItem>
//                 <SelectItem value="unpaid" className="text-xs text-slate-700 cursor-pointer">
//                   <span className="inline-flex items-center gap-1.5">
//                     <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Unpaid
//                   </span>
//                 </SelectItem>
//                 <SelectItem value="paid" className="text-xs text-slate-700 cursor-pointer">
//                   <span className="inline-flex items-center gap-1.5">
//                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Paid
//                   </span>
//                 </SelectItem>
//               </SelectContent>
//             </Select>

//             <Select
//               value={selectedProduct || "all"}
//               onValueChange={(val) => {
//                 const params = new URLSearchParams(searchParams);
//                 if (val === "all") {
//                   params.delete("productId");
//                 } else {
//                   params.set("productId", val);
//                 }
//                 setSearchParams(params);
//                 setPage(1);
//               }}
//             >
//               <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50 hover:bg-white focus:bg-white focus:ring-2 focus:ring-slate-100 transition-all outline-none">
//                 <SelectValue placeholder="Select Product" />
//               </SelectTrigger>
//               <SelectContent className="rounded-lg shadow-sm border-slate-100">
//                 <SelectItem value="all" className="text-xs text-blue-700 cursor-pointer">All Products</SelectItem>
//                 {products.map((product) => (
//                   <SelectItem key={product._id} value={product._id} className="text-xs text-slate-700 cursor-pointer">
//                     {product.name}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           <div className="flex flex-col sm:flex-row justify-between gap-2 w-full">
//             <div className="relative w-full md:w-72">
//               <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
//               <Input
//                 className="pl-10 text-xs"
//                 placeholder="Search delivered order..."
//                 value={searchText}
//                 onChange={(e) => {
//                   setSearchText(e.target.value);
//                   setPage(1);
//                 }}
//               />
//             </div>

             
//           </div>
//         </div>

//         {/* Enhanced Report Summary Dashboard Box */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
//           {/* Total Overview */}
//           <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
//             <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Total  Delivered Orders & Amount</p>
//             <p className="text-md font-bold text-slate-800 mt-1">{totalReportOrders} Orders</p>
//             <p className="text-sm font-semibold text-slate-700">{totalAmount.toLocaleString()} MMK</p>
//           </div>

//           {/* Paid Breakdown */}
//           <div className="p-3 bg-emerald-50/50 rounded-lg border border-emerald-100">
//             <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider flex items-center gap-1.5">
//               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Paid Orders
//             </p>
//             <p className="text-md font-bold text-emerald-700 mt-1">{paidOrdersCount} Orders</p>
//             <p className="text-sm font-semibold text-emerald-600">{paidOrdersAmount.toLocaleString()} MMK</p>
//           </div>

//           {/* Unpaid Breakdown */}
//           <div className="p-3 bg-rose-50/50 rounded-lg border border-rose-100">
//             <p className="text-xs text-rose-600 font-medium uppercase tracking-wider flex items-center gap-1.5">
//               <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Unpaid Orders
//             </p>
//             <p className="text-md font-bold text-rose-700 mt-1">{unpaidOrdersCount} Orders</p>
//             <p className="text-sm font-semibold text-rose-600">{unpaidOrdersAmount.toLocaleString()} MMK</p>
//           </div>
//         </div>

//         <div className="grid grid-cols-1 mt-4 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3">
//           {isLoading ? (
//             [...Array(9)].map((_, i) => <OrderCardSkeleton key={i} />)
//           ) : orders.length > 0 ? (
//             orders.map((order) => (
//               <OrderCard
//                 key={order._id}
//                 order={order}
//                 refresh={fetchReportData}
//               />
//             ))
//           ) : (
//             <div className="col-span-1 md:col-span-2 lg:col-span-3 py-20 text-center text-gray-400 text-sm bg-white border border-slate-100 rounded-xl">
//               No delivered orders found for the selected range
//             </div>
//           )}
//         </div>
//       </div>

//       <div className="mt-6">
//         <CustomPagination
//           currentPage={page}
//           totalPages={totalPage}
//           onPageChange={setPage}
//         />
//       </div>
//     </div>
//   );
// }


import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import CustomPagination from "../../../components/pagination/pagination";
import customToast from "../../../components/customToast";
import OrderCard from "./order_card";
import { DatePickerWithRange } from "../../../components/admin/products/components/date_picker";
import { format } from "date-fns";
import { OrderService } from "../../../services/OrderService";
import OrderCardSkeleton from "./order_loading";
import { ProductService } from "../../../services/PostService";
import { useSearchParams } from "react-router-dom";

export function OrderReportTable() {
  const [orders, setOrders] = useState([]);

  const [isLoading, setIsLoading] = useState(false);

  // =========================
  // Report Summary
  // =========================

  const [totalAmount, setTotalAmount] = useState(0);
  const [totalReportOrders, setTotalReportOrders] = useState(0);

  const [deliveredOrders, setDeliveredOrders] = useState(0);
  const [deliveredAmount, setDeliveredAmount] = useState(0);

  const [remainingOrders, setRemainingOrders] = useState(0);
  const [remainingAmount, setRemainingAmount] = useState(0);

  const [cancelledOrders, setCancelledOrders] = useState(0);
  const [cancelledAmount, setCancelledAmount] = useState(0);

  const [paidOrdersCount, setPaidOrdersCount] = useState(0);
  const [paidOrdersAmount, setPaidOrdersAmount] = useState(0);

  const [unpaidOrdersCount, setUnpaidOrdersCount] = useState(0);
  const [unpaidOrdersAmount, setUnpaidOrdersAmount] = useState(0);

  // =========================
  // Filters
  // =========================

  const [searchParams, setSearchParams] = useSearchParams();

  const [searchText, setSearchText] = useState("");

  const [payment_method, setPaymentMethod] = useState("");

  const [paymentStatus, setPaymentStatus] = useState("");

  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [totalPage, setTotalPage] = useState(1);

  const [deliveredDateRange, setDeliveredDateRange] = useState(null);

  const [products, setProducts] = useState([]);

  const selectedProduct = searchParams.get("productId") || "";

  // =========================
  // Fetch Report
  // =========================

  const fetchReportData = async () => {
    try {
      setIsLoading(true);

      const response = await OrderService().getProductReport({
        page,
        search: searchText,

        paymentStatus,
        paymentMethod: payment_method,

        productId: selectedProduct,

        // Don't force delivered here.
        // This allows backend to calculate
        // total / delivered / remaining / cancelled.
        status: status || undefined,

        deliveredFrom: deliveredDateRange?.from
          ? format(deliveredDateRange.from, "yyyy-MM-dd")
          : undefined,

        deliveredTo: deliveredDateRange?.to
          ? format(deliveredDateRange.to, "yyyy-MM-dd")
          : undefined,
      });

      if (response?.success) {
        const reportData = response.data;

        // Orders
        setOrders(reportData?.orders || []);

        setTotalPage(reportData?.totalPages || 1);

        // =========================
        // Total
        // =========================

        setTotalAmount(reportData?.totalAmount || 0);

        setTotalReportOrders(
          reportData?.totalOrders ||
            reportData?.orders?.length ||
            0
        );

        // =========================
        // Delivered
        // =========================

        setDeliveredOrders(
          reportData?.deliveredOrders || 0
        );

        setDeliveredAmount(
          reportData?.deliveredAmount || 0
        );

        // =========================
        // Remaining
        // =========================

        setRemainingOrders(
          reportData?.remainingOrders || 0
        );

        setRemainingAmount(
          reportData?.remainingAmount || 0
        );

        // =========================
        // Cancelled
        // =========================

        setCancelledOrders(
          reportData?.cancelledOrders || 0
        );

        setCancelledAmount(
          reportData?.cancelledAmount || 0
        );

        // =========================
        // Paid
        // =========================

        setPaidOrdersCount(
          reportData?.paidOrders || 0
        );

        setPaidOrdersAmount(
          reportData?.paidAmount || 0
        );

        // =========================
        // Unpaid
        // =========================

        setUnpaidOrdersCount(
          reportData?.unpaidOrders || 0
        );

        setUnpaidOrdersAmount(
          reportData?.unpaidAmount || 0
        );
      }
    } catch (err) {
      console.error(err);

      customToast.error(
        "Error loading order report"
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================
  // Fetch Products
  // =========================

  const fetchProducts = async () => {
    try {
      const response =
        await ProductService().fetchAll();

      if (response.data?.success) {
        setProducts(
          response.data?.data?.products || []
        );
      } else {
        customToast.error(
          "Error Fetching Products",
          response?.message
        );
      }
    } catch (err) {
      customToast.error(
        "Unexpected error"
      );
    }
  };

  // =========================
  // Excel
  // =========================

  const generateExcel = async () => {
    try {
      const deliveredFromStr =
        deliveredDateRange?.from
          ? format(
              deliveredDateRange.from,
              "yyyy-MM-dd"
            )
          : undefined;

      const deliveredToStr =
        deliveredDateRange?.to
          ? format(
              deliveredDateRange.to,
              "yyyy-MM-dd"
            )
          : undefined;

      const blob =
        await OrderService().generateExcelProduct({
          status: status || undefined,

          deliveredFrom:
            deliveredFromStr,

          deliveredTo:
            deliveredToStr,

          search: searchText,

          paymentStatus,

          paymentMethod:
            payment_method,

          productId:
            selectedProduct,
        });

      const url =
        window.URL.createObjectURL(
          new Blob([blob])
        );

      const link =
        document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `Orders_Report_${Date.now()}.xlsx`
      );

      document.body.appendChild(link);

      link.click();

      link.parentNode?.removeChild(link);

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);

      customToast.error(
        "Export Failed",
        "Could not generate Excel file"
      );
    }
  };

  // =========================
  // Effects
  // =========================

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    fetchReportData();
  }, [
    page,
    searchText,
    deliveredDateRange,
    paymentStatus,
    payment_method,
    selectedProduct,
    status,
  ]);

  // =========================
  // UI
  // =========================

  return (
    <div className="mt-11 md:mt-0">
      <div>

        {/* =========================
            Filters
        ========================= */}

        <div className="flex items-center flex-wrap-reverse gap-3 justify-end md:justify-between">

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 w-full">

            {/* Date */}

            <DatePickerWithRange
              date={deliveredDateRange}
              setDate={(d) => {
                setDeliveredDateRange(d);
                setPage(1);
              }}
            />

            {/* Order Status */}

            <Select
              value={status || "all"}
              onValueChange={(val) => {
                setStatus(
                  val === "all" ? "" : val
                );

                setPage(1);
              }}
            >
              <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50">
                <SelectValue placeholder="Order Status" />
              </SelectTrigger>

              <SelectContent className="rounded-lg">

                <SelectItem value="all">
                  All Status
                </SelectItem>

                <SelectItem value="pending">
                  Pending
                </SelectItem>

                <SelectItem value="processing">
                  Processing
                </SelectItem>

                <SelectItem value="shipped">
                  Shipped
                </SelectItem>

                <SelectItem value="delivered">
                  Delivered
                </SelectItem>

                <SelectItem value="cancelled">
                  Cancelled
                </SelectItem>

              </SelectContent>
            </Select>

            {/* Payment Method */}

            <Select
              value={payment_method || "all"}
              onValueChange={(val) => {
                setPaymentMethod(
                  val === "all" ? "" : val
                );

                setPage(1);
              }}
            >
              <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50">
                <SelectValue placeholder="Select Method" />
              </SelectTrigger>

              <SelectContent className="rounded-lg">

                <SelectItem value="all">
                  All Methods
                </SelectItem>

                <SelectItem value="COD">
                  Cash on Delivery (COD)
                </SelectItem>

                <SelectItem value="cash">
                  Cash
                </SelectItem>

                <SelectItem value="kpay">
                  KPay
                </SelectItem>

                <SelectItem value="wave">
                  Wave Pay
                </SelectItem>

                <SelectItem value="banking">
                  Mobile Banking
                </SelectItem>

              </SelectContent>
            </Select>

            {/* Payment Status */}

            <Select
              value={paymentStatus || "all"}
              onValueChange={(val) => {
                setPaymentStatus(
                  val === "all" ? "" : val
                );

                setPage(1);
              }}
            >
              <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50">
                <SelectValue placeholder="Payment Status" />
              </SelectTrigger>

              <SelectContent className="rounded-lg">

                <SelectItem value="all">
                  All Payment
                </SelectItem>

                <SelectItem value="unpaid">
                  Unpaid
                </SelectItem>

                <SelectItem value="paid">
                  Paid
                </SelectItem>

              </SelectContent>
            </Select>

            {/* Product */}

            <Select
              value={
                selectedProduct || "all"
              }
              onValueChange={(val) => {
                const params =
                  new URLSearchParams(
                    searchParams
                  );

                if (val === "all") {
                  params.delete(
                    "productId"
                  );
                } else {
                  params.set(
                    "productId",
                    val
                  );
                }

                setSearchParams(params);

                setPage(1);
              }}
            >
              <SelectTrigger className="w-full h-10 text-xs text-slate-700 border-slate-200 rounded-lg bg-slate-50/50">
                <SelectValue placeholder="Select Product" />
              </SelectTrigger>

              <SelectContent className="rounded-lg">

                <SelectItem value="all">
                  All Products
                </SelectItem>

                {products.map(
                  (product) => (
                    <SelectItem
                      key={product._id}
                      value={product._id}
                    >
                      {product.name}
                    </SelectItem>
                  )
                )}

              </SelectContent>
            </Select>

          </div>

          {/* Search */}

          <div className="flex flex-col sm:flex-row justify-between gap-2 w-full md:w-auto">

            <div className="relative w-full md:w-72">

              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />

              <Input
                className="pl-10 text-xs"
                placeholder="Search order..."
                value={searchText}
                onChange={(e) => {
                  setSearchText(
                    e.target.value
                  );

                  setPage(1);
                }}
              />

            </div>

          </div>

        </div>

        {/* =========================
            Report Summary
        ========================= */}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mt-4">

          {/* Total */}

          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">

            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
              Total Orders
            </p>

            <p className="text-xl font-bold text-slate-800 mt-2">
              {totalReportOrders.toLocaleString()}
            </p>

            <p className="text-sm font-semibold text-slate-600 mt-1">
              {totalAmount.toLocaleString()} MMK
            </p>

          </div>

          {/* Delivered */}

          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-100">

            <p className="text-xs text-emerald-600 font-medium uppercase tracking-wider">
              Delivered
            </p>

            <p className="text-xl font-bold text-emerald-700 mt-2">
              {deliveredOrders.toLocaleString()}
            </p>

            <p className="text-sm font-semibold text-emerald-600 mt-1">
              {deliveredAmount.toLocaleString()} MMK
            </p>

          </div>

          {/* Remaining */}

          <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-100">

            <p className="text-xs text-amber-600 font-medium uppercase tracking-wider">
              Remaining
            </p>

            <p className="text-xl font-bold text-amber-700 mt-2">
              {remainingOrders.toLocaleString()}
            </p>

            <p className="text-sm font-semibold text-amber-600 mt-1">
              {remainingAmount.toLocaleString()} MMK
            </p>

          </div>

          {/* Cancelled */}

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">

            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">
              Cancelled
            </p>

            <p className="text-xl font-bold text-slate-700 mt-2">
              {cancelledOrders.toLocaleString()}
            </p>

            <p className="text-sm font-semibold text-slate-500 mt-1">
              {cancelledAmount.toLocaleString()} MMK
            </p>

          </div>

          {/* Paid */}

          <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-100">

            <p className="text-xs text-blue-600 font-medium uppercase tracking-wider">
            Paid & Delivered Order
            </p>

            <p className="text-xl font-bold text-blue-700 mt-2">
              {paidOrdersCount.toLocaleString()}
            </p>

            <p className="text-sm font-semibold text-blue-600 mt-1">
              {paidOrdersAmount.toLocaleString()} MMK
            </p>

          </div>

          {/* Unpaid */}

          <div className="p-4 bg-rose-50/60 rounded-xl border border-rose-100">

            <p className="text-xs text-rose-600 font-medium uppercase tracking-wider">
              Unpaid & Delivered Order
            </p>

            <p className="text-xl font-bold text-rose-700 mt-2">
              {unpaidOrdersCount.toLocaleString()}
            </p>

            <p className="text-sm font-semibold text-rose-600 mt-1">
              {unpaidOrdersAmount.toLocaleString()} MMK
            </p>

          </div>

        </div>

        {/* =========================
            Orders
        ========================= */}

        <div className="grid grid-cols-1 mt-4 md:grid-cols-2 lg:grid-cols-3 gap-2 md:gap-3">

          {isLoading ? (
            [...Array(9)].map(
              (_, i) => (
                <OrderCardSkeleton
                  key={i}
                />
              )
            )
          ) : orders.length > 0 ? (
            orders.map((order) => (
              <OrderCard
                key={order._id}
                order={order}
                refresh={fetchReportData}
              />
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 py-20 text-center text-gray-400 text-sm bg-white border border-slate-100 rounded-xl">
              No orders found for the selected filters
            </div>
          )}

        </div>

      </div>

      {/* Pagination */}

      <div className="mt-6">

        <CustomPagination
          currentPage={page}
          totalPages={totalPage}
          onPageChange={setPage}
        />

      </div>

    </div>
  );
}