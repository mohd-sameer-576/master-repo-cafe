import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ChefHat, Clock, CheckCircle2, Flame } from 'lucide-react';
import api from '@/services/api';
import { useSocket } from '@/hooks/useSocket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';

export function KdsPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadKdsOrders = async () => {
    try {
      const res = await api.get('/orders');
      const active = (res.data.orders || []).filter((o) =>
        ['pending', 'confirmed', 'preparing', 'ready'].includes(o.status)
      );
      setOrders(active);
    } catch {
      toast.error('Failed to load kitchen queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKdsOrders();
  }, []);

  useSocket(
    {
      'kds:order': () => {
        toast.info('Kitchen queue updated');
        loadKdsOrders();
      },
    },
    { joinKds: true }
  );

  const advanceStatus = async (orderId, nextStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: nextStatus });
      loadKdsOrders();
    } catch {
      toast.error('Failed to update kitchen status');
    }
  };

  if (loading) return <LoadingState label="Connecting to Kitchen Display..." />;

  const lanes = [
    {
      title: 'New / Confirmed',
      items: orders.filter((o) => o.status === 'pending' || o.status === 'confirmed'),
      nextStatus: 'preparing',
      nextLabel: 'Start Preparing',
      badge: 'warning',
    },
    {
      title: 'Preparing',
      items: orders.filter((o) => o.status === 'preparing'),
      nextStatus: 'ready',
      nextLabel: 'Mark Ready',
      badge: 'info',
    },
    {
      title: 'Ready for Pickup',
      items: orders.filter((o) => o.status === 'ready'),
      nextStatus: 'completed',
      nextLabel: 'Complete',
      badge: 'success',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-2">
            <ChefHat className="h-6 w-6 text-[var(--color-primary)] shrink-0" />
            Kitchen Display System (KDS)
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Live kitchen ticket board synced via Socket.IO.
          </p>
        </div>
        <Badge variant="primary">{orders.length} Active Tickets</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-start">
        {lanes.map((lane) => (
          <div key={lane.title} className="min-w-0 space-y-3 rounded-[var(--radius-card)] bg-[var(--color-secondary)] p-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-bold">{lane.title}</h3>
              <Badge variant={lane.badge}>{lane.items.length}</Badge>
            </div>

            {lane.items.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--color-text-muted)]">No tickets</p>
            ) : (
              <div className="space-y-3 max-h-[60vh] lg:max-h-[calc(100vh-220px)] overflow-y-auto pr-0.5">
                {lane.items.map((order) => (
                  <Card key={order._id} className="min-w-0">
                    <CardHeader className="p-3 pb-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <CardTitle className="text-sm break-all">{order.orderNumber}</CardTitle>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {order.priority === 'high' && (
                            <Badge variant="error">
                              <Flame className="h-3 w-3 mr-1" />
                              Priority
                            </Badge>
                          )}
                          <Badge variant="default" className="uppercase text-[10px]">
                            {order.tableNumber ? `T-${order.tableNumber}` : order.orderType}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-[11px] text-[var(--color-text-muted)] flex items-center gap-1">
                        <Clock className="h-3 w-3 shrink-0" />
                        {new Date(order.createdAt).toLocaleTimeString()} • {order.orderSource.toUpperCase()}
                      </p>
                    </CardHeader>
                    <CardContent className="p-3 pt-0 space-y-2">
                      <div className="divide-y divide-[var(--color-border)] text-xs">
                        {(order.items || []).map((item, i) => (
                          <div key={i} className="py-1.5">
                            <div className="flex justify-between font-medium break-words">
                              <span>{item.quantity}x {item.name}</span>
                            </div>
                            {item.specialInstructions && (
                              <p className="text-[11px] italic text-[var(--color-accent)] break-words">
                                Note: {item.specialInstructions}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => advanceStatus(order._id, lane.nextStatus)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lane.nextLabel}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
export default KdsPage;
