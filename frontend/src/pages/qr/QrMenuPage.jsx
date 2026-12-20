import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ShoppingCart, Plus, Minus, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { useSocket } from '@/hooks/useSocket';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingState } from '@/components/ui/loading-state';

function formatCountdown(seconds) {
  const s = Math.max(0, seconds);
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export function QrMenuPage() {
  const { qrToken } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [activeOrder, setActiveOrder] = useState(() => {
    try {
      const saved = localStorage.getItem(`qr_active_order_${qrToken}`);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [placing, setPlacing] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(20 * 60);

  useEffect(() => {
    api
      .get(`/qr-ordering/menu/${qrToken}`)
      .then((res) => {
        setData(res.data);
        if (res.data.sessionExpiresAt) {
          const diff = Math.max(
            0,
            Math.floor((new Date(res.data.sessionExpiresAt).getTime() - Date.now()) / 1000)
          );
          setRemainingSeconds(diff);
        }
      })
      .catch(() => toast.error('Invalid or expired QR menu link'))
      .finally(() => setLoading(false));
  }, [qrToken]);

  useEffect(() => {
    if (!data) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [data]);

  useSocket(
    {
      'order:status': (payload) => {
        if (activeOrder && payload.orderId === activeOrder._id) {
          const updated = { ...activeOrder, status: payload.status };
          setActiveOrder(updated);
          localStorage.setItem(`qr_active_order_${qrToken}`, JSON.stringify(updated));
          toast.info(`Order ${updated.orderNumber} status: ${payload.status}`);
        }
      },
    },
    { orderId: activeOrder?._id }
  );

  const isExpired = remainingSeconds <= 0;

  const addItem = (product) => {
    if (isExpired) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product._id);
      if (existing) {
        return prev.map((i) => (i.productId === product._id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { productId: product._id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const updateQty = (productId, delta) => {
    if (isExpired) return;
    setCart((prev) =>
      prev
        .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0 || isExpired) return;
    setPlacing(true);
    try {
      const res = await api.post(`/qr-ordering/order/${qrToken}`, {
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        customerName,
        notes,
        paymentMethod: 'cash',
        qrSessionToken: data.qrSessionToken,
      });
      setActiveOrder(res.data.order);
      localStorage.setItem(`qr_active_order_${qrToken}`, JSON.stringify(res.data.order));
      setCart([]);
      toast.success(`Order ${res.data.order.orderNumber} sent to kitchen!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <LoadingState label="Loading digital menu..." />;
  if (!data) {
    return (
      <div className="p-8 text-center text-sm text-[var(--color-error)]">
        Invalid or expired table QR code. Please ask staff for assistance.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] pb-28">
      <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-header-background)] px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-bold">{data.business?.businessName}</h1>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Table {data.table?.tableNumber} • {data.table?.floor}
            </p>
          </div>
          <Badge variant={isExpired ? 'error' : remainingSeconds < 180 ? 'warning' : 'primary'} className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {isExpired ? 'Session Expired' : `${formatCountdown(remainingSeconds)}`}
          </Badge>
        </div>
      </header>

      <div className="mx-auto max-w-2xl p-4 space-y-6">
        {isExpired && (
          <Card className="border-[var(--color-error)] bg-[var(--color-error-bg)]">
            <CardContent className="p-4 flex items-center gap-3 text-sm text-[var(--color-error-fg)]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">20-Minute Ordering Session Expired</p>
                <p className="text-xs">Please scan the QR code on your table again to place a new order.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {activeOrder && (
          <Card className="border-[var(--color-success)]">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-7 w-7 text-[var(--color-success)] shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--color-text-muted)]">Your Order Number</p>
                  <p className="text-lg font-bold text-[var(--color-text-primary)]">{activeOrder.orderNumber}</p>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Total: {formatCurrency(activeOrder.grandTotal)} • Table {activeOrder.tableNumber}
                  </p>
                </div>
              </div>
              <Badge variant="info" className="capitalize text-xs px-3 py-1">{activeOrder.status}</Badge>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {data.products.map((p) => {
            const inCart = cart.find((i) => i.productId === p._id);
            return (
              <Card key={p._id}>
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{p.name}</p>
                    {p.description && (
                      <p className="text-xs text-[var(--color-text-muted)] line-clamp-2">{p.description}</p>
                    )}
                    <p className="mt-1 text-sm font-bold text-[var(--color-primary)]">
                      {formatCurrency(p.price)}
                    </p>
                  </div>
                  {inCart ? (
                    <div className="flex items-center gap-1.5">
                      <Button size="icon" variant="outline" className="h-8 w-8" disabled={isExpired} onClick={() => updateQty(p._id, -1)}>
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-5 text-center text-xs font-bold">{inCart.quantity}</span>
                      <Button size="icon" variant="outline" className="h-8 w-8" disabled={isExpired} onClick={() => updateQty(p._id, 1)}>
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <Button size="sm" disabled={isExpired} onClick={() => addItem(p)}>
                      Add
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {cart.length > 0 && !isExpired && (
          <Card>
            <CardContent className="p-4 space-y-3">
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name (optional)"
              />
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Special cooking instructions..."
              />
            </CardContent>
          </Card>
        )}
      </div>

      {cart.length > 0 && !isExpired && (
        <div className="fixed bottom-0 inset-x-0 border-t border-[var(--color-border)] bg-[var(--color-card-background)] p-4">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--color-text-secondary)]">{cart.reduce((s, i) => s + i.quantity, 0)} items</p>
              <p className="text-base font-bold">{formatCurrency(cartTotal)} + tax</p>
            </div>
            <Button onClick={placeOrder} disabled={placing || isExpired}>
              <ShoppingCart className="h-4 w-4" />
              {placing ? 'Sending...' : 'Place Order'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
export default QrMenuPage;
