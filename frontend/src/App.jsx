import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { ModuleGuard } from '@/routes/ModuleGuard';
import { AppLayout } from '@/layouts/AppLayout';
import { LoadingState } from '@/components/ui/loading-state';

import { LoginPage } from '@/pages/auth/LoginPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { QrMenuPage } from '@/pages/qr/QrMenuPage';

const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const PosPage = lazy(() => import('@/pages/pos/PosPage'));
const ProductsPage = lazy(() => import('@/pages/products/ProductsPage'));
const OrdersPage = lazy(() => import('@/pages/orders/OrdersPage'));
const KdsPage = lazy(() => import('@/pages/kds/KdsPage'));
const TablesPage = lazy(() => import('@/pages/tables/TablesPage'));
const InventoryPage = lazy(() => import('@/pages/inventory/InventoryPage'));
const CustomersPage = lazy(() => import('@/pages/customers/CustomersPage'));
const StaffPage = lazy(() => import('@/pages/staff/StaffPage'));
const SuppliersPage = lazy(() => import('@/pages/suppliers/SuppliersPage'));
const ExpensesPage = lazy(() => import('@/pages/expenses/ExpensesPage'));
const OffersPage = lazy(() => import('@/pages/offers/OffersPage'));
const ReportsPage = lazy(() => import('@/pages/reports/ReportsPage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingState label="Loading module..." />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route
                path="/qr/:qrToken"
                element={
                  <ModuleGuard moduleKey="qrOrdering">
                    <QrMenuPage />
                  </ModuleGuard>
                }
              />

              {/* Protected Workspace */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route
                  path="dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager', 'cashier']}>
                      <ModuleGuard moduleKey="dashboard">
                        <DashboardPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="pos"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager', 'cashier']}>
                      <ModuleGuard moduleKey="pos">
                        <PosPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="orders"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager', 'cashier', 'kitchen']}>
                      <ModuleGuard moduleKey="orders">
                        <OrdersPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="kds"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager', 'kitchen']}>
                      <ModuleGuard moduleKey="kitchenDisplay">
                        <KdsPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="tables"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager', 'cashier']}>
                      <ModuleGuard moduleKey="tables">
                        <TablesPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="products"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager']}>
                      <ModuleGuard moduleKey="products">
                        <ProductsPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="inventory"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager']}>
                      <ModuleGuard moduleKey="inventory">
                        <InventoryPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="customers"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager', 'cashier']}>
                      <ModuleGuard moduleKey="customers">
                        <CustomersPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="staff"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <ModuleGuard moduleKey="staff">
                        <StaffPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="suppliers"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager']}>
                      <ModuleGuard moduleKey="suppliers">
                        <SuppliersPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="expenses"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager']}>
                      <ModuleGuard moduleKey="expenses">
                        <ExpensesPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="offers"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager']}>
                      <ModuleGuard moduleKey="offers">
                        <OffersPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="reports"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin', 'manager']}>
                      <ModuleGuard moduleKey="reports">
                        <ReportsPage />
                      </ModuleGuard>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute allowedRoles={['owner', 'admin']}>
                      <SettingsPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
          <Toaster richColors position="top-right" />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
