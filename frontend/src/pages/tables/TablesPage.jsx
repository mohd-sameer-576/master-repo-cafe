import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, QrCode, Users, ArrowRightLeft } from 'lucide-react';
import api from '@/services/api';
import { useSocket } from '@/hooks/useSocket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { LoadingState } from '@/components/ui/loading-state';

export function TablesPage() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [qrTable, setQrTable] = useState(null);
  const [form, setForm] = useState({ tableNumber: '', floor: 'Main Floor', capacity: '4' });

  const loadTables = async () => {
    try {
      const res = await api.get('/tables');
      setTables(res.data.tables || []);
    } catch {
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  useSocket({
    'table:updated': () => loadTables(),
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', { ...form, capacity: Number(form.capacity) });
      toast.success('Table created');
      setShowAdd(false);
      setForm({ tableNumber: '', floor: 'Main Floor', capacity: '4' });
      loadTables();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create table');
    }
  };

  const toggleStatus = async (table, status) => {
    try {
      await api.put(`/tables/${table._id}`, { status });
      loadTables();
    } catch {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <LoadingState label="Loading tables..." />;

  const statusVariant = { available: 'success', occupied: 'error', reserved: 'warning' };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Tables & QR Ordering</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Manage floor capacity, table status, and generate secure table QR codes.
          </p>
        </div>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="h-4 w-4" />
          Add Table
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tables.map((t) => (
          <Card key={t._id}>
            <CardHeader className="p-4 pb-2 flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">Table {t.tableNumber}</CardTitle>
              <Badge variant={statusVariant[t.status] || 'default'} className="capitalize">
                {t.status}
              </Badge>
            </CardHeader>
            <CardContent className="p-4 pt-1 space-y-3">
              <div className="flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
                <span>{t.floor}</span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {t.capacity} seats
                </span>
              </div>

              <div className="flex gap-2">
                <select
                  value={t.status}
                  onChange={(e) => toggleStatus(t, e.target.value)}
                  className="h-8 flex-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-input-background)] px-2 text-xs"
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="reserved">Reserved</option>
                </select>
                <Button variant="outline" size="sm" onClick={() => setQrTable(t)}>
                  <QrCode className="h-4 w-4" />
                  QR
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Table Modal */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Table</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="space-y-1">
              <Label>Table Number / Name</Label>
              <Input required value={form.tableNumber} onChange={(e) => setForm({ ...form, tableNumber: e.target.value })} placeholder="e.g., 12 or A1" />
            </div>
            <div className="space-y-1">
              <Label>Floor / Section</Label>
              <Input value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Capacity</Label>
              <Input type="number" min="1" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </div>
            <Button type="submit" className="w-full">Create Table</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* QR Code Modal */}
      <Dialog open={Boolean(qrTable)} onOpenChange={(o) => !o && setQrTable(null)}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <DialogTitle>Table {qrTable?.tableNumber} QR Code</DialogTitle>
          </DialogHeader>
          {qrTable && (
            <div className="flex flex-col items-center space-y-4">
              <div className="rounded-[var(--radius-md)] bg-white p-4">
                <QRCodeSVG
                  value={`${window.location.origin}/qr/${qrTable.qrToken}`}
                  size={200}
                />
              </div>
              <p className="text-xs text-[var(--color-text-secondary)] break-all">
                {`${window.location.origin}/qr/${qrTable.qrToken}`}
              </p>
              <Button variant="outline" onClick={() => window.print()}>
                Print QR Card
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default TablesPage;
