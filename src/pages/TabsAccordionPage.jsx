import { FileText, Package, Truck, Users, BarChart2, Settings } from 'lucide-react';
import { Tabs, VerticalTabs } from '../components/ui/Tabs';
import { Accordion } from '../components/ui/Accordion';
import { DocsLayout, Section } from './DocsLayout';

const tabContent = (label) => (
  <div className="p-4 bg-slate-50 rounded-lg text-sm text-slate-600">
    Content for <strong>{label}</strong> tab. This is where the tab panel content would appear.
  </div>
);

export default function TabsAccordionPage() {
  return (
    <DocsLayout title="Tabs & Accordion" description="Three tab styles, vertical tabs, and accordion components.">

      <Section title="Underline Tabs (Default)" description="Classic underline indicator style.">
        <Tabs
          variant="underline"
          tabs={[
            { id: 'details', label: 'CN Details', content: tabContent('CN Details') },
            { id: 'invoices', label: 'Invoices', badge: 4, content: tabContent('Invoices') },
            { id: 'items', label: 'Items', badge: 12, content: tabContent('Items') },
            { id: 'documents', label: 'Documents', content: tabContent('Documents') },
            { id: 'history', label: 'History', content: tabContent('History') },
          ]}
        />
      </Section>

      <Section title="Pill / Button Tabs" description="Segmented pill style with active background.">
        <Tabs
          variant="pill"
          tabs={[
            { id: 'all', label: 'All', badge: 127, content: tabContent('All') },
            { id: 'transit', label: 'In Transit', badge: 48, content: tabContent('In Transit') },
            { id: 'delivered', label: 'Delivered', badge: 32, content: tabContent('Delivered') },
            { id: 'cancelled', label: 'Cancelled', badge: 8, content: tabContent('Cancelled') },
          ]}
        />
      </Section>

      <Section title="Card Tabs" description="Tabs that look like folder tabs.">
        <Tabs
          variant="card"
          tabs={[
            { id: 'basic', label: 'Basic Info', content: tabContent('Basic Info') },
            { id: 'billing', label: 'Billing', content: tabContent('Billing') },
            { id: 'contacts', label: 'Contacts', content: tabContent('Contacts') },
          ]}
        />
      </Section>

      <Section title="Tabs with Icons">
        <Tabs
          variant="underline"
          tabs={[
            { id: 'ops', label: 'Operations', icon: <Truck size={14} />, content: tabContent('Operations') },
            { id: 'inv', label: 'Inventory', icon: <Package size={14} />, content: tabContent('Inventory') },
            { id: 'billing', label: 'Billing', icon: <FileText size={14} />, badge: 3, content: tabContent('Billing') },
            { id: 'hr', label: 'HR', icon: <Users size={14} />, content: tabContent('HR') },
            { id: 'reports', label: 'Reports', icon: <BarChart2 size={14} />, content: tabContent('Reports') },
          ]}
        />
      </Section>

      <Section title="Vertical Tabs" description="Navigation tabs on the left side.">
        <VerticalTabs
          tabs={[
            { id: 'profile', label: 'Profile', icon: <Users size={14} />, content: (
              <div className="space-y-2 text-sm text-slate-600">
                <p><strong>Name:</strong> Viswa S</p>
                <p><strong>Role:</strong> Administrator</p>
                <p><strong>Branch:</strong> Mumbai HO</p>
              </div>
            )},
            { id: 'security', label: 'Security', icon: <Settings size={14} />, content: tabContent('Security Settings') },
            { id: 'notifications', label: 'Notifications', icon: <BarChart2 size={14} />, content: tabContent('Notification Preferences') },
            { id: 'preferences', label: 'Preferences', icon: <Settings size={14} />, content: tabContent('UI Preferences') },
          ]}
        />
      </Section>

      <Section title="Accordion (Single Open)" description="Click any item to expand; other items collapse.">
        <Accordion
          items={[
            {
              id: 'cn-details',
              title: 'CN Details',
              icon: <Truck size={14} />,
              badge: '12 fields',
              content: 'Consignment note details including date, service type, freight type, origin, destination, and consignor/consignee information.',
            },
            {
              id: 'invoice',
              title: 'Invoice & E-way Bill',
              icon: <FileText size={14} />,
              badge: '3 invoices',
              content: 'Invoice numbers, e-way bill numbers, expiry dates, and ASN numbers associated with this shipment.',
            },
            {
              id: 'items',
              title: 'Items & Weight',
              icon: <Package size={14} />,
              badge: '8 items',
              content: 'Packaging details, part names/numbers, actual weight, volumetric weight, and charge weight for billing purposes.',
            },
            {
              id: 'charges',
              title: 'Freight Charges',
              content: 'Breakdown of all charges: freight, docket, pickup, delivery, FOV, FSC, holding, hamali, and other surcharges.',
            },
          ]}
        />
      </Section>

      <Section title="Accordion (Multiple Open)" description="Multiple sections can be open simultaneously.">
        <Accordion
          multiple
          defaultOpen={['ops', 'billing']}
          items={[
            { id: 'ops', title: 'Operations Summary', content: '48 CNs booked today · 127 in transit · 32 delivered' },
            { id: 'billing', title: 'Billing Summary', badge: '₹4.2L', content: '42 invoices pending · ₹8.4L overdue · ₹2.1L collected today' },
            { id: 'fleet', title: 'Fleet Status', content: '24 active drivers · 18 vehicles on route · 3 vehicles in maintenance' },
          ]}
        />
      </Section>

    </DocsLayout>
  );
}
