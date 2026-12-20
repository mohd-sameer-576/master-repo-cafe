import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Download } from 'lucide-react';
import api from '@/services/api';
import { formatCurrency } from '@/config/business/localization.config';
import { exportToExcel } from '@/utils/exportExcel';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { LoadingState } from '@/components/ui/loading-state';

export function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const loadReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const res = await api.get(`/reports/summary?${params.toString()}`);
      setReport(res.data.report);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  if (loading && !report) return <LoadingState label="Generating reports..." />;

  const summary = report?.summary || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Reports & Analytics</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">Sales, tax, profit & loss, and product performance.</p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <Label className="text-xs">From</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9" />
          </div>
          <div>
            <Label className="text-xs">To</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9" />
          </div>
          <Button size="sm" onClick={loadReport}>Apply</Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => exportToExcel(report?.productSales || [], 'product-sales-report.xlsx')}
          >
            <Download className="h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--color-text-secondary)]">Net Revenue</p><p className="text-xl font-bold">{formatCurrency(summary.netRevenue)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--color-text-secondary)]">Total Tax</p><p className="text-xl font-bold">{formatCurrency(summary.totalTax)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--color-text-secondary)]">Total Expenses</p><p className="text-xl font-bold">{formatCurrency(summary.totalExpenses)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-[var(--color-text-secondary)]">Net Profit</p><p className="text-xl font-bold text-[var(--color-success)]">{formatCurrency(summary.netProfit)}</p></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Product-Wise Sales</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {(report?.productSales || []).map((p) => (
              <div key={p.name} className="flex justify-between border-b border-[var(--color-border)] pb-2 text-sm last:border-0">
                <span>{p.name} ({p.quantity})</span>
                <span className="font-semibold">{formatCurrency(p.revenue)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Payment Method Breakdown</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {(report?.paymentSales || []).map((p) => (
              <div key={p.method} className="flex justify-between border-b border-[var(--color-border)] pb-2 text-sm last:border-0">
                <span className="uppercase">{p.method}</span>
                <span className="font-semibold">{formatCurrency(p.amount)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
export default ReportsPage;
