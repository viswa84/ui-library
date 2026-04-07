import { Building2, FileText, LayoutTemplate, Rows3 } from 'lucide-react';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { FormSection } from '../components/forms/FormSection';
import { ErpFormModalShowcase, ErpFormPageExamples } from '../components/forms/ErpFormModalShowcase';
import { DocsLayout, Section } from './DocsLayout';

export default function FormsPage() {
  return (
    <DocsLayout
      title="ERP Form Examples"
      description="Reference layouts for single-section forms, multi-section account forms, horizontal operations entry forms, document blocks, and modal-based master forms."
    >
      <Section
        title="Quick Patterns"
        description="Use these blocks as the base structure for simple vertical forms, inline horizontal rows, and compact master-entry sections."
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <FileText size={16} className="text-primary-600" />
              <p className="text-sm font-semibold text-slate-800">Single Section</p>
            </div>
            <div className="space-y-3">
              <Input label="Master Name" placeholder="Event Master" required />
              <Input label="Code" placeholder="EVT-001" />
              <Textarea label="Description" rows={3} placeholder="Short description..." />
              <Button size="sm">Save</Button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Rows3 size={16} className="text-primary-600" />
              <p className="text-sm font-semibold text-slate-800">Horizontal Form</p>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Warehouse', field: <Select options={['Pune-HO', 'North Hub']} value={null} onChange={() => {}} placeholder="Select..." /> },
                { label: 'Vehicle No', field: <Input placeholder="MH12AB1234" /> },
                { label: 'Driver Name', field: <Input placeholder="Nisha" /> },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <label className="w-28 flex-shrink-0 text-xs font-medium text-slate-600">{item.label}</label>
                  <div className="flex-1">{item.field}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-primary-200 bg-primary-50/70 p-4">
            <div className="mb-3 flex items-center gap-2">
              <LayoutTemplate size={16} className="text-primary-700" />
              <p className="text-sm font-semibold text-primary-700">Best Approach</p>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-primary-800/85">
              <li>Keep one common field API for all forms.</li>
              <li>Use section blocks to split long master forms.</li>
              <li>Use horizontal rows for operations entry screens.</li>
              <li>Use modal launchers for add/edit popup forms.</li>
            </ul>
          </div>
        </div>
      </Section>

      <Section
        title="Page-Level Form Layouts"
        description="Examples for vertical forms, horizontal operations forms, multi-column forms, and document sections on the page level."
      >
        <ErpFormPageExamples />
      </Section>

      <Section
        title="Multi-Section Form Shell"
        description="A sample account-style page with left, middle, and right sections to match longer ERP forms."
      >
        <div className="grid gap-4 xl:grid-cols-[1fr_1fr_0.9fr]">
          <FormSection title="Business Details" icon={<Building2 size={14} />} collapsible={false}>
            <div className="space-y-3">
              <Input label="Name" placeholder="Headtler ERP Logistics" required />
              <Select label="Business Type" options={['Private Limited', 'Proprietorship', 'Partnership']} value={null} onChange={() => {}} placeholder="Select..." />
              <Textarea label="Business Address" rows={3} placeholder="Enter business address..." />
              <Input label="GST Number" placeholder="27AAACX1023P1ZS" />
              <Input label="Email" type="email" placeholder="finance@headtler.com" />
            </div>
          </FormSection>

          <FormSection title="Response & Accounting" icon={<FileText size={14} />} collapsible={false}>
            <div className="space-y-3">
              <Select label="Account Manager" options={['Rahul Sharma', 'Priya Mehta', 'Kumar']} value={null} onChange={() => {}} placeholder="Select..." />
              <Select label="Customer Response" options={['Interested', 'Need Callback', 'Converted']} value={null} onChange={() => {}} placeholder="Select..." />
              <Textarea label="Feedback" rows={3} placeholder="Capture feedback..." />
              <Select label="Account Group" options={['Sundry Debtors', 'Sundry Creditors']} value={null} onChange={() => {}} placeholder="Select..." />
              <Input label="Credit Days" type="number" placeholder="30" />
            </div>
          </FormSection>

          <FormSection title="Control Panel" icon={<Rows3 size={14} />} collapsible={false}>
            <div className="space-y-2">
              {['Verified', 'Lock', 'GST Verified', 'KYC Complete', 'Auto Create User'].map((label) => (
                <label key={label} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700">
                  <span>{label}</span>
                  <input type="checkbox" className="h-4 w-4 accent-primary-600" />
                </label>
              ))}
            </div>
          </FormSection>
        </div>
      </Section>

      <Section
        title="Modal Form Examples"
        description="These buttons open ERP-style add/edit forms like the screenshots you shared: small master forms, account forms, vehicle forms, and warehouse inward forms."
      >
        <ErpFormModalShowcase />
      </Section>
    </DocsLayout>
  );
}
