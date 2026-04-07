import { useState } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';
import { Modal, ConfirmModal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Tabs } from '../components/ui/Tabs';
import { DataTable } from '../components/data-display/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import { ErpFormModalShowcase } from '../components/forms/ErpFormModalShowcase';
import { DocsLayout, Section } from './DocsLayout';

const partyRows = [
  { id: 'P001', code: 'CODE1', name: 'Reliance Industries', city: 'Mumbai', gstin: '27AAACA1234K1ZS', balance: '₹1.20L' },
  { id: 'P002', code: 'CODE2', name: 'Tata Motors', city: 'Pune', gstin: '27AAACB1234K1ZS', balance: '₹2.10L' },
  { id: 'P003', code: 'CODE3', name: 'Infosys Ltd', city: 'Bengaluru', gstin: '29AAACC1234K1ZS', balance: '₹3.40L' },
  { id: 'P004', code: 'CODE4', name: 'Wipro Tech', city: 'Hyderabad', gstin: '36AAACD1234K1ZS', balance: '₹1.85L' },
  { id: 'P005', code: 'CODE5', name: 'HCL Technologies', city: 'Noida', gstin: '09AAACE1234K1ZS', balance: '₹0.95L' },
  { id: 'P006', code: 'CODE6', name: 'Bajaj Auto', city: 'Pune', gstin: '27AAACF1234K1ZS', balance: '₹4.60L' },
  { id: 'P007', code: 'CODE7', name: 'Sun Pharma', city: 'Ahmedabad', gstin: '24AAACG1234K1ZS', balance: '₹2.75L' },
  { id: 'P008', code: 'CODE8', name: 'Larsen & Toubro', city: 'Mumbai', gstin: '27AAACH1234K1ZS', balance: '₹5.10L' },
];

