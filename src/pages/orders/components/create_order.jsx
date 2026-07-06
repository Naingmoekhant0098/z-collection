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
//   Printer,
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

// // Bluetooth Printer Service
// class BluetoothPrinterService {
//   constructor() {
//     this.device = null;
//     this.server = null;
//     this.characteristic = null;
//     this.isConnected = false;
//   }

//   async requestDevice() {
//     try {
//       if (!navigator.bluetooth) {
//         throw new Error("Web Bluetooth is not supported in this browser");
//       }

//       const device = await navigator.bluetooth.requestDevice({
//         acceptAllDevices: true,
//         optionalServices: [
//           "000018f0-0000-1000-8000-00805f9b34fb",
//           "000018f1-0000-1000-8000-00805f9b34fb",
//         ],
//       });

//       return device;
//     } catch (error) {
//       console.error("Request device error:", error);
//       throw error;
//     }
//   }

//   async connectToDevice(device) {
//     try {
//       if (!device) {
//         throw new Error("No device selected");
//       }

//       this.device = device;

//       if (device.gatt && device.gatt.connected) {
//         this.isConnected = true;
//         return true;
//       }

//       this.server = await this.device.gatt.connect();

//       let service = null;
//       try {
//         service = await this.server.getPrimaryService(
//           "000018f0-0000-1000-8000-00805f9b34fb"
//         );
//       } catch (e) {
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
//         throw new Error("No printer service found");
//       }

//       let char = null;
//       try {
//         char = await service.getCharacteristic(
//           "00002af1-0000-1000-8000-00805f9b34fb"
//         );
//       } catch (e) {
//         try {
//           char = await service.getCharacteristic(
//             "00002af0-0000-1000-8000-00805f9b34fb"
//           );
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
//         throw new Error("No writable characteristic found");
//       }

//       this.characteristic = char;
//       this.isConnected = true;

//       await this.initializePrinter();

//       return true;
//     } catch (error) {
//       console.error("Connection error:", error);
//       throw error;
//     }
//   }

//   async initializePrinter() {
//     try {
//       const initCommands = new Uint8Array([
//         0x1b, 0x40, 0x1b, 0x33, 0x00, 0x1d, 0x21, 0x00, 0x1b, 0x61, 0x00,
//       ]);
//       await this.characteristic.writeValue(initCommands);
//     } catch (error) {
//       console.error("Printer initialization error:", error);
//     }
//   }

//   async printReceipt(text) {
//     if (!this.isConnected || !this.characteristic) {
//       throw new Error("Printer not connected");
//     }

//     try {
//       const encoder = new TextEncoder();
//       const data = encoder.encode(text);

//       const chunkSize = 100;
//       for (let i = 0; i < data.length; i += chunkSize) {
//         const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
//         await this.characteristic.writeValue(chunk);
//         await new Promise((resolve) => setTimeout(resolve, 50));
//       }

//       const feedCommands = new Uint8Array([0x1b, 0x64, 0x03]);
//       await this.characteristic.writeValue(feedCommands);

//       return true;
//     } catch (error) {
//       console.error("Print error:", error);
//       throw error;
//     }
//   }

//   disconnect() {
//     if (this.device && this.device.gatt) {
//       try {
//         this.device.gatt.disconnect();
//       } catch (e) {
//         console.error("Disconnect error:", e);
//       }
//     }
//     this.isConnected = false;
//     this.device = null;
//     this.server = null;
//     this.characteristic = null;
//   }
// }

// // Recipe Generator
// class RecipeGenerator {
//   static generateReceipt(orderData) {
//     const lines = [];
//     const width = 48;

//     // // Header
//     // lines.push('='.repeat(width));
//     // lines.push(this.centerText('ORDER RECEIPT', width));
//     // lines.push('='.repeat(width));
//     // lines.push('');
//     // lines.push(`Date: ${new Date().toLocaleDateString()}`);
//     // lines.push(`Time: ${new Date().toLocaleTimeString()}`);
//     // lines.push('');

//     lines.push("\n\n");

//     lines.push("Customer Information");
//     lines.push("-".repeat(width));
//     lines.push(`Name: ${orderData.name || "N/A"}`);
//     lines.push(`Phone: ${orderData.phone || "N/A"}`);
//     lines.push(`Address: ${orderData.address || "N/A"}`);
//     if (orderData.city) {
//       lines.push(`City: ${orderData.city}`);
//     }
//     lines.push("");

