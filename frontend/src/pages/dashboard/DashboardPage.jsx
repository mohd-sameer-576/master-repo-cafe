import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DollarSign, ShoppingBag, TrendingUp, AlertTriangle, Receipt } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingState } from '@/components/ui/loading-state';

const PIE_COLORS = [
  'var(--color-chart-primary)',
  'var(--color-chart-secondary)',
  'var(--color-chart-tertiary)',
  'var(--color-chart-quaternary)',
];

export function DashboardPage() {
  const [range, setRange] = useState('today');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/dashboard/stats?range=${range}`)
      .then((res) => {
        if (active) setStats(res.data.stats);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  if (loading && !stats) return <LoadingState label="Loading dashboard metrics..." />;

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue || 0),
      icon: DollarSign,
      tone: 'text-[var(--color-primary)]',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: ShoppingBag,
      tone: 'text-[var(--color-info)]',
    },
    {
      label: 'Total Expenses',
      value: formatCurrency(stats?.totalExpenses || 0),
      icon: Receipt,
      tone: 'text-[var(--color-warning)]',
    },
    {
      label: 'Estimated Profit',
      value: formatCurrency(stats?.estimatedProfit || 0),
      icon: TrendingUp,
      tone: 'text-[var(--color-success)]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Dashboard</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Live overview of sales, orders, expenses, and stock alerts.
          </p>
        </div>

        <Tabs value={range} onValueChange={setRange}>
          <TabsList>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">Last 7 Days</TabsTrigger>
            <TabsTrigger value="month">Last 30 Days</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[var(--color-text-secondary)]">{kpi.label}</p>
                  <p className="mt-1 text-2xl font-bold text-[var(--color-text-primary)]">{kpi.value}</p>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-secondary)]">
                  <Icon className={`h-5 w-5 ${kpi.tone}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Status Summary */}
      <div className="flex flex-wrap gap-3">
        <Badge variant="warning">Pending: {stats?.statusCounts?.pending || 0}</Badge>
        <Badge variant="info">Preparing: {stats?.statusCounts?.preparing || 0}</Badge>
        <Badge variant="primary">Ready: {stats?.statusCounts?.ready || 0}</Badge>
        <Badge variant="success">Completed: {stats?.statusCounts?.completed || 0}</Badge>
        <Badge variant="error">Cancelled: {stats?.statusCounts?.cancelled || 0}</Badge>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>7-Day Sales Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.salesChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" />
                <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="var(--color-chart-primary)"
                  fill="var(--color-chart-primary)"
                  fillOpacity={0.18}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {stats?.paymentBreakdown?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.paymentBreakdown}
                    dataKey="amount"
                    nameKey="method"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    label
                  >
                    {stats.paymentBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-muted)]">
                No payment data for selected range
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grids */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Best-Selling Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats?.bestSellingProducts?.length ? (
              stats.bestSellingProducts.map((p) => (
                <div key={p.name} className="flex items-center justify-between border-b border-[var(--color-border)] pb-2 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-[var(--color-text-primary)]">{p.name}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">{p.quantity} sold</p>
                  </div>
                  <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                    {formatCurrency(p.revenue)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--color-text-muted)]">No product sales yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[var(--color-warning)]" />
              Low-Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats?.lowStockAlerts?.length ? (
              stats.lowStockAlerts.map((item) => (
                <div key={item._id} className="flex items-center justify-between border-b border-[var(--color-border)] pb-2 last:border-0">
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">{item.name}</span>
                  <Badge variant="warning">
                    {item.currentStock} {item.unit} left
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-sm text-[var(--color-text-muted)]">All inventory items are adequately stocked.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
export default DashboardPage;
