 

// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import {
//   ArrowLeft,
//   Trash2,
//   Save,
//   ShoppingBag,
//   Check,
//   ChevronsUpDown,
//   Minus,
//   Plus,
//   Bluetooth,
//   X,
// } from "lucide-react";

// import { cn } from "../../../lib/utils";
// import { Button } from "../../../components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../../../components/ui/select";
// import {
//   Command,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
// } from "../../../components/ui/command";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "../../../components/ui/popover";
// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbLink,
//   BreadcrumbList,
//   BreadcrumbPage,
//   BreadcrumbSeparator,
// } from "../../../components/ui/breadcrumb";

// import customToast from "../../../components/customToast";
// import { ProductService } from "../../../services/PostService";
// import { OrderService } from "../../../services/OrderService";
// import LoadingOverlay from "../../../components/Loading";
// import BluetoothPrinterService from "../services/BluetoothPrinterService";

// function CreateOrEditOrder() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = !!id;

//   const [allProducts, setAllProducts] = useState([]);
//   const [open, setOpen] = useState(false);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isFetchingOrder, setIsFetchingOrder] = useState(false);

//   // Bluetooth state - using shared singleton
//   const [printer] = useState(() => BluetoothPrinterService.getInstance());
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [isConnecting, setIsConnecting] = useState(false);
//   const [showPrinterControls, setShowPrinterControls] = useState(false);
//   const [printerConnected, setPrinterConnected] = useState(
//     printer.isPrinterConnected()
//   );

//   const [formData, setFormData] = useState({
//     name: "",
//     phone: "",
//     address: "",
//     city: "",
//     total_amount: 0,
//     items: [],
//     payment_method: "cash",
//     payment_status: "unpaid",
//     platform: "tiktok",
//     royal_order_number: "",
//     status: "pending",
//   });

//   const loadProducts = async () => {
//     const res = await ProductService().fetchAll({ page: 1, limit: 100 });
//     if (res?.data?.success) setAllProducts(res.data.data.products || []);
//   };

//   useEffect(() => {
//     loadProducts();
//     setPrinterConnected(printer.isPrinterConnected());
//   }, []);

//   useEffect(() => {
//     if (!isEditMode) return;

//     const fetchOrderDetails = async () => {
//       setIsFetchingOrder(true);
//       try {
//         const res = await OrderService().getById(id);
//         if (res?.data?.success) {
//           const order = res.data.data;
//           const items = (order?.items || []).map((item) => ({
//             product_id: item.product_id,
//             name: item.name,
//             image: item.image,
//             variant_id: item.variant_id,
//             size: item.size,
//             color: item.color,
//             original_price: item.original_price || item.price,
//             price: item.price,
//             wholesale_prices: item.wholesale_prices || [],
//             quantity: item.quantity,
//             max_stock: item.max_stock || item.quantity + 20,
//           }));

//           setFormData({
//             name: order?.customer_id?.name || "",
//             phone: order?.customer_id?.phone || "",
//             address: order?.address || "",
//             city: order?.city || "",
//             total_amount: order?.total_amount || 0,
//             payment_method: order?.payment_method || "cash",
//             payment_status: order?.payment_status || "unpaid",
//             status: order?.status || "pending",
//             royal_order_number: order?.royal_order_number || "",
//             items: items,
//           });
//         } else {
//           customToast.error("Error", "Could not load order information.");
//         }
//       } catch (error) {
//         console.error("Fetch Order Details Error:", error);
//         customToast.error("Server Error", "Failed to retrieve order metadata.");
//       } finally {
//         setIsFetchingOrder(false);
//       }
//     };

//     fetchOrderDetails();
//   }, [id, isEditMode]);

//   const getTotalProductQuantity = (items, productId, excludeIndex = -1) => {
//     return items
//       .filter((item, index) => {
//         return (
//           String(item.product_id) === String(productId) &&
//           index !== excludeIndex
//         );
//       })
//       .reduce((sum, item) => sum + (item.quantity || 0), 0);
//   };

//   const getEffectivePrice = (item, qty, allItems = [], currentIndex = -1) => {
//     const basePrice = item.original_price || item.price || item.price || 0;
//     const productId = item.product_id;
//     const totalQty =
//       getTotalProductQuantity(allItems, productId, currentIndex) + (qty || 0);

//     if (!item.wholesale_prices || item.wholesale_prices.length === 0) {
//       return basePrice;
//     }

//     const sortedTiers = [...item.wholesale_prices].sort(
//       (a, b) => b.min_qty - a.min_qty
//     );

//     for (const tier of sortedTiers) {
//       if (totalQty >= tier.min_qty) {
//         return tier.price;
//       }
//     }

//     return basePrice;
//   };

//   const recalculateProductPrices = (items, productId) => {
//     return items.map((item, idx) => {
//       if (String(item.product_id) === String(productId)) {
//         const newPrice = getEffectivePrice(item, item.quantity, items, idx);
//         return {
//           ...item,
//           price: newPrice,
//         };
//       }
//       return item;
//     });
//   };

//   const updateQty = (index, delta) => {
//     const newItems = [...formData.items];
//     const item = newItems[index];

//     const newQty = item.quantity + delta;

//     if (newQty <= 0) return;

//     if (newQty > item.max_stock) {
//       customToast.error("Stock Limit", `Only ${item.max_stock} available`);
//       return;
//     }

//     if (!item.original_price && item.price) {
//       item.original_price = item.price;
//     }

//     item.quantity = newQty;
//     const productId = item.product_id;
//     const updatedItems = recalculateProductPrices(newItems, productId);

//     setFormData({
//       ...formData,
//       items: updatedItems,
//     });
//   };

//   const handleAddVariant = (variant) => {
//     const exists = formData.items.find((i) => i.variant_id === variant._id);
//     if (exists) return customToast.error("Already added to order");

//     const maxStock = variant.remaining_stock ?? 0;
//     if (maxStock <= 0)
//       return customToast.error("This variant is completely out of stock");

//     const newItem = {
//       product_id: selectedProduct._id,
//       name: selectedProduct.name,
//       image: selectedProduct.image,
//       variant_id: variant._id,
//       size: variant.size,
//       color: variant.color,
//       original_price: variant.price || variant.price,
//       price: variant.price,
//       wholesale_prices: variant.wholesale_prices || [],
//       quantity: 1,
//       max_stock: maxStock,
//     };

//     const newItems = [...formData.items, newItem];
//     const productId = selectedProduct._id;
//     const updatedItems = recalculateProductPrices(newItems, productId);

//     setFormData((prev) => ({
//       ...prev,
//       items: updatedItems,
//     }));

//     customToast.success("Added to list");
//   };

//   const removeItem = (index) => {
//     const itemToRemove = formData.items[index];
//     const productId = itemToRemove.product_id;
//     const newItems = formData.items.filter((_, i) => i !== index);
//     const hasRemainingItems = newItems.some(
//       (item) => String(item.product_id) === String(productId)
//     );
//     if (hasRemainingItems) {
//       const updatedItems = recalculateProductPrices(newItems, productId);
//       setFormData({
//         ...formData,
//         items: updatedItems,
//       });
//     } else {
//       setFormData({
//         ...formData,
//         items: newItems,
//       });
//     }
//   };

//   const totalAmount = formData.items.reduce((sum, i, idx) => {
//     const price =
//       i.price || getEffectivePrice(i, i.quantity, formData.items, idx);
//     return sum + price * i.quantity;
//   }, 0);

//   useEffect(() => {
//     const total = formData.items.reduce((sum, i, idx) => {
//       const price =
//         i.price || getEffectivePrice(i, i.quantity, formData.items, idx);
//       return sum + price * i.quantity;
//     }, 0);
//     setFormData((prev) => ({ ...prev, total_amount: total }));
//   }, [formData.items]);