//     // // Order Items
//     // if (orderData.items && orderData.items.length > 0) {
//     //   lines.push('Order Items');
//     //   lines.push('-'.repeat(width));
//     //   orderData.items.forEach((item, index) => {
//     //     const itemName = `${index + 1}. ${item.name}`;
//     //     const variantInfo = `${item.size}/${item.color}`;
//     //     const qtyPrice = `${item.quantity}x @ ${item.price}Ks`;
//     //     lines.push(itemName);
//     //     lines.push(`   ${variantInfo} - ${qtyPrice}`);
//     //     lines.push(`   Total: ${(item.price * item.quantity).toLocaleString()} Ks`);
//     //     lines.push('');
//     //   });
//     // }

//     // // Total
//     // lines.push('='.repeat(width));
//     // const totalText = `TOTAL: ${(orderData.total_amount || 0).toLocaleString()} Ks`;
//     // lines.push(this.centerText(totalText, width));
//     // lines.push('='.repeat(width));

//     // // Payment Info
//     // if (orderData.payment_method || orderData.payment_status) {
//     //   lines.push('');
//     //   lines.push('Payment Details');
//     //   lines.push('-'.repeat(width));
//     //   if (orderData.payment_method) {
//     //     lines.push(`Method: ${orderData.payment_method}`);
//     //   }
//     //   if (orderData.payment_status) {
//     //     lines.push(`Status: ${orderData.payment_status}`);
//     //   }
//     //   if (orderData.royal_order_number) {
//     //     lines.push(`Royal #: ${orderData.royal_order_number}`);
//     //   }
//     //   lines.push('');
//     // }

//     // // Footer
//     // lines.push('='.repeat(width));
//     // lines.push(this.centerText('Thank you for your order!', width));
//     // lines.push(this.centerText('Have a great day! 😊', width));
//     lines.push("\n\n\n\n\n\n\n");

//     return lines.join("\n");
//   }

//   static centerText(text, width) {
//     const padding = Math.max(0, width - text.length);
//     const leftPad = Math.floor(padding / 2);
//     const rightPad = padding - leftPad;
//     return " ".repeat(leftPad) + text + " ".repeat(rightPad);
//   }
// }

// function CreateOrEditOrder() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = !!id;

//   const [allProducts, setAllProducts] = useState([]);
//   const [open, setOpen] = useState(false);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isFetchingOrder, setIsFetchingOrder] = useState(false);

//   // Bluetooth state
//   const [printer, setPrinter] = useState(null);
//   const [isPrinting, setIsPrinting] = useState(false);
//   const [isConnecting, setIsConnecting] = useState(false);
//   const [showPrinterControls, setShowPrinterControls] = useState(false);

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
//         return (
//           String(item.product_id) === String(productId) &&
//           index !== excludeIndex
//         );
//       })
//       .reduce((sum, item) => sum + (item.quantity || 0), 0);
//   };

//   // Get effective price based on total product quantity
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

//   // Recalculate prices for all items of a specific product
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

//   // Add variant to order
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

//   // Bluetooth Printer Functions
//   const connectPrinter = async () => {
//     setIsConnecting(true);
//     try {
//       const printerService = new BluetoothPrinterService();
//       const device = await printerService.requestDevice();

//       if (device) {
//         await printerService.connectToDevice(device);
//         setPrinter(printerService);
//         customToast.success(
//           "Connected",
//           `Connected to ${device.name || "Printer"}`
//         );
//         setShowPrinterControls(false);
//       }
//     } catch (error) {
//       console.error("Printer connection error:", error);
//       if (!error.message?.includes("cancelled")) {
//         customToast.error("Connection Failed", error.message);
//       }
//     } finally {
//       setIsConnecting(false);
//     }
//   };

//   const disconnectPrinter = () => {
//     if (printer) {
//       printer.disconnect();
//       setPrinter(null);
//       customToast.info("Disconnected", "Printer disconnected");
//     }
//   };

//   const printReceipt = async (orderData) => {
//     if (!printer || !printer.isConnected) {
//       console.log(
//         "Connect Printer",
//         "Please connect to a Bluetooth printer first."
//       );
//       setShowPrinterControls(true);
//       return false;
//     }

//     setIsPrinting(true);
//     try {
//       const receiptText = RecipeGenerator.generateReceipt(orderData);
//       await printer.printReceipt(receiptText);
//       customToast.success("Success", "Receipt printed successfully!");
//       return true;
//     } catch (error) {
//       console.error("Print error:", error);
//       customToast.error("Print Failed", error.message);
//       return false;
//     } finally {
//       setIsPrinting(false);
//     }
//   };

