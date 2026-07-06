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
// import { printShippingLabel } from "../../../utils/printetr";

// function CreateOrEditOrder() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = !!id;

//   const [allProducts, setAllProducts] = useState([]);
//   const [open, setOpen] = useState(false);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isFetchingOrder, setIsFetchingOrder] = useState(false);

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

//   useEffect(() => {
//     const loadProducts = async () => {
//       const res = await ProductService().fetchAll({ page: 1, limit: 100 });
//       if (res?.data?.success) setAllProducts(res.data.data.products || []);
//     };
//     loadProducts();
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

//   // Helper function to get total quantity of the same product
//   const getTotalProductQuantity = (items, productId, excludeIndex = -1) => {
//     return items
//       .filter((item, index) => {
//         return String(item.product_id) === String(productId) && index !== excludeIndex;
//       })
//       .reduce((sum, item) => sum + (item.quantity || 0), 0);
//   };

//   // Get effective price based on total product quantity
//   const getEffectivePrice = (item, qty, allItems = [], currentIndex = -1) => {
//     // Get the base price (original price)
//     const basePrice = item.original_price || item.price || item.price || 0;

//     // Calculate total quantity for this product across all variants
//     const productId = item.product_id;
//     const totalQty = getTotalProductQuantity(allItems, productId, currentIndex) + (qty || 0);

//     console.log("=== Calculating Price ===");
//     console.log("Product:", item.name);
//     console.log("Variant:", item.size, item.color);
//     console.log("Current variant quantity:", qty);
//     console.log("Total product quantity (all variants):", totalQty);
//     console.log("Base price:", basePrice);

//     // If no wholesale prices or empty array, return base price
//     if (!item.wholesale_prices || item.wholesale_prices.length === 0) {
//       console.log("No wholesale tiers, using base price:", basePrice);
//       return basePrice;
//     }

//     // Sort tiers by min_qty in DESCENDING order (highest first)
//     const sortedTiers = [...item.wholesale_prices].sort(
//       (a, b) => b.min_qty - a.min_qty
//     );

//     // Check from highest tier to lowest using TOTAL quantity
//     for (const tier of sortedTiers) {
//       if (totalQty >= tier.min_qty) {
//         console.log(`✅ Total quantity ${totalQty} qualifies for tier ${tier.min_qty}+, wholesale price: ${tier.price}`);
//         return tier.price;
//       } else {
//         console.log(`❌ Total quantity ${totalQty} does NOT qualify for tier ${tier.min_qty}+`);
//       }
//     }

//     // If no tier matches, return the base price
//     console.log(`❌ No wholesale tier matches, using base price: ${basePrice}`);
//     return basePrice;
//   };

//   // Recalculate prices for all items of a specific product
//   const recalculateProductPrices = (items, productId) => {
//     return items.map((item, idx) => {
//       if (String(item.product_id) === String(productId)) {
//         const newPrice = getEffectivePrice(item, item.quantity, items, idx);
//         return {
//           ...item,
//           price: newPrice
//         };
//       }
//       return item;
//     });
//   };

//   // Update quantity
//   const updateQty = (index, delta) => {
//     const newItems = [...formData.items];
//     const item = newItems[index];

//     const newQty = item.quantity + delta;

//     if (newQty <= 0) return;

//     if (newQty > item.max_stock) {
//       customToast.error("Stock Limit", `Only ${item.max_stock} available`);
//       return;
//     }

//     // Store original price if not already stored
//     if (!item.original_price && item.price) {
//       item.original_price = item.price;
//       console.log("📌 Stored original price:", item.original_price);
//     }

//     // Update quantity for this variant
//     item.quantity = newQty;

//     // Get the product ID
//     const productId = item.product_id;

//     // Recalculate prices for ALL variants of the same product
//     const updatedItems = recalculateProductPrices(newItems, productId);

//     setFormData({
//       ...formData,
//       items: updatedItems,
//     });
//   };

//   // Add variant to order
//   const handleAddVariant = (variant) => {
//     const exists = formData.items.find((i) => i.variant_id === variant._id);
//     if (exists) return customToast.error("Already added to order");

//     const maxStock = variant.remaining_stock ?? 0;
//     if (maxStock <= 0)
//       return customToast.error("This variant is completely out of stock");

//     // Create new item with original price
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
//     const hasRemainingItems = newItems.some(item =>
//       String(item.product_id) === String(productId)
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
//     const price = i.price || getEffectivePrice(i, i.quantity, formData.items, idx);
//     return sum + price * i.quantity;
//   }, 0);

//   useEffect(() => {
//     const total = formData.items.reduce((sum, i, idx) => {
//       const price = i.price || getEffectivePrice(i, i.quantity, formData.items, idx);
//       return sum + price * i.quantity;
//     }, 0);
//     setFormData((prev) => ({ ...prev, total_amount: total }));
//   }, [formData.items]);

//   const handleSaveOrder = async(e)=>{
//     try {
//       await printShippingLabel(formData);
//     } catch (err) {
//       console.error("Print failed:", err);
//     }

//   }

//   // const handleSaveOrder = async (e) => {
//   //   e?.preventDefault?.();

//   //   if (
//   //     !formData?.name ||
//   //     !formData?.phone ||
//   //     !formData?.address ||
//   //     !formData?.city
//   //   ) {
//   //     customToast.error(
//   //       "Missing Customer Info",
//   //       "Please fill all customer details."
//   //     );
//   //     return;
//   //   }

//   //   if (!formData.items || formData.items.length === 0) {
//   //     customToast.error("No Items", "Please add at least one product.");
//   //     return;
//   //   }
//   //   for (const item of formData.items) {
//   //     if (item.quantity > item.max_stock) {
//   //       customToast.error(
//   //         "Invalid Order Quantity",
//   //         `${item.name} (${item.size}/${item.color}) exceeds available stock.`
//   //       );
//   //       return;
//   //     }
//   //   }
//   //   setIsLoading(true);
//   //   try {
//   //     const payload = {
//   //       customer: {
//   //         name: formData?.name,
//   //         phone: formData?.phone,
//   //       },
//   //       address: formData?.address,
//   //       city: formData?.city,
//   //       items: formData.items,
//   //       total_amount: formData.total_amount,
//   //       payment_method: formData.payment_method,
//   //       status: formData.status || "pending",
//   //       payment_status: formData.payment_status || "unpaid",
//   //       royal_order_number: formData?.royal_order_number,
//   //     };

//   //     let res;
//   //     if (isEditMode) {
//   //       res = await OrderService().updateById(id, payload);
//   //     } else {