//   const connectPrinter = async () => {
//     setIsConnecting(true);
//     try {
//       const device = await printer.requestDevice();

//       if (device) {
//         await printer.connectToDevice(device);
//         setPrinterConnected(true);
//         customToast.success(
//           "Connected",
//           `Connected to ${device.name || "Printer"}`
//         );
//         setShowPrinterControls(false);
//       }
//     } catch (error) {
//       console.error("Printer connection error:", error);
//     } finally {
//       setIsConnecting(false);
//     }
//   };

//   const disconnectPrinter = () => {
//     if (printer) {
//       printer.disconnect();
//       setPrinterConnected(false);
//       customToast.error("Disconnected", "Printer disconnected");
//     }
//   };

//   const printReceipt = async (orderData) => {
 
//     setIsPrinting(true);
//     try {
//       await printer.printReceiptWithCanvas(orderData);
//       customToast.success("Success", "Receipt printed successfully!");
//       return true;
//     } catch (error) {
//       console.error("Print error:", error);
    
//       return false;
//     } finally {
//       setIsPrinting(false);
//     }
//   };

//   const handleSaveOrder = async (e) => {
//     e?.preventDefault?.();

//     if (!formData?.name?.trim()) {
//       customToast.error("Missing Info", "Please enter customer name.");
//       return;
//     }

//     if (!formData?.phone?.trim()) {
//       customToast.error("Missing Info", "Please enter customer phone.");
//       return;
//     }

//     if (!formData?.address?.trim()) {
//       customToast.error("Missing Info", "Please enter customer address.");
//       return;
//     }

//     if (!formData.items || formData.items.length === 0) {
//       customToast.error("No Items", "Please add at least one product.");
//       return;
//     }

//     for (const item of formData.items) {
//       if (item.quantity > item.max_stock) {
//         customToast.error(
//           "Invalid Order Quantity",
//           `${item.name} (${item.size}/${item.color}) exceeds available stock.`
//         );
//         return;
//       }
//     }

//     setIsLoading(true);
//     try {
//       const payload = {
//         customer: {
//           name: formData.name.trim(),
//           phone: formData.phone.trim(),
//         },
//         address: formData.address.trim(),
//         city: formData.city.trim(),
//         items: formData.items,
//         total_amount: formData.total_amount,
//         payment_method: formData.payment_method,
//         status: formData.status || "pending",
//         payment_status: formData.payment_status || "unpaid",
//         royal_order_number: formData.royal_order_number?.trim() || "",
//         platform: formData.platform,
//       };

//       let res;
//       if (isEditMode) {
//         res = await OrderService().updateById(id, payload);
//       } else {
//         res = await OrderService().createTwo(payload);
//       }

//       if (res?.data?.success) {
//         customToast.success(
//           "Success",
//           isEditMode
//             ? "Order updated successfully!"
//             : "Order saved successfully!"
//         );

//         // Print receipt using canvas method
//         await printReceipt({
//           ...formData,
//           total_amount: formData.total_amount,
//         });

//         if (!isEditMode) {
//           setFormData({
//             name: "",
//             phone: "",
//             address: "",
//             city: "",
//             items: [],
//             total_amount: 0,
//             payment_method: "cash",
//             payment_status: "unpaid",
//             platform: "tiktok",
//             royal_order_number: "",
//             status: "pending",
//           });
//         }
//         setSelectedProduct(null);
//         loadProducts();
//       } else {
//         customToast.error(
//           "Save Failed",
//           res?.message || "Error processing request."
//         );
//       }
//     } catch (error) {
//       console.error("Order Action Error:", error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <main className="flex-1 overflow-y-auto mt-14 md:mt-0 ">
//       <div className="max-w-auto mx-auto space-y-6">
//         <div className="flex flex-col gap-4">
//           <Breadcrumb>
//             <BreadcrumbList>
//               <BreadcrumbItem>
//                 <BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
//               </BreadcrumbItem>
//               <BreadcrumbSeparator />
//               <BreadcrumbItem>
//                 <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
//               </BreadcrumbItem>
//               <BreadcrumbSeparator />
//               <BreadcrumbItem>
//                 <BreadcrumbPage>
//                   {isEditMode ? "Edit Order" : "Create Order"}
//                 </BreadcrumbPage>
//               </BreadcrumbItem>
//             </BreadcrumbList>
//           </Breadcrumb>

//           {isLoading && (
//             <LoadingOverlay
//               message={isEditMode ? "Updating Order..." : "Creating Order..."}
//             />
//           )}
//           {isFetchingOrder && (
//             <LoadingOverlay message="Fetching Order Details..." />
//           )}

//           <div className="flex items-center justify-between">
//             <div
//               onClick={() => navigate(-1)}
//               className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0 mt-0.5 shadow-xs"
//             >
//               <ArrowLeft className="w-4 h-4" />
//             </div>

//             <div className="flex items-center gap-3">
//               <button
//                 onClick={() => setShowPrinterControls(!showPrinterControls)}
//                 className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs transition-colors shadow-sm ${
//                   printerConnected
//                     ? "bg-green-100 text-green-700 hover:bg-green-200"
//                     : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                 }`}
//               >
//                 <Bluetooth
//                   className={`w-4 h-4 ${
//                     printerConnected ? "text-green-600" : ""
//                   }`}
//                 />
//                 {printerConnected ? "Connected" : "Connect Printer"}
//               </button>

//               <button
//                 onClick={handleSaveOrder}
//                 disabled={isFetchingOrder || isLoading || isPrinting}
//                 className="flex items-center gap-2 bg-main text-white px-4 py-2.5 rounded-lg text-xs hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
//               >
//                 <Save className="w-4 h-4" />{" "}
//                 {isLoading
//                   ? "Saving..."
//                   : isEditMode
//                   ? "Update Order"
//                   : "Save Order"}
//               </button>
//             </div>
//           </div>

//           {showPrinterControls && (
//             <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div
//                     className={`w-2.5 h-2.5 rounded-full ${
//                       printerConnected ? "bg-green-500" : "bg-red-500"
//                     }`}
//                   />
//                   <span className="text-sm font-medium">
//                     Printer Status:{" "}
//                     {printerConnected ? "Connected" : "Disconnected"}
//                   </span>
//                   {printer?.getDeviceName() && (
//                     <span className="text-sm text-slate-600">
//                       • {printer.getDeviceName()}
//                     </span>
//                   )}
//                 </div>
//                 <div className="flex items-center gap-2">
//                   {!printerConnected ? (
//                     <button
//                       onClick={connectPrinter}
//                       disabled={isConnecting}
//                       className="flex items-center gap-2 text-sm bg-main text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
//                     >
//                       {isConnecting ? "Connecting..." : "Connect Printer"}
//                     </button>
//                   ) : (
//                     <button
//                       onClick={disconnectPrinter}
//                       className="flex items-center gap-2 text-sm bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded-lg transition-colors"
//                     >
//                       <X className="w-4 h-4" />
//                       Disconnect
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 -mt-1">
//           <div className="lg:col-span-1 space-y-4">
//             <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
//               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
//                 Customer Info
//               </h2>
//               <div className="pt-2 border-t border-slate-100 space-y-3">
//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Full Name
//                   </label>
//                   <input
//                     value={formData.name}
//                     onChange={(e) =>
//                       setFormData({ ...formData, name: e.target.value })
//                     }
//                     className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
//                     placeholder="e.g. Juan Weber"
//                   />
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Phone
//                   </label>
//                   <input
//                     value={formData.phone}
//                     onChange={(e) =>
//                       setFormData({ ...formData, phone: e.target.value })
//                     }
//                     className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
//                     placeholder="09..."
//                   />
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     City
//                   </label>
//                   <input
//                     value={formData.city}
//                     onChange={(e) =>
//                       setFormData({ ...formData, city: e.target.value })
//                     }
//                     className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
//                     placeholder="City"
//                   />
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Address
//                   </label>
//                   <textarea
//                     value={formData.address}
//                     onChange={(e) =>
//                       setFormData({ ...formData, address: e.target.value })
//                     }
//                     rows="3"
//                     className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
//                     placeholder="Shipping address..."
//                   />
//                 </div>
//               </div>
//             </div>

