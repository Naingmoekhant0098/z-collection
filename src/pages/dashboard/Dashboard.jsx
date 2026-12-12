import { MetricCards } from "./components/cardList";
import RevenueChart from "./components/revenueCharts";
import OrderStatusChart from "./components/targetCharts";
import PlatformChart from "./components/platformChart";
import PaymentChart from "./components/paymentChart";
import { CustomerTable } from "./components/customer";
import FilterBar from "./components/filterBar";
import { RecentOrderTable } from "./components/order";
import { useEffect, useState } from "react";
import { DashboardService } from "../../services/DashboardService";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "../../components/ui/breadcrumb";

export default function Dashboard() {
  const [selectedFilter, setSelectedFilter] = useState("today");
  const [isLoading, setIsLoading] = useState(true);
  const [metricData, setMetricData] = useState({
    revenue: 0,
    orders: 0,
    avgOrderValue: 0,
    quantity: 0,
    deliveredOrders: 0,
    customers: 0,
  });
  const [overview, setOverview] = useState({});
  const [platformSales, setPlatformSales] = useState([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [yearCompareData, setYearCompareData] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const params = { period: selectedFilter };
      const response = await DashboardService().fetchAll(params);
      const stats = response?.data?.stats;

      setMetricData({
        revenue: stats?.overview?.revenue ?? 0,
        orders: stats?.overview?.orders ?? stats?.checkTotal?.orders ?? 0,
        avgOrderValue: stats?.overview?.avgOrderValue ?? 0,
        quantity: stats?.overview?.quantity ?? 0,
        deliveredOrders: stats?.overview?.deliveredOrders ?? 0,
        customers: stats?.checkTotal?.customers ?? 0,
      });
      setOverview(stats?.overview || {});
      setPlatformSales(stats?.platformSales || []);
      setPaymentBreakdown(stats?.paymentBreakdown || []);
      setYearCompareData(stats?.getMonthlyRevenueCosts || []);
      setOrderStatus(stats?.orderStatus || []);
      setRecentCustomers(stats?.recentCustomers || []);
      setRecentOrders(stats?.recentOrders || []);
    } catch (error) {
      console.error("Dashboard fetch error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedFilter]);

  return (
    <main className="flex-1 mt-11 md:mt-0 overflow-y-auto">
      <div className="space-y-3 md:space-y-4">
        <Breadcrumb>
          <BreadcrumbList className="text-[11px] gap-1.5">
            <BreadcrumbItem>
              <BreadcrumbPage className="text-slate-700">Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/" className="text-slate-400">
                Overview
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <FilterBar selectedFilter={selectedFilter} setSelectedFilter={setSelectedFilter} />

        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 md:gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-[76px] bg-slate-100 rounded-lg" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="lg:col-span-2 h-[280px] bg-slate-100 rounded-lg" />
              <div className="h-[280px] bg-slate-100 rounded-lg" />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="h-[240px] bg-slate-100 rounded-lg" />
              <div className="h-[240px] bg-slate-100 rounded-lg" />
            </div>
          </div>
        ) : (
          <>
            <MetricCards metricData={metricData} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              <div className="lg:col-span-2">
                <RevenueChart yearCompareData={yearCompareData} />
              </div>
              <OrderStatusChart orderStatus={orderStatus} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <PlatformChart platformSales={platformSales} />
              <PaymentChart
                paymentBreakdown={paymentBreakdown}
                outstandingAmount={overview?.outstandingAmount}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <RecentOrderTable recentOrders={recentOrders} />
              <CustomerTable recentCustomers={recentCustomers} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
