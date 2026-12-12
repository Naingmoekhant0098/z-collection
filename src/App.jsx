import React from "react";
import { Route, Routes } from "react-router-dom";

import { AdminLogin } from "./pages/auth/Auth";
import { Toaster } from "@/components/ui/sonner";

import Dashboard from "./pages/dashboard/Dashboard";
import User from "./pages/user/Users";
import Setting from "./pages/setting/setting";
import Ads from "./pages/ads/Ads";
import Categories from "./pages/categories/sendNoti";
import Posts from "./pages/post/Posts";
import ProductDetail from "./pages/post/product_detail";
import WholesaleProducts from "./pages/post/wholesale";
import ProductForm from "./pages/post/components/create_post";

import Orders from "./pages/orders";
import OrderDetail from "./pages/orders/detail";
import CreateOrEditOrder from "./pages/orders/components/create_order";

import AdminLayout from "./layout";
import PreventRoute from "./components/preventRoute";
import Customer from "./pages/customer/customer";
import ReportOrder from "./pages/orders/report";
import ReportsIndex from "./pages/reports/index";
import DailySalesReport from "./pages/reports/daily-sales";
import PlatformSalesReport from "./pages/reports/platform-sales";
import CategorySalesReport from "./pages/reports/category-sales";
import TopProductsReport from "./pages/reports/top-products";
import PaymentReport from "./pages/reports/payments";
import RoyalHandoverReport from "./pages/reports/royal-handover";
import CustomerReport from "./pages/reports/customers";
import InventoryReport from "./pages/reports/inventory";
import WholesaleVsRetailReport from "./pages/reports/wholesale-sales";

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<AdminLogin />} />

        <Route element={<PreventRoute />}>
          <Route path="/" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />

            <Route path="users" element={<User />} />
            <Route path="customers" element={<Customer />} />

            <Route path="settings" element={<Setting />} />

            <Route path="categories" element={<Categories />} />

            <Route path="advertisements" element={<Ads />} />

            <Route path="wholesale" element={<WholesaleProducts />} />
            <Route path="products" element={<Posts />} />
            <Route path="products/create" element={<ProductForm />} />
            <Route path="products/edit/:id" element={<ProductForm />} />
            <Route path="products/:id" element={<ProductDetail />} />

            <Route path="orders" element={<Orders />} />
            <Route path="report" element={<ReportOrder />} />
            <Route path="reports" element={<ReportsIndex />} />
            <Route path="reports/daily-sales" element={<DailySalesReport />} />
            <Route path="reports/platform-sales" element={<PlatformSalesReport />} />
            <Route path="reports/category-sales" element={<CategorySalesReport />} />
            <Route path="reports/top-products" element={<TopProductsReport />} />
            <Route path="reports/payments" element={<PaymentReport />} />
            <Route path="reports/royal-handover" element={<RoyalHandoverReport />} />
            <Route path="reports/customers" element={<CustomerReport />} />
            <Route path="reports/inventory" element={<InventoryReport />} />
            <Route path="reports/wholesale-sales" element={<WholesaleVsRetailReport />} />
            <Route path="orders/create" element={<CreateOrEditOrder />} />
            <Route path="orders/edit/:id" element={<CreateOrEditOrder />} />
            <Route path="orders/:id" element={<OrderDetail />} />
          </Route>
        </Route>
      </Routes>

      <Toaster />
    </>
  );
}

export default App;