//   //       try {
//   //         await printShippingLabel({
//   //           name: formData.name,
//   //           phone: formData.phone,
//   //           address: formData.address,
//   //         });
//   //       } catch (err) {
//   //         console.error("Print failed:", err);
//   //       }

//   //       res = await OrderService().createTwo(payload);

//   //     }

//   //     if (res?.data?.success) {

//   //       customToast.success(
//   //         "Success",
//   //         isEditMode
//   //           ? "Order updated successfully!"
//   //           : "Order saved successfully!"
//   //       );

//   //       setFormData({
//   //         name: "",
//   //         phone: "",
//   //         address: "",
//   //         city: "",
//   //         items: [],
//   //         total_amount: 0,
//   //         payment_method: "",
//   //         status: "",
//   //         payment_status: "",
//   //         royal_order_number: "",
//   //       });
//   //       setSelectedProduct(null);
//   //       navigate("/orders");
//   //     } else {
//   //       customToast.error(
//   //         "Save Failed",
//   //         res?.message || "Error processing your request."
//   //       );
//   //     }
//   //   } catch (error) {
//   //     console.error("Order Action Submission Error:", error);
//   //     customToast.error("Server Error", "Something went wrong.");
//   //   } finally {
//   //     setIsLoading(false);
//   //   }
//   // };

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

//             <button
//               onClick={handleSaveOrder}
//               disabled={isFetchingOrder}
//               className="flex items-center gap-2 bg-main text-white px-4 py-2.5 rounded-lg text-xs hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
//             >
//               <Save className="w-4 h-4" />{" "}
//               {isEditMode ? "Update Order" : "Save Order"}
//             </button>
//           </div>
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

// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import { ArrowLeft, Save, Printer, User, Phone, MapPin, RefreshCw, Bluetooth, Check, X, Search } from "lucide-react";
// import customToast from "../../../components/customToast";
// import LoadingOverlay from "../../../components/Loading";
// import { OrderService } from "../../../services/OrderService";

// // Bluetooth Printer Service
// class BluetoothPrinterService {
//   constructor() {
//     this.device = null;
//     this.server = null;
//     this.characteristic = null;
//     this.isConnected = false;
//   }

//   // Request device - this will show the browser's device picker
//   async requestDevice() {
//     try {
//       if (!navigator.bluetooth) {
//         throw new Error("Web Bluetooth is not supported in this browser");
//       }

//       // This will show all available Bluetooth devices
//       const device = await navigator.bluetooth.requestDevice({
//         acceptAllDevices: true,
//         optionalServices: [
//           '000018f0-0000-1000-8000-00805f9b34fb',
//           '000018f1-0000-1000-8000-00805f9b34fb'
//         ]
//       });

//       return device;
//     } catch (error) {
//       console.error('Request device error:', error);
//       throw error;
//     }
//   }

//   // Connect to device
//   async connectToDevice(device) {
//     try {
//       if (!device) {
//         throw new Error('No device selected');
//       }

//       this.device = device;

//       // Check if already connected
//       if (device.gatt && device.gatt.connected) {
//         this.isConnected = true;
//         return true;
//       }

//       this.server = await this.device.gatt.connect();

//       // Try to find the printer service
//       let service = null;
//       try {
//         service = await this.server.getPrimaryService('000018f0-0000-1000-8000-00805f9b34fb');
//       } catch (e) {
//         // Try to find any service that might be a printer
//         const services = await this.server.getPrimaryServices();
//         for (const s of services) {
//           const characteristics = await s.getCharacteristics();
//           for (const c of characteristics) {
//             if (c.properties.write || c.properties.writeWithoutResponse) {
//               service = s;
//               break;
//             }
//           }
//           if (service) break;
//         }
//       }

//       if (!service) {
//         throw new Error('No printer service found');
//       }

//       // Get the characteristic
//       let char = null;
//       try {
//         char = await service.getCharacteristic('00002af1-0000-1000-8000-00805f9b34fb');
//       } catch (e) {
//         try {
//           char = await service.getCharacteristic('00002af0-0000-1000-8000-00805f9b34fb');
//         } catch (e2) {
//           const characteristics = await service.getCharacteristics();
//           for (const c of characteristics) {
//             if (c.properties.write || c.properties.writeWithoutResponse) {
//               char = c;
//               break;
//             }
//           }
//         }
//       }

//       if (!char) {
//         throw new Error('No writable characteristic found');
//       }

//       this.characteristic = char;
//       this.isConnected = true;

//       await this.initializePrinter();

//       return true;
//     } catch (error) {
//       console.error('Connection error:', error);
//       throw error;
//     }
//   }

//   async initializePrinter() {
//     try {
//       const initCommands = new Uint8Array([
//         0x1B, 0x40,
//         0x1B, 0x33, 0x00,
//         0x1D, 0x21, 0x00,
//         0x1B, 0x61, 0x00,
//       ]);
//       await this.characteristic.writeValue(initCommands);
//     } catch (error) {
//       console.error('Printer initialization error:', error);
//     }
//   }

//   async printReceipt(text) {
//     if (!this.isConnected || !this.characteristic) {
//       throw new Error('Printer not connected');
//     }

//     try {
//       const encoder = new TextEncoder();
//       const data = encoder.encode(text);

//       const chunkSize = 100;
//       for (let i = 0; i < data.length; i += chunkSize) {
//         const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
//         await this.characteristic.writeValue(chunk);
//         await new Promise(resolve => setTimeout(resolve, 50));
//       }

//       const feedCommands = new Uint8Array([0x1B, 0x64, 0x03]);
//       await this.characteristic.writeValue(feedCommands);

//       return true;
//     } catch (error) {
//       console.error('Print error:', error);
//       throw error;
//     }
//   }

//   disconnect() {
//     if (this.device && this.device.gatt) {
//       try {
//         this.device.gatt.disconnect();
//       } catch (e) {
//         console.error('Disconnect error:', e);
//       }
//     }
//     this.isConnected = false;
//     this.device = null;
//     this.server = null;
//     this.characteristic = null;
//   }
// }

// // Recipe Generator - Only Name, Phone, Address
// class RecipeGenerator {
//   static generateReceipt(orderData) {
//     const lines = [];
//     const width = 48;

//     lines.push('='.repeat(width));
//     lines.push(this.centerText('RECEIPT', width));
//     lines.push('='.repeat(width));
//     lines.push('');
//     lines.push(`Date: ${new Date().toLocaleDateString()}`);
//     lines.push(`Time: ${new Date().toLocaleTimeString()}`);
//     lines.push('');

