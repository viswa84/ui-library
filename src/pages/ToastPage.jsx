import { useToast, Alert } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { DocsLayout, Section } from './DocsLayout';
import { useState } from 'react';

export default function ToastPage() {
  const { show } = useToast();
  const [alerts, setAlerts] = useState({ success: true, error: true, warning: true, info: true });

  return (
    <DocsLayout title="Toast & Alerts" description="Toast notifications and alert banners in all 4 semantic types.">

      <Section title="Toast Notifications" description="Click each button to trigger a toast in the bottom-right corner.">
        <div className="flex flex-wrap gap-3">
          <Button variant="success" onClick={() => show({ type: 'success', title: 'Saved Successfully!', message: 'CN #HT-2848 has been created and saved.' })}>
            Success Toast
          </Button>
          <Button variant="danger" onClick={() => show({ type: 'error', title: 'Save Failed', message: 'Network error: Unable to connect to server.' })}>
            Error Toast
          </Button>
          <Button variant="warning" onClick={() => show({ type: 'warning', title: 'Low Stock Warning', message: 'Item "Box 40x30x20" stock is below minimum level.' })}>
            Warning Toast
          </Button>
          <Button variant="secondary" onClick={() => show({ type: 'info', title: 'New CN Assigned', message: 'CN #HT-2847 has been assigned to your DRS.' })}>
            Info Toast
          </Button>
        </div>
      </Section>

      <Section title="With Action Button" description="Toast with an actionable button (e.g., Undo).">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => show({
            type: 'success',
            title: 'CN Deleted',
            message: 'CN #HT-2842 has been deleted.',
            action: { label: 'Undo', onClick: () => show({ type: 'info', title: 'Restored!', message: 'CN #HT-2842 has been restored.' }) },
          })}>
            Delete with Undo
          </Button>
          <Button variant="secondary" onClick={() => show({
            type: 'warning',
            title: 'Unsaved Changes',
            message: 'You have unsaved changes.',
            action: { label: 'Save Now', onClick: () => show({ type: 'success', title: 'Saved!' }) },
            duration: 8000,
          })}>
            Unsaved Changes
          </Button>
        </div>
      </Section>

      <Section title="Alert Banners" description="Full-width, dismissible alert banners for page-level messages.">
        <div className="space-y-3">
          {alerts.success && (
            <Alert type="success" title="Bulk Import Complete" message="20 consignment notes have been imported successfully." onDismiss={() => setAlerts(p => ({ ...p, success: false }))} />
          )}
          {alerts.error && (
            <Alert type="error" title="Sync Failed" message="Failed to sync data with remote server. Last successful sync: 2 hours ago." onDismiss={() => setAlerts(p => ({ ...p, error: false }))} />
          )}
          {alerts.warning && (
            <Alert type="warning" title="Session Expiring" message="Your session will expire in 10 minutes. Please save your work." onDismiss={() => setAlerts(p => ({ ...p, warning: false }))} />
          )}
          {alerts.info && (
            <Alert type="info" title="System Maintenance" message="Scheduled maintenance on Sunday 23 Mar 2026 from 2:00 AM to 4:00 AM IST." onDismiss={() => setAlerts(p => ({ ...p, info: false }))} />
          )}
          {!Object.values(alerts).some(Boolean) && (
            <div className="text-center py-4">
              <p className="text-sm text-slate-400">All dismissed. <button onClick={() => setAlerts({ success:true, error:true, warning:true, info:true })} className="text-primary-600 hover:underline">Reset</button></p>
            </div>
          )}
        </div>
      </Section>

      <Section title="Inline Form Alerts" description="Compact alerts inside forms for field-level or section-level messages.">
        <div className="max-w-lg space-y-3">
          <Alert type="error" title="3 validation errors" message="Please fix the highlighted fields before saving." />
          <Alert type="warning" message="This party already has an outstanding balance of ₹1,24,500. Proceeding may affect credit limit." />
          <Alert type="info" message="E-way Bill is required for shipments above ₹50,000 value." />
          <Alert type="success" message="Party details fetched successfully from GSTIN registry." />
        </div>
      </Section>

    </DocsLayout>
  );
}