//   // Save Order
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
//         await printReceipt({
//           ...formData,
//           total_amount: formData.total_amount,
//         });
//         setFormData({
//           name: "",
//           phone: "",
//           address: "",
//           city: "",
//           items: [],
//           total_amount: 0,
//           payment_method: "cash",
//           payment_status: "unpaid",
//           platform: "tiktok",
//           royal_order_number: "",
//           status: "pending",
//         });
//         setSelectedProduct(null);
//         loadProducts();
//         // navigate("/orders");
//       } else {
//         customToast.error(
//           "Save Failed",
//           res?.message || "Error processing request."
//         );
//       }
//     } catch (error) {
//       console.error("Order Action Error:", error);
//       customToast.error("Server Error", "Something went wrong.");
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
//               {/* Printer Connection Button */}
//               <button
//                 onClick={() => setShowPrinterControls(!showPrinterControls)}
//                 className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs transition-colors shadow-sm ${
//                   printer?.isConnected
//                     ? "bg-green-100 text-green-700 hover:bg-green-200"
//                     : "bg-slate-100 text-slate-600 hover:bg-slate-200"
//                 }`}
//               >
//                 <Bluetooth
//                   className={`w-4 h-4 ${
//                     printer?.isConnected ? "text-green-600" : ""
//                   }`}
//                 />
//                 {printer?.isConnected ? `Connected` : "Connect Printer"}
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

//           {/* Printer Controls Dropdown */}
//           {showPrinterControls && (
//             <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center gap-3">
//                   <div
//                     className={`w-2.5 h-2.5 rounded-full ${
//                       printer?.isConnected ? "bg-green-500" : "bg-red-500"
//                     }`}
//                   />
//                   <span className="text-sm font-medium">
//                     Printer Status:{" "}
//                     {printer?.isConnected ? "Connected" : "Disconnected"}
//                   </span>
//                   {printer?.device?.name && (
//                     <span className="text-sm text-slate-600">
//                       • {printer.device.name}
//                     </span>
//                   )}
//                 </div>
//                 <div className="flex items-center gap-2">
//                   {!printer?.isConnected ? (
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

// class BluetoothPrinterService {
//   static instance = null;

//   constructor() {
//     if (BluetoothPrinterService.instance) {
//       return BluetoothPrinterService.instance;
//     }

//     this.device = null;
//     this.server = null;
//     this.characteristic = null;
//     this.isConnected = false;
//     this.deviceName = null;

//     BluetoothPrinterService.instance = this;
//   }

//   static getInstance() {
//     if (!BluetoothPrinterService.instance) {
//       BluetoothPrinterService.instance = new BluetoothPrinterService();
//     }
//     return BluetoothPrinterService.instance;
//   }

//   async requestDevice() {
//     try {
//       if (!navigator.bluetooth) {
//         throw new Error("Web Bluetooth is not supported in this browser");
//       }

//       const device = await navigator.bluetooth.requestDevice({
//         acceptAllDevices: true,
//         optionalServices: [
//           "000018f0-0000-1000-8000-00805f9b34fb",
//           "000018f1-0000-1000-8000-00805f9b34fb",
//         ],
//       });

//       return device;
//     } catch (error) {
//       console.error("Request device error:", error);
//       throw error;
//     }
//   }

//   async connectToDevice(device) {
//     try {
//       if (!device) {
//         throw new Error("No device selected");
//       }

//       this.device = device;
//       this.deviceName = device.name || "Printer";

//       if (device.gatt && device.gatt.connected) {
//         this.isConnected = true;
//         return true;
//       }

//       this.server = await this.device.gatt.connect();

//       let service = null;
//       try {
//         service = await this.server.getPrimaryService(
//           "000018f0-0000-1000-8000-00805f9b34fb"
//         );
//       } catch (e) {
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
//         throw new Error("No printer service found");
//       }

//       let char = null;
//       try {
//         char = await service.getCharacteristic(
//           "00002af1-0000-1000-8000-00805f9b34fb"
//         );
//       } catch (e) {
//         try {
//           char = await service.getCharacteristic(
//             "00002af0-0000-1000-8000-00805f9b34fb"
//           );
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
//         throw new Error("No writable characteristic found");
//       }

//       this.characteristic = char;
//       this.isConnected = true;

//       await this.initializePrinter();

//       return true;
//     } catch (error) {
//       console.error("Connection error:", error);
//       this.isConnected = false;
//       throw error;
//     }
//   }

//   async initializePrinter() {
//     try {
//       const initCommands = new Uint8Array([
//         0x1b, 0x40, 0x1b, 0x33, 0x00, 0x1d, 0x21, 0x00, 0x1b, 0x61, 0x00,
//       ]);
//       await this.characteristic.writeValue(initCommands);
//     } catch (error) {
//       console.error("Printer initialization error:", error);
//     }
//   }

//   async printReceipt(text) {
//     if (!this.isConnected || !this.characteristic) {
//       throw new Error("Printer not connected");
//     }

//     try {
//       const encoder = new TextEncoder();
//       const data = encoder.encode(text);