//             <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
//               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
//                 Select Product
//               </h2>
//               <Popover open={open} onOpenChange={setOpen}>
//                 <PopoverTrigger asChild>
//                   <Button
//                     variant="outline"
//                     role="combobox"
//                     aria-expanded={open}
//                     className="w-full justify-between text-xs h-10 border-slate-200 rounded-lg font-normal bg-slate-50/50 hover:bg-white transition-all"
//                   >
//                     {selectedProduct
//                       ? selectedProduct.name
//                       : "Search inventory..."}
//                     <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
//                   </Button>
//                 </PopoverTrigger>
//                 <PopoverContent
//                   className="w-[var(--radix-popover-trigger-width)] p-0"
//                   align="start"
//                 >
//                   <Command>
//                     <CommandInput
//                       placeholder="Search product name..."
//                       className="h-9 text-xs"
//                     />
//                     <CommandList>
//                       <CommandEmpty className="text-xs p-4 text-center text-slate-500">
//                         No product found.
//                       </CommandEmpty>
//                       <CommandGroup>
//                         {allProducts.map((product) => (
//                           <CommandItem
//                             key={product._id}
//                             value={product.name}
//                             onSelect={() => {
//                               setSelectedProduct(product);
//                               setOpen(false);
//                             }}
//                             className="text-xs py-2 cursor-pointer"
//                           >
//                             <Check
//                               className={cn(
//                                 "mr-2 h-3 w-3",
//                                 selectedProduct?._id === product._id
//                                   ? "opacity-100"
//                                   : "opacity-0"
//                               )}
//                             />
//                             {product.name}
//                           </CommandItem>
//                         ))}
//                       </CommandGroup>
//                     </CommandList>
//                   </Command>
//                 </PopoverContent>
//               </Popover>
//             </div>
//           </div>

//           <div className="lg:col-span-2 space-y-4">
//             {selectedProduct && (
//               <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm animate-in fade-in slide-in-from-top-1">
//                 <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
//                   Choose Variants
//                 </h2>

//                 <div className="grid grid-cols-2 md:grid-cols-4 pt-2 border-t border-slate-100 gap-2">
//                   {selectedProduct.variants.map((v) => {
//                     const isOutOfStock = (v.remaining_stock ?? 0) <= 0;

//                     return (
//                       <button
//                         key={v._id}
//                         type="button"
//                         disabled={isOutOfStock}
//                         onClick={() => handleAddVariant(v)}
//                         className={`p-2 border flex justify-between items-center rounded-lg text-left transition-all group ${
//                           isOutOfStock
//                             ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed"
//                             : "hover:bg-gray-50 active:bg-gray-100/70 border-slate-200 hover:border-slate-900 cursor-pointer"
//                         }`}
//                       >
//                         <div className="min-w-0 flex-1 pr-1">
//                           <p
//                             className={`text-[10px] font-bold uppercase tracking-tighter mb-0.5 truncate ${
//                               isOutOfStock
//                                 ? "text-slate-400 line-through"
//                                 : "text-slate-900"
//                             }`}
//                           >
//                             {v.size} / {v.color}
//                           </p>
//                           <p
//                             className={`text-[9px] font-medium ${
//                               isOutOfStock
//                                 ? "text-red-500 font-semibold"
//                                 : "text-slate-500"
//                             }`}
//                           >
//                             {isOutOfStock
//                               ? "❌ Out of stock"
//                               : `${v.remaining_stock} items`}
//                           </p>
//                         </div>
//                         <p
//                           className={`text-xs font-bold whitespace-nowrap ${
//                             isOutOfStock ? "text-slate-400" : "text-slate-900"
//                           }`}
//                         >
//                           {v.price}Ks
//                         </p>
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>
//             )}

//             <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-sm">
//               <div className="flex items-center justify-between pb-2 border-b border-slate-100">
//                 <div className="flex items-center gap-2">
//                   <ShoppingBag className="w-4 h-4 text-slate-800" />
//                   <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
//                     Order items
//                   </h2>
//                 </div>
//               </div>

//               <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
//                 {formData.items.length > 0 ? (
//                   formData.items.map((item, index) => (
//                     <div
//                       key={index}
//                       className="group p-3 rounded-xl border border-slate-100 bg-white hover:border-slate-200 shadow-xs transition-all"
//                     >
//                       <div className="flex gap-3 items-center">
//                         <div className="relative shrink-0">
//                           <img
//                             src={
//                               item.image ||
//                               "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop"
//                             }
//                             className="w-12 h-12 rounded-lg object-cover bg-slate-50 border border-slate-100"
//                             alt={item.name}
//                           />
//                         </div>

//                         <div className="flex-1 flex flex-col justify-between min-w-0">
//                           <div className="flex justify-between items-start gap-2">
//                             <div className="min-w-0">
//                               <h3 className="text-xs font-bold text-slate-800 truncate tracking-tight">
//                                 {item.name}
//                               </h3>
//                               <div className="flex items-center gap-2 mt-0.5">
//                                 <span className="text-[9px] font-bold text-slate-500 uppercase">
//                                   Size: {item.size} / Color: {item.color}
//                                 </span>
//                                 <span className="text-[9px] text-slate-400 font-medium">
//                                   ({item.price} Ks/unit)
//                                 </span>
//                               </div>
//                             </div>

//                             <div className="text-right flex-shrink-0">
//                               <p className="text-xs font-bold text-slate-900">
//                                 {(item.price * item.quantity).toLocaleString()}{" "}
//                                 Ks
//                               </p>
//                             </div>
//                           </div>

//                           <div className="flex items-center justify-between mt-2.5">
//                             <div className="flex items-center bg-slate-50 rounded-md p-0.5 border border-slate-100">
//                               <button
//                                 type="button"
//                                 onClick={() => updateQty(index, -1)}
//                                 className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-all"
//                               >
//                                 <Minus className="w-2.5 h-2.5" />
//                               </button>
//                               <span className="w-7 text-center text-[11px] font-bold text-slate-700">
//                                 {item.quantity}
//                               </span>
//                               <button
//                                 type="button"
//                                 onClick={() => updateQty(index, 1)}
//                                 className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-all"
//                               >
//                                 <Plus className="w-2.5 h-2.5" />
//                               </button>
//                             </div>

