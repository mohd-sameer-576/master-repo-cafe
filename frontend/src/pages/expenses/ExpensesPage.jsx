import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { DataTable } from '@/components/ui/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'ingredients', amount: '', paymentMethod: 'cash', description: '' });

  const load = async () => {
    try {
      const res = await api.get('/expenses');
      setExpenses(res.data.expenses || []);
    } catch {
      toast.error('Failed to load expenses');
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
      await api.post('/expenses', { ...form, amount: Number(form.amount) });
      toast.success('Expense recorded');
      setShowAdd(false);
      setForm({ title: '', category: 'ingredients', amount: '', paymentMethod: 'cash', description: '' });
      load();
    } catch {
      toast.error('Failed to record expense');
    }
  };

  const columns = [
    { accessorKey: 'title', header: 'Title' },
    {
      header: 'Category',
      cell: ({ row }) => <Badge variant="default" className="capitalize">{row.original.category}</Badge>,
    },
    { header: 'Amount', cell: ({ row }) => formatCurrency(row.original.amount) },
    { accessorKey: 'paymentMethod', header: 'Method' },
    {
      header: 'Date',
      cell: ({ row }) => new Date(row.original.expenseDate).toLocaleDateString(),
    },
    {
      header: 'Actions',
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={async () => {
            await api.delete(`/expenses/${row.original._id}`);
            load();
          }}
        >
          <Trash2 className="h-4 w-4 text-[var(--color-error)]" />
        </Button>
      ),
    },
  ];

  if (loading) return <LoadingState label="Loading expenses..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Expense Management</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Record daily operational costs and receipts.</p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          Add Expense
        </Button>
      </div>

      <DataTable columns={columns} data={expenses} searchPlaceholder="Search expenses..." />

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Record Expense</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div><Label>Title</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div>
              <Label>Category</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="flex h-10 w-full rounded-[var(--radius-input)] border border-[var(--color-input-border)] bg-[var(--color-input-background)] px-3 text-sm"
              >
                {['ingredients', 'utilities', 'rent', 'salaries', 'maintenance', 'marketing', 'other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div><Label>Amount</Label><Input type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
            <div><Label>Notes</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <Button type="submit" className="w-full">Save Expense</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default ExpensesPage;