//       const chunkSize = 100;
//       for (let i = 0; i < data.length; i += chunkSize) {
//         const chunk = data.slice(i, Math.min(i + chunkSize, data.length));
//         await this.characteristic.writeValue(chunk);
//         await new Promise((resolve) => setTimeout(resolve, 50));
//       }

//       const feedCommands = new Uint8Array([0x1b, 0x64, 0x03]);
//       await this.characteristic.writeValue(feedCommands);

//       return true;
//     } catch (error) {
//       console.error("Print error:", error);
//       throw error;
//     }
//   }

//   disconnect() {
//     if (this.device && this.device.gatt) {
//       try {
//         this.device.gatt.disconnect();
//       } catch (e) {
//         console.error("Disconnect error:", e);
//       }
//     }
//     this.isConnected = false;
//     this.device = null;
//     this.server = null;
//     this.characteristic = null;
//     this.deviceName = null;
//   }

//   getDeviceName() {
//     return this.deviceName;
//   }

//   isPrinterConnected() {
//     return this.isConnected;
//   }
// }

// // // Recipe Generator
// // class RecipeGenerator {
// //   static generateReceipt(orderData) {
// //     const lines = [];
// //     const width = 48;

// //     lines.push("\n\n");
// //     lines.push("=".repeat(width));
// //     lines.push(this.centerText("ORDER RECEIPT", width));
// //     lines.push("=".repeat(width));
// //     lines.push("");
// //     lines.push(`Date: ${new Date().toLocaleDateString()}`);
// //     lines.push(`Time: ${new Date().toLocaleTimeString()}`);
// //     lines.push("");

// //     lines.push("Customer Information");
// //     lines.push("-".repeat(width));
// //     lines.push(`Name: ${orderData.name || "N/A"}`);
// //     lines.push(`Phone: ${orderData.phone || "N/A"}`);
// //     lines.push(`Address: ${orderData.address || "N/A"}`);
// //     if (orderData.city) {
// //       lines.push(`City: ${orderData.city}`);
// //     }
// //     lines.push("");

// //     if (orderData.items && orderData.items.length > 0) {
// //       lines.push("Order Items");
// //       lines.push("-".repeat(width));
// //       orderData.items.forEach((item, index) => {
// //         const itemName = `${index + 1}. ${item.name}`;
// //         const variantInfo = `${item.size}/${item.color}`;
// //         const qtyPrice = `${item.quantity}x @ ${item.price}Ks`;
// //         lines.push(itemName);
// //         lines.push(`   ${variantInfo} - ${qtyPrice}`);
// //         lines.push(
// //           `   Total: ${(item.price * item.quantity).toLocaleString()} Ks`
// //         );
// //         lines.push("");
// //       });
// //     }

// //     lines.push("=".repeat(width));
// //     const totalText = `TOTAL: ${(
// //       orderData.total_amount || 0
// //     ).toLocaleString()} Ks`;
// //     lines.push(this.centerText(totalText, width));
// //     lines.push("=".repeat(width));

// //     if (orderData.payment_method || orderData.payment_status) {
// //       lines.push("");
// //       lines.push("Payment Details");
// //       lines.push("-".repeat(width));
// //       if (orderData.payment_method) {
// //         lines.push(`Method: ${orderData.payment_method}`);
// //       }
// //       if (orderData.payment_status) {
// //         lines.push(`Status: ${orderData.payment_status}`);
// //       }
// //       if (orderData.royal_order_number) {
// //         lines.push(`Royal #: ${orderData.royal_order_number}`);
// //       }
// //       lines.push("");
// //     }

// //     lines.push("=".repeat(width));
// //     lines.push(this.centerText("Thank you for your order!", width));
// //     lines.push(this.centerText("Have a great day! 😊", width));
// //     lines.push("\n\n\n\n\n\n\n");

// //     return lines.join("\n");
// //   }

// //   static centerText(text, width) {
// //     const padding = Math.max(0, width - text.length);
// //     const leftPad = Math.floor(padding / 2);
// //     const rightPad = padding - leftPad;
// //     return " ".repeat(leftPad) + text + " ".repeat(rightPad);
// //   }
// // }

// // Recipe Generator - Myanmar Language Support
// class RecipeGenerator {
//   static generateReceipt(orderData) {
//     const lines = [];
//     const width = 48;

//     lines.push("\n\n");

//     // Customer Information - Bilingual
//     lines.push("Customer Information");
//     lines.push("-".repeat(width));
//     lines.push(`Name : ${orderData.name || "N/A"}`);
//     lines.push(`Phone : ${orderData.phone || "N/A"}`);
//     lines.push(`City : ${orderData.city || "N/A"}`);
//     lines.push(`Address : ${orderData.address || "N/A"}`);
//     lines.push("");

