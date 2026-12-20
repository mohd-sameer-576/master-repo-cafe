import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import api from '@/services/api';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function OffersPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', code: '', type: 'percentage', value: '10', minPurchaseAmount: '0' });

  const load = async () => {
    try {
      const res = await api.get('/offers');
      setOffers(res.data.offers || []);
    } catch {
      toast.error('Failed to load offers');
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
      await api.post('/offers', {
        ...form,
        value: Number(form.value),
        minPurchaseAmount: Number(form.minPurchaseAmount),
      });
      toast.success('Offer created');
      setShowAdd(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create offer');
    }
  };

  const columns = [
    { accessorKey: 'title', header: 'Offer' },
    {
      header: 'Code',
      cell: ({ row }) => <Badge variant="primary">{row.original.code}</Badge>,
    },
    {
      header: 'Discount',
      cell: ({ row }) =>
        row.original.type === 'percentage' ? `${row.original.value}%` : `Flat ${row.original.value}`,
    },
    { accessorKey: 'usageCount', header: 'Used' },
    {
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? 'success' : 'error'}>
          {row.original.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={async () => {
            await api.delete(`/offers/${row.original._id}`);
            load();
          }}
        >
          <Trash2 className="h-4 w-4 text-[var(--color-error)]" />
        </Button>
      ),
    },
  ];

  if (loading) return <LoadingState label="Loading offers..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Offers & Coupons</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Create percentage, flat, and minimum-purchase promo codes.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          Create Offer
        </Button>
      </div>

      <DataTable columns={columns} data={offers} searchPlaceholder="Search offers..." />

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Create Offer</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><Label>Title</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Happy Hour 15%" /></div>
            <div><Label>Coupon Code</Label><Input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="HAPPY15" /></div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>Type</Label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="flex h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-3 text-sm"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount</option>
                </select>
              </div>
              <div><Label>Value</Label><Input type="number" required value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></div>
            </div>
            <Button type="submit" className="w-full">Save Offer</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default OffersPage;
