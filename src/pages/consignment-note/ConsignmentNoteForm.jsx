import { useState } from 'react';
import {
  Plus, Trash2, Printer, Save, X, FileText, Package,
  Users, IndianRupee, Settings, Pencil, RefreshCw
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { MultiColumnSelect } from '../../components/ui/MultiColumnSelect';
import { FormSection } from '../../components/forms/FormSection';
import { DocumentRow } from '../../components/ui/FileUpload';
import { ConfirmModal } from '../../components/ui/Modal';
import { parties, cities, serviceTypes, freightTypes, packagingTypes } from '../../data/consignmentNotes';

const partyColumns = [
  { key: 'code', header: 'Code', width: 80 },
  { key: 'name', header: 'Party Name', width: 200 },
  { key: 'city', header: 'City', width: 100 },
  { key: 'gstin', header: 'GSTIN', width: 160 },
  { key: 'balance', header: 'Balance', width: 100 },
];

const emptyInvoice = () => ({
  id: Date.now() + Math.random(),
  date: '', number: '', ewayDate: '', ewayNo: '',
  ewayExpiry: '', asnNo: '', invoiceAmt: '',
});

const emptyItem = () => ({
  id: Date.now() + Math.random(),
  boxes: '', packaging: '', content: '', actualWtPerBox: '',
  dimL: '', dimW: '', dimH: '', dimUnit: 'CMS',
  cft: '0.00', cftRatio: '2', volWt: '0.00', actualWt: '0.00',
  minWt: '', chargeWt: '0.00', rate: '', freightOn: 'Total',
  freightAmt: '0.00', partName: '', partNo: '',
});

function recalcItem(item) {
  const boxes = parseFloat(item.boxes) || 0;
  const perBox = parseFloat(item.actualWtPerBox) || 0;
  const l = parseFloat(item.dimL) || 0;
  const w = parseFloat(item.dimW) || 0;
  const h = parseFloat(item.dimH) || 0;
  const ratio = parseFloat(item.cftRatio) || 2;
  const rate = parseFloat(item.rate) || 0;

  let cft = 0, volWt = 0;
  if (l && w && h) {
    cft = item.dimUnit === 'CMS'
      ? (l * w * h) / 28316.8
      : (l * w * h) / 1728;
    cft = Math.round(cft * 100) / 100;
    volWt = Math.round(cft * ratio * boxes * 100) / 100;
  }

  const actualWt = Math.round(boxes * perBox * 100) / 100;
  const chargeWt = Math.max(volWt, actualWt, parseFloat(item.minWt) || 0);
  let freightAmt = 0;
  if (item.freightOn === 'Total') freightAmt = rate;
  else if (item.freightOn === 'Per Box') freightAmt = rate * boxes;
  else if (item.freightOn === 'Per Kg') freightAmt = rate * chargeWt;

  return {
    ...item,
    cft: cft.toFixed(2),
    volWt: volWt.toFixed(2),
    actualWt: actualWt.toFixed(2),
    chargeWt: chargeWt.toFixed(2),
    freightAmt: freightAmt.toFixed(2),
  };
}

// ─── Add Invoice Modal ────────────────────────────────────────────────────────
function AddInvoiceModal({ open, onClose, editData, onSave }) {
  const [form, setForm] = useState(editData || emptyInvoice());
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSave = () => { onSave(form); onClose(); };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editData ? 'Edit Invoice' : 'Add Invoice / E-way Bill'}
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" onClick={onClose} icon={<X size={13} />}>Cancel</Button>
          <Button size="sm" onClick={handleSave} icon={<Save size={13} />}>Save</Button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Input label="Invoice Date" type="date" value={form.date} onChange={e => set('date', e.target.value)} size="sm" required />
        <Input label="Invoice Number" placeholder="INV-XXXX" value={form.number} onChange={e => set('number', e.target.value)} size="sm" required />
        <Input label="Invoice Amount (₹)" type="number" placeholder="0" value={form.invoiceAmt} onChange={e => set('invoiceAmt', e.target.value)} size="sm" prefix="₹" />
        <Input label="ASN No" placeholder="ASN-XXXX" value={form.asnNo} onChange={e => set('asnNo', e.target.value)} size="sm" />
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
          <FileText size={12} className="text-slate-400" /> E-way Bill Details
        </p>
        <div className="grid grid-cols-3 gap-3">
          <Input label="E-way Bill Date" type="date" value={form.ewayDate} onChange={e => set('ewayDate', e.target.value)} size="sm" />
          <div className="col-span-2">
            <Input
              label="E-way Bill Number"
              placeholder="EWB-XXXXXXXXXXXXXXX"
              value={form.ewayNo}
              onChange={e => set('ewayNo', e.target.value)}
              size="sm"
              iconRight={
                <button
                  type="button"
                  className="text-[10px] font-semibold text-primary-600 hover:text-primary-700 whitespace-nowrap pr-1"
                  title="Fetch EWB data from portal"
                >
                  Fetch EWB
                </button>
              }
            />
          </div>
          <Input label="E-way Expiry Date" type="date" value={form.ewayExpiry} onChange={e => set('ewayExpiry', e.target.value)} size="sm" />
        </div>
      </div>
    </Modal>
  );
}