//     lines.push("=".repeat(width));
//     lines.push("\n\n\n\n");
//     return lines.join("\n");
//   }

//   static centerText(text, width) {
//     // Handle Myanmar text (which may have different width)
//     // For proper centering, we need to consider that Myanmar characters
//     // might take more space. This is a simple approximation.
//     const cleanText = text.replace(/[^\x00-\x7F]/g, "");
//     const asciiLength = cleanText.length;
//     const myanmarChars = text.length - asciiLength;
//     const effectiveLength = text.length + myanmarChars * 0.5; // Approximation

//     const padding = Math.max(0, width - effectiveLength);
//     const leftPad = Math.floor(padding / 2);
//     const rightPad = padding - leftPad;
//     return " ".repeat(leftPad) + text + " ".repeat(rightPad);
//   }
// }

// function CreateOrEditOrder() {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = !!id;

//   const [allProducts, setAllProducts] = useState([]);
//   const [open, setOpen] = useState(false);
//   const [selectedProduct, setSelectedProduct] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isFetchingOrder, setIsFetchingOrder] = useState(false);

//   // Bluetooth state - using singleton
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
//     // Check if printer was already connected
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

//   // Helper function to get total quantity of the same product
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

//   // Get effective price based on total product quantity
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

//   // Recalculate prices for all items of a specific product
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

//   // Add variant to order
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

//   // Bluetooth Printer Functions
//   const connectPrinter = async () => {
//     setIsConnecting(true);
//     try {
//       const printerService = BluetoothPrinterService.getInstance();
//       const device = await printerService.requestDevice();

//       if (device) {
//         await printerService.connectToDevice(device);
//         setPrinterConnected(true);
//         customToast.success(
//           "Connected",
//           `Connected to ${device.name || "Printer"}`
//         );
//         setShowPrinterControls(false);
//       }
//     } catch (error) {
//       console.error("Printer connection error:", error);
//       if (!error.message?.includes("cancelled")) {
//         customToast.error("Connection Failed", error.message);
//       }
//     } finally {
//       setIsConnecting(false);
//     }
//   };

//   const disconnectPrinter = () => {
//     if (printer) {
//       printer.disconnect();
//       setPrinterConnected(false);
//       customToast.info("Disconnected", "Printer disconnected");
//     }
//   };

//   const printReceipt = async (orderData) => {
//     // Use the singleton instance
//     const printerService = BluetoothPrinterService.getInstance();

//     if (!printerService.isPrinterConnected()) {
//       customToast.info(
//         "Connect Printer",
//         "Please connect to a Bluetooth printer first."
//       );
//       setShowPrinterControls(true);
//       return false;
//     }

//     setIsPrinting(true);
//     try {
//       const receiptText = RecipeGenerator.generateReceipt(orderData);
//       await printerService.printReceipt(receiptText);
//       customToast.success("Success", "Receipt printed successfully!");
//       return true;
//     } catch (error) {
//       console.error("Print error:", error);
//       customToast.error("Print Failed", error.message);
//       return false;
//     } finally {
//       setIsPrinting(false);
//     }
//   };

//   // Save Order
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
//         await printReceipt({
//           ...formData,
//           total_amount: formData.total_amount,
//         });

//         setFormData({
//           name: "",
//           phone: "",
//           address: "",
//           city: "",
//           items: [],
//           total_amount: 0,
//           payment_method: "cash",
//           payment_status: "unpaid",
//           platform: "tiktok",
//           royal_order_number: "",
//           status: "pending",
//         });
//         setSelectedProduct(null);
//         loadProducts();
//         // navigate("/orders");
//       } else {
//         customToast.error(
//           "Save Failed",
//           res?.message || "Error processing request."
//         );
//       }
//     } catch (error) {
//       console.error("Order Action Error:", error);
//       customToast.error("Server Error", "Something went wrong.");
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
//               {/* Printer Connection Button */}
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

//           {/* Printer Controls Dropdown */}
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
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import html2canvas from "html2canvas";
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

import customToast from "../../../components/customToast";
import { ProductService } from "../../../services/PostService";
import { OrderService } from "../../../services/OrderService";
import LoadingOverlay from "../../../components/Loading";

// ==========================================
// BLUETOOTH PRINTER SERVICE - FULLY FIXED
// ==========================================
class BluetoothPrinterService {
  static instance = null;

  constructor() {
    if (BluetoothPrinterService.instance) {
      return BluetoothPrinterService.instance;
    }

    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.isConnected = false;
    this.deviceName = null;

    BluetoothPrinterService.instance = this;
  }

