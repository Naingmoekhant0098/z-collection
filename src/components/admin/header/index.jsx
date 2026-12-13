import { Moon, Sun, Bell } from "lucide-react";
import { Button } from "../../ui/button";
import { Avatar, AvatarFallback } from "../../ui/avatar";
import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { BluetoothPrinterButton } from "./BluetoothPrinterButton";

const pageTitle = (path) => {
  if (path === "/") return "Dashboard";
  if (path.startsWith("/reports/daily-sales")) return "Daily Sales";
  if (path.startsWith("/reports/platform-sales")) return "Sales by Platform";
  if (path.startsWith("/reports/category-sales")) return "Sales by Category";
  if (path.startsWith("/reports/top-products")) return "Top Products";
  if (path.startsWith("/reports/wholesale-sales")) return "Wholesale vs Retail";
  if (path.startsWith("/reports/payments")) return "Payments & Outstanding";
  if (path.startsWith("/reports/royal-handover")) return "Royal Handover Sheet";
  if (path.startsWith("/reports/customers")) return "Customers";
  if (path.startsWith("/reports/inventory")) return "Inventory / Stock";
  if (path.startsWith("/reports")) return "Reports";
  if (path.startsWith("/report")) return "Delivered Orders Report";
  if (path.includes("/edit")) return "Edit";
  if (path.startsWith("/orders/create")) return "Create Order";
  if (path.startsWith("/orders")) return "Order Detail";
  if (path.startsWith("/products/create")) return "Create Product";
  if (path === "/wholesale") return "Wholesale Products";
  if (path.startsWith("/products")) return "Product Detail";
  if (path.startsWith("/users")) return "Users";
  if (path.startsWith("/customers")) return "Customers";
  if (path.startsWith("/categories")) return "Categories";
  if (path.startsWith("/advertisements")) return "Advertisements";
  if (path.startsWith("/settings")) return "Settings";
  const last = path.split("/").filter(Boolean).pop() || "Dashboard";
  return last.charAt(0).toUpperCase() + last.slice(1);
};

export function Header() {
  const location = useLocation();
  const [isDark, setIsDark] = useState(false);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const userInitials = (userData?.name || "A")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  useEffect(() => {
    if (isDark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [isDark]);

  if (location.pathname.includes("chats-list")) return null;

  const title = pageTitle(location.pathname);
  const showReportsSubtitle =
    location.pathname.startsWith("/reports") && location.pathname !== "/reports";

  const iconBtn =
    "h-8 w-8 text-slate-400 hover:text-pink-600 hover:bg-pink-50 rounded-full";

  return (
    <div className="fixed top-0 z-30 right-0 left-0 md:left-60 h-14 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-pink-100 dark:border-slate-800 transition-all flex items-center">
      <div className="flex items-center justify-between w-full px-4 md:px-6">
        <div className="ml-12 md:ml-0 leading-tight min-w-0">
          <h1 className="text-[13px] font-normal text-slate-800 dark:text-slate-100 truncate">
            {title}
          </h1>
          {showReportsSubtitle && (
            <p className="text-[10px] font-normal text-pink-500">Reports</p>
          )}
        </div>

        <div className="flex items-center gap-1 md:gap-2">
          <BluetoothPrinterButton />

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsDark(!isDark)}
            className={iconBtn}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          <Button variant="ghost" size="icon" className={`relative ${iconBtn}`}>
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full border-2 border-white dark:border-slate-950"></span>
          </Button>

          <div className="h-6 w-px bg-pink-100 dark:bg-slate-800 mx-2 hidden md:block" />

          <div className="hidden md:flex items-center gap-2.5 pl-1">
            <div className="flex flex-col text-right leading-tight">
              <span className="text-[12px] font-normal text-slate-700 dark:text-slate-200">
                {userData?.name || "Admin"}
              </span>
              <span className="text-[10px] font-normal capitalize text-pink-500">
                {userData?.role || "admin"}
              </span>
            </div>
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-pink-100 text-pink-600 text-[11px] font-normal">
                {userInitials}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </div>
    </div>
  );
}
