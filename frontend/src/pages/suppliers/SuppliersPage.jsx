import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { DataTable } from '@/components/ui/data-table';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', contactPerson: '', phone: '', email: '', outstandingBalance: '0' });

  const load = async () => {
    try {
      const res = await api.get('/suppliers');
      setSuppliers(res.data.suppliers || []);
    } catch {
      toast.error('Failed to load suppliers');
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
      await api.post('/suppliers', { ...form, outstandingBalance: Number(form.outstandingBalance) });
      toast.success('Supplier added');
      setShowAdd(false);
      load();
    } catch {
      toast.error('Failed to add supplier');
    }
  };

  const columns = [
    { accessorKey: 'name', header: 'Supplier' },
    { accessorKey: 'contactPerson', header: 'Contact Person' },
    { accessorKey: 'phone', header: 'Phone' },
    { header: 'Outstanding', cell: ({ row }) => formatCurrency(row.original.outstandingBalance) },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={async () => {
            await api.delete(`/suppliers/${row.original._id}`);
            load();
          }}
        >
          <Trash2 className="h-4 w-4 text-[var(--color-error)]" />
        </Button>
      ),
    },
  ];

  if (loading) return <LoadingState label="Loading suppliers..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Supplier Management</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Track vendors, contacts, and balances.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          Add Supplier
        </Button>
      </div>

      <DataTable columns={columns} data={suppliers} searchPlaceholder="Search suppliers..." />

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Supplier</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><Label>Supplier Name</Label><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><Label>Contact Person</Label><Input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></div>
            <div><Label>Phone</Label><Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <Button type="submit" className="w-full">Save Supplier</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default SuppliersPage;