  static getInstance() {
    if (!BluetoothPrinterService.instance) {
      BluetoothPrinterService.instance = new BluetoothPrinterService();
    }
    return BluetoothPrinterService.instance;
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
      this.deviceName = device.name || "Printer";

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
      this.isConnected = false;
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

  // ==========================================
  // FIXED: printCanvasImage - Better image processing
  // ==========================================
  async printCanvasImage(canvas) {
    if (!this.isConnected || !this.characteristic) {
      throw new Error("Printer not connected");
    }

    try {
      // FIX 1: Create a temporary canvas to ensure proper format
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext("2d");
      
      // FIX 2: Force black and white only
      tempCtx.fillStyle = "#FFFFFF";
      tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.drawImage(canvas, 0, 0);
      
      // Get image data from clean canvas
      const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      
      const widthBytes = Math.floor((tempCanvas.width + 7) / 8);
      const heightPixels = tempCanvas.height;
      const escPosData = [];

      // GS v 0 command for raster bitmap
      escPosData.push(0x1d, 0x76, 0x30, 0x00);
      escPosData.push(widthBytes & 0xff);
      escPosData.push((widthBytes >> 8) & 0xff);
      escPosData.push(heightPixels & 0xff);
      escPosData.push((heightPixels >> 8) & 0xff);

      // FIX 3: Better threshold for thermal printers
      for (let y = 0; y < heightPixels; y++) {
        for (let xBytes = 0; xBytes < widthBytes; xBytes++) {
          let byteVal = 0;
          for (let bit = 0; bit < 8; bit++) {
            const xIdx = xBytes * 8 + bit;
            if (xIdx < tempCanvas.width) {
              const dataIdx = (y * tempCanvas.width + xIdx) * 4;
              const r = imgData.data[dataIdx];
              const g = imgData.data[dataIdx + 1];
              const b = imgData.data[dataIdx + 2];
              const alpha = imgData.data[dataIdx + 3];

              // Simple brightness threshold - better for thermal printers
              const brightness = (r + g + b) / 3;
              // Print black if brightness < 128 and alpha > 128
              if (alpha > 128 && brightness < 128) {
                byteVal |= 1 << (7 - bit);
              }
            }
          }
          escPosData.push(byteVal);
        }
      }

      const payload = new Uint8Array(escPosData);
      
      // FIX 4: Smaller chunk size for better compatibility
      const chunkSize = 100;

      for (let i = 0; i < payload.length; i += chunkSize) {
        const chunk = payload.slice(i, Math.min(i + chunkSize, payload.length));
        await this.characteristic.writeValue(chunk);
        await new Promise((resolve) => setTimeout(resolve, 30));
      }

      // Feed paper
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
    this.deviceName = null;
  }

  getDeviceName() {
    return this.deviceName;
  }

  isPrinterConnected() {
    return this.isConnected;
  }
}

function CreateOrEditOrder() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const receiptRef = useRef(null);

  const [allProducts, setAllProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingOrder, setIsFetchingOrder] = useState(false);

  const [printer] = useState(() => BluetoothPrinterService.getInstance());
  const [isPrinting, setIsPrinting] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showPrinterControls, setShowPrinterControls] = useState(false);
  const [printerConnected, setPrinterConnected] = useState(
    printer.isPrinterConnected()
  );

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
    setPrinterConnected(printer.isPrinterConnected());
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
            platform: order?.platform || "tiktok",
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