// ─── Add Item Modal ───────────────────────────────────────────────────────────
function AddItemModal({ open, onClose, editData, onSave }) {
  const [form, setForm] = useState(() => editData || emptyItem());
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const recalc = () => setForm(p => recalcItem(p));

  const handleSave = () => { onSave(recalcItem(form)); onClose(); };

  const calc = recalcItem(form);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editData ? 'Edit Item / Package' : 'Add Item / Package'}
      size="lg"
      footer={
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" icon={<RefreshCw size={13} />} onClick={recalc}>Recalculate</Button>
          <div className="flex-1" />
          <Button size="sm" variant="secondary" onClick={onClose} icon={<X size={13} />}>Cancel</Button>
          <Button size="sm" onClick={handleSave} icon={<Save size={13} />}>Save & Close</Button>
        </div>
      }
    >
      <div className="grid grid-cols-3 gap-3">
        {/* Row 1 */}
        <Input label="No. of Boxes" type="number" placeholder="1" value={form.boxes} onChange={e => set('boxes', e.target.value)} size="sm" required />
        <Select label="Packaging Type" options={packagingTypes} value={form.packaging} onChange={v => set('packaging', v)} placeholder="Select..." size="sm" required />
        <Input label="Content / Description" placeholder="Describe contents" value={form.content} onChange={e => set('content', e.target.value)} size="sm" />

        {/* Row 2 */}
        <Input label="Actual Weight / Box (kg)" type="number" placeholder="0.0" value={form.actualWtPerBox} onChange={e => set('actualWtPerBox', e.target.value)} size="sm" />
        <Input label="Part Name" placeholder="Part name" value={form.partName} onChange={e => set('partName', e.target.value)} size="sm" />
        <Input label="Part No" placeholder="PN-XXXX" value={form.partNo} onChange={e => set('partNo', e.target.value)} size="sm" />
      </div>

      {/* Dimensions */}
      <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
        <p className="text-xs font-semibold text-slate-600 mb-2">Dimensions & Volume Weight</p>
        <div className="grid grid-cols-6 gap-2 items-end">
          <Input label="Length" type="number" placeholder="0" value={form.dimL} onChange={e => set('dimL', e.target.value)} size="sm" />
          <Input label="Width" type="number" placeholder="0" value={form.dimW} onChange={e => set('dimW', e.target.value)} size="sm" />
          <Input label="Height" type="number" placeholder="0" value={form.dimH} onChange={e => set('dimH', e.target.value)} size="sm" />
          <Select label="Unit" options={['CMS', 'INCH']} value={form.dimUnit} onChange={v => set('dimUnit', v)} size="sm" />
          <Input label="CFT Ratio" type="number" placeholder="2" value={form.cftRatio} onChange={e => set('cftRatio', e.target.value)} size="sm" />
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500">CFT (auto)</label>
            <div className="h-7 px-2.5 text-xs rounded-md border border-slate-200 bg-slate-100 text-slate-600 flex items-center">{calc.cft}</div>
          </div>
        </div>
      </div>

      {/* Weights & Freight */}
      <div className="mt-3 grid grid-cols-3 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-500">Vol. Weight (kg)</label>
          <div className="h-7 px-2.5 text-xs rounded-md border border-slate-200 bg-slate-100 text-slate-600 flex items-center">{calc.volWt}</div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-500">Actual Weight (kg)</label>
          <div className="h-7 px-2.5 text-xs rounded-md border border-slate-200 bg-slate-100 text-slate-600 flex items-center">{calc.actualWt}</div>
        </div>
        <Input label="Min. Weight (kg)" type="number" placeholder="0" value={form.minWt} onChange={e => set('minWt', e.target.value)} size="sm" />
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Charge Weight (kg)</label>
          <div className="h-7 px-2.5 text-xs rounded-md border border-primary-200 bg-primary-50 text-primary-700 font-semibold flex items-center">{calc.chargeWt}</div>
        </div>
        <Input label="Rate (₹)" type="number" placeholder="0" value={form.rate} onChange={e => set('rate', e.target.value)} size="sm" />
        <Select label="Freight On" options={['Total', 'Per Box', 'Per Kg']} value={form.freightOn} onChange={v => set('freightOn', v)} size="sm" />
        <div className="flex flex-col gap-1 col-span-3">
          <label className="text-xs font-medium text-slate-500">Freight Amount (₹)</label>
          <div className="h-7 px-2.5 text-xs rounded-md border border-slate-200 bg-slate-100 text-primary-700 font-bold flex items-center">₹ {calc.freightAmt}</div>
        </div>
      </div>
    </Modal>
  );
}