export default function ModalsPage() {
  const [open, setOpen] = useState({});
  const toggle = (k) => setOpen(p => ({ ...p, [k]: !p[k] }));

  return (
    <DocsLayout title="Modals" description="All modal sizes and types used in the ERP. Click each button to see the modal.">

      <Section title="Sizes">
        <div className="flex flex-wrap gap-3">
          {['sm', 'md', 'lg', 'xl', '2xl', 'fullscreen'].map(size => (
            <Button key={size} variant="secondary" onClick={() => toggle(size)}>
              {size.toUpperCase()} Modal
            </Button>
          ))}
        </div>
        {['sm','md','lg','xl','2xl'].map(size => (
          <Modal key={size} open={!!open[size]} onClose={() => toggle(size)} title={`${size.toUpperCase()} Modal`} size={size}
            footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => toggle(size)}>Cancel</Button><Button>OK</Button></div>}
          >
            <p className="text-sm text-slate-600">This is a <strong>{size}</strong> modal. The content area scrolls independently. The header is always visible with a dark background.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Input label="First Name" placeholder="Enter first name" />
              <Input label="Last Name" placeholder="Enter last name" />
              <Input label="Email" type="email" placeholder="email@example.com" />
              <Input label="Phone" placeholder="+91 99999 99999" />
            </div>
          </Modal>
        ))}
        <Modal open={!!open.fullscreen} onClose={() => toggle('fullscreen')} title="Full Screen Modal — Add Consignment Note" size="fullscreen">
          <div className="text-sm text-slate-600">Full-screen modal content. See CN Form page for a complete example.</div>
        </Modal>
      </Section>

      <Section title="Confirm / Delete Dialog">
        <div className="flex flex-wrap gap-3">
          <Button variant="danger-outline" onClick={() => toggle('confirm-delete')}>Delete Confirm</Button>
          <Button variant="primary" onClick={() => toggle('confirm-submit')}>Submit Confirm</Button>
        </div>
        <ConfirmModal
          open={!!open['confirm-delete']}
          onClose={() => toggle('confirm-delete')}
          onConfirm={() => toggle('confirm-delete')}
          title="Delete Consignment Note"
          message="Are you sure you want to delete CN #HT-2847? This action cannot be undone and will remove all associated data."
          confirmLabel="Yes, Delete"
          confirmVariant="danger"
        />
        <ConfirmModal
          open={!!open['confirm-submit']}
          onClose={() => toggle('confirm-submit')}
          onConfirm={() => toggle('confirm-submit')}
          title="Submit for Approval"
          message="This will submit the document for manager approval. You won't be able to edit it until approved."
          confirmLabel="Submit"
          confirmVariant="primary"
        />
      </Section>

      <Section title="Form Modal (Add Party)">
        <Button onClick={() => toggle('form-modal')}>Add New Party</Button>
        <Modal
          open={!!open['form-modal']}
          onClose={() => toggle('form-modal')}
          title="Add New Party"
          subtitle="Fill in the details to create a new party record"
          size="lg"
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => toggle('form-modal')}>Cancel</Button>
              <Button>Save Party</Button>
            </div>
          }
        >
          <div className="grid grid-cols-2 gap-4">
            <Input label="Party Code" placeholder="REL001" required />
            <Input label="Party Name" placeholder="Reliance Industries Ltd" required />
            <Input label="GSTIN" placeholder="27AAACR5055K1ZS" />
            <Input label="PAN" placeholder="AAACR5055K" />
            <Input label="City" placeholder="Mumbai" />
            <Select label="State" options={['Maharashtra','Karnataka','Tamil Nadu','Delhi','Gujarat']} value={null} onChange={() => {}} placeholder="Select state..." />
            <Input label="Contact Person" placeholder="Mr. Ramesh" />
            <Input label="Mobile" placeholder="+91 99999 99999" />
            <Input label="Email" type="email" placeholder="accounts@reliance.com" className="col-span-2" />
          </div>
        </Modal>
      </Section>

      <Section title="Modal with Tabs (Details / Documents / History)">
        <Button onClick={() => toggle('tabs-modal')}>View CN Details</Button>
        <Modal
          open={!!open['tabs-modal']}
          onClose={() => toggle('tabs-modal')}
          title="CN #HT-2801 — Details"
          size="xl"
          footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => toggle('tabs-modal')}>Close</Button><Button>Edit</Button></div>}
          noPadding
        >
          <div className="p-5">
            <Tabs
              variant="underline"
              tabs={[
                {
                  id: 'details', label: 'CN Details',
                  content: (
                    <div className="grid grid-cols-3 gap-4 mt-2">
                      {[['CN No','HT-2801'],['Date','10 Mar 2026'],['Service','Door-to-Door'],['From','Mumbai'],['To','Delhi'],['Consignor','Reliance Industries Ltd'],['Consignee','Tata Consultancy Services'],['Boxes','12'],['Weight','245.5 kg'],['Freight','₹8,400'],['Pay Mode','Paid'],['Status','In Transit']].map(([l,v]) => (
                        <div key={l}><p className="text-[10px] text-slate-400 uppercase font-medium">{l}</p><p className="text-sm text-slate-800 font-medium mt-0.5">{v}</p></div>
                      ))}
                    </div>
                  )
                },
                {
                  id: 'docs', label: 'Documents', badge: 3,
                  content: (
                    <div className="space-y-2 mt-2">
                      {[['Request / Approval','uploaded'],['Material Document','uploaded'],['LR Copy','uploaded'],['POD','pending'],['Other','pending']].map(([l,s]) => (
                        <div key={l} className="flex items-center gap-3 py-2 border-b border-slate-100">
                          <span className="flex-1 text-sm text-slate-700">{l}</span>
                          <StatusBadge status={s === 'uploaded' ? 'Delivered' : 'Pending'} />
                          <Button size="xs" variant="secondary">{s === 'uploaded' ? 'View' : 'Upload'}</Button>
                        </div>
                      ))}
                    </div>
                  )
                },
                {
                  id: 'history', label: 'History',
                  content: (
                    <div className="space-y-3 mt-2">
                      {[
                        { action:'CN Created', user:'Viswa', time:'10 Mar 2026 09:12 AM'},
                        { action:'Assigned to PRS-1021', user:'Ravi', time:'10 Mar 2026 11:45 AM'},
                        { action:'Dispatched via DRS-522', user:'Kumar', time:'11 Mar 2026 08:00 AM'},
                        { action:'Status: In Transit', user:'System', time:'11 Mar 2026 10:30 AM'},
                      ].map((h,i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-2 h-2 rounded-full bg-primary-600 mt-1.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm text-slate-800 font-medium">{h.action}</p>
                            <p className="text-xs text-slate-400">{h.user} · {h.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                }
              ]}
            />
          </div>
        </Modal>
      </Section>

      <Section title="Large Modal with Embedded Table">
        <Button onClick={() => toggle('table-modal')}>Select Party from List</Button>
        <Modal
          open={!!open['table-modal']}
          onClose={() => toggle('table-modal')}
          title="Select Consignor Party"
          size="xl"
          noPadding
          footer={<div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => toggle('table-modal')}>Cancel</Button><Button>Select Party</Button></div>}
        >
          <div className="p-4">
            <DataTable
              columns={[
                { key: 'code', header: 'Code', width: 80 },
                { key: 'name', header: 'Party Name' },
                { key: 'city', header: 'City', width: 100 },
                { key: 'gstin', header: 'GSTIN', width: 160 },
                { key: 'balance', header: 'Balance', width: 100 },
              ]}
              data={partyRows}
              actions={false}
              onRowClick={() => { toggle('table-modal'); }}
            />
          </div>
        </Modal>
      </Section>

      <Section title="Result Modals (Success / Error)">
        <div className="flex gap-3">
          <Button variant="success" onClick={() => toggle('result-success')}>Show Success</Button>
          <Button variant="danger" onClick={() => toggle('result-error')}>Show Error</Button>
        </div>
        <Modal open={!!open['result-success']} onClose={() => toggle('result-success')} title="Success" size="sm"
          footer={<div className="flex justify-center"><Button onClick={() => toggle('result-success')}>Done</Button></div>}
        >
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle size={32} className="text-emerald-600" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-semibold text-slate-900">CN Saved Successfully!</h3>
              <p className="text-xs text-slate-500 mt-1">CN #HT-2848 has been created and assigned to PRS-1045.</p>
            </div>
          </div>
        </Modal>
        <Modal open={!!open['result-error']} onClose={() => toggle('result-error')} title="Error" size="sm"
          footer={<div className="flex justify-center"><Button variant="danger-outline" onClick={() => toggle('result-error')}>Close</Button></div>}
        >
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
              <XCircle size={32} className="text-red-600" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-semibold text-slate-900">Failed to Save</h3>
              <p className="text-xs text-slate-500 mt-1">Network error: Unable to reach the server. Please try again.</p>
            </div>
          </div>
        </Modal>
      </Section>

      <Section title="ERP Form Modals" description="Open realistic master-form examples styled like the ERP add/edit dialogs.">
        <ErpFormModalShowcase compact />
      </Section>

    </DocsLayout>
  );
}
