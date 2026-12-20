import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, ArrowUpDown } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function InventoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [adjustItem, setAdjustItem] = useState(null);

  const [form, setForm] = useState({ name: '', unit: 'kg', currentStock: '0', minStockAlert: '5', costPerUnit: '0' });
  const [adjForm, setAdjForm] = useState({ type: 'in', quantity: '', note: '' });

  const load = async () => {
    try {
      const res = await api.get('/inventory');
      setItems(res.data.items || []);
    } catch {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory', {
        ...form,
        currentStock: Number(form.currentStock),
        minStockAlert: Number(form.minStockAlert),
        costPerUnit: Number(form.costPerUnit),
      });
      toast.success('Inventory item added');
      setShowAdd(false);
      load();
    } catch {
      toast.error('Failed to add item');
    }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/inventory/${adjustItem._id}/adjust`, {
        ...adjForm,
        quantity: Number(adjForm.quantity),
      });
      toast.success('Stock updated');
      setAdjustItem(null);
      load();
    } catch {
      toast.error('Failed to update stock');
    }
  };

  const columns = [
    { accessorKey: 'name', header: 'Item Name' },
    {
      header: 'Stock',
      cell: ({ row }) => `${row.original.currentStock} ${row.original.unit}`,
    },
    {
      header: 'Cost / Unit',
      cell: ({ row }) => formatCurrency(row.original.costPerUnit),
    },
    {
      header: 'Status',
      cell: ({ row }) => {
        const low = row.original.currentStock <= row.original.minStockAlert;
        return (
          <Badge variant={row.original.currentStock <= 0 ? 'error' : low ? 'warning' : 'success'}>
            {row.original.currentStock <= 0 ? 'Out of Stock' : low ? 'Low Stock' : 'In Stock'}
          </Badge>
        );
      },
    },
    {
      header: 'Action',
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => setAdjustItem(row.original)}>
          <ArrowUpDown className="h-3.5 w-3.5" />
          Adjust
        </Button>
      ),
    },
  ];

  if (loading) return <LoadingState label="Loading inventory..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Inventory Management</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Track ingredients, stock movements, and low-stock alerts.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          Add Item
        </Button>
      </div>

      <DataTable columns={columns} data={items} searchPlaceholder="Search inventory..." />

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Inventory Item</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><Label>Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Unit</Label><Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
              <div><Label>Cost/Unit</Label><Input type="number" step="0.01" value={form.costPerUnit} onChange={(e) => setForm({ ...form, costPerUnit: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label>Initial Stock</Label><Input type="number" step="0.01" value={form.currentStock} onChange={(e) => setForm({ ...form, currentStock: e.target.value })} /></div>
              <div><Label>Low Alert At</Label><Input type="number" step="0.01" value={form.minStockAlert} onChange={(e) => setForm({ ...form, minStockAlert: e.target.value })} /></div>
            </div>
            <Button type="submit" className="w-full">Save Item</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(adjustItem)} onOpenChange={(o) => !o && setAdjustItem(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Adjust Stock: {adjustItem?.name}</DialogTitle></DialogHeader>
          <form onSubmit={handleAdjust} className="space-y-3">
            <div>
              <Label>Type</Label>
              <select
                value={adjForm.type}
                onChange={(e) => setAdjForm({ ...adjForm, type: e.target.value })}
                className="flex h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-3 text-sm"
              >
                <option value="in">Stock In (+)</option>
                <option value="out">Stock Out (-)</option>
                <option value="wastage">Wastage (-)</option>
                <option value="adjustment">Manual Adjustment</option>
              </select>
            </div>
            <div><Label>Quantity</Label><Input type="number" step="0.01" required value={adjForm.quantity} onChange={(e) => setAdjForm({ ...adjForm, quantity: e.target.value })} /></div>
            <div><Label>Note</Label><Input value={adjForm.note} onChange={(e) => setAdjForm({ ...adjForm, note: e.target.value })} /></div>
            <Button type="submit" className="w-full">Update Stock</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default InventoryPage;