// ─── Main Form ────────────────────────────────────────────────────────────────
export default function ConsignmentNoteForm({ open, onClose, editData, onSave }) {
  const isEdit = !!editData;
  const [cancelOpen, setCancelOpen] = useState(false);

  // Invoice modal state
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [editInv, setEditInv] = useState(null);

  // Item modal state
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  // Main form state
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    serviceType: editData?.serviceType || '',
    freightType: editData?.freightType || '',
    deliveryType: '',
    fromCity: editData?.from || '',
    toCity: editData?.to || '',
    assignPickup: '',
    cnNo: editData?.cnNo || '',
    kam: '',
    grn: '',
    gi: '',
    consignor: null,
    consignee: null,
    billAccount: null,
    note: '',
    customerNote: '',
  });

  const [invoices, setInvoices] = useState([]);
  const [items, setItems] = useState([]);
  const [charges, setCharges] = useState({
    freight: '', docket: '', pickup: '', delivery: '',
    fov: '', fsc: '', holding: '', hamali: '', other: '',
  });
  const [docs, setDocs] = useState({
    approval: 'pending', material: 'pending', lrCopy: 'pending',
    pod: 'pending', other: 'pending',
  });

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setCharge = (k, v) => setCharges(p => ({ ...p, [k]: v }));
  const subtotal = Object.values(charges).reduce((s, v) => s + (parseFloat(v) || 0), 0);

  const selectedParty = (p) => parties.find(x => x.id === p?.id);

  // Invoice handlers
  const openAddInvoice = () => { setEditInv(null); setInvModalOpen(true); };
  const openEditInvoice = (inv) => { setEditInv(inv); setInvModalOpen(true); };
  const saveInvoice = (inv) => {
    setInvoices(p => editInv ? p.map(i => i.id === inv.id ? inv : i) : [...p, inv]);
  };
  const removeInvoice = (id) => setInvoices(p => p.filter(i => i.id !== id));

  // Item handlers
  const openAddItem = () => { setEditItem(null); setItemModalOpen(true); };
  const openEditItem = (item) => { setEditItem(item); setItemModalOpen(true); };
  const saveItem = (item) => {
    setItems(p => editItem ? p.map(i => i.id === item.id ? item : i) : [...p, item]);
  };
  const removeItem = (id) => setItems(p => p.filter(i => i.id !== id));

  return (
    <>
      <Modal
        open={open}
        onClose={() => setCancelOpen(true)}
        title={isEdit ? `Edit Consignment Note — ${editData.cnNo}` : 'Add Consignment Note (LR)'}
        size="2xl"
        closeOnBackdrop={false}
        headerExtra={
          <div className="flex items-center gap-2">
            <select className="text-xs px-2 py-1 rounded bg-slate-700 text-white border border-slate-600 focus:outline-none">
              <option>Mumbai HO</option>
              <option>Delhi Branch</option>
              <option>Pune Branch</option>
            </select>
            <Button size="sm" variant="ghost" iconOnly icon={<Settings size={14} />} title="Settings" className="text-slate-300 hover:text-white" />
          </div>
        }
        footer={
          <div className="flex items-center gap-2">
            <Button icon={<Printer size={14} />} size="sm" variant="secondary">Save & Print</Button>
            <Button size="sm" variant="danger-outline">Cancel LR</Button>
            <div className="flex-1" />
            <Button icon={<Save size={14} />} size="sm" onClick={onSave}>Save</Button>
            <Button size="sm" onClick={onSave}>Save & Close</Button>
            <Button size="sm" variant="secondary" onClick={() => setCancelOpen(true)} icon={<X size={14} />}>Cancel</Button>
          </div>
        }
        noPadding
      >
        <div className="flex flex-col gap-0">

          {/* ── Section 1: CN Details (not collapsible) ── */}
          <FormSection title="CN Details" icon={<FileText size={14} />} collapsible={false}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-2">
              <Input label="Date" type="date" value={form.date} onChange={e => setField('date', e.target.value)} required size="xs" />
              <Select label="Service Type" options={serviceTypes} value={form.serviceType} onChange={v => setField('serviceType', v)} placeholder="Select..." size="xs" required />
              <Select label="Freight Type" options={freightTypes} value={form.freightType} onChange={v => setField('freightType', v)} placeholder="Select..." size="xs" required />
              <Select label="Delivery Type" options={['Normal', 'Express', 'Same Day', 'Next Day']} value={form.deliveryType} onChange={v => setField('deliveryType', v)} placeholder="Select..." size="xs" />
              <Select label="From City" options={cities} value={form.fromCity} onChange={v => setField('fromCity', v)} placeholder="Select city..." size="xs" required />
              <Select label="To City" options={cities} value={form.toCity} onChange={v => setField('toCity', v)} placeholder="Select city..." size="xs" required />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <Select label="Assign Pickup" options={['Rider 1 - Rahul', 'Rider 2 - Suresh', 'Rider 3 - Priya']} value={form.assignPickup} onChange={v => setField('assignPickup', v)} placeholder="Select rider..." size="xs" />
              <Input label="CN No" placeholder="Auto / Manual" value={form.cnNo} onChange={e => setField('cnNo', e.target.value)} size="xs" />
              <Input label="KAM" placeholder="Key Account Mgr" value={form.kam} onChange={e => setField('kam', e.target.value)} size="xs" />
              <Input label="GRN No" placeholder="GRN-0001" value={form.grn} onChange={e => setField('grn', e.target.value)} size="xs" />
              <Input label="GI No" placeholder="GI-0001" value={form.gi} onChange={e => setField('gi', e.target.value)} size="xs" />
            </div>
          </FormSection>

          {/* ── Section 2: Party Details (not collapsible) ── */}
          <FormSection title="Party Details" icon={<Users size={14} />} collapsible={false}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { key: 'consignor', label: 'Consignor' },
                { key: 'consignee', label: 'Consignee' },
                { key: 'billAccount', label: 'Bill Account' },
              ].map(({ key, label }) => {
                const sel = selectedParty(form[key]);
                return (
                  <div key={key} className="border border-slate-200 rounded-lg p-2.5 space-y-2">
                    <MultiColumnSelect
                      label={label}
                      columns={partyColumns}
                      data={parties}
                      value={form[key]?.id}
                      onChange={(row) => setField(key, row)}
                      placeholder={`Select ${label.toLowerCase()}...`}
                      displayKey="name"
                      required
                      size="xs"
                    />
                    {sel ? (
                      <div className="space-y-1 pt-1.5 border-t border-slate-100">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">GSTIN</span>
                          <span className="text-slate-700 font-mono text-[10px]">{sel.gstin}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">City</span>
                          <span className="text-slate-700">{sel.city}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-400">Balance</span>
                          <span className="text-emerald-700 font-medium">{sel.balance}</span>
                        </div>
                        <Input placeholder="Contact person" size="xs" className="mt-1" />
                      </div>
                    ) : (
                      <div className="h-12 flex items-center justify-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-md">
                        Select a party to see details
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </FormSection>

          {/* ── Section 3: Invoice & E-way Bill ── */}
          <FormSection
            title="Invoice & E-way Bill Details"
            icon={<FileText size={14} />}
            headerRight={
              <Button size="xs" variant="outline" icon={<Plus size={11} />} onClick={openAddInvoice}>
                Add Invoice
              </Button>
            }
          >
            {invoices.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6 text-slate-400">
                <FileText size={24} className="text-slate-300" />
                <p className="text-xs">No invoices added yet.</p>
                <Button size="xs" variant="outline" icon={<Plus size={11} />} onClick={openAddInvoice}>Add Invoice</Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-2 py-2 text-left font-semibold text-slate-500 w-6">#</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Invoice Date</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Invoice No</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Amount</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">E-way Date</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">E-way No</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Expiry</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">ASN No</th>
                      <th className="px-2 py-2 w-16" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv, idx) => (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="px-2 py-2 text-slate-400">{idx + 1}</td>
                        <td className="px-2 py-2 text-slate-700">{inv.date || '—'}</td>
                        <td className="px-2 py-2 font-medium text-slate-800">{inv.number || '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{inv.invoiceAmt ? `₹${inv.invoiceAmt}` : '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{inv.ewayDate || '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{inv.ewayNo || '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{inv.ewayExpiry || '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{inv.asnNo || '—'}</td>
                        <td className="px-2 py-2">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditInvoice(inv)} className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600">
                              <Pencil size={11} />
                            </button>
                            <button onClick={() => removeInvoice(inv.id)} className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:bg-red-100 hover:text-red-500">
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </FormSection>

          {/* ── Section 4: Items / Packages ── */}
          <FormSection
            title="Items / Packages"
            icon={<Package size={14} />}
            headerRight={
              <Button size="xs" variant="outline" icon={<Plus size={11} />} onClick={openAddItem}>
                Add Item
              </Button>
            }
          >
            {items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6 text-slate-400">
                <Package size={24} className="text-slate-300" />
                <p className="text-xs">No items added yet.</p>
                <Button size="xs" variant="outline" icon={<Plus size={11} />} onClick={openAddItem}>Add Item</Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-2 py-2 text-left font-semibold text-slate-500 w-6">#</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Boxes</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Packaging</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Part Name</th>
                      <th className="px-2 py-2 text-left font-semibold text-slate-500">Part No</th>
                      <th className="px-2 py-2 text-right font-semibold text-slate-500">Vol Wt</th>
                      <th className="px-2 py-2 text-right font-semibold text-slate-500">Actual Wt</th>
                      <th className="px-2 py-2 text-right font-semibold text-slate-500">Charge Wt</th>
                      <th className="px-2 py-2 text-right font-semibold text-slate-500">Freight</th>
                      <th className="px-2 py-2 w-16" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-2 py-2 text-slate-400">{idx + 1}</td>
                        <td className="px-2 py-2 font-medium text-slate-800">{item.boxes || '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{item.packaging || '—'}</td>
                        <td className="px-2 py-2 text-slate-700">{item.partName || '—'}</td>
                        <td className="px-2 py-2 text-slate-500">{item.partNo || '—'}</td>
                        <td className="px-2 py-2 text-right text-slate-700">{item.volWt} kg</td>
                        <td className="px-2 py-2 text-right text-slate-700">{item.actualWt} kg</td>
                        <td className="px-2 py-2 text-right font-semibold text-primary-700">{item.chargeWt} kg</td>
                        <td className="px-2 py-2 text-right text-emerald-700 font-medium">₹{item.freightAmt}</td>
                        <td className="px-2 py-2">
                          <div className="flex items-center gap-1">
                            <button onClick={() => openEditItem(item)} className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:bg-amber-100 hover:text-amber-600">
                              <Pencil size={11} />
                            </button>
                            <button onClick={() => removeItem(item.id)} className="w-5 h-5 rounded flex items-center justify-center text-slate-400 hover:bg-red-100 hover:text-red-500">
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {items.length > 1 && (
                    <tfoot>
                      <tr className="bg-slate-50 border-t border-slate-200 font-semibold">
                        <td className="px-2 py-2 text-xs text-slate-500" colSpan={2}>
                          Total: {items.reduce((s, i) => s + (parseInt(i.boxes) || 0), 0)} boxes
                        </td>
                        <td colSpan={3} />
                        <td className="px-2 py-2 text-xs text-right text-slate-700">
                          {items.reduce((s, i) => s + (parseFloat(i.volWt) || 0), 0).toFixed(2)} kg
                        </td>
                        <td className="px-2 py-2 text-xs text-right text-slate-700">
                          {items.reduce((s, i) => s + (parseFloat(i.actualWt) || 0), 0).toFixed(2)} kg
                        </td>
                        <td className="px-2 py-2 text-xs text-right text-primary-700">
                          {items.reduce((s, i) => s + (parseFloat(i.chargeWt) || 0), 0).toFixed(2)} kg
                        </td>
                        <td className="px-2 py-2 text-xs text-right text-emerald-700">
                          ₹{items.reduce((s, i) => s + (parseFloat(i.freightAmt) || 0), 0).toFixed(2)}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </FormSection>

          {/* ── Section 5: Notes + Documents + Charges ── */}
          <FormSection title="Notes, Documents & Charges" icon={<IndianRupee size={14} />} collapsible={false}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Notes */}
              <div className="space-y-2">
                <Textarea label="Internal Note" placeholder="Internal notes for operations team..." rows={2} value={form.note} onChange={e => setField('note', e.target.value)} />
                <Textarea label="Customer Note" placeholder="Note to be printed on LR / delivery challan..." rows={2} value={form.customerNote} onChange={e => setField('customerNote', e.target.value)} />
              </div>

              {/* Documents */}
              <div className="border border-slate-200 rounded-lg p-2.5">
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Documents</p>
                <DocumentRow label="Request / Approval Form" status={docs.approval}
                  onUpload={() => setDocs(p => ({ ...p, approval: 'uploaded' }))}
                  onRemove={() => setDocs(p => ({ ...p, approval: 'pending' }))} />
                <DocumentRow label="Material Document" status={docs.material}
                  onUpload={() => setDocs(p => ({ ...p, material: 'uploaded' }))}
                  onRemove={() => setDocs(p => ({ ...p, material: 'pending' }))} />
                <DocumentRow label="LR Copy" status={docs.lrCopy}
                  onUpload={() => setDocs(p => ({ ...p, lrCopy: 'uploaded' }))}
                  onRemove={() => setDocs(p => ({ ...p, lrCopy: 'pending' }))} />
                <DocumentRow label="POD (Proof of Delivery)" status={docs.pod}
                  onUpload={() => setDocs(p => ({ ...p, pod: 'uploaded' }))}
                  onRemove={() => setDocs(p => ({ ...p, pod: 'pending' }))} />
                <DocumentRow label="Other Documents" status={docs.other}
                  onUpload={() => setDocs(p => ({ ...p, other: 'uploaded' }))}
                  onRemove={() => setDocs(p => ({ ...p, other: 'pending' }))} />
              </div>

              {/* Freight Charges */}
              <div className="border border-slate-200 rounded-lg p-2.5">
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Freight Charges</p>
                <div className="space-y-1.5">
                  {[
                    { key: 'freight', label: 'Freight Amount' },
                    { key: 'docket', label: 'Docket Charge' },
                    { key: 'pickup', label: 'Pickup Charge' },
                    { key: 'delivery', label: 'Delivery Charge' },
                    { key: 'fov', label: 'FOV %', suffix: '%' },
                    { key: 'fsc', label: 'FSC %', suffix: '%' },
                    { key: 'holding', label: 'Holding' },
                    { key: 'hamali', label: 'Hamali' },
                    { key: 'other', label: 'Other' },
                  ].map(f => (
                    <div key={f.key} className="flex items-center justify-between gap-2">
                      <label className="text-xs text-slate-500 flex-shrink-0 w-24">{f.label}</label>
                      <div className="relative flex-1">
                        {!f.suffix && <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">₹</span>}
                        <input
                          type="number"
                          value={charges[f.key]}
                          onChange={e => setCharge(f.key, e.target.value)}
                          placeholder="0"
                          className={`w-full h-6 ${f.suffix ? 'pr-5 pl-2' : 'pl-5 pr-2'} text-xs border border-slate-300 rounded focus:border-primary-500 outline-none text-right bg-white`}
                        />
                        {f.suffix && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">{f.suffix}</span>}
                      </div>
                    </div>
                  ))}
                  <div className="border-t border-slate-200 pt-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Sub Total</span>
                    <span className="text-sm font-bold text-primary-700">₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            </div>
          </FormSection>

          {/* Reference bar */}
          <div className="bg-slate-50 border-t border-slate-200 px-3 py-2.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[['PRS No', 'PRS-XXXX'], ['Memo No', 'MEMO-XXXX'], ['DRS No', 'DRS-XXXX'], ['Bill No', 'BILL-XXXX']].map(([l, p]) => (
                <Input key={l} label={l} placeholder={p} size="xs" />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Add / Edit Invoice Modal */}
      <AddInvoiceModal
        open={invModalOpen}
        onClose={() => setInvModalOpen(false)}
        editData={editInv}
        onSave={saveInvoice}
      />

      {/* Add / Edit Item Modal */}
      <AddItemModal
        open={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        editData={editItem}
        onSave={saveItem}
      />

      {/* Cancel confirm */}
      <ConfirmModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => { setCancelOpen(false); onClose(); }}
        title="Discard Changes"
        message="Are you sure you want to close? Any unsaved changes will be lost."
        confirmLabel="Discard"
        confirmVariant="danger"
      />
    </>
  );
}
