import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', membershipTier: 'regular' });

  const load = async () => {
    try {
      const res = await api.get('/customers');
      setCustomers(res.data.customers || []);
    } catch {
      toast.error('Failed to load customers');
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
      await api.post('/customers', form);
      toast.success('Customer added');
      setShowAdd(false);
      setForm({ name: '', phone: '', email: '', membershipTier: 'regular' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add customer');
    }
  };

  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'phone', header: 'Phone' },
    { accessorKey: 'visitCount', header: 'Visits' },
    { header: 'Total Spent', cell: ({ row }) => formatCurrency(row.original.totalSpent) },
    { accessorKey: 'loyaltyPoints', header: 'Loyalty Points' },
    {
      header: 'Tier',
      cell: ({ row }) => <Badge variant="primary" className="capitalize">{row.original.membershipTier}</Badge>,
    },
  ];

  if (loading) return <LoadingState label="Loading customers..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Customer Management (CRM)</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Loyalty points, visit history, and customer tiers.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          Add Customer
        </Button>
      </div>

      <DataTable columns={columns} data={customers} searchPlaceholder="Search customers..." />

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Customer</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><Label>Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>Phone</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <Button type="submit" className="w-full">Save Customer</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default CustomersPage;