//     lines.push('Customer Information');
//     lines.push('-'.repeat(width));
//     lines.push(`Name: ${orderData.name || 'N/A'}`);
//     lines.push(`Phone: ${orderData.phone || 'N/A'}`);
//     lines.push(`Address: ${orderData.address || 'N/A'}`);
//     lines.push('');

//     lines.push('='.repeat(width));
//     lines.push(this.centerText('Thank you for your order!', width));
//     lines.push(this.centerText('Have a great day! 😊', width));
//     lines.push('\n\n\n\n');

//     return lines.join('\n');
//   }

//   static centerText(text, width) {
//     const padding = Math.max(0, width - text.length);
//     const leftPad = Math.floor(padding / 2);
//     const rightPad = padding - leftPad;
//     return ' '.repeat(leftPad) + text + ' '.repeat(rightPad);
//   }
// }

// function CreateOrEditOrder() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = !!id;

//   const [formData, setFormData] = useState({
//     name: "",
//     phone: "",
//     address: "",
//   });

//   const [isLoading, setIsLoading] = useState(false);
//   const [isFetchingOrder, setIsFetchingOrder] = useState(false);
//   const [printer, setPrinter] = useState(null);
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [isScanning, setIsScanning] = useState(false);
//   const [availableDevices, setAvailableDevices] = useState([]);
//   const [selectedDevice, setSelectedDevice] = useState(null);
//   const [showDeviceList, setShowDeviceList] = useState(false);
//   const [isConnecting, setIsConnecting] = useState(false);

//   useEffect(() => {
//     if (!isEditMode) return;

//     const fetchOrderDetails = async () => {
//       setIsFetchingOrder(true);
//       try {
//         const res = await OrderService().getById(id);
//         if (res?.data?.success) {
//           const order = res.data.data;
//           setFormData({
//             name: order?.customer_id?.name || "",
//             phone: order?.customer_id?.phone || "",
//             address: order?.address || "",
//           });
//         } else {
//           customToast.error("Error", "Could not load order information.");
//         }
//       } catch (error) {
//         console.error("Fetch Order Details Error:", error);
//         customToast.error("Server Error", "Failed to retrieve order data.");
//       } finally {
//         setIsFetchingOrder(false);
//       }
//     };

//     fetchOrderDetails();
//   }, [id, isEditMode]);

//   // Load saved devices from localStorage
//   useEffect(() => {
//     const savedDevices = localStorage.getItem('bluetooth_devices');
//     if (savedDevices) {
//       try {
//         const devices = JSON.parse(savedDevices);
//         setAvailableDevices(devices);
//       } catch (e) {
//         console.error('Error loading saved devices:', e);
//       }
//     }
//   }, []);

//   // Save devices to localStorage
//   const saveDevice = (deviceInfo) => {
//     const existing = availableDevices.find(d => d.id === deviceInfo.id);
//     let newDevices;
//     if (existing) {
//       newDevices = availableDevices.map(d =>
//         d.id === deviceInfo.id ? deviceInfo : d
//       );
//     } else {
//       newDevices = [...availableDevices, deviceInfo];
//     }
//     setAvailableDevices(newDevices);
//     localStorage.setItem('bluetooth_devices', JSON.stringify(newDevices));
//   };

//   // Select device from list
//   const selectDevice = async () => {
//     setIsScanning(true);
//     try {
//       const printerService = new BluetoothPrinterService();
//       const device = await printerService.requestDevice();

//       if (device) {
//         const deviceInfo = {
//           id: device.id,
//           name: device.name || 'Unknown Device',
//           device: device,
//           connected: false
//         };

//         saveDevice(deviceInfo);
//         setSelectedDevice(deviceInfo);
//         customToast.success("Device Found", `Found: ${deviceInfo.name}`);
//         setShowDeviceList(true);
//       }
//     } catch (error) {
//       console.error("Selection error:", error);
//       if (error.message?.includes('cancelled') || error.message?.includes('cancel')) {
//         customToast.info("Cancelled", "Device selection was cancelled");
//       } else {
//         customToast.error("Failed", error.message);
//       }
//     } finally {
//       setIsScanning(false);
//     }
//   };

//   // Connect to selected device
//   const connectToDevice = async (deviceInfo) => {
//     setIsConnecting(true);
//     try {
//       const printerService = new BluetoothPrinterService();

//       // If device is not connected, request it again
//       if (!deviceInfo.device || !deviceInfo.device.gatt) {
//         const device = await navigator.bluetooth.requestDevice({
//           acceptAllDevices: true,
//           optionalServices: [
//             '000018f0-0000-1000-8000-00805f9b34fb',
//             '000018f1-0000-1000-8000-00805f9b34fb'
//           ]
//         });
//         deviceInfo.device = device;
//         deviceInfo.id = device.id;
//         deviceInfo.name = device.name || deviceInfo.name;
//         saveDevice(deviceInfo);
//       }

//       await printerService.connectToDevice(deviceInfo.device);

//       setPrinter(printerService);

//       const updatedDevice = { ...deviceInfo, connected: true };
//       saveDevice(updatedDevice);

//       setSelectedDevice(updatedDevice);
//       customToast.success("Connected", `Connected to ${deviceInfo.name}`);
//       setShowDeviceList(false);
//     } catch (error) {
//       console.error("Connection error:", error);
//       customToast.error("Connection Failed", error.message);
//     } finally {
//       setIsConnecting(false);
//     }
//   };

//   // Disconnect from device
//   const disconnectDevice = () => {
//     if (printer) {
//       printer.disconnect();
//       setPrinter(null);

//       if (selectedDevice) {
//         const updatedDevice = { ...selectedDevice, connected: false };
//         saveDevice(updatedDevice);
//         setSelectedDevice(updatedDevice);
//       }

//       customToast.info("Disconnected", "Printer disconnected");
//     }
//   };

//   // Print receipt
//   const handlePrintReceipt = async () => {
//     if (!printer || !printer.isConnected) {
//      console.log("Connect Printer", "Please connect to a Bluetooth printer first.");
//       setShowDeviceList(true);
//       return;
//     }

//     setIsPrinting(true);
//     try {
//       const receiptText = RecipeGenerator.generateReceipt(formData);
//       await printer.printReceipt(receiptText);
//       // customToast.success("Success", "Receipt printed successfully!");
//     } catch (error) {
//       console.error("Print error:", error);
//       customToast.error("Print Failed", error.message);
//     } finally {
//       setIsPrinting(false);
//     }
//   };

