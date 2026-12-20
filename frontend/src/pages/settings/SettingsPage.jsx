import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import api from '@/services/api';
import { useTheme } from '@/context/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingState } from '@/components/ui/loading-state';

export function SettingsPage() {
  const { themeId, setThemeId, availableThemes } = useTheme();
  const [settings, setSettings] = useState(null);
  const [integrations, setIntegrations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        setSettings(res.data.settings);
        setIntegrations(res.data.integrations);
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/settings', settings);
      setSettings(res.data.settings);
      toast.success('Settings saved');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <LoadingState label="Loading settings..." />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Settings & Administration</h2>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Manage business profile, invoice defaults, theme, and external integration status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Business & Invoice Profile</CardTitle>
            <CardDescription>Stored in MongoDB for runtime receipt generation.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-3">
              <div><Label>Business Name</Label><Input value={settings.businessName || ''} onChange={(e) => setSettings({ ...settings, businessName: e.target.value })} /></div>
              <div><Label>Address</Label><Input value={settings.address || ''} onChange={(e) => setSettings({ ...settings, address: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Phone</Label><Input value={settings.phone || ''} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} /></div>
                <div><Label>GSTIN</Label><Input value={settings.gstin || ''} onChange={(e) => setSettings({ ...settings, gstin: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><Label>Invoice Prefix</Label><Input value={settings.invoicePrefix || ''} onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })} /></div>
                <div><Label>Default Tax (%)</Label><Input type="number" value={settings.defaultTaxRate ?? 5} onChange={(e) => setSettings({ ...settings, defaultTaxRate: Number(e.target.value) })} /></div>
              </div>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Centralized Theme Selector</CardTitle>
              <CardDescription>Switch the entire app appearance using centralized theme tokens.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {availableThemes.map((t) => (
                <Button
                  key={t.id}
                  variant={themeId === t.id ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setThemeId(t.id)}
                >
                  {t.name}
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>External Integrations Registry</CardTitle>
              <CardDescription>Optional services configured via backend environment variables.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>MongoDB Database</span>
                <Badge variant={integrations?.database?.connected ? 'success' : 'error'}>
                  {integrations?.database?.connected ? 'Connected' : 'Disconnected'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Cloudinary Image Storage</span>
                <Badge variant={integrations?.storage?.cloudinary?.configured ? 'success' : 'default'}>
                  {integrations?.storage?.cloudinary?.configured ? 'Configured' : 'Not Configured'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Razorpay Payments</span>
                <Badge variant={integrations?.payments?.razorpay?.configured ? 'success' : 'default'}>
                  {integrations?.payments?.razorpay?.configured ? 'Configured' : 'Not Configured'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Email (SMTP)</span>
                <Badge variant={integrations?.email?.smtp?.configured ? 'success' : 'default'}>
                  {integrations?.email?.smtp?.configured ? 'Configured' : 'Not Configured'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>WhatsApp Business API</span>
                <Badge variant={integrations?.messaging?.whatsapp?.configured ? 'success' : 'default'}>
                  {integrations?.messaging?.whatsapp?.configured ? 'Configured' : 'Not Configured'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
export default SettingsPage;