//                             <button
//                               type="button"
//                               onClick={() => removeItem(index)}
//                               className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
//                             >
//                               <Trash2 className="w-3.5 h-3.5" />
//                             </button>
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 ) : (
//                   <div className="py-10 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
//                     <div className="p-2.5 bg-slate-100 rounded-full mb-2">
//                       <ShoppingBag className="w-5 h-5 text-slate-300" />
//                     </div>
//                     <p className="text-xs text-slate-400 italic">
//                       Your order manifest is empty.
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>

//             <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
//               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
//                 Payment Info
//               </h2>

//               <div className="space-y-3 pt-2 border-t border-slate-100">
//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Royal Order Number
//                   </label>
//                   <input
//                     value={formData.royal_order_number}
//                     onChange={(e) =>
//                       setFormData({
//                         ...formData,
//                         royal_order_number: e.target.value,
//                       })
//                     }
//                     className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
//                     placeholder="e.g. R0000000"
//                   />
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Platform
//                   </label>
//                   <Select
//                     onValueChange={(value) =>
//                       setFormData({ ...formData, platform: value })
//                     }
//                     value={formData.platform}
//                   >
//                     <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
//                       <SelectValue placeholder="Select Method" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="tiktok" className="text-xs">
//                         Tiktok
//                       </SelectItem>
//                       <SelectItem value="viber" className="text-xs">
//                         Viber
//                       </SelectItem>
//                       <SelectItem value="telegram" className="text-xs">
//                         Telegram
//                       </SelectItem>
//                       <SelectItem value="facebook" className="text-xs">
//                         Facebook
//                       </SelectItem>
//                       <SelectItem value="other" className="text-xs">
//                         Other
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Payment Method
//                   </label>
//                   <Select
//                     onValueChange={(value) =>
//                       setFormData({ ...formData, payment_method: value })
//                     }
//                     value={formData.payment_method}
//                   >
//                     <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
//                       <SelectValue placeholder="Select Method" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="cash" className="text-xs">
//                         Cash on Delivery
//                       </SelectItem>
//                       <SelectItem value="kpay" className="text-xs">
//                         KPay
//                       </SelectItem>
//                       <SelectItem value="wave" className="text-xs">
//                         Wave Pay
//                       </SelectItem>
//                       <SelectItem value="banking" className="text-xs">
//                         Mobile Banking
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Payment Status
//                   </label>
//                   <Select
//                     onValueChange={(value) =>
//                       setFormData({ ...formData, payment_status: value })
//                     }
//                     value={formData.payment_status}
//                   >
//                     <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
//                       <SelectValue placeholder="Select Status" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="paid" className="text-xs">
//                         Paid
//                       </SelectItem>
//                       <SelectItem value="unpaid" className="text-xs">
//                         Unpaid
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="space-y-1">
//                   <label className="text-[11px] uppercase font-bold text-slate-600">
//                     Order Status
//                   </label>
//                   <Select
//                     onValueChange={(value) =>
//                       setFormData({ ...formData, status: value })
//                     }
//                     value={formData.status}
//                   >
//                     <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
//                       <SelectValue placeholder="Select Status" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="pending" className="text-xs">
//                         Pending
//                       </SelectItem>
//                       <SelectItem value="delivered" className="text-xs">
//                         Delivered
//                       </SelectItem>
//                       <SelectItem value="cancelled" className="text-xs">
//                         Cancelled
//                       </SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>
//             </div>

//             <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
//               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-3">
//                 Order Summary
//               </h2>

//               <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
//                 <div className="flex justify-between items-start">
//                   <span className="text-slate-400 font-medium">Customer</span>
//                   <span className="text-slate-800 font-semibold truncate max-w-[180px]">
//                     {formData.name || "Not entered"}
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-center">
//                   <span className="text-slate-400 font-medium">Contact</span>
//                   <span className="text-slate-800 font-semibold">
//                     {formData.phone || "—"}
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-start">
//                   <span className="text-slate-400 font-medium">Ship To</span>
//                   <span className="text-slate-800 font-semibold truncate max-w-[180px] leading-tight text-right">
//                     {formData.address
//                       ? `${formData.city ? formData.city + ", " : ""}${
//                           formData.address
//                         }`
//                       : "No address provided"}
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-center">
//                   <span className="text-slate-400 font-medium">
//                     Royal Number
//                   </span>
//                   <span className="text-slate-800 font-semibold uppercase">
//                     {formData.royal_order_number || "Not entered"}
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-center">
//                   <span className="text-slate-400 font-medium">
//                     Payment Method
//                   </span>
//                   <span className="text-slate-800 font-semibold uppercase">
//                     {formData.payment_method}
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-center">
//                   <span className="text-slate-400 font-medium">
//                     Payment Status
//                   </span>
//                   <span className="text-slate-800 font-semibold uppercase">
//                     {formData.payment_status}
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-center pt-2 border-t border-slate-100">
//                   <span className="text-slate-400 font-medium">Subtotal</span>
//                   <span className="text-slate-800 font-bold">
//                     {totalAmount.toLocaleString()} Ks
//                   </span>
//                 </div>

//                 <div className="flex justify-between items-center">
//                   <span className="text-slate-400 font-medium">
//                     Service Fee
//                   </span>
//                   <span className="text-green-600 font-semibold">Free</span>
//                 </div>

//                 <div className="flex justify-between items-center pt-3 mt-2 border-t border-slate-900 border-dashed">
//                   <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
//                     Total Payable
//                   </span>
//                   <span className="text-xl font-bold text-slate-900 tracking-tight">
//                     {totalAmount.toLocaleString()} Ks
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }

// export default CreateOrEditOrder;




import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Trash2,
  Save,
  ShoppingBag,
  Check,
  ChevronsUpDown,
  Minus,
  Plus,
  Bluetooth,
  X,
} from "lucide-react";

import { cn } from "../../../lib/utils";
import { Button } from "../../../components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../../components/ui/command";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../components/ui/breadcrumb";

import { Switch } from "../../../components/ui/switch";

import customToast from "../../../components/customToast";
import { ProductService } from "../../../services/PostService";
import { OrderService } from "../../../services/OrderService";
import LoadingOverlay from "../../../components/Loading";
import BluetoothPrinterService from "../services/BluetoothPrinterService";

