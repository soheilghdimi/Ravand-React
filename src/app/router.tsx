import { lazy, Suspense } from "react";
import { HashRouter, Link, Route, Routes } from "react-router-dom";
import { AppErrorBoundary } from "@/app/providers/app-error-boundary";
import { AppShell } from "@/components/layout/app-shell";
import { PageSkeleton } from "@/components/ui/page-skeleton";

const DashboardPage = lazy(() => import("@/features/dashboard/dashboard-page").then((module) => ({ default: module.DashboardPage })));
const ProductsPage = lazy(() => import("@/features/products/products-page").then((module) => ({ default: module.ProductsPage })));
const InvoicesPage = lazy(() => import("@/features/invoices/invoices-page").then((module) => ({ default: module.InvoicesPage })));
const ServiceAnnouncementsPage = lazy(() => import("@/features/service-announcements/service-announcements-page").then((module) => ({ default: module.ServiceAnnouncementsPage })));
const CustomersPage = lazy(() => import("@/features/customers/customers-page").then((module) => ({ default: module.CustomersPage })));
const AssistantPage = lazy(() => import("@/features/assistant/assistant-page").then((module) => ({ default: module.AssistantPage })));
const InventoryPage = lazy(() => import("@/features/inventory/inventory-page").then((module) => ({ default: module.InventoryPage })));
const ReportsPage = lazy(() => import("@/features/reports/reports-page").then((module) => ({ default: module.ReportsPage })));

function NotFoundPage() {
  return (
    <div className="rounded-2xl border border-border bg-white p-8 text-center">
      <h1 className="text-lg font-bold">صفحه پیدا نشد</h1>
      <Link className="mt-3 inline-block text-primary" to="/">بازگشت به داشبورد</Link>
    </div>
  );
}

export function AppRouter() {
  return (
    <HashRouter>
      <AppShell>
        <AppErrorBoundary>
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/products/*" element={<ProductsPage />} />
              <Route path="/invoices/*" element={<InvoicesPage />} />
              <Route path="/service-announcements/*" element={<ServiceAnnouncementsPage />} />
              <Route path="/customers/*" element={<CustomersPage />} />
              <Route path="/inventory/*" element={<InventoryPage />} />
              <Route path="/reports/*" element={<ReportsPage />} />
              <Route path="/assistant/*" element={<AssistantPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppErrorBoundary>
      </AppShell>
    </HashRouter>
  );
}