//   // Save order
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

//     setIsLoading(true);
//     try {
//       const payload = {
//         customer: {
//           name: formData.name.trim(),
//           phone: formData.phone.trim(),
//         },
//         address: formData.address.trim(),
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
//           isEditMode ? "Order updated successfully!" : "Order created successfully!"
//         );

//         await handlePrintReceipt();
//         navigate("/orders");
//       } else {
//         customToast.error("Save Failed", res?.message || "Error processing request.");
//       }
//     } catch (error) {
//       console.error("Order Action Error:", error);
//       customToast.error("Server Error", "Something went wrong.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <main className="flex-1 overflow-y-auto mt-14 md:mt-0">
//       <div className="max-w-4xl mx-auto space-y-6 p-6">
//         {/* Header */}
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-4">
//             <div
//               onClick={() => navigate(-1)}
//               className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shadow-sm"
//             >
//               <ArrowLeft className="w-4 h-4" />
//             </div>
//             <h1 className="text-xl font-bold text-slate-900">
//               {isEditMode ? "Edit Order" : "Create Order"}
//             </h1>
//           </div>

//           <div className="flex items-center gap-3">
//             <button
//               onClick={handlePrintReceipt}
//               disabled={isPrinting}
//               className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg text-sm hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
//             >
//               <Printer className="w-4 h-4" />
//               {isPrinting ? "Printing..." : "Print Receipt"}
//             </button>

//             <button
//               onClick={handleSaveOrder}
//               disabled={isLoading || isFetchingOrder}
//               className="flex items-center gap-2 bg-main text-white px-4 py-2.5 rounded-lg text-sm hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
//             >
//               <Save className="w-4 h-4" />
//               {isLoading ? "Saving..." : isEditMode ? "Update" : "Save"}
//             </button>
//           </div>
//         </div>

//         {/* Loading Overlay */}
//         {(isLoading || isFetchingOrder) && (
//           <LoadingOverlay
//             message={isEditMode ? "Updating Order..." : "Creating Order..."}
//           />
//         )}

//         {/* Form - Only Name, Phone, Address */}
//         <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm">
//           <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 mb-4">
//             <User className="w-4 h-4" />
//             Customer Information
//           </h2>

//           <div className="space-y-4">
//             <div>
//               <label className="text-xs font-bold uppercase text-slate-600 block mb-1.5">
//                 <User className="w-3 h-3 inline mr-1" />
//                 Full Name *
//               </label>
//               <input
//                 value={formData.name}
//                 onChange={(e) =>
//                   setFormData({ ...formData, name: e.target.value })
//                 }
//                 className="w-full p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-pink-100 focus:border-main outline-none transition-all"
//                 placeholder="Enter customer name"
//                 required
//               />
//             </div>

//             <div>
//               <label className="text-xs font-bold uppercase text-slate-600 block mb-1.5">
//                 <Phone className="w-3 h-3 inline mr-1" />
//                 Phone Number *
//               </label>
//               <input
//                 value={formData.phone}
//                 onChange={(e) =>
//                   setFormData({ ...formData, phone: e.target.value })
//                 }
//                 className="w-full p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-pink-100 focus:border-main outline-none transition-all"
//                 placeholder="09-xxx-xxx-xxx"
//                 required
//               />
//             </div>

//             <div>
//               <label className="text-xs font-bold uppercase text-slate-600 block mb-1.5">
//                 <MapPin className="w-3 h-3 inline mr-1" />
//                 Delivery Address *
//               </label>
//               <textarea
//                 value={formData.address}
//                 onChange={(e) =>
//                   setFormData({ ...formData, address: e.target.value })
//                 }
//                 rows="3"
//                 className="w-full p-3 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-pink-100 focus:border-main outline-none transition-all resize-none"
//                 placeholder="Enter complete delivery address"
//                 required
//               />
//             </div>
//           </div>
//         </div>

//         {/* Printer Controls */}
//         <div className="p-6 rounded-xl border border-slate-200 bg-white shadow-sm">
//           <div className="flex items-center justify-between mb-4">
//             <div className="flex items-center gap-3">
//               <Bluetooth className="w-5 h-5 text-slate-600" />
//               <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
//                 Bluetooth Printer
//               </h2>
//             </div>

//             <div className="flex items-center gap-2">
//               <button
//                 onClick={selectDevice}
//                 disabled={isScanning}
//                 className="flex items-center gap-2 text-sm bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg transition-colors disabled:opacity-50"
//               >
//                 <Search className={`w-4 h-4 ${isScanning ? 'animate-pulse' : ''}`} />
//                 {isScanning ? 'Searching...' : 'Select Printer'}
//               </button>

//               {printer?.isConnected && (
//                 <button
//                   onClick={disconnectDevice}
//                   className="flex items-center gap-2 text-sm bg-red-100 hover:bg-red-200 text-red-600 px-3 py-2 rounded-lg transition-colors"
//                 >
//                   <X className="w-4 h-4" />
//                   Disconnect
//                 </button>
//               )}
//             </div>
//           </div>

//           {/* Current Connection Status */}
//           <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
//             <div className="flex items-center gap-3">
//               <div className={`w-2.5 h-2.5 rounded-full ${printer?.isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
//               <span className="text-sm font-medium">
//                 Status: {printer?.isConnected ? 'Connected' : 'Disconnected'}
//               </span>
//               {printer?.device?.name && (
//                 <span className="text-sm text-slate-600">
//                   • {printer.device.name}
//                 </span>
//               )}
//             </div>
//             {availableDevices.length > 0 && (
//               <button
//                 onClick={() => setShowDeviceList(!showDeviceList)}
//                 className="text-sm text-blue-600 hover:text-blue-800 font-medium"
//               >
//                 {showDeviceList ? 'Hide Devices' : `Show Devices (${availableDevices.length})`}
//               </button>
//             )}
//           </div>

//           {/* Device List */}
//           {showDeviceList && (
//             <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden">
//               <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
//                 <div>
//                   <h3 className="text-sm font-semibold text-slate-700">
//                     Available Devices ({availableDevices.length})
//                   </h3>
//                   <p className="text-xs text-slate-400 mt-0.5">
//                     Click "Select Printer" to find and add new devices
//                   </p>
//                 </div>
//                 <button
//                   onClick={() => setShowDeviceList(false)}
//                   className="text-sm text-slate-400 hover:text-slate-600"
//                 >
//                   ✕
//                 </button>
//               </div>