function CreateOrEditOrder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [allProducts, setAllProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingOrder, setIsFetchingOrder] = useState(false);

  // =========================================================
  // BLUETOOTH PRINTER
  // =========================================================

  const [printer] = useState(() =>
    BluetoothPrinterService.getInstance()
  );

  const [isPrinting, setIsPrinting] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showPrinterControls, setShowPrinterControls] =
    useState(false);

  const [printerConnected, setPrinterConnected] = useState(
    printer.isPrinterConnected()
  );

  // =========================================================
  // FORM STATE
  // =========================================================

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",

    total_amount: 0,

    items: [] ,

    payment_method: "cash",
    payment_status: "unpaid",

    platform: "tiktok",

    // Royal order number is only used when is_external = false
    royal_order_number: "",

    // false = Royal
    // true  = External
    is_external: false,

    status: "pending",
  });

  // =========================================================
  // LOAD PRODUCTS
  // =========================================================

  const loadProducts = async () => {
    try {
      const res = await ProductService().fetchAll({
        page: 1,
        limit: 100,
      });

      if (res?.data?.success) {
        setAllProducts(
          res.data.data?.products || []
        );
      }
    } catch (error) {
      console.error("Load Products Error:", error);

      customToast.error(
        "Error",
        "Failed to load products."
      );
    }
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    loadProducts();

    setPrinterConnected(
      printer.isPrinterConnected()
    );
  }, []);

  // =========================================================
  // FETCH ORDER FOR EDIT
  // =========================================================

  useEffect(() => {
    if (!isEditMode || !id) return;

    const fetchOrderDetails = async () => {
      setIsFetchingOrder(true);

      try {
        const res = await OrderService().getById(id);

        if (res?.data?.success) {
          const order = res.data.data;

          const items = (
            order?.items || []
          ).map((item) => ({
            product_id: item.product_id,
            name:
              item.product_name ||
              item.name ||
              "",
            image: item.image,

            variant_id: item.variant_id,

            size: item.size,
            color: item.color,

            original_price:
              item.original_price ||
              item.price ||
              0,

            price: item.price || 0,

            wholesale_prices:
              item.wholesale_prices || [],

            quantity:
              Number(item.quantity) || 1,

            max_stock:
              item.max_stock ||
              Number(item.quantity || 1) + 20,
          }));

          setFormData({
            name:
              order?.customer_id?.name || "",

            phone:
              order?.customer_id?.phone || "",

            address:
              order?.address || "",

            city:
              order?.city || "",

            total_amount:
              Number(order?.total_amount) || 0,

            payment_method:
              order?.payment_method || "cash",

            payment_status:
              order?.payment_status || "unpaid",

            status:
              order?.status || "pending",

            platform:
              order?.platform || "tiktok",

            royal_order_number:
              order?.royal_order_number || "",

            // IMPORTANT
            is_external:
              Boolean(order?.is_external),

            items,
          });
        } else {
          customToast.error(
            "Error",
            "Could not load order information."
          );
        }
      } catch (error) {
        console.error(
          "Fetch Order Details Error:",
          error
        );

        customToast.error(
          "Server Error",
          "Failed to retrieve order information."
        );
      } finally {
        setIsFetchingOrder(false);
      }
    };

    fetchOrderDetails();
  }, [id, isEditMode]);

  // =========================================================
  // PRODUCT QUANTITY
  // =========================================================

  const getTotalProductQuantity = (
    items,
    productId,
    excludeIndex = -1
  ) => {
    return items
      .filter(
        (item, index) =>
          String(item.product_id) ===
            String(productId) &&
          index !== excludeIndex
      )
      .reduce(
        (sum, item) =>
          sum + (Number(item.quantity) || 0),
        0
      );
  };

  // =========================================================
  // EFFECTIVE WHOLESALE PRICE
  // =========================================================

  const getEffectivePrice = (
    item,
    qty,
    allItems = [],
    currentIndex = -1
  ) => {
    const basePrice =
      Number(
        item.original_price ??
          item.price ??
          0
      );

    const productId = item.product_id;

    const totalQty =
      getTotalProductQuantity(
        allItems,
        productId,
        currentIndex
      ) + (qty || 0);

    if (
      !item.wholesale_prices ||
      item.wholesale_prices.length === 0
    ) {
      return basePrice;
    }

    const sortedTiers = [
      ...item.wholesale_prices,
    ].sort(
      (a, b) =>
        Number(b.min_qty) -
        Number(a.min_qty)
    );

    for (const tier of sortedTiers) {
      if (
        totalQty >=
        Number(tier.min_qty)
      ) {
        return Number(tier.price);
      }
    }

    return basePrice;
  };

  // =========================================================
  // RECALCULATE PRODUCT PRICES
  // =========================================================

  const recalculateProductPrices = (
    items ,
    productId
  ) => {
    return items.map((item, index) => {
      if (
        String(item.product_id) ===
        String(productId)
      ) {
        const newPrice =
          getEffectivePrice(
            item,
            item.quantity,
            items,
            index
          );

        return {
          ...item,
          price: newPrice,
        };
      }

      return item;
    });
  };

  // =========================================================
  // UPDATE QUANTITY
  // =========================================================

  const updateQty = (
    index ,
    delta 
  ) => {
    const newItems = [
      ...formData.items,
    ];

    const item = newItems[index];

    if (!item) return;

    const newQty =
      Number(item.quantity) + delta;

    if (newQty <= 0) {
      return;
    }

    if (
      newQty >
      Number(item.max_stock)
    ) {
      customToast.error(
        "Stock Limit",
        `Only ${item.max_stock} available`
      );

      return;
    }

    if (
      !item.original_price &&
      item.price
    ) {
      item.original_price =
        item.price;
    }

    item.quantity = newQty;

    const updatedItems =
      recalculateProductPrices(
        newItems,
        item.product_id
      );

    setFormData((prev) => ({
      ...prev,
      items: updatedItems,
    }));
  };

  // =========================================================
  // ADD VARIANT
  // =========================================================

  const handleAddVariant = (
    variant
  ) => {
    if (!selectedProduct) return;

    const exists =
      formData.items.find(
        (item) =>
          String(item.variant_id) ===
          String(variant._id)
      );

    if (exists) {
      customToast.error(
        "Already added to order"
      );

      return;
    }

    const maxStock =
      Number(
        variant.remaining_stock ?? 0
      );

    if (maxStock <= 0) {
      customToast.error(
        "This variant is completely out of stock"
      );

      return;
    }

    const newItem = {
      product_id:
        selectedProduct._id,

      name:
        selectedProduct.name,

      image:
        selectedProduct.image,

      variant_id:
        variant._id,

      size:
        variant.size,

      color:
        variant.color,

      original_price:
        Number(variant.price) || 0,

      price:
        Number(variant.price) || 0,

      wholesale_prices:
        variant.wholesale_prices || [],

      quantity: 1,

      max_stock: maxStock,
    };

    const newItems = [
      ...formData.items,
      newItem,
    ];

    const updatedItems =
      recalculateProductPrices(
        newItems,
        selectedProduct._id
      );

    setFormData((prev) => ({
      ...prev,
      items: updatedItems,
    }));

    customToast.success(
      "Added to list"
    );
  };

  // =========================================================
  // REMOVE ITEM
  // =========================================================

  const removeItem = (
    index 
  ) => {
    const itemToRemove =
      formData.items[index];

    if (!itemToRemove) return;

    const productId =
      itemToRemove.product_id;

    const newItems =
      formData.items.filter(
        (_, i) => i !== index
      );

    const hasRemainingItems =
      newItems.some(
        (item) =>
          String(item.product_id) ===
          String(productId)
      );

    if (hasRemainingItems) {
      const updatedItems =
        recalculateProductPrices(
          newItems,
          productId
        );

      setFormData((prev) => ({
        ...prev,
        items: updatedItems,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        items: newItems,
      }));
    }
  };

  // =========================================================
  // TOTAL
  // =========================================================

  const totalAmount =
    formData.items.reduce(
      (sum, item, index) => {
        const price =
          item.price ||
          getEffectivePrice(
            item,
            item.quantity,
            formData.items,
            index
          );

        return (
          sum +
          Number(price) *
            Number(item.quantity)
        );
      },
      0
    );

  // =========================================================
  // UPDATE TOTAL IN FORM
  // =========================================================

  useEffect(() => {
    const total =
      formData.items.reduce(
        (sum, item, index) => {
          const price =
            item.price ||
            getEffectivePrice(
              item,
              item.quantity,
              formData.items,
              index
            );

          return (
            sum +
            Number(price) *
              Number(item.quantity)
          );
        },
        0
      );

    setFormData((prev) => {
      if (
        prev.total_amount === total
      ) {
        return prev;
      }

      return {
        ...prev,
        total_amount: total,
      };
    });
  }, [formData.items]);

  // =========================================================
  // PRINTER CONNECT
  // =========================================================

  const connectPrinter = async () => {
    setIsConnecting(true);

    try {
      const device =
        await printer.requestDevice();

      if (device) {
        await printer.connectToDevice(
          device
        );

        setPrinterConnected(true);

        customToast.success(
          "Connected",
          `Connected to ${
            device.name || "Printer"
          }`
        );

        setShowPrinterControls(false);
      }
    } catch (error) {
      console.error(
        "Printer connection error:",
        error
      );
    } finally {
      setIsConnecting(false);
    }
  };

  // =========================================================
  // PRINTER DISCONNECT
  // =========================================================

  const disconnectPrinter = () => {
    if (printer) {
      printer.disconnect();

      setPrinterConnected(false);

      customToast.error(
        "Disconnected",
        "Printer disconnected"
      );
    }
  };

  // =========================================================
  // PRINT RECEIPT
  // =========================================================

  const printReceipt = async (
    orderData
  ) => {
    setIsPrinting(true);

    try {
      await printer.printReceiptWithCanvas(
        orderData
      );

      customToast.success(
        "Success",
        "Receipt printed successfully!"
      );

      return true;
    } catch (error) {
      console.error(
        "Print error:",
        error
      );

      return false;
    } finally {
      setIsPrinting(false);
    }
  };

  // =========================================================
  // SAVE / UPDATE ORDER
  // =========================================================

  const handleSaveOrder = async (
    e 
  ) => {
    e?.preventDefault?.();

    if (!formData?.name?.trim()) {
      customToast.error(
        "Missing Info",
        "Please enter customer name."
      );

      return;
    }

    if (!formData?.phone?.trim()) {
      customToast.error(
        "Missing Info",
        "Please enter customer phone."
      );

      return;
    }

    if (!formData?.address?.trim()) {
      customToast.error(
        "Missing Info",
        "Please enter customer address."
      );

      return;
    }

    if (!formData.items?.length) {
      customToast.error(
        "No Items",
        "Please add at least one product."
      );

      return;
    }

    // Check stock
    for (const item of formData.items) {
      if (
        Number(item.quantity) >
        Number(item.max_stock)
      ) {
        customToast.error(
          "Invalid Order Quantity",
          `${item.name} (${item.size}/${item.color}) exceeds available stock.`
        );

        return;
      }
    }

    // Royal order number validation
    // Only required/used when delivery is Royal.
    if (
      !formData.is_external &&
      !formData.royal_order_number?.trim()
    ) {
      customToast.error(
        "Missing Royal Number",
        "Please enter the Royal order number."
      );

      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        customer: {
          name:
            formData.name.trim(),

          phone:
            formData.phone.trim(),
        },

        address:
          formData.address.trim(),

        city:
          formData.city.trim(),

        items:
          formData.items,

        total_amount:
          formData.total_amount,

        payment_method:
          formData.payment_method,

        status:
          formData.status || "pending",

        payment_status:
          formData.payment_status ||
          "unpaid",

        platform:
          formData.platform,

        // =====================================
        // DELIVERY TYPE
        // =====================================

        is_external:
          Boolean(
            formData.is_external
          ),

        // =====================================
        // ROYAL NUMBER
        // Only send when Royal delivery
        // =====================================

        royal_order_number:
          formData.is_external
            ? null
            : formData.royal_order_number
                ?.trim() || null,
      };

      let res;

      if (isEditMode) {
        res =
          await OrderService().updateById(
            id,
            payload
          );
      } else {
        res =
          await OrderService().createTwo(
            payload
          );
      }

      if (res?.data?.success) {
        customToast.success(
          "Success",
          isEditMode
            ? "Order updated successfully!"
            : "Order saved successfully!"
        );

        // Print receipt
        await printReceipt({
          ...formData,
          total_amount:
            formData.total_amount,
        });

        // Reset after CREATE
        if (!isEditMode) {
          setFormData({
            name: "",
            phone: "",
            address: "",
            city: "",
            items: [],
            total_amount: 0,

            payment_method:
              "cash",

            payment_status:
              "unpaid",

            platform:
              "tiktok",

            royal_order_number:
              "",

            // Reset to Royal
            is_external:
              false,

            status:
              "pending",
          });
        }

        setSelectedProduct(null);

        await loadProducts();
      } else {
        customToast.error(
          "Save Failed",
          res?.message ||
            "Error processing request."
        );
      }
    } catch (error) {
      console.error(
        "Order Action Error:",
        error
      );

      customToast.error(
        "Error",
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save order."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <main className="flex-1 overflow-y-auto mt-14 md:mt-0">
      <div className="max-w-auto mx-auto space-y-6">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="flex flex-col gap-4">

          <Breadcrumb>
            <BreadcrumbList>

              <BreadcrumbItem>
                <BreadcrumbLink href="/">
                  Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              <BreadcrumbItem>
                <BreadcrumbLink href="/orders">
                  Orders
                </BreadcrumbLink>
              </BreadcrumbItem>

              <BreadcrumbSeparator />

              <BreadcrumbItem>
                <BreadcrumbPage>
                  {isEditMode
                    ? "Edit Order"
                    : "Create Order"}
                </BreadcrumbPage>
              </BreadcrumbItem>

            </BreadcrumbList>
          </Breadcrumb>

          {isLoading && (
            <LoadingOverlay
              message={
                isEditMode
                  ? "Updating Order..."
                  : "Creating Order..."
              }
            />
          )}

          {isFetchingOrder && (
            <LoadingOverlay
              message="Fetching Order Details..."
            />
          )}

          {/* HEADER ACTIONS */}

          <div className="flex items-center justify-between">

            <button
              type="button"
              onClick={() =>
                navigate(-1)
              }
              className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0 mt-0.5 shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">

              {/* PRINTER */}

              <button
                type="button"
                onClick={() =>
                  setShowPrinterControls(
                    !showPrinterControls
                  )
                }
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs transition-colors shadow-sm ${
                  printerConnected
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Bluetooth
                  className={`w-4 h-4 ${
                    printerConnected
                      ? "text-green-600"
                      : ""
                  }`}
                />

                {printerConnected
                  ? "Connected"
                  : "Connect Printer"}
              </button>

              {/* SAVE */}

              <button
                type="button"
                onClick={
                  handleSaveOrder
                }
                disabled={
                  isFetchingOrder ||
                  isLoading ||
                  isPrinting
                }
                className="flex items-center gap-2 bg-main text-white px-4 py-2.5 rounded-lg text-xs hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
              >
                <Save className="w-4 h-4" />

                {isLoading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Order"
                  : "Save Order"}
              </button>

            </div>
          </div>

          {/* =================================================
              PRINTER CONTROLS
          ================================================== */}

          {showPrinterControls && (
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-3">

                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      printerConnected
                        ? "bg-green-500"
                        : "bg-red-500"
                    }`}
                  />

                  <span className="text-sm font-medium">
                    Printer Status:{" "}
                    {printerConnected
                      ? "Connected"
                      : "Disconnected"}
                  </span>

                  {printer?.getDeviceName() && (
                    <span className="text-sm text-slate-600">
                      •{" "}
                      {printer.getDeviceName()}
                    </span>
                  )}

                </div>

                <div className="flex items-center gap-2">

                  {!printerConnected ? (
                    <button
                      type="button"
                      onClick={
                        connectPrinter
                      }
                      disabled={
                        isConnecting
                      }
                      className="flex items-center gap-2 text-sm bg-main text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
                    >
                      {isConnecting
                        ? "Connecting..."
                        : "Connect Printer"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={
                        disconnectPrinter
                      }
                      className="flex items-center gap-2 text-sm bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Disconnect
                    </button>
                  )}

                </div>
              </div>
            </div>
          )}
        </div>

        {/* =====================================================
            MAIN GRID
        ====================================================== */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 -mt-1">

          {/* ===================================================
              LEFT
          ==================================================== */}

          <div className="lg:col-span-1 space-y-4">

            {/* CUSTOMER */}

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">

              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Customer Info
              </h2>

              <div className="pt-2 border-t border-slate-100 space-y-3">

                {/* NAME */}

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Full Name
                  </label>

                  <input
                    value={
                      formData.name
                    }
                    onChange={(e) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          name: e.target.value,
                        })
                      )
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="e.g. Juan Weber"
                  />
                </div>

                {/* PHONE */}

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Phone
                  </label>

                  <input
                    value={
                      formData.phone
                    }
                    onChange={(e) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          phone: e.target.value,
                        })
                      )
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="09..."
                  />
                </div>

                {/* CITY */}

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    City
                  </label>

                  <input
                    value={
                      formData.city
                    }
                    onChange={(e) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          city: e.target.value,
                        })
                      )
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="City"
                  />
                </div>

                {/* ADDRESS */}

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Address
                  </label>

                  <textarea
                    value={
                      formData.address
                    }
                    onChange={(e) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          address:
                            e.target.value,
                        })
                      )
                    }
                    rows={3}
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="Shipping address..."
                  />
                </div>

              </div>
            </div>

            {/* PRODUCT SEARCH */}

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">

              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Select Product
              </h2>

              <Popover
                open={open}
                onOpenChange={setOpen}
              >
                <PopoverTrigger asChild>

                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between text-xs h-10 border-slate-200 rounded-lg font-normal bg-slate-50/50 hover:bg-white transition-all"
                  >
                    {selectedProduct
                      ? selectedProduct.name
                      : "Search inventory..."}

                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>

                </PopoverTrigger>

                <PopoverContent
                  className="w-[var(--radix-popover-trigger-width)] p-0"
                  align="start"
                >
                  <Command>

                    <CommandInput
                      placeholder="Search product name..."
                      className="h-9 text-xs"
                    />

                    <CommandList>

                      <CommandEmpty className="text-xs p-4 text-center text-slate-500">
                        No product found.
                      </CommandEmpty>

                      <CommandGroup>

                        {allProducts.map(
                          (product) => (
                            <CommandItem
                              key={
                                product._id
                              }
                              value={
                                product.name
                              }
                              onSelect={() => {
                                setSelectedProduct(
                                  product
                                );

                                setOpen(
                                  false
                                );
                              }}
                              className="text-xs py-2 cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-3 w-3",
                                  selectedProduct?._id ===
                                    product._id
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />

                              {product.name}
                            </CommandItem>
                          )
                        )}

                      </CommandGroup>

                    </CommandList>

                  </Command>
                </PopoverContent>
              </Popover>

            </div>
          </div>

          {/* ===================================================
              RIGHT
          ==================================================== */}

          <div className="lg:col-span-2 space-y-4">

            {/* =================================================
                VARIANTS
            ================================================== */}

            {selectedProduct && (
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm animate-in fade-in slide-in-from-top-1">

                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Choose Variants
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 pt-2 border-t border-slate-100 gap-2">

                  {(selectedProduct.variants ||
                    []).map(
                    (v) => {
                      const isOutOfStock =
                        Number(
                          v.remaining_stock ??
                            0
                        ) <= 0;

                      return (
                        <button
                          key={
                            v._id
                          }
                          type="button"
                          disabled={
                            isOutOfStock
                          }
                          onClick={() =>
                            handleAddVariant(
                              v
                            )
                          }
                          className={`p-2 border flex justify-between items-center rounded-lg text-left transition-all group ${
                            isOutOfStock
                              ? "bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed"
                              : "hover:bg-gray-50 active:bg-gray-100/70 border-slate-200 hover:border-slate-900 cursor-pointer"
                          }`}
                        >
                          <div className="min-w-0 flex-1 pr-1">

                            <p
                              className={`text-[10px] font-bold uppercase tracking-tighter mb-0.5 truncate ${
                                isOutOfStock
                                  ? "text-slate-400 line-through"
                                  : "text-slate-900"
                              }`}
                            >
                              {v.size} /{" "}
                              {v.color}
                            </p>

                            <p
                              className={`text-[9px] font-medium ${
                                isOutOfStock
                                  ? "text-red-500 font-semibold"
                                  : "text-slate-500"
                              }`}
                            >
                              {isOutOfStock
                                ? "❌ Out of stock"
                                : `${v.remaining_stock} items`}
                            </p>

                          </div>

                          <p
                            className={`text-xs font-bold whitespace-nowrap ${
                              isOutOfStock
                                ? "text-slate-400"
                                : "text-slate-900"
                            }`}
                          >
                            {Number(
                              v.price || 0
                            ).toLocaleString()}
                            Ks
                          </p>

                        </button>
                      );
                    }
                  )}

                </div>
              </div>
            )}

            {/* =================================================
                ORDER ITEMS
            ================================================== */}

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-sm">

              <div className="flex items-center justify-between pb-2 border-b border-slate-100">

                <div className="flex items-center gap-2">

                  <ShoppingBag className="w-4 h-4 text-slate-800" />

                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    Order Items
                  </h2>

                </div>

                <span className="text-[10px] font-semibold text-slate-400">
                  {formData.items.length}{" "}
                  item
                  {formData.items.length !==
                  1
                    ? "s"
                    : ""}
                </span>

              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">

                {formData.items.length >
                0 ? (
                  formData.items.map(
                    (
                      item,
                      index
                    ) => (
                      <div
                        key={`${item.variant_id}-${index}`}
                        className="group p-3 rounded-xl border border-slate-100 bg-white hover:border-slate-200 shadow-xs transition-all"
                      >

                        <div className="flex gap-3 items-center">

                          <div className="relative shrink-0">

                            <img
                              src={
                                item.image ||
                                "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop"
                              }
                              className="w-12 h-12 rounded-lg object-cover bg-slate-50 border border-slate-100"
                              alt={
                                item.name
                              }
                            />

                          </div>

                          <div className="flex-1 flex flex-col justify-between min-w-0">

                            <div className="flex justify-between items-start gap-2">

                              <div className="min-w-0">

                                <h3 className="text-xs font-bold text-slate-800 truncate tracking-tight">
                                  {
                                    item.name
                                  }
                                </h3>

                                <div className="flex items-center gap-2 mt-0.5">

                                  <span className="text-[9px] font-bold text-slate-500 uppercase">
                                    Size:{" "}
                                    {
                                      item.size
                                    }{" "}
                                    /
                                    Color:{" "}
                                    {
                                      item.color
                                    }
                                  </span>

                                  <span className="text-[9px] text-slate-400 font-medium">
                                    (
                                    {Number(
                                      item.price ||
                                        0
                                    ).toLocaleString()}{" "}
                                    Ks/unit)
                                  </span>

                                </div>

                              </div>

                              <div className="text-right flex-shrink-0">

                                <p className="text-xs font-bold text-slate-900">
                                  {(
                                    Number(
                                      item.price ||
                                        0
                                    ) *
                                    Number(
                                      item.quantity ||
                                        0
                                    )
                                  ).toLocaleString()}{" "}
                                  Ks
                                </p>

                              </div>

                            </div>

                            <div className="flex items-center justify-between mt-2.5">

                              <div className="flex items-center bg-slate-50 rounded-md p-0.5 border border-slate-100">

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQty(
                                      index,
                                      -1
                                    )
                                  }
                                  className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-all"
                                >
                                  <Minus className="w-2.5 h-2.5" />
                                </button>

                                <span className="w-7 text-center text-[11px] font-bold text-slate-700">
                                  {
                                    item.quantity
                                  }
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQty(
                                      index,
                                      1
                                    )
                                  }
                                  className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-all"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                </button>

                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  removeItem(
                                    index
                                  )
                                }
                                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                            </div>

                          </div>

                        </div>

                      </div>
                    )
                  )
                ) : (
                  <div className="py-10 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">

                    <div className="p-2.5 bg-slate-100 rounded-full mb-2">
                      <ShoppingBag className="w-5 h-5 text-slate-300" />
                    </div>

                    <p className="text-xs text-slate-400 italic">
                      Your order manifest
                      is empty.
                    </p>

                  </div>
                )}

              </div>
            </div>

            {/* =================================================
                PAYMENT INFO
            ================================================== */}

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">

              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Payment & Delivery
              </h2>

              <div className="space-y-3 pt-2 border-t border-slate-100">

                {/* ===========================================
                    DELIVERY TYPE
                ============================================ */}

                <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">

                  <div className="flex items-center justify-between gap-4">

                    <div className="min-w-0">

                      <div className="flex items-center gap-2">

                        <span className="text-[11px] uppercase font-bold text-slate-700">
                          Delivery Type
                        </span>

                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                            formData.is_external
                              ? "bg-blue-100 text-pink-600"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {formData.is_external
                            ? "External"
                            : "Royal"}
                        </span>

                      </div>

                      <p className="mt-1 text-[10px] text-slate-400">
                        {formData.is_external
                          ? "This order will use external delivery."
                          : "This order will be delivered through Royal."}
                      </p>

                    </div>

                    <Switch
                      checked={
                        formData.is_external
                      }
                      onCheckedChange={(
                        checked
                      ) => {
                        setFormData(
                          (prev) => ({
                            ...prev,

                            is_external:
                              checked,

                            // Clear Royal number
                            // when switching to external
                            royal_order_number:
                              checked
                                ? ""
                                : prev.royal_order_number,
                          })
                        );
                      }}
                    />

                  </div>
                </div>

                {/* ===========================================
                    ROYAL ORDER NUMBER
                ============================================ */}

                {!formData.is_external && (
                  <div className="space-y-1">

                    <label className="text-[11px] uppercase font-bold text-slate-600">
                      Royal Order Number
                    </label>

                    <input
                      value={
                        formData.royal_order_number
                      }
                      onChange={(e) =>
                        setFormData(
                          (prev) => ({
                            ...prev,
                            royal_order_number:
                              e.target.value,
                          })
                        )
                      }
                      className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                      placeholder="e.g. R0000000"
                    />

                    <p className="text-[10px] text-slate-400">
                      Enter the Royal delivery
                      order number.
                    </p>

                  </div>
                )}

                {/* ===========================================
                    PLATFORM
                ============================================ */}

                <div className="space-y-1">

                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Platform
                  </label>

                  <Select
                    onValueChange={(
                      value
                    ) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          platform:
                            value,
                        })
                      )
                    }
                    value={
                      formData.platform
                    }
                  >

                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Platform" />
                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem
                        value="tiktok"
                        className="text-xs"
                      >
                        TikTok
                      </SelectItem>

                      <SelectItem
                        value="viber"
                        className="text-xs"
                      >
                        Viber
                      </SelectItem>

                      <SelectItem
                        value="telegram"
                        className="text-xs"
                      >
                        Telegram
                      </SelectItem>

                      <SelectItem
                        value="facebook"
                        className="text-xs"
                      >
                        Facebook
                      </SelectItem>

                      <SelectItem
                        value="other"
                        className="text-xs"
                      >
                        Other
                      </SelectItem>

                    </SelectContent>
                  </Select>

                </div>

                {/* ===========================================
                    PAYMENT METHOD
                ============================================ */}

                <div className="space-y-1">

                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Payment Method
                  </label>

                  <Select
                    onValueChange={(
                      value
                    ) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          payment_method:
                            value,
                        })
                      )
                    }
                    value={
                      formData.payment_method
                    }
                  >

                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Method" />
                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem
                        value="cash"
                        className="text-xs"
                      >
                        Cash on Delivery
                      </SelectItem>

                      <SelectItem
                        value="COD"
                        className="text-xs"
                      >
                        COD
                      </SelectItem>

                      <SelectItem
                        value="kpay"
                        className="text-xs"
                      >
                        KPay
                      </SelectItem>

                      <SelectItem
                        value="wave"
                        className="text-xs"
                      >
                        Wave Pay
                      </SelectItem>

                      <SelectItem
                        value="banking"
                        className="text-xs"
                      >
                        Mobile Banking
                      </SelectItem>

                    </SelectContent>
                  </Select>

                </div>

                {/* ===========================================
                    PAYMENT STATUS
                ============================================ */}

                <div className="space-y-1">

                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Payment Status
                  </label>

                  <Select
                    onValueChange={(
                      value
                    ) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          payment_status:
                            value,
                        })
                      )
                    }
                    value={
                      formData.payment_status
                    }
                  >

                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem
                        value="paid"
                        className="text-xs"
                      >
                        Paid
                      </SelectItem>

                      <SelectItem
                        value="unpaid"
                        className="text-xs"
                      >
                        Unpaid
                      </SelectItem>

                    </SelectContent>

                  </Select>

                </div>

                {/* ===========================================
                    ORDER STATUS
                ============================================ */}

                <div className="space-y-1">

                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Order Status
                  </label>

                  <Select
                    onValueChange={(
                      value
                    ) =>
                      setFormData(
                        (prev) => ({
                          ...prev,
                          status:
                            value,
                        })
                      )
                    }
                    value={
                      formData.status
                    }
                  >

                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>

                    <SelectContent>

                      <SelectItem
                        value="pending"
                        className="text-xs"
                      >
                        Pending
                      </SelectItem>

                      <SelectItem
                        value="delivered"
                        className="text-xs"
                      >
                        Delivered
                      </SelectItem>

                      <SelectItem
                        value="cancelled"
                        className="text-xs"
                      >
                        Cancelled
                      </SelectItem>

                    </SelectContent>

                  </Select>

                </div>

              </div>
            </div>

            {/* =================================================
                ORDER SUMMARY
            ================================================== */}

            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">

              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-3">
                Order Summary
              </h2>

              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">

                {/* CUSTOMER */}

                <div className="flex justify-between items-start">

                  <span className="text-slate-400 font-medium">
                    Customer
                  </span>

                  <span className="text-slate-800 font-semibold truncate max-w-[180px]">
                    {formData.name ||
                      "Not entered"}
                  </span>

                </div>

                {/* CONTACT */}

                <div className="flex justify-between items-center">

                  <span className="text-slate-400 font-medium">
                    Contact
                  </span>

                  <span className="text-slate-800 font-semibold">
                    {formData.phone ||
                      "—"}
                  </span>

                </div>

                {/* DELIVERY TYPE */}

                <div className="flex justify-between items-center">

                  <span className="text-slate-400 font-medium">
                    Delivery Type
                  </span>

                  <span
                    className={`font-semibold ${
                      formData.is_external
                        ? "text-pink-600"
                        : "text-slate-800"
                    }`}
                  >
                    {formData.is_external
                      ? "External"
                      : "Royal"}
                  </span>

                </div>

                {/* ROYAL NUMBER */}

                {!formData.is_external && (
                  <div className="flex justify-between items-center">

                    <span className="text-slate-400 font-medium">
                      Royal Number
                    </span>

                    <span className="text-slate-800 font-semibold uppercase">
                      {formData.royal_order_number ||
                        "Not entered"}
                    </span>

                  </div>
                )}

                {/* ADDRESS */}

                <div className="flex justify-between items-start">

                  <span className="text-slate-400 font-medium">
                    Ship To
                  </span>

                  <span className="text-slate-800 font-semibold truncate max-w-[180px] leading-tight text-right">

                    {formData.address
                      ? `${
                          formData.city
                            ? formData.city +
                              ", "
                            : ""
                        }${
                          formData.address
                        }`
                      : "No address provided"}

                  </span>

                </div>

                {/* PAYMENT METHOD */}

                <div className="flex justify-between items-center">

                  <span className="text-slate-400 font-medium">
                    Payment Method
                  </span>

                  <span className="text-slate-800 font-semibold uppercase">
                    {
                      formData.payment_method
                    }
                  </span>

                </div>

                {/* PAYMENT STATUS */}

                <div className="flex justify-between items-center">

                  <span className="text-slate-400 font-medium">
                    Payment Status
                  </span>

                  <span
                    className={`font-semibold uppercase ${
                      formData.payment_status ===
                      "paid"
                        ? "text-green-600"
                        : "text-orange-500"
                    }`}
                  >
                    {
                      formData.payment_status
                    }
                  </span>

                </div>

                {/* SUBTOTAL */}

                <div className="flex justify-between items-center pt-2 border-t border-slate-100">

                  <span className="text-slate-400 font-medium">
                    Subtotal
                  </span>

                  <span className="text-slate-800 font-bold">
                    {totalAmount.toLocaleString()}{" "}
                    Ks
                  </span>

                </div>

                {/* SERVICE FEE */}

                <div className="flex justify-between items-center">

                  <span className="text-slate-400 font-medium">
                    Service Fee
                  </span>

                  <span className="text-green-600 font-semibold">
                    Free
                  </span>

                </div>

                {/* TOTAL */}

                <div className="flex justify-between items-center pt-3 mt-2 border-t border-slate-900 border-dashed">

                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Total Payable
                  </span>

                  <span className="text-xl font-bold text-slate-900 tracking-tight">
                    {totalAmount.toLocaleString()}{" "}
                    Ks
                  </span>

                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}

export default CreateOrEditOrder;