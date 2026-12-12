import { cn } from "@/lib/utils";
import { Button } from "../../ui/button";
import {
  LayoutDashboard,
  Users,
  UserRound,
  Package,
  ShoppingCart,
  BadgeDollarSign,
  MessagesSquare,
  Settings,
  LogOut,
  Menu,
  Settings2,
  Bell,
  BellRing,
  Files,
  BarChart3,
  TrendingUp,
  Tags,
  ShoppingBag,
  CreditCard,
  Crown,
  Landmark,
  BadgePercent,
} from "lucide-react";
import logo from "../../../assets/images/logo2.png";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { LogoutConfirmation } from "../Dialogs/logout/index";
import { Sheet, SheetContent, SheetTrigger } from "../../ui/sheet";

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const userData = JSON.parse(localStorage.getItem("userData"));
  const isPermission = userData?.role == "admin";
  const userInitials = (userData?.name || "A")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebarItems = [
    { heading: "Overview", isShow: isPermission },
    { icon: LayoutDashboard, label: "Dashboard", path: "/", isShow: isPermission },
    { heading: "Catalogue", isShow: true },
    { icon: Package, label: "Products", path: "/products", isShow: true },
    { icon: BadgePercent, label: "Wholesale", path: "/wholesale", isShow: true },
    {
      icon: Tags,
      label: "Categories",
      path: "/categories",
      isShow: isPermission,
    },
    { heading: "Transactions", isShow: true },
    {
      icon: ShoppingCart,
      label: "Orders",
      path: "/orders",
      isShow: true,
    },
    { heading: "People", isShow: isPermission },
    { icon: Users, label: "Users", path: "/users", isShow: isPermission },
    {
      icon: UserRound,
      label: "Customers",
      path: "/customers",
      isShow: isPermission,
    },
    // {
    //   icon: BarChart3,
    //   label: "Reports",
    //   path: "/reports",
    //   isShow: true,
    // },
    { heading: "Sales Reports", isShow: true },
    { icon: BarChart3, label: "Daily Sales", path: "/reports/daily-sales", isShow: true, compact: true },
    { icon: TrendingUp, label: "By Platform", path: "/reports/platform-sales", isShow: true, compact: true },
    { icon: Tags, label: "By Category", path: "/reports/category-sales", isShow: true, compact: true },
    { icon: ShoppingBag, label: "Top Products", path: "/reports/top-products", isShow: true, compact: true },
    { icon: BadgePercent, label: "Wholesale vs Retail", path: "/reports/wholesale-sales", isShow: true, compact: true },
    { heading: "Payments", isShow: true },
    { icon: CreditCard, label: "Payments & Outstanding", path: "/reports/payments", isShow: true, compact: true },
    { heading: "Operations", isShow: true },
    { icon: Crown, label: "Royal Handover", path: "/reports/royal-handover", isShow: true, compact: true },
    { icon: Files, label: "Delivered Orders", path: "/report", isShow: true, compact: true },
    { heading: "Customers & Inventory", isShow: true },
    { icon: Users, label: "Customer Report", path: "/reports/customers", isShow: true, compact: true },
    { icon: Landmark, label: "Inventory Report", path: "/reports/inventory", isShow: true, compact: true },
  ];

  const visibleSidebarItems = sidebarItems.filter((item) => item.isShow);
  const handleClose = () => setIsOpen(false);
  const handleCloseMobile = () => setIsMobileOpen(false);
  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="flex items-center gap-2.5 px-4 h-14 border-b border-pink-100 shrink-0">
        <img
          src={logo}
          className="w-9 h-9 rounded-lg object-contain bg-pink-50 border border-pink-100 p-1"
          alt="Logo"
        />
        <div className="leading-tight min-w-0">
          <p className="text-[13px] font-normal text-slate-800 truncate">Z Collection</p>
          <p className="text-[10px] font-normal text-pink-500">Admin Panel</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleSidebarItems.map((item) =>
          item.heading ? (
            <div
              key={item.heading}
              className="px-3 pt-3 pb-1 text-[10px] font-normal uppercase tracking-wider text-slate-400"
            >
              {item.heading}
            </div>
          ) : (
            <Button
              onClick={() => {
                handleCloseMobile();
                navigate(item.path);
              }}
              key={item.label}
              variant={location.pathname === item.path ? "default" : "ghost"}
              className={cn(
                "justify-start rounded-lg font-normal gap-2.5 py-2!",
                item.compact
                  ? "ml-3 w-[calc(100%-0.75rem)] h-8 text-[11px]"
                  : "w-full h-9 text-[12px]",
                location.pathname === item.path
                  ? "bg-pink-50 text-pink-600 hover:bg-pink-50 hover:text-pink-600"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <item.icon className={item.compact ? "w-4 h-4" : "w-5 h-5"} />
              {item.label}
            </Button>
          )
        )}
      </nav>

      <div className="flex items-center gap-2.5 px-4 py-3 border-t border-pink-50 shrink-0">
        <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-[11px] font-normal shrink-0">
          {userInitials}
        </div>
        <div className="leading-tight min-w-0 flex-1">
          <p className="text-[12px] font-normal text-slate-700 truncate">
            {userData?.name || "Admin"}
          </p>
          <p className="text-[10px] font-normal capitalize text-slate-400">
            {userData?.role || "admin"}
          </p>
        </div>
        <Button
          onClick={() => setIsOpen(true)}
          variant="ghost"
          size="icon"
          title="Sign Out"
          className="h-8 w-8 shrink-0 text-slate-400 hover:text-pink-600 hover:bg-pink-50 rounded-lg"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="lg:hidden fixed top-3 left-4 z-40">
        <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="bg-transparent hover:bg-gray-100"
            >
              <Menu className="h-6 w-6 text-gray-900" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>

      <aside className="hidden  lg:flex w-60 border-r border-gray-200 h-screen flex-col fixed left-0 top-0 bg-white">
        <SidebarContent />
      </aside>

      {isOpen && (
        <LogoutConfirmation isOpen={isOpen} handleColse={handleClose} />
      )}
    </div>
  );
}
