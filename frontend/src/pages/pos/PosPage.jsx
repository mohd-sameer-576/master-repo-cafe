import { useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  PauseCircle,
  PlayCircle,
  CreditCard,
  Banknote,
  Smartphone,
  Printer,
  Tag,
} from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { orderingConfig } from '@/config/business/ordering.config';
import { isModuleEnabled } from '@/config/business/features.config';
import { enqueueOfflineOrder, getOfflineQueue, syncOfflineOrders } from '@/utils/offlineQueue';
import { generateUuid } from '@/utils/uuid';
import { downloadOrderInvoicePdf } from '@/utils/invoiceGenerator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function PosPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [tables, setTables] = useState([]);
  const [heldOrders, setHeldOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState(orderingConfig.defaultOrderType || 'dine-in');
  const [selectedTableId, setSelectedTableId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [submitting, setSubmitting] = useState(false);

  // Variation / Add-on modal state
  const [customizingProduct, setCustomizingProduct] = useState(null);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Held orders modal & last invoice
  const [showHeldModal, setShowHeldModal] = useState(false);
  const [resumedOrderId, setResumedOrderId] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [offlineCount, setOfflineCount] = useState(() => getOfflineQueue().length);

  const loadData = async () => {
    try {
      const [catRes, prodRes, tableRes, heldRes] = await Promise.all([
        api.get('/products/categories'),
        api.get('/products?available=true'),
        api.get('/tables').catch(() => ({ data: { tables: [] } })),
        api.get('/orders?status=held').catch(() => ({ data: { orders: [] } })),
      ]);
      setCategories(catRes.data.categories || []);
      setProducts(prodRes.data.products || []);
      setTables(tableRes.data.tables || []);
      setHeldOrders(heldRes.data.orders || []);
    } catch {
      toast.error('Failed to load POS catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const handleOnline = async () => {
      const res = await syncOfflineOrders();
      if (res.synced > 0) {
        toast.success(`Synced ${res.synced} offline order(s)`);
        setOfflineCount(getOfflineQueue().length);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === 'all' || String(p.categoryId?._id || p.categoryId) === selectedCategory;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, search]);

  const handleProductClick = (product) => {
    if ((product.variations && product.variations.length > 0) || (product.addons && product.addons.length > 0)) {
      setCustomizingProduct(product);
      setSelectedVariation(product.variations?.[0] || null);
      setSelectedAddons([]);
      setSpecialInstructions('');
    } else {
      addToCart(product, null, [], '');
    }
  };

  const addToCart = (product, variation, addons, instructions) => {
    const unitPrice = variation ? variation.price : product.price;
    const addonsSum = addons.reduce((s, a) => s + a.price, 0);
    const key = `${product._id}-${variation?.name || 'base'}-${addons.map((a) => a.name).join(',')}-${instructions}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          name: variation ? `${product.name} (${variation.name})` : product.name,
          unitPrice: unitPrice + addonsSum,
          taxRate: product.taxRate ?? 5,
          quantity: 1,
          variation,
          addons,
          specialInstructions: instructions,
        },
      ];
    });
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const totals = useMemo(() => {
    let subtotal = 0;
    let tax = 0;
    for (const item of cart) {
      const line = item.unitPrice * item.quantity;
      subtotal += line;
      tax += (line * (item.taxRate ?? 5)) / 100;
    }
    const grandTotal = Math.max(0, subtotal + tax - discountAmount);
    return {
      subtotal: Number(subtotal.toFixed(2)),
      tax: Number(tax.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2)),
    };
  }, [cart, discountAmount]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await api.post('/offers/validate', {
        code: couponCode,
        subtotal: totals.subtotal,
      });
      setDiscountAmount(res.data.discountAmount);
      toast.success(`Coupon applied: -${formatCurrency(res.data.discountAmount)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
      setDiscountAmount(0);
    }
  };

  const submitOrder = async ({ hold = false } = {}) => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    const payload = {
      clientOrderUuid: generateUuid(),
      orderType,
      orderSource: 'pos',
      status: hold ? 'held' : 'confirmed',
      tableId: selectedTableId || undefined,
      customerName: customerName || undefined,
      customerPhone: customerPhone || undefined,
      couponCode: couponCode || undefined,
      discountAmount,
      items: cart.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        variation: i.variation,
        addons: i.addons,
        specialInstructions: i.specialInstructions,
      })),
      payments: hold ? [] : [{ method: paymentMethod, amount: totals.grandTotal }],
    };

    if (!navigator.onLine) {
      if (paymentMethod === 'online') {
        toast.error('Online payments require an active internet connection.');
        return;
      }
      enqueueOfflineOrder(payload);
      setOfflineCount(getOfflineQueue().length);
      setCart([]);
      setDiscountAmount(0);
      setCouponCode('');
      toast.warning('Offline: Order saved locally and will sync automatically when reconnected.');
      return;
    }

    setSubmitting(true);
    try {
      const res = resumedOrderId
        ? await api.put(`/orders/${resumedOrderId}`, payload)
        : await api.post('/orders', payload);
      const savedOrder = res.data.order;

      setCart([]);
      setDiscountAmount(0);
      setCouponCode('');
      setSelectedTableId('');
      setCustomerName('');
      setCustomerPhone('');

      if (hold) {
        toast.success(`Order ${savedOrder.orderNumber} placed on hold`);
        setHeldOrders((prev) =>
          resumedOrderId
            ? prev.map((o) => (o._id === resumedOrderId ? savedOrder : o))
            : [savedOrder, ...prev]
        );
      } else {
        if (resumedOrderId) {
          setHeldOrders((prev) => prev.filter((o) => o._id !== resumedOrderId));
        }
        setLastOrder(savedOrder);
        toast.success(`Order ${savedOrder.orderNumber} completed!`);
      }
      setResumedOrderId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  const resumeHeldOrder = (order) => {
    setCart(
      (order.items || []).map((item, idx) => ({
        key: `${item.productId}-${idx}`,
        productId: item.productId,
        name: item.name,
        unitPrice: item.unitPrice,
        taxRate: item.taxRate,
        quantity: item.quantity,
        variation: item.variation,
        addons: item.addons || [],
        specialInstructions: item.specialInstructions || '',
      }))
    );
    setOrderType(order.orderType || 'dine-in');
    setSelectedTableId(order.tableId || '');
    setCustomerName(order.customerName || '');
    setCustomerPhone(order.customerPhone || '');
    setCouponCode(order.couponCode || '');
    setDiscountAmount(order.discountAmount || 0);
    setResumedOrderId(order._id);
    setShowHeldModal(false);
    toast.info(`Loaded held order ${order.orderNumber} into cart`);
  };

  const deleteHeldOrder = async (orderId) => {
    try {
      await api.delete(`/orders/${orderId}`);
      setHeldOrders((prev) => prev.filter((o) => o._id !== orderId));
      if (resumedOrderId === orderId) {
        setResumedOrderId(null);
        setCart([]);
      }
      toast.success('Held order deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete held order');
    }
  };

  if (loading) return <LoadingState label="Loading POS terminal..." />;

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:h-[calc(100vh-110px)]">
      {/* Left: Catalog */}
      <div className="flex-1 flex flex-col min-w-0 lg:overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu items..."
              className="pl-9"
            />
          </div>
          {heldOrders.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setShowHeldModal(true)}>
              <PlayCircle className="h-4 w-4" />
              Held ({heldOrders.length})
            </Button>
          )}
          {offlineCount > 0 && (
            <Badge variant="warning">{offlineCount} queued offline</Badge>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-2 shrink-0">
          <Button
            size="sm"
            variant={selectedCategory === 'all' ? 'primary' : 'secondary'}
            onClick={() => setSelectedCategory('all')}
          >
            All Items
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat._id}
              size="sm"
              variant={selectedCategory === cat._id ? 'primary' : 'secondary'}
              onClick={() => setSelectedCategory(cat._id)}
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 content-start lg:flex-1 lg:overflow-y-auto lg:pr-1">
          {filteredProducts.map((product) => (
            <Card
              key={product._id}
              onClick={() => handleProductClick(product)}
              className="cursor-pointer transition-all hover:border-[var(--color-primary)] active:scale-[0.98]"
            >
              <div className="h-28 w-full overflow-hidden rounded-t-[var(--radius-card)] bg-[var(--color-secondary)]">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[var(--color-text-muted)]">
                    No Image
                  </div>
                )}
              </div>
              <CardContent className="p-3">
                <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{product.name}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--color-primary)]">
                    {formatCurrency(product.price)}
                  </span>
                  {product.variations?.length > 0 && (
                    <Badge variant="default" className="text-[10px]">Options</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Right: Cart & Billing */}
      <Card className="w-full lg:w-[var(--pos-cart-width,380px)] flex flex-col shrink-0 lg:overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-[var(--color-border)]">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle>Current Order</CardTitle>
            <div className="flex gap-1">
              {['dine-in', 'takeaway', 'delivery'].map((type) => (
                <button
                  key={type}
                  onClick={() => setOrderType(type)}
                  className={`px-2 py-1 text-xs rounded-[var(--radius-sm)] capitalize ${
                    orderType === type
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                      : 'bg-[var(--color-secondary)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        {/* Table & Customer quick fields */}
        {(orderType === 'dine-in' || isModuleEnabled('customers')) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 border-b border-[var(--color-border)]">
            {orderType === 'dine-in' && (
              <select
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="h-9 rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-2 text-xs"
              >
                <option value="">Select Table</option>
                {tables.map((t) => (
                  <option key={t._id} value={t._id}>
                    Table {t.tableNumber} ({t.status})
                  </option>
                ))}
              </select>
            )}
            {isModuleEnabled('customers') && (
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name"
                className="h-9 text-xs"
              />
            )}
          </div>
        )}

        {/* Cart Items */}
        <div className="max-h-[45vh] lg:max-h-none lg:flex-1 overflow-y-auto p-3 space-y-2">
          {cart.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-muted)]">
              Tap items on the left to add to cart
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] p-2.5"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {formatCurrency(item.unitPrice)} x {item.quantity}
                  </p>
                  {item.specialInstructions && (
                    <p className="text-[11px] italic text-[var(--color-accent)] truncate">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.key, -1)}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-5 text-center text-xs font-semibold">{item.quantity}</span>
                  <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.key, 1)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-[var(--color-error)]"
                    onClick={() => updateQty(item.key, -item.quantity)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Coupon & Totals */}
        <div className="border-t border-[var(--color-border)] p-3 space-y-3 bg-[var(--color-card-background)]">
          <div className="flex gap-2">
            <Input
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              className="h-8 text-xs"
            />
            <Button size="sm" variant="secondary" onClick={applyCoupon} className="h-8">
              <Tag className="h-3.5 w-3.5" />
              Apply
            </Button>
          </div>

          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-[var(--color-text-secondary)]">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-[var(--color-text-secondary)]">
              <span>Tax</span>
              <span>{formatCurrency(totals.tax)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[var(--color-success)]">
                <span>Discount</span>
                <span>-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[var(--color-text-primary)] pt-1 border-t border-[var(--color-border)]">
              <span>Grand Total</span>
              <span>{formatCurrency(totals.grandTotal)}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'cash', label: 'Cash', icon: Banknote },
              { id: 'upi', label: 'UPI', icon: Smartphone },
              { id: 'card', label: 'Card', icon: CreditCard },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <Button
                  key={m.id}
                  size="sm"
                  variant={paymentMethod === m.id ? 'primary' : 'outline'}
                  onClick={() => setPaymentMethod(m.id)}
                  className="h-8 text-xs"
                >
                  <Icon className="h-3.5 w-3.5" />
                  {m.label}
                </Button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => submitOrder({ hold: true })} disabled={submitting || cart.length === 0}>
              <PauseCircle className="h-4 w-4" />
              Hold
            </Button>
            <Button onClick={() => submitOrder({ hold: false })} disabled={submitting || cart.length === 0}>
              {submitting ? 'Processing...' : 'Complete & Bill'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Product Variations/Addons Modal */}
      <Dialog open={Boolean(customizingProduct)} onOpenChange={(o) => !o && setCustomizingProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{customizingProduct?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {customizingProduct?.variations?.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-2">Select Variation</p>
                <div className="flex flex-wrap gap-2">
                  {customizingProduct.variations.map((v) => (
                    <Button
                      key={v.name}
                      size="sm"
                      variant={selectedVariation?.name === v.name ? 'primary' : 'outline'}
                      onClick={() => setSelectedVariation(v)}
                    >
                      {v.name} ({formatCurrency(v.price)})
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {customizingProduct?.addons?.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-2">Add-ons & Extras</p>
                <div className="flex flex-wrap gap-2">
                  {customizingProduct.addons.map((a) => {
                    const active = selectedAddons.some((sa) => sa.name === a.name);
                    return (
                      <Button
                        key={a.name}
                        size="sm"
                        variant={active ? 'primary' : 'outline'}
                        onClick={() =>
                          setSelectedAddons((prev) =>
                            active ? prev.filter((x) => x.name !== a.name) : [...prev, a]
                          )
                        }
                      >
                        {a.name} (+{formatCurrency(a.price)})
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs font-semibold mb-1">Special Instructions</p>
              <Input
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g., Less sugar, extra hot..."
              />
            </div>

            <Button
              className="w-full"
              onClick={() => {
                addToCart(customizingProduct, selectedVariation, selectedAddons, specialInstructions);
                setCustomizingProduct(null);
              }}
            >
              Add to Cart
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Held Orders Modal */}
      <Dialog open={showHeldModal} onOpenChange={setShowHeldModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Held Orders</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {heldOrders.length === 0 ? (
              <p className="py-4 text-center text-sm text-[var(--color-text-muted)]">No held orders</p>
            ) : (
              heldOrders.map((o) => (
                <div key={o._id} className="flex items-center justify-between border border-[var(--color-border)] rounded-[var(--radius-md)] p-3">
                  <div>
                    <p className="text-sm font-semibold">{o.orderNumber}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {o.items?.length} items • {formatCurrency(o.grandTotal)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="sm" onClick={() => resumeHeldOrder(o)}>
                      Resume
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-[var(--color-error)]"
                      onClick={() => deleteHeldOrder(o._id)}
                      title="Delete held order"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Invoice Ready Modal */}
      <Dialog open={Boolean(lastOrder)} onOpenChange={(o) => !o && setLastOrder(null)}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <DialogTitle>Order Completed!</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Order <strong>{lastOrder?.orderNumber}</strong> • Total{' '}
            <strong>{formatCurrency(lastOrder?.grandTotal || 0)}</strong>
          </p>
          <div className="flex gap-2 mt-4 justify-center">
            <Button onClick={() => downloadOrderInvoicePdf(lastOrder)}>
              <Printer className="h-4 w-4" />
              Download PDF Invoice
            </Button>
            <Button variant="outline" onClick={() => setLastOrder(null)}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default PosPage;