//               {availableDevices.length === 0 ? (
//                 <div className="p-6 text-center text-slate-500">
//                   <Printer className="w-8 h-8 mx-auto mb-2 text-slate-300" />
//                   <p className="text-sm">No devices found</p>
//                   <p className="text-xs mt-1">Click "Select Printer" to find your Bluetooth printer</p>
//                 </div>
//               ) : (
//                 <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
//                   {availableDevices.map((device) => (
//                     <div key={device.id} className="p-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
//                       <div className="flex items-center gap-3">
//                         <div className={`p-1.5 rounded-lg ${device.connected ? 'bg-green-50' : 'bg-slate-50'}`}>
//                           <Printer className={`w-4 h-4 ${device.connected ? 'text-green-600' : 'text-slate-400'}`} />
//                         </div>
//                         <div>
//                           <p className="text-sm font-medium text-slate-700">{device.name}</p>
//                           <p className="text-xs text-slate-400">ID: {device.id.substring(0, 8)}...</p>
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-2">
//                         {device.connected ? (
//                           <span className="text-xs text-green-600 flex items-center gap-1 bg-green-50 px-2 py-1 rounded-full">
//                             <Check className="w-3 h-3" /> Connected
//                           </span>
//                         ) : (
//                           <button
//                             onClick={() => connectToDevice(device)}
//                             disabled={isConnecting}
//                             className="text-xs bg-main text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
//                           >
//                             {isConnecting ? 'Connecting...' : 'Connect'}
//                           </button>
//                         )}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </div>
//           )}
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
  Printer,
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

import customToast from "../../../components/customToast";
import { ProductService } from "../../../services/PostService";
import { OrderService } from "../../../services/OrderService";
import LoadingOverlay from "../../../components/Loading";

// Bluetooth Printer Service
class BluetoothPrinterService {
  constructor() {
    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.isConnected = false;
  }

  async requestDevice() {
    try {
      if (!navigator.bluetooth) {
        throw new Error("Web Bluetooth is not supported in this browser");
      }

      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          "000018f0-0000-1000-8000-00805f9b34fb",
          "000018f1-0000-1000-8000-00805f9b34fb",
        ],
      });

      return device;
    } catch (error) {
      console.error("Request device error:", error);
      throw error;
    }
  }

  async connectToDevice(device) {
    try {
      if (!device) {
        throw new Error("No device selected");
      }

      this.device = device;

      if (device.gatt && device.gatt.connected) {
        this.isConnected = true;
        return true;
      }

      this.server = await this.device.gatt.connect();

      let service = null;
      try {
        service = await this.server.getPrimaryService(
          "000018f0-0000-1000-8000-00805f9b34fb"
        );
      } catch (e) {
        const services = await this.server.getPrimaryServices();
        for (const s of services) {
          const characteristics = await s.getCharacteristics();
          for (const c of characteristics) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              service = s;
              break;
            }
          }
          if (service) break;
        }
      }

      if (!service) {
        throw new Error("No printer service found");
      }

      let char = null;
      try {
        char = await service.getCharacteristic(
          "00002af1-0000-1000-8000-00805f9b34fb"
        );
      } catch (e) {
        try {
          char = await service.getCharacteristic(
            "00002af0-0000-1000-8000-00805f9b34fb"
          );
        } catch (e2) {
          const characteristics = await service.getCharacteristics();
          for (const c of characteristics) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              char = c;
              break;
            }
          }
        }
      }

      if (!char) {
        throw new Error("No writable characteristic found");
      }

      this.characteristic = char;
      this.isConnected = true;

      await this.initializePrinter();

      return true;
    } catch (error) {
      console.error("Connection error:", error);
      throw error;
    }
  }

  async initializePrinter() {
    try {
      const initCommands = new Uint8Array([
        0x1b, 0x40, 0x1b, 0x33, 0x00, 0x1d, 0x21, 0x00, 0x1b, 0x61, 0x00,
      ]);
      await this.characteristic.writeValue(initCommands);
    } catch (error) {
      console.error("Printer initialization error:", error);
    }
  }

  async printReceipt(text) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error("Printer not connected");
    }

    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);

      const chunkSize = 100;
      for (let i = 0; i < data.length; i += chunkSize) {
        const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
        await this.characteristic.writeValue(chunk);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }

      const feedCommands = new Uint8Array([0x1b, 0x64, 0x03]);
      await this.characteristic.writeValue(feedCommands);

      return true;
    } catch (error) {
      console.error("Print error:", error);
      throw error;
    }
  }

  disconnect() {
    if (this.device && this.device.gatt) {
      try {
        this.device.gatt.disconnect();
      } catch (e) {
        console.error("Disconnect error:", e);
      }
    }
    this.isConnected = false;
    this.device = null;
    this.server = null;
    this.characteristic = null;
  }
}

// Recipe Generator
class RecipeGenerator {
  static generateReceipt(orderData) {
    const lines = [];
    const width = 48;

    // // Header
    // lines.push('='.repeat(width));
    // lines.push(this.centerText('ORDER RECEIPT', width));
    // lines.push('='.repeat(width));
    // lines.push('');
    // lines.push(`Date: ${new Date().toLocaleDateString()}`);
    // lines.push(`Time: ${new Date().toLocaleTimeString()}`);
    // lines.push('');

    lines.push("\n\n");

    lines.push("Customer Information");
    lines.push("-".repeat(width));
    lines.push(`Name: ${orderData.name || "N/A"}`);
    lines.push(`Phone: ${orderData.phone || "N/A"}`);
    lines.push(`Address: ${orderData.address || "N/A"}`);
    if (orderData.city) {
      lines.push(`City: ${orderData.city}`);
    }
    lines.push("");

    // // Order Items
    // if (orderData.items && orderData.items.length > 0) {
    //   lines.push('Order Items');
    //   lines.push('-'.repeat(width));
    //   orderData.items.forEach((item, index) => {
    //     const itemName = `${index + 1}. ${item.name}`;
    //     const variantInfo = `${item.size}/${item.color}`;
    //     const qtyPrice = `${item.quantity}x @ ${item.price}Ks`;
    //     lines.push(itemName);
    //     lines.push(`   ${variantInfo} - ${qtyPrice}`);
    //     lines.push(`   Total: ${(item.price * item.quantity).toLocaleString()} Ks`);
    //     lines.push('');
    //   });
    // }

    // // Total
    // lines.push('='.repeat(width));
    // const totalText = `TOTAL: ${(orderData.total_amount || 0).toLocaleString()} Ks`;
    // lines.push(this.centerText(totalText, width));
    // lines.push('='.repeat(width));

    // // Payment Info
    // if (orderData.payment_method || orderData.payment_status) {
    //   lines.push('');
    //   lines.push('Payment Details');
    //   lines.push('-'.repeat(width));
    //   if (orderData.payment_method) {
    //     lines.push(`Method: ${orderData.payment_method}`);
    //   }
    //   if (orderData.payment_status) {
    //     lines.push(`Status: ${orderData.payment_status}`);
    //   }
    //   if (orderData.royal_order_number) {
    //     lines.push(`Royal #: ${orderData.royal_order_number}`);
    //   }
    //   lines.push('');
    // }

    // // Footer
    // lines.push('='.repeat(width));
    // lines.push(this.centerText('Thank you for your order!', width));
    // lines.push(this.centerText('Have a great day! 😊', width));
    lines.push("\n\n\n\n\n\n\n");

    return lines.join("\n");
  }