  const connectPrinter = async () => {
    setIsConnecting(true);
    try {
      const printerService = BluetoothPrinterService.getInstance();
      const device = await printerService.requestDevice();

      if (device) {
        await printerService.connectToDevice(device);
        setPrinterConnected(true);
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
      setPrinterConnected(false);
      customToast.info("Disconnected", "Printer disconnected");
    }
  };

  // ==========================================
  // FIXED: printReceipt - Better html2canvas settings
  // ==========================================
  const printReceipt = async () => {
    const printerService = BluetoothPrinterService.getInstance();

    if (!printerService.isPrinterConnected()) {
      customToast.info(
        "Connect Printer",
        "Please connect to a Bluetooth printer first."
      );
      setShowPrinterControls(true);
      return false;
    }

    setIsPrinting(true);
    try {
      // FIX 5: Better html2canvas settings for thermal printers
      const canvas = await html2canvas(receiptRef.current, {
        width: 384,
        scale: 3, // Higher scale for better quality
        useCORS: true,
        backgroundColor: "#ffffff", // Force white background
        logging: false,
        allowTaint: true,
        onclone: (document) => {
          const style = document.createElement("style");
          style.textContent = `
            @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Myanmar:wght@100;200;300;400;500;600;700;800;900&display=swap');
            * { 
              font-family: 'Noto Sans Myanmar', 'Pyidaungsu', 'Myanmar Text', sans-serif;
              color: #000000 !important;
              background-color: #ffffff !important;
            }
            div, span, p {
              color: #000000 !important;
            }
          `;
          document.head.appendChild(style);
        },
      });

      await printerService.printCanvasImage(canvas);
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

  const handleSaveOrder = async (e) => {
    e?.preventDefault?.();

    if (!formData?.name?.trim()) {
      customToast.error(
        "အချက်အလက် မပြည့်စုံပါ",
        "ကျေးဇူးပြု၍ ဖောက်သည်အမည် ထည့်ပါ။"
      );
      return;
    }

    if (!formData?.phone?.trim()) {
      customToast.error(
        "အချက်အလက် မပြည့်စုံပါ",
        "ကျေးဇူးပြု၍ ဖုန်းနံပါတ် ထည့်ပါ။"
      );
      return;
    }

    if (!formData?.address?.trim()) {
      customToast.error("အချက်အလက် မပြည့်စုံပါ", "ကျေးဇူးပြု၍ လိပ်စာ ထည့်ပါ။");
      return;
    }

    if (!formData.items || formData.items.length === 0) {
      customToast.error(
        "ပစ္စည်း မရှိပါ",
        "ကျေးဇူးပြု၍ အနည်းဆုံး ပစ္စည်းတစ်ခု ထည့်ပါ။"
      );
      return;
    }

    for (const item of formData.items) {
      if (item.quantity > item.max_stock) {
        customToast.error(
          "ပစ္စည်း အလုံအလောက် မရှိပါ",
          `${item.name} (${item.size}/${item.color}) စတော့ထက် ပိုနေပါသည်။`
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
          "အောင်မြင်ပါသည်",
          isEditMode
            ? "အော်ဒါကို ပြင်ဆင်ပြီးပါပြီ။"
            : "အော်ဒါကို သိမ်းဆည်းပြီးပါပြီ။"
        );

        await printReceipt();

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
      } else {
        console.log(res.data);
        customToast.error(
          "သိမ်းဆည်း၍ မရပါ",
          res?.message || "အမှားတစ်ခု ဖြစ်ပေါ်နေပါသည်။"
        );
      }
    } catch (error) {
      console.error("Order Action Error:", error);
      customToast.error("ဆာဗာအမှား", "တစ်ခုခု မှားယွင်းနေပါသည်။");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto mt-14 md:mt-0 ">
      {/* ========================================== */}
      {/* FIXED: Hidden Receipt - Black and White Only */}
      {/* ========================================== */}
      <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
        <div
          ref={receiptRef}
          style={{
            width: "384px",
            backgroundColor: "#ffffff",
            color: "#000000",
            padding: "16px 14px",
            fontFamily:
              "'Noto Sans Myanmar', 'Pyidaungsu', 'Myanmar Text', sans-serif",
            fontSize: "13px",
            lineHeight: "1.6",
            letterSpacing: "0.3px",
          }}
        >
          {/* Header */}
          <div
            style={{
              textAlign: "center",
              fontWeight: "bold",
              fontSize: "16px",
              marginBottom: "8px",
            }}
          >
            အော်ဒါပြေစာ
          </div>
          <div
            style={{
              textAlign: "center",
              fontSize: "11px",
              marginBottom: "10px",
            }}
          >
            {new Date().toLocaleString("my-MM")}
          </div>
          <div style={{ borderTop: "1px solid #000", margin: "6px 0" }}></div>

          {/* Customer Information */}
          <div
            style={{
              fontWeight: "600",
              fontSize: "13px",
              marginBottom: "6px",
            }}
          >
            ဖောက်သည်အချက်အလက်
          </div>
          <div
            style={{
              fontSize: "12px",
              paddingLeft: "4px",
              marginBottom: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "2px",
              }}
            >
              <span style={{ minWidth: "60px" }}>အမည်</span>
              <span style={{ fontWeight: "500", textAlign: "right" }}>
                {formData.name || "N/A"}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "2px",
              }}
            >
              <span style={{ minWidth: "60px" }}>ဖုန်း</span>
              <span style={{ fontWeight: "500", textAlign: "right" }}>
                {formData.phone || "N/A"}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "2px",
              }}
            >
              <span style={{ minWidth: "60px" }}>မြို့</span>
              <span style={{ fontWeight: "500", textAlign: "right" }}>
                {formData.city || "N/A"}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "2px",
              }}
            >
              <span style={{ minWidth: "60px" }}>လိပ်စာ</span>
              <span
                style={{
                  fontWeight: "500",
                  textAlign: "right",
                  maxWidth: "200px",
                }}
              >
                {formData.address || "N/A"}
              </span>
            </div>
          </div>
          <div style={{ borderTop: "1px solid #000", margin: "6px 0" }}></div>

          {/* Order Items */}
          <div
            style={{
              fontWeight: "600",
              fontSize: "13px",
              marginBottom: "6px",
            }}
          >
            ပစ္စည်းများ
          </div>
          {formData.items.map((item, index) => (
            <div
              key={index}
              style={{
                fontSize: "12px",
                paddingLeft: "4px",
                marginBottom: "6px",
              }}
            >
              <div style={{ fontWeight: "500" }}>
                {index + 1}. {item.name}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "11px",
                }}
              >
                <span>
                  {item.size} / {item.color} (x{item.quantity})
                </span>
                <span>{(item.price * item.quantity).toLocaleString()} Ks</span>
              </div>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #000", margin: "6px 0" }}></div>

          {/* Total */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: "bold",
              fontSize: "16px",
              padding: "4px 0",
            }}
          >
            <span>စုစုပေါင်း</span>
            <span>{formData.total_amount.toLocaleString()} Ks</span>
          </div>
          <div style={{ borderTop: "1px double #000", margin: "6px 0" }}></div>

          {/* Payment Info */}
          {formData.payment_method && (
            <div style={{ fontSize: "11px", marginBottom: "4px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "2px",
                }}
              >
                <span>ငွေချေနည်း</span>
                <span style={{ fontWeight: "500" }}>
                  {formData.payment_method === "cash"
                    ? "ငွေချေမှု"
                    : formData.payment_method === "kpay"
                    ? "KPay"
                    : formData.payment_method === "wave"
                    ? "Wave Pay"
                    : formData.payment_method === "banking"
                    ? "ဘဏ်လွှဲ"
                    : formData.payment_method}
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "2px",
                }}
              >
                <span>ငွေပေးချေမှု</span>
                <span style={{ fontWeight: "500" }}>
                  {formData.payment_status === "paid" ? "ပေးပြီး" : "ပေးရန်"}
                </span>
              </div>
              {formData.royal_order_number && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "2px",
                  }}
                >
                  <span>Royal နံပါတ်</span>
                  <span style={{ fontWeight: "500" }}>
                    {formData.royal_order_number}
                  </span>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "2px",
                }}
              >
                <span>အခြေအနေ</span>
                <span style={{ fontWeight: "500" }}>
                  {formData.status === "pending"
                    ? "ဆိုင်းငံ့"
                    : formData.status === "delivered"
                    ? "ပို့ပြီး"
                    : formData.status === "cancelled"
                    ? "ဖျက်သိမ်း"
                    : formData.status}
                </span>
              </div>
            </div>
          )}

          <div style={{ borderTop: "1px solid #000", margin: "6px 0" }}></div>

          {/* Footer */}
          <div style={{ textAlign: "center", fontSize: "13px", marginTop: "8px" }}>
            <div style={{ fontWeight: "600" }}>ကျေးဇူးတင်ပါသည်!</div>
            <div style={{ fontSize: "11px" }}>Thank you for your order!</div>
            <div style={{ fontSize: "10px", marginTop: "2px" }}>
              နေ့ဦးထွက်ကောင်းပါစေ! 😊
            </div>
          </div>
        </div>
      </div>

      {/* ========================================== */}
      {/* MAIN UI */}
      {/* ========================================== */}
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
              <button
                onClick={() => setShowPrinterControls(!showPrinterControls)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs transition-colors shadow-sm ${
                  printerConnected
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Bluetooth
                  className={`w-4 h-4 ${
                    printerConnected ? "text-green-600" : ""
                  }`}
                />
                {printerConnected ? "Connected" : "Connect Printer"}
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
                      printerConnected ? "bg-green-500" : "bg-red-500"
                    }`}
                  />
                  <span className="text-sm font-medium">
                    Printer Status:{" "}
                    {printerConnected ? "Connected" : "Disconnected"}
                  </span>
                  {printer?.getDeviceName() && (
                    <span className="text-sm text-slate-600">
                      • {printer.getDeviceName()}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!printerConnected ? (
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

        {/* Customer Info Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 -mt-1">
          <div className="lg:col-span-1 space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-sm">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Customer Info
              </h2>
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Full Name / အမည်
                  </label>
                  <input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="e.g. မောင်မောင်လေး"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Phone / ဖုန်း
                  </label>
                  <input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="09-xxx-xxx-xxx"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    City / မြို့
                  </label>
                  <input
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="e.g. ရန်ကုန်"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] uppercase font-bold text-slate-600">
                    Address / လိပ်စာ
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    rows="3"
                    className="w-full p-2.5 text-xs border border-slate-200 bg-slate-50/50 rounded-lg focus:bg-white focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                    placeholder="e.g. အမှတ် ၁၂၃၊ လမ်းမ၊ မန္တလေးမြို့"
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