import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Printer } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { downloadOrderInvoicePdf } from '@/utils/invoiceGenerator';
import { useSocket } from '@/hooks/useSocket';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';

const statusBadgeMap = {
  pending: 'warning',
  confirmed: 'info',
  preparing: 'info',
  ready: 'primary',
  completed: 'success',
  cancelled: 'error',
  held: 'default',
};

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data.orders || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useSocket({
    'order:updated': () => loadOrders(),
  });

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success(`Order updated to ${status}`);
      loadOrders();
    } catch {
      toast.error('Failed to update order status');
    }
  };

  const columns = [
    { accessorKey: 'orderNumber', header: 'Order #' },
    {
      header: 'Source',
      cell: ({ row }) => <Badge variant="default" className="uppercase">{row.original.orderSource}</Badge>,
    },
    {
      header: 'Type / Table',
      cell: ({ row }) =>
        row.original.tableNumber ? `Table ${row.original.tableNumber}` : row.original.orderType,
    },
    {
      header: 'Total',
      cell: ({ row }) => formatCurrency(row.original.grandTotal),
    },
    {
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={statusBadgeMap[row.original.status] || 'default'} className="capitalize">
          {row.original.status}
        </Badge>
      ),
    },
    {
      header: 'Payment',
      cell: ({ row }) => (
        <Badge variant={row.original.paymentStatus === 'paid' ? 'success' : 'warning'} className="capitalize">
          {row.original.paymentStatus}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => {
        const o = row.original;
        return (
          <div className="flex items-center gap-1.5">
            <select
              value={o.status}
              onChange={(e) => updateStatus(o._id, e.target.value)}
              className="h-8 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-input-background)] px-2 text-xs"
            >
              {['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <Button variant="ghost" size="icon" onClick={() => downloadOrderInvoicePdf(o)} title="Download PDF">
              <Printer className="h-4 w-4" />
            </Button>
          </div>
        );
      },
    },
  ];

  if (loading) return <LoadingState label="Loading orders..." />;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold">Order Management</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Track POS, QR, and takeaway orders in real time.
        </p>
      </div>
      <DataTable columns={columns} data={orders} searchPlaceholder="Search order #, table, or customer..." />
    </div>
  );
}
export default OrdersPage;
