import { useState } from 'react';
import {
  Building2, User, FileText, Settings2, IndianRupee,
  Save, X, Printer, Users, MapPin, Phone, Mail, CreditCard,
  ShieldCheck, CheckSquare
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { FormSection } from '../../components/forms/FormSection';
import { DocumentRow } from '../../components/ui/FileUpload';
import { ConfirmModal } from '../../components/ui/Modal';

const accountTypes = ['Customer Account', 'Vendor Account', 'Both'];
const accountGroups = ['Sundary Debtors', 'Sundary Creditors', 'Cash', 'Bank', 'Others'];
const businessTypes = ['Proprietorship', 'Partnership', 'Private Limited', 'Public Limited', 'LLP', 'Trust', 'Government', 'Other'];
const kamOptions = ['Rahul Sharma', 'Priya Mehta', 'Suresh Kumar', 'Anjali Singh', 'Dnyanshwar Late'];
const priceListOptions = ['Standard', 'Premium', 'VIP', 'Discounted'];

function Checkbox({ label, checked, onChange, description }) {
  return (
    <label className="flex items-start gap-2 cursor-pointer group py-1">
      <div
        className={`mt-0.5 w-3.5 h-3.5 rounded border flex-shrink-0 flex items-center justify-center transition-colors ${checked ? 'bg-primary-600 border-primary-600' : 'border-slate-300 group-hover:border-primary-400'}`}
        onClick={onChange}
      >
        {checked && (
          <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
      <div>
        <span className="text-xs text-slate-700">{label}</span>
        {description && <p className="text-[10px] text-slate-400 mt-0.5">{description}</p>}
      </div>
    </label>
  );
}

export default function CustomerAccountForm({ open, onClose, editData, onSave }) {
  const isEdit = !!editData;
  const [cancelOpen, setCancelOpen] = useState(false);

  const [form, setForm] = useState({
    // Business
    name: '', businessType: '', businessAddress: '',
    pincode: '', city: '', state: '',
    mobileNo: '', landLine: '', email: '',
    businessPan: '', gstNumber: '',
    kam: '', priceList: '', googleMapLocation: '',
    ifscCode: '', accountNumber: '',
    // Proprietor
    proprietorName: '', residentialAddress: '',
    propPincode: '', propCity: '', propState: '',
    propMobile: '', propLandLine: '',
    aadharNumber: '', panNumber: '',
    accountType: 'Customer Account', narration: '',
    // Accounting
    transactionRef: true,
    openingBalance: '0', openingBalanceType: 'Db',
    creditPeriod: '30', creditLimit: '',
    gracePeriod: '30', accountGroup: 'Sundary Debtors',
  });

  const [controls, setControls] = useState({
    tbb: false, verified: false, documentVerified: false,
    lock: false, mobileVerified: false, emailVerified: false,
    aadharVerified: false, panVerified: false,
    gstVerified: false, bankVerified: false, kycComplete: false,
  });

  const [docs, setDocs] = useState({
    aadhar: 'pending', pan: 'pending', proprietorPhoto: 'pending',
    visitingCard: 'pending', shopAct: 'pending', gstCert: 'pending',
    officeBoardPhoto: 'pending', msme: 'pending',
    selfDeclaration: 'pending', otherDoc2: 'pending', otherDoc1: 'pending',
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const setCtrl = (k) => setControls(p => ({ ...p, [k]: !p[k] }));
  const setDoc = (k, status) => setDocs(p => ({ ...p, [k]: status }));

  return (
    <>
      <Modal
        open={open}
        onClose={() => setCancelOpen(true)}
        title={isEdit ? `Edit Customer Account — ${editData?.name}` : 'Add Customer Account'}
        size="2xl"
        closeOnBackdrop={false}
        footer={
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" icon={<Users size={14} />}>Consignee</Button>
            <Button size="sm" variant="ghost" icon={<Printer size={14} />}>Reference</Button>
            <div className="flex-1" />
            <Button icon={<Save size={14} />} size="sm" onClick={onSave}>Save</Button>
            <Button size="sm" onClick={onSave}>Save & Close</Button>
            <Button size="sm" variant="secondary" onClick={() => setCancelOpen(true)} icon={<X size={14} />}>Cancel</Button>
          </div>
        }
        noPadding
      >
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:divide-x divide-slate-200">

            {/* ── Column 1: Business Details ── */}
            <div className="flex flex-col gap-0">
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2 lg:rounded-tl-lg">
                <Building2 size={13} className="text-primary-600" />
                <span className="text-xs font-semibold text-slate-700">Business Details</span>
              </div>
              <div className="p-3 flex flex-col gap-2 flex-1">
                <Input label="Business Name" placeholder="Full registered name" value={form.name} onChange={e => set('name', e.target.value)} size="xs" required />
                <Select label="Business Type" options={businessTypes} value={form.businessType} onChange={v => set('businessType', v)} placeholder="Select type..." size="xs" />
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600">Business Address</label>
                  <textarea
                    rows={2}
                    value={form.businessAddress}
                    onChange={e => set('businessAddress', e.target.value)}
                    placeholder="Street address, area..."
                    className="w-full text-xs px-2 py-1.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input label="Pincode" placeholder="400001" value={form.pincode} onChange={e => set('pincode', e.target.value)} size="xs" />
                  <Input label="City" placeholder="City" value={form.city} onChange={e => set('city', e.target.value)} size="xs" />
                  <Input label="State" placeholder="State" value={form.state} onChange={e => set('state', e.target.value)} size="xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Mobile No" placeholder="+91 XXXXX XXXXX" value={form.mobileNo} onChange={e => set('mobileNo', e.target.value)} size="xs" />
                  <Input label="Land Line" placeholder="022-XXXXXXXX" value={form.landLine} onChange={e => set('landLine', e.target.value)} size="xs" />
                </div>
                <Input label="Email" type="email" placeholder="contact@company.com" value={form.email} onChange={e => set('email', e.target.value)} size="xs" />
                <Input label="Business PAN" placeholder="AAABB1234C" value={form.businessPan} onChange={e => set('businessPan', e.target.value)} size="xs" />
                <Input label="GST Number" placeholder="27AAAAA0000A1Z5" value={form.gstNumber} onChange={e => set('gstNumber', e.target.value)} size="xs" />
                <Select label="Key Account Manager" options={kamOptions} value={form.kam} onChange={v => set('kam', v)} placeholder="Select KAM..." size="xs" />
                <Select label="Price List" options={priceListOptions} value={form.priceList} onChange={v => set('priceList', v)} placeholder="Select..." size="xs" />
                <Input label="Google Map Location" placeholder="Paste Google Maps link..." value={form.googleMapLocation} onChange={e => set('googleMapLocation', e.target.value)} size="xs" />

                <div className="border-t border-slate-100 pt-2 mt-1">
                  <p className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
                    <CreditCard size={11} className="text-slate-400" /> Bank Details
                  </p>
                  <div className="flex flex-col gap-2">
                    <Input label="IFSC Code" placeholder="HDFC0001234" value={form.ifscCode} onChange={e => set('ifscCode', e.target.value)} size="xs" />
                    <Input label="Account Number" placeholder="XXXX XXXX XXXX" value={form.accountNumber} onChange={e => set('accountNumber', e.target.value)} size="xs" />
                  </div>
                </div>
              </div>
            </div>

            {/* ── Column 2: Proprietor Details + Accounting ── */}
            <div className="flex flex-col gap-0 border-t lg:border-t-0 border-slate-200">
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
                <User size={13} className="text-primary-600" />
                <span className="text-xs font-semibold text-slate-700">Proprietor / Contact Details</span>
              </div>
              <div className="p-3 flex flex-col gap-2">
                <Input label="Proprietor Name (As Per Aadhar)" placeholder="Full name as on Aadhar" value={form.proprietorName} onChange={e => set('proprietorName', e.target.value)} size="xs" />
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600">Residential Address</label>
                  <textarea
                    rows={2}
                    value={form.residentialAddress}
                    onChange={e => set('residentialAddress', e.target.value)}
                    placeholder="Residential address..."
                    className="w-full text-xs px-2 py-1.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <Input label="Pincode" placeholder="400001" value={form.propPincode} onChange={e => set('propPincode', e.target.value)} size="xs" />
                  <Input label="City" placeholder="City" value={form.propCity} onChange={e => set('propCity', e.target.value)} size="xs" />
                  <Input label="State" placeholder="State" value={form.propState} onChange={e => set('propState', e.target.value)} size="xs" />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input label="Mobile Number" placeholder="+91 XXXXX XXXXX" value={form.propMobile} onChange={e => set('propMobile', e.target.value)} size="xs" />
                  <Input label="Land Line" placeholder="022-XXXXXXXX" value={form.propLandLine} onChange={e => set('propLandLine', e.target.value)} size="xs" />
                </div>
                <Input label="Aadhar Number" placeholder="XXXX XXXX XXXX" value={form.aadharNumber} onChange={e => set('aadharNumber', e.target.value)} size="xs" />
                <Input label="PAN Number" placeholder="AAAAA0000A" value={form.panNumber} onChange={e => set('panNumber', e.target.value)} size="xs" />
                <Select label="Account Type" options={accountTypes} value={form.accountType} onChange={v => set('accountType', v)} size="xs" />
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-slate-600">Narration</label>
                  <textarea
                    rows={2}
                    value={form.narration}
                    onChange={e => set('narration', e.target.value)}
                    placeholder="Additional notes..."
                    className="w-full text-xs px-2 py-1.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
                  />
                </div>
              </div>

              {/* Accounting Details */}
              <div className="border-t border-slate-200 bg-slate-50">
                <div className="px-4 py-2.5 flex items-center gap-2 border-b border-slate-200">
                  <IndianRupee size={13} className="text-primary-600" />
                  <span className="text-xs font-semibold text-slate-700">Accounting Details</span>
                </div>
                <div className="p-3 flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div
                      className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${form.transactionRef ? 'bg-primary-600 border-primary-600' : 'border-slate-300'}`}
                      onClick={() => set('transactionRef', !form.transactionRef)}
                    >
                      {form.transactionRef && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12">
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span className="text-xs text-slate-700">Transaction Reference</span>
                  </label>
                  <div className="flex items-end gap-2">
                    <Input label="Opening Balance (₹)" type="number" placeholder="0" value={form.openingBalance} onChange={e => set('openingBalance', e.target.value)} size="xs" className="flex-1" />
                    <Select options={['Dr', 'Db', 'Cr']} value={form.openingBalanceType} onChange={v => set('openingBalanceType', v)} size="xs" className="w-16" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input label="Credit Period (days)" type="number" placeholder="30" value={form.creditPeriod} onChange={e => set('creditPeriod', e.target.value)} size="xs" />
                    <Input label="Credit Limit (₹)" type="number" placeholder="0" value={form.creditLimit} onChange={e => set('creditLimit', e.target.value)} size="xs" />
                  </div>
                  <Input label="Grace Period (days)" type="number" placeholder="30" value={form.gracePeriod} onChange={e => set('gracePeriod', e.target.value)} size="xs" />
                  <Select label="Account Group" options={accountGroups} value={form.accountGroup} onChange={v => set('accountGroup', v)} size="xs" required />
                </div>
              </div>
            </div>

            {/* ── Column 3: Documents + Controls ── */}
            <div className="flex flex-col gap-0 border-t lg:border-t-0 border-slate-200">
              {/* Documents */}
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
                <FileText size={13} className="text-primary-600" />
                <span className="text-xs font-semibold text-slate-700">Documents</span>
              </div>
              <div className="p-3">
                {[
                  { key: 'aadhar', label: 'Aadhar Card' },
                  { key: 'pan', label: 'PAN Card' },
                  { key: 'proprietorPhoto', label: 'Proprietor Photo' },
                  { key: 'visitingCard', label: 'Visiting Card' },
                  { key: 'shopAct', label: 'Shop Act Licence' },
                  { key: 'gstCert', label: 'GST Certificate' },
                  { key: 'officeBoardPhoto', label: 'Office Board Photo' },
                  { key: 'msme', label: 'MSME Certificate' },
                  { key: 'selfDeclaration', label: 'Self Declaration Video' },
                  { key: 'otherDoc2', label: 'Other Doc 2' },
                  { key: 'otherDoc1', label: 'Other Doc 1' },
                ].map(({ key, label }) => (
                  <DocumentRow
                    key={key}
                    label={label}
                    status={docs[key]}
                    onUpload={() => setDoc(key, 'uploaded')}
                    onRemove={() => setDoc(key, 'pending')}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="border-t border-slate-200 bg-slate-50">
                <div className="px-4 py-2.5 flex items-center gap-2 border-b border-slate-200">
                  <ShieldCheck size={13} className="text-primary-600" />
                  <span className="text-xs font-semibold text-slate-700">Verification & Controls</span>
                </div>
                <div className="p-3 grid grid-cols-2 gap-x-4 gap-y-0">
                  {[
                    { key: 'tbb', label: 'TBB' },
                    { key: 'verified', label: 'Verified' },
                    { key: 'documentVerified', label: 'Document Verified' },
                    { key: 'lock', label: 'Lock Account' },
                    { key: 'mobileVerified', label: 'Mobile Verified' },
                    { key: 'emailVerified', label: 'Email Verified' },
                    { key: 'aadharVerified', label: 'Aadhar Verified' },
                    { key: 'panVerified', label: 'Pan Verified' },
                    { key: 'gstVerified', label: 'GST Verified' },
                    { key: 'bankVerified', label: 'Bank Verified' },
                    { key: 'kycComplete', label: 'KYC Complete' },
                  ].map(({ key, label }) => (
                    <Checkbox
                      key={key}
                      label={label}
                      checked={controls[key]}
                      onChange={() => setCtrl(key)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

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