  static centerText(text, width) {
    const padding = Math.max(0, width - text.length);
    const leftPad = Math.floor(padding / 2);
    const rightPad = padding - leftPad;
    return " ".repeat(leftPad) + text + " ".repeat(rightPad);
  }
}

function CreateOrEditOrder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [allProducts, setAllProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingOrder, setIsFetchingOrder] = useState(false);

  // Bluetooth state
  const [printer, setPrinter] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showPrinterControls, setShowPrinterControls] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    total_amount: 0,
    items: [],
    payment_method: "cash",
    payment_status: "unpaid",
    platform: "tiktok",
    royal_order_number: "",
    status: "pending",
  });
  const loadProducts = async () => {
    const res = await ProductService().fetchAll({ page: 1, limit: 100 });
    if (res?.data?.success) setAllProducts(res.data.data.products || []);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (!isEditMode) return;

    const fetchOrderDetails = async () => {
      setIsFetchingOrder(true);
      try {
        const res = await OrderService().getById(id);
        if (res?.data?.success) {
          const order = res.data.data;
          const items = (order?.items || []).map((item) => ({
            product_id: item.product_id,
            name: item.name,
            image: item.image,
            variant_id: item.variant_id,
            size: item.size,
            color: item.color,
            original_price: item.original_price || item.price,
            price: item.price,
            wholesale_prices: item.wholesale_prices || [],
            quantity: item.quantity,
            max_stock: item.max_stock || item.quantity + 20,
          }));

          setFormData({
            name: order?.customer_id?.name || "",
            phone: order?.customer_id?.phone || "",
            address: order?.address || "",
            city: order?.city || "",
            total_amount: order?.total_amount || 0,
            payment_method: order?.payment_method || "cash",
            payment_status: order?.payment_status || "unpaid",
            status: order?.status || "pending",
            royal_order_number: order?.royal_order_number || "",
            items: items,
          });
        } else {
          customToast.error("Error", "Could not load order information.");
        }
      } catch (error) {
        console.error("Fetch Order Details Error:", error);
        customToast.error("Server Error", "Failed to retrieve order metadata.");
      } finally {
        setIsFetchingOrder(false);
      }
    };

    fetchOrderDetails();
  }, [id, isEditMode]);

  // Helper function to get total quantity of the same product
  const getTotalProductQuantity = (items, productId, excludeIndex = -1) => {
    return items
      .filter((item, index) => {
        return (
          String(item.product_id) === String(productId) &&
          index !== excludeIndex
        );
      })
      .reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  // Get effective price based on total product quantity
  const getEffectivePrice = (item, qty, allItems = [], currentIndex = -1) => {
    const basePrice = item.original_price || item.price || item.price || 0;
    const productId = item.product_id;
    const totalQty =
      getTotalProductQuantity(allItems, productId, currentIndex) + (qty || 0);

    if (!item.wholesale_prices || item.wholesale_prices.length === 0) {
      return basePrice;
    }

    const sortedTiers = [...item.wholesale_prices].sort(
      (a, b) => b.min_qty - a.min_qty
    );

    for (const tier of sortedTiers) {
      if (totalQty >= tier.min_qty) {
        return tier.price;
      }
    }

    return basePrice;
  };

  // Recalculate prices for all items of a specific product
  const recalculateProductPrices = (items, productId) => {
    return items.map((item, idx) => {
      if (String(item.product_id) === String(productId)) {
        const newPrice = getEffectivePrice(item, item.quantity, items, idx);
        return {
          ...item,
          price: newPrice,
        };
      }
      return item;
    });
  };

  // Update quantity
  const updateQty = (index, delta) => {
    const newItems = [...formData.items];
    const item = newItems[index];

    const newQty = item.quantity + delta;

    if (newQty <= 0) return;

    if (newQty > item.max_stock) {
      customToast.error("Stock Limit", `Only ${item.max_stock} available`);
      return;
    }

    if (!item.original_price && item.price) {
      item.original_price = item.price;
    }

    item.quantity = newQty;
    const productId = item.product_id;
    const updatedItems = recalculateProductPrices(newItems, productId);

    setFormData({
      ...formData,
      items: updatedItems,
    });
  };

  // Add variant to order
  const handleAddVariant = (variant) => {
    const exists = formData.items.find((i) => i.variant_id === variant._id);
    if (exists) return customToast.error("Already added to order");

    const maxStock = variant.remaining_stock ?? 0;
    if (maxStock <= 0)
      return customToast.error("This variant is completely out of stock");

    const newItem = {
      product_id: selectedProduct._id,
      name: selectedProduct.name,
      image: selectedProduct.image,
      variant_id: variant._id,
      size: variant.size,
      color: variant.color,
      original_price: variant.price || variant.price,
      price: variant.price,
      wholesale_prices: variant.wholesale_prices || [],
      quantity: 1,
      max_stock: maxStock,
    };

    const newItems = [...formData.items, newItem];
    const productId = selectedProduct._id;
    const updatedItems = recalculateProductPrices(newItems, productId);

    setFormData((prev) => ({
      ...prev,
      items: updatedItems,
    }));

    customToast.success("Added to list");
  };

  const removeItem = (index) => {
    const itemToRemove = formData.items[index];
    const productId = itemToRemove.product_id;
    const newItems = formData.items.filter((_, i) => i !== index);
    const hasRemainingItems = newItems.some(
      (item) => String(item.product_id) === String(productId)
    );
    if (hasRemainingItems) {
      const updatedItems = recalculateProductPrices(newItems, productId);
      setFormData({
        ...formData,
        items: updatedItems,
      });
    } else {
      setFormData({
        ...formData,
        items: newItems,
      });
    }
  };

  const totalAmount = formData.items.reduce((sum, i, idx) => {
    const price =
      i.price || getEffectivePrice(i, i.quantity, formData.items, idx);
    return sum + price * i.quantity;
  }, 0);

  useEffect(() => {
    const total = formData.items.reduce((sum, i, idx) => {
      const price =
        i.price || getEffectivePrice(i, i.quantity, formData.items, idx);
      return sum + price * i.quantity;
    }, 0);
    setFormData((prev) => ({ ...prev, total_amount: total }));
  }, [formData.items]);

  // Bluetooth Printer Functions
  const connectPrinter = async () => {
    setIsConnecting(true);
    try {
      const printerService = new BluetoothPrinterService();
      const device = await printerService.requestDevice();

      if (device) {
        await printerService.connectToDevice(device);
        setPrinter(printerService);
        customToast.success(
          "Connected",
          `Connected to ${device.name || "Printer"}`
        );
        setShowPrinterControls(false);
      }
    } catch (error) {
      console.error("Printer connection error:", error);
      if (!error.message?.includes("cancelled")) {
        customToast.error("Connection Failed", error.message);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectPrinter = () => {
    if (printer) {
      printer.disconnect();
      setPrinter(null);
      customToast.info("Disconnected", "Printer disconnected");
    }
  };

  const printReceipt = async (orderData) => {
    if (!printer || !printer.isConnected) {
      console.log(
        "Connect Printer",
        "Please connect to a Bluetooth printer first."
      );
      setShowPrinterControls(true);
      return false;
    }

    setIsPrinting(true);
    try {
      const receiptText = RecipeGenerator.generateReceipt(orderData);
      await printer.printReceipt(receiptText);
      customToast.success("Success", "Receipt printed successfully!");
      return true;
    } catch (error) {
      console.error("Print error:", error);
      customToast.error("Print Failed", error.message);
      return false;
    } finally {
      setIsPrinting(false);
    }
  };

  // Save Order
  const handleSaveOrder = async (e) => {
    e?.preventDefault?.();

    if (!formData?.name?.trim()) {
      customToast.error("Missing Info", "Please enter customer name.");
      return;
    }

    if (!formData?.phone?.trim()) {
      customToast.error("Missing Info", "Please enter customer phone.");
      return;
    }

    if (!formData?.address?.trim()) {
      customToast.error("Missing Info", "Please enter customer address.");
      return;
    }

    if (!formData.items || formData.items.length === 0) {
      customToast.error("No Items", "Please add at least one product.");
      return;
    }

    for (const item of formData.items) {
      if (item.quantity > item.max_stock) {
        customToast.error(
          "Invalid Order Quantity",
          `${item.name} (${item.size}/${item.color}) exceeds available stock.`
        );
        return;
      }
    }

    setIsLoading(true);
    try {
      const payload = {
        customer: {
          name: formData.name.trim(),
          phone: formData.phone.trim(),
        },
        address: formData.address.trim(),
        city: formData.city.trim(),
        items: formData.items,
        total_amount: formData.total_amount,
        payment_method: formData.payment_method,
        status: formData.status || "pending",
        payment_status: formData.payment_status || "unpaid",
        royal_order_number: formData.royal_order_number?.trim() || "",
        platform: formData.platform,
      };

      let res;
      if (isEditMode) {
        res = await OrderService().updateById(id, payload);
      } else {
        res = await OrderService().createTwo(payload);
      }

      if (res?.data?.success) {
        customToast.success(
          "Success",
          isEditMode
            ? "Order updated successfully!"
            : "Order saved successfully!"
        );
        await printReceipt({
          ...formData,
          total_amount: formData.total_amount,
        });
        setFormData({
          name: "",
          phone: "",
          address: "",
          city: "",
          items: [],
          total_amount: 0,
          payment_method: "cash",
          payment_status: "unpaid",
          platform: "tiktok",
          royal_order_number: "",
          status: "pending",
        });
        setSelectedProduct(null);
        loadProducts();
        // navigate("/orders");
      } else {
        customToast.error(
          "Save Failed",
          res?.message || "Error processing request."
        );
      }
    } catch (error) {
      console.error("Order Action Error:", error);
      customToast.error("Server Error", "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto mt-14 md:mt-0 ">
      <div className="max-w-auto mx-auto space-y-6">
        <div className="flex flex-col gap-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/orders">Orders</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {isEditMode ? "Edit Order" : "Create Order"}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {isLoading && (
            <LoadingOverlay
              message={isEditMode ? "Updating Order..." : "Creating Order..."}
            />
          )}
          {isFetchingOrder && (
            <LoadingOverlay message="Fetching Order Details..." />
          )}

          <div className="flex items-center justify-between">
            <div
              onClick={() => navigate(-1)}
              className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer shrink-0 mt-0.5 shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
            </div>

            <div className="flex items-center gap-3">
              {/* Printer Connection Button */}
              <button
                onClick={() => setShowPrinterControls(!showPrinterControls)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs transition-colors shadow-sm ${
                  printer?.isConnected
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Bluetooth
                  className={`w-4 h-4 ${
                    printer?.isConnected ? "text-green-600" : ""
                  }`}
                />
                {printer?.isConnected ? `Connected` : "Connect Printer"}
              </button>

              <button
                onClick={handleSaveOrder}
                disabled={isFetchingOrder || isLoading || isPrinting}
                className="flex items-center gap-2 bg-main text-white px-4 py-2.5 rounded-lg text-xs hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
              >
                <Save className="w-4 h-4" />{" "}
                {isLoading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Order"
                  : "Save Order"}
              </button>
            </div>
          </div>

          {/* Printer Controls Dropdown */}
          {showPrinterControls && (
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      printer?.isConnected ? "bg-green-500" : "bg-red-500"
                    }`}
                  />
                  <span className="text-sm font-medium">
                    Printer Status:{" "}
                    {printer?.isConnected ? "Connected" : "Disconnected"}
                  </span>
                  {printer?.device?.name && (
                    <span className="text-sm text-slate-600">
                      • {printer.device.name}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!printer?.isConnected ? (
                    <button
                      onClick={connectPrinter}
                      disabled={isConnecting}
                      className="flex items-center gap-2 text-sm bg-main text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
                    >
                      {isConnecting ? "Connecting..." : "Connect Printer"}
                    </button>
                  ) : (
                    <button
                      onClick={disconnectPrinter}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 -mt-1">
          <div className="lg:col-span-1 space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Customer Info
              </h2>
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Full Name
                  </label>
                  <input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="e.g. Juan Weber"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Phone
                  </label>
                  <input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="09..."
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    City
                  </label>
                  <input
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="City"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Address
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    rows="3"
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="Shipping address..."
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Select Product
              </h2>
              <Popover open={open} onOpenChange={setOpen}>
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
                        {allProducts.map((product) => (
                          <CommandItem
                            key={product._id}
                            value={product.name}
                            onSelect={() => {
                              setSelectedProduct(product);
                              setOpen(false);
                            }}
                            className="text-xs py-2 cursor-pointer"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-3 w-3",
                                selectedProduct?._id === product._id
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {product.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {selectedProduct && (
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm animate-in fade-in slide-in-from-top-1">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                  Choose Variants
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 pt-2 border-t border-slate-100 gap-2">
                  {selectedProduct.variants.map((v) => {
                    const isOutOfStock = (v.remaining_stock ?? 0) <= 0;

                    return (
                      <button
                        key={v._id}
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() => handleAddVariant(v)}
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
                            {v.size} / {v.color}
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
                            isOutOfStock ? "text-slate-400" : "text-slate-900"
                          }`}
                        >
                          {v.price}Ks
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-slate-800" />
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                    Order items
                  </h2>
                </div>
              </div>

              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {formData.items.length > 0 ? (
                  formData.items.map((item, index) => (
                    <div
                      key={index}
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
                            alt={item.name}
                          />
                        </div>

                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div className="flex justify-between items-start gap-2">
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold text-slate-800 truncate tracking-tight">
                                {item.name}
                              </h3>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[9px] font-bold text-slate-500 uppercase">
                                  Size: {item.size} / Color: {item.color}
                                </span>
                                <span className="text-[9px] text-slate-400 font-medium">
                                  ({item.price} Ks/unit)
                                </span>
                              </div>
                            </div>

                            <div className="text-right flex-shrink-0">
                              <p className="text-xs font-bold text-slate-900">
                                {(item.price * item.quantity).toLocaleString()}{" "}
                                Ks
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-2.5">
                            <div className="flex items-center bg-slate-50 rounded-md p-0.5 border border-slate-100">
                              <button
                                type="button"
                                onClick={() => updateQty(index, -1)}
                                className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-all"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="w-7 text-center text-[11px] font-bold text-slate-700">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(index, 1)}
                                className="w-5 h-5 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white rounded transition-all"
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-10 flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    <div className="p-2.5 bg-slate-100 rounded-full mb-2">
                      <ShoppingBag className="w-5 h-5 text-slate-300" />
                    </div>
                    <p className="text-xs text-slate-400 italic">
                      Your order manifest is empty.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Payment Info
              </h2>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Royal Order Number
                  </label>
                  <input
                    value={formData.royal_order_number}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        royal_order_number: e.target.value,
                      })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="e.g. R0000000"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Platform
                  </label>
                  <Select
                    onValueChange={(value) =>
                      setFormData({ ...formData, platform: value })
                    }
                    value={formData.platform}
                  >
                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tiktok" className="text-xs">
                        Tiktok
                      </SelectItem>
                      <SelectItem value="viber" className="text-xs">
                        Viber
                      </SelectItem>
                      <SelectItem value="telegram" className="text-xs">
                        Telegram
                      </SelectItem>
                      <SelectItem value="facebook" className="text-xs">
                        Facebook
                      </SelectItem>
                      <SelectItem value="other" className="text-xs">
                        Other
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Payment Method
                  </label>
                  <Select
                    onValueChange={(value) =>
                      setFormData({ ...formData, payment_method: value })
                    }
                    value={formData.payment_method}
                  >
                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash" className="text-xs">
                        Cash on Delivery
                      </SelectItem>
                      <SelectItem value="kpay" className="text-xs">
                        KPay
                      </SelectItem>
                      <SelectItem value="wave" className="text-xs">
                        Wave Pay
                      </SelectItem>
                      <SelectItem value="banking" className="text-xs">
                        Mobile Banking
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Payment Status
                  </label>
                  <Select
                    onValueChange={(value) =>
                      setFormData({ ...formData, payment_status: value })
                    }
                    value={formData.payment_status}
                  >
                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paid" className="text-xs">
                        Paid
                      </SelectItem>
                      <SelectItem value="unpaid" className="text-xs">
                        Unpaid
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Order Status
                  </label>
                  <Select
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                    value={formData.status}
                  >
                    <SelectTrigger className="w-full h-10 text-xs border border-slate-200 rounded-lg bg-slate-50/50 focus:bg-white transition-all">
                      <SelectValue placeholder="Select Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending" className="text-xs">
                        Pending
                      </SelectItem>
                      <SelectItem value="delivered" className="text-xs">
                        Delivered
                      </SelectItem>
                      <SelectItem value="cancelled" className="text-xs">
                        Cancelled
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 mb-3">
                Order Summary
              </h2>

              <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                <div className="flex justify-between items-start">
                  <span className="text-slate-400 font-medium">Customer</span>
                  <span className="text-slate-800 font-semibold truncate max-w-[180px]">
                    {formData.name || "Not entered"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">Contact</span>
                  <span className="text-slate-800 font-semibold">
                    {formData.phone || "—"}
                  </span>
                </div>

                <div className="flex justify-between items-start">
                  <span className="text-slate-400 font-medium">Ship To</span>
                  <span className="text-slate-800 font-semibold truncate max-w-[180px] leading-tight text-right">
                    {formData.address
                      ? `${formData.city ? formData.city + ", " : ""}${
                          formData.address
                        }`
                      : "No address provided"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">
                    Royal Number
                  </span>
                  <span className="text-slate-800 font-semibold uppercase">
                    {formData.royal_order_number || "Not entered"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">
                    Payment Method
                  </span>
                  <span className="text-slate-800 font-semibold uppercase">
                    {formData.payment_method}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">
                    Payment Status
                  </span>
                  <span className="text-slate-800 font-semibold uppercase">
                    {formData.payment_status}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <span className="text-slate-400 font-medium">Subtotal</span>
                  <span className="text-slate-800 font-bold">
                    {totalAmount.toLocaleString()} Ks
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-medium">
                    Service Fee
                  </span>
                  <span className="text-green-600 font-semibold">Free</span>
                </div>

                <div className="flex justify-between items-center pt-3 mt-2 border-t border-slate-900 border-dashed">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Total Payable
                  </span>
                  <span className="text-xl font-bold text-slate-900 tracking-tight">
                    {totalAmount.toLocaleString()} Ks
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
