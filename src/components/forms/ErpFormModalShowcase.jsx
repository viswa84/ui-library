import { useRef, useState } from 'react';
import {
  Building2, CalendarDays, CarFront, ClipboardList, FileText, Plus, Settings, ShieldCheck, UserRound,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Textarea } from '../ui/Input';
import { Select } from '../ui/Select';
import { Alert, useToast } from '../ui/Toast';
import { DocumentRow } from '../ui/FileUpload';
import { FormSection } from './FormSection';

const warehouseOptions = ['Pune-HO', 'North Hub', 'Delhi Branch'];
const businessTypes = ['Proprietorship', 'Partnership', 'Private Limited', 'Public Limited'];
const profileTypes = ['Customer', 'Vendor', 'Both'];
const accountManagers = ['Rahul Sharma', 'Priya Mehta', 'Viswa', 'Kumar'];
const responseOptions = ['Interested', 'Need Callback', 'Converted', 'On Hold'];
const accountGroups = ['Sundry Creditors', 'Sundry Debtors', 'Transport Charges', 'Misc Income'];
const vehicleTypes = ['Truck', 'Trailer', 'Mini Truck', 'Tempo'];
const vehicleWeightOptions = ['LCV', 'MCV', 'HCV'];
const financeCompanies = ['HDFC Bank', 'Mahindra Finance', 'Tata Capital'];
const taxRates = ['12%', '18%', '28%'];

function focusWithin(node) {
  const target = node?.querySelector('input:not([disabled]), textarea:not([disabled]), button:not([disabled])');
  target?.focus();
  target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function useMockForm(initialValues, requiredFields) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [alertMessage, setAlertMessage] = useState('');
  const fieldRefs = useRef({});

  const registerField = (name) => (node) => {
    fieldRefs.current[name] = node;
  };

  const setField = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setAlertMessage('');
  };

  const validate = () => {
    const nextErrors = {};

    Object.entries(requiredFields).forEach(([name, message]) => {
      const value = values[name];
      const missing = value === null || value === undefined || value === '';
      if (missing) nextErrors[name] = message;
    });

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstField = Object.keys(nextErrors)[0];
      setAlertMessage('Please fill all mandatory fields before saving.');
      requestAnimationFrame(() => focusWithin(fieldRefs.current[firstField]));
      return false;
    }

    setAlertMessage('');
    return true;
  };

  return {
    values,
    errors,
    alertMessage,
    registerField,
    setField,
    validate,
  };
}

function footer({ onSave, onSaveAndClose, onClose }) {
  return (
    <div className="flex items-center gap-2">
      <Button size="sm" onClick={onSave}>Save</Button>
      <Button size="sm" onClick={onSaveAndClose}>Save & Close</Button>
      <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
    </div>
  );
}

function FieldSlot({ name, form, children }) {
  return <div ref={form.registerField(name)}>{children}</div>;
}

function InlineField({ label, children, className = '' }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <label className="w-36 flex-shrink-0 text-xs font-medium text-slate-600">{label}</label>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function FormAlert({ message }) {
  if (!message) return null;
  return (
    <Alert
      type="error"
      title="Mandatory fields missing"
      message={message}
      className="mb-4"
    />
  );
}

function EventMasterForm({ form }) {
  return (
    <div className="space-y-3">
      <FormAlert message={form.alertMessage} />
      <div className="rounded-lg border border-slate-200">
        <div className="border-b border-slate-200 bg-slate-50 px-3 py-2">
          <p className="text-sm font-semibold text-slate-700">Event Details</p>
        </div>
        <div className="space-y-3 p-3">
          <FieldSlot name="event_name" form={form}>
            <Input
              label="Event Name"
              placeholder="Enter event name"
              required
              value={form.values.event_name}
              onChange={(event) => form.setField('event_name', event.target.value)}
              error={form.errors.event_name}
            />
          </FieldSlot>
          <Input label="Event Code" placeholder="EVT-001" />
          <Textarea label="Description" rows={3} placeholder="Enter short description..." />
        </div>
      </div>
    </div>
  );
}

function VehicleAccountForm({ form }) {
  return (
    <div className="space-y-4">
      <FormAlert message={form.alertMessage} />
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_0.9fr]">
        <FormSection title="Vehicle Details" icon={<CarFront size={14} />} collapsible={false}>
          <div className="space-y-3">
            <FieldSlot name="vehicle_no" form={form}>
              <Input
                label="Vehicle No."
                placeholder="MH12AB1234"
                required
                value={form.values.vehicle_no}
                onChange={(event) => form.setField('vehicle_no', event.target.value)}
                error={form.errors.vehicle_no}
              />
            </FieldSlot>
            <Input label="Vehicle Owner" placeholder="Rakesh Logistics" />
            <Select label="Vehicle Type" options={vehicleTypes} value={null} onChange={() => {}} placeholder="Select vehicle type..." />
            <Select label="Vehicle Weight Category" options={vehicleWeightOptions} value={null} onChange={() => {}} placeholder="Select weight..." />
            <Input label="Load Capacity (MT)" type="number" placeholder="16" />
            <Input label="Vehicle Company" placeholder="Tata Motors" />
            <Input label="Vehicle Make Model" placeholder="Signa 4225" />
            <Input label="Model Year / Month" placeholder="2025 / 03" />
            <Input label="Engine No" placeholder="ENG34902834" />
            <Input label="Chassis No" placeholder="CHS08923484" />
          </div>
        </FormSection>

        <FormSection title="Vehicle Compliance" icon={<ShieldCheck size={14} />} collapsible={false}>
          <div className="space-y-3">
            <Input label="Road Tax Doc No" placeholder="RT-22019" />
            <Input label="Road Tax Due Date" type="date" />
            <Input label="Permit Doc No" placeholder="PR-88310" />
            <Input label="Permit Due Date" type="date" />
            <Input label="PUCC Doc No" placeholder="PUC-18472" />
            <Input label="PUCC Due Date" type="date" />
            <Input label="Fitness Doc No" placeholder="FIT-00281" />
            <Input label="Fitness Due Date" type="date" />
            <Input label="Insurance Policy No" placeholder="INS-9920102" />
            <Input label="Insurance Due Date" type="date" />
            <Select label="Finance Company" options={financeCompanies} value={null} onChange={() => {}} placeholder="Select company..." />
            <Input label="Last Installment Paid Date" type="date" />
          </div>
        </FormSection>

        <FormSection title="Documents" icon={<FileText size={14} />} collapsible={false}>
          <div className="space-y-0.5">
            <FieldSlot name="rc_card" form={form}>
              <div className={form.errors.rc_card ? 'rounded-md border border-red-200 bg-red-50/50 px-2' : ''}>
                <DocumentRow
                  label="RC Card"
                  status={form.values.rc_card ? 'uploaded' : 'pending'}
                  onUpload={(event) => form.setField('rc_card', event.target.files?.[0]?.name || '')}
                  onRemove={() => form.setField('rc_card', '')}
                />
                {form.errors.rc_card && <p className="pb-2 text-[11px] text-red-500">{form.errors.rc_card}</p>}
              </div>
            </FieldSlot>
            {[
              'Permit',
              'PUC',
              'Fitness',
              'Insurance',
              'Vehicle Front Photo',
              'Vehicle Left Photo',
              'Vehicle Back Photo',
              'Vehicle Right Photo',
              'Vehicle Inside Photo',
              'Other Doc 1',
              'Other Doc 2',
            ].map((label, index) => (
              <DocumentRow key={label} label={label} status={index === 3 ? 'uploaded' : 'pending'} />
            ))}
          </div>
        </FormSection>
      </div>
    </div>
  );
}

function EmtAccountForm({ form }) {
  return (
    <div className="space-y-4">
      {/* <FormAlert message={form.alertMessage} /> */}
      <div className="grid gap-4 xl:grid-cols-[1.05fr_1.05fr_0.95fr]">
        <div className="space-y-4">
          <FormSection title="Business Details" icon={<Building2 size={14} />} collapsible={true}>
            <div className="space-y-3">
              <FieldSlot name="name" form={form}>
                <Input
                  label="Name"
                  placeholder="Madhu Test Account"
                  required
                  value={form.values.name}
                  onChange={(event) => form.setField('name', event.target.value)}
                  error={form.errors.name}
                />
              </FieldSlot>
              <Select label="Business Type" options={businessTypes} value={null} onChange={() => {}} placeholder="Select business type..." />
              <Textarea label="Business Address" rows={3} placeholder="Enter business address..." />
              <Input label="Pincode" placeholder="411045" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="City" placeholder="Pune" />
                <Input label="State" placeholder="Maharashtra" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FieldSlot name="mobile_no" form={form}>
                  <Input
                    label="Mobile No"
                    placeholder="+91 9898989898"
                    required
                    value={form.values.mobile_no}
                    onChange={(event) => form.setField('mobile_no', event.target.value)}
                    error={form.errors.mobile_no}
                  />
                </FieldSlot>
                <Input label="Land Line" placeholder="02045678910" />
              </div>
              <Input label="Business Mobile Number Two" placeholder="+91 9090909090" />
              <Input label="GST Number" placeholder="27AAACX1023P1ZS" />
              <Input label="Email" type="email" placeholder="accounts@company.com" />
              <Input label="Business PAN" placeholder="AAACX1023P" />
              <FieldSlot name="profile_type" form={form}>
                <Select
                  label="Profile Type"
                  options={profileTypes}
                  value={form.values.profile_type}
                  onChange={(value) => form.setField('profile_type', value)}
                  placeholder="Select profile..."
                  required
                  error={form.errors.profile_type}
                />
              </FieldSlot>
            </div>
          </FormSection>

          <FormSection title="Bank Details" icon={<FileText size={14} />} collapsible={false}>
            <div className="space-y-3">
              <Input label="IFSC Code" placeholder="HDFC0001234" />
              <Input label="Account Number" placeholder="01998290012344" />
            </div>
          </FormSection>

          <FormSection title="Account Details" icon={<ClipboardList size={14} />} collapsible={false}>
            <div className="space-y-3">
              <Input label="IFSC Code" placeholder="ICIC0002241" />
              <Input label="Account Number" placeholder="551102938472" />
            </div>
          </FormSection>
        </div>

        <div className="space-y-4">
          <FormSection title="Proprietor Details" icon={<UserRound size={14} />} collapsible={false}>
            <div className="space-y-3">
              <FieldSlot name="proprietor_name" form={form}>
                <Input
                  label="Proprietor Name (As Per Aadhaar)"
                  placeholder="Madhu Sharma"
                  required
                  value={form.values.proprietor_name}
                  onChange={(event) => form.setField('proprietor_name', event.target.value)}
                  error={form.errors.proprietor_name}
                />
              </FieldSlot>
              <Textarea label="Residential Address" rows={3} placeholder="Enter residential address..." />
              <Input label="Residential Pincode" placeholder="411057" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="City" placeholder="Pune" />
                <Input label="State" placeholder="Maharashtra" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Mobile Number" placeholder="+91 9811122233" />
                <Input label="Land Line" placeholder="02040112233" />
              </div>
              <Input label="Aadhaar Number" placeholder="3487 2281 1290" />
              <Input label="Driving License" placeholder="MH-11202400123" />
              <Input label="Pan Number" placeholder="AAACX1023P" />
              <Textarea label="Narration" rows={3} placeholder="Short remarks or notes..." />
            </div>
          </FormSection>

          <FormSection title="Customer Response" icon={<ClipboardList size={14} />} collapsible={false}>
            <div className="space-y-3">
              <Select label="Account Manager" options={accountManagers} value={null} onChange={() => {}} placeholder="Select owner..." />
              <Select label="Called By" options={accountManagers} value={null} onChange={() => {}} placeholder="Select caller..." />
              <Select label="Customer Response" options={responseOptions} value={null} onChange={() => {}} placeholder="Select response..." />
              <Textarea label="Customer Feedback" rows={3} placeholder="Capture feedback..." />
            </div>
          </FormSection>

          <FormSection title="Accounting Details" icon={<FileText size={14} />} collapsible={false}>
            <div className="space-y-3">
              <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                <input type="checkbox" className="h-4 w-4 accent-primary-600" defaultChecked />
                Transaction Reference
              </label>
              <Select label="Opening Balance Cr/Db" options={['Cr', 'Db']} value={null} onChange={() => {}} placeholder="Choose type..." />
              <FieldSlot name="account_group" form={form}>
                <Select
                  label="Account Group"
                  options={accountGroups}
                  value={form.values.account_group}
                  onChange={(value) => form.setField('account_group', value)}
                  placeholder="Select account group..."
                  required
                  error={form.errors.account_group}
                />
              </FieldSlot>
              <Select label="Tax Percentage" options={taxRates} value={null} onChange={() => {}} placeholder="Select rate..." />
              <Input label="Credit Days" type="number" placeholder="30" />
            </div>
          </FormSection>
        </div>

        <div className="space-y-4">
          <FormSection
            title="Controls"
            icon={<Settings size={14} />}
            collapsible={false}
            headerRight={<Settings size={14} className="text-slate-400" />}
          >
            <div className="space-y-2">
              {[
                'Verified',
                'Document Verified',
                'Lock',
                'Mobile Number Verified',
                'Email Verified',
                'Pan Verified',
                'Aadhaar Verified',
                'GST Verified',
                'Bank Verified',
                'Driving License Verified',
                'KYC Complete',
                'Auto Create CS User',
                'DND',
                'Wrong Customer',
              ].map((label) => (
                <label key={label} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700">
                  <span>{label}</span>
                  <input type="checkbox" className="h-4 w-4 accent-primary-600" />
                </label>
              ))}
            </div>
          </FormSection>

          <FormSection title="Documents" icon={<FileText size={14} />} collapsible={false}>
            <div className="space-y-0.5">
              {[
                'Aadhaar Card',
                'Pan Card',
                'Proprietor Photo',
                'Visiting Card',
                'GST Certificate',
                'Shop Act Licence',
                'Office Board Photo',
                'MSME Certificate',
                'Self Declaration Video',
                'Other Doc 1',
                'Other Doc 2',
              ].map((label, index) => (
                <DocumentRow key={label} label={label} status={index < 2 ? 'uploaded' : 'pending'} />
              ))}
            </div>
          </FormSection>
        </div>
      </div>
    </div>
  );
}

function WarehouseInwardForm({ form }) {
  return (
    <div className="space-y-4">
      <FormAlert message={form.alertMessage} />
      <FormSection title="Inward Connection" icon={<CalendarDays size={14} />} collapsible={false}>
        <div className="grid gap-3 lg:grid-cols-5">
          <Input label="Date" type="date" value="2026-03-25" readOnly required />
          <FieldSlot name="received_at" form={form}>
            <Select
              label="Received At"
              options={['Pune-HO', 'Dock-01', 'Yard-02']}
              value={form.values.received_at}
              onChange={(value) => form.setField('received_at', value)}
              placeholder="Select..."
              error={form.errors.received_at}
            />
          </FieldSlot>
          <Select label="Mode" options={['Truck', 'Tempo', 'Container']} value="Truck" onChange={() => {}} />
          <FieldSlot name="vehicle_no" form={form}>
            <Select
              label="Vehicle No"
              options={['MH12AB1234', 'MH14ZT1102', 'DL01AD1987']}
              value={form.values.vehicle_no}
              onChange={(value) => form.setField('vehicle_no', value)}
              placeholder="Choose vehicle..."
              error={form.errors.vehicle_no}
            />
          </FieldSlot>
          <FieldSlot name="driver_name" form={form}>
            <Select
              label="Driver Name"
              options={['Nisha', 'Vishwa', 'Ramesh', 'Shreeja']}
              value={form.values.driver_name}
              onChange={(value) => form.setField('driver_name', value)}
              placeholder="Choose driver..."
              error={form.errors.driver_name}
            />
          </FieldSlot>
        </div>
        <div className="mt-3 max-w-xs">
          <FieldSlot name="driver_number" form={form}>
            <Input
              label="Driver Number"
              placeholder="+91 9898989898"
              value={form.values.driver_number}
              onChange={(event) => form.setField('driver_number', event.target.value)}
              error={form.errors.driver_number}
            />
          </FieldSlot>
        </div>
      </FormSection>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full max-w-xs">
            <FieldSlot name="lr_no" form={form}>
              <Input
                label="Enter LR No"
                placeholder="Search LR No..."
                value={form.values.lr_no}
                onChange={(event) => form.setField('lr_no', event.target.value)}
                error={form.errors.lr_no}
              />
            </FieldSlot>
          </div>
          <Button size="sm" icon={<Plus size={12} />}>ADD CN</Button>
          <Button size="sm" variant="secondary">SELECT CN</Button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-10 text-center">
        <p className="text-lg font-medium text-slate-700">Data not available....</p>
        <p className="mt-1 text-xs text-slate-400">Once LR or CN items are selected, they will appear here.</p>
      </div>
    </div>
  );
}

export function ErpFormModalShowcase({ compact = false }) {
  const [open, setOpen] = useState('');
  const { show } = useToast();

  const eventForm = useMockForm(
    { event_name: '' },
    { event_name: 'Event name is required.' },
  );
  const vehicleForm = useMockForm(
    { vehicle_no: '', rc_card: '' },
    { vehicle_no: 'Vehicle number is required.', rc_card: 'RC Card is required.' },
  );
  const emtForm = useMockForm(
    {
      name: '',
      mobile_no: '',
      profile_type: null,
      proprietor_name: '',
      account_group: null,
    },
    {
      name: 'Name is required.',
      mobile_no: 'Mobile number is required.',
      profile_type: 'Profile type is required.',
      proprietor_name: 'Proprietor name is required.',
      account_group: 'Account group is required.',
    },
  );
  const warehouseForm = useMockForm(
    {
      received_at: null,
      vehicle_no: null,
      driver_name: null,
      driver_number: '',
      lr_no: '',
    },
    {
      received_at: 'Received At is required.',
      vehicle_no: 'Vehicle number is required.',
      driver_name: 'Driver name is required.',
      driver_number: 'Driver number is required.',
      lr_no: 'LR number is required.',
    },
  );

  const launchers = [
    { key: 'event', label: 'Single Section Modal', icon: <FileText size={14} /> },
    { key: 'vehicle', label: 'Vehicle Account Modal', icon: <CarFront size={14} /> },
    { key: 'emt', label: 'EMT Account Modal', icon: <Building2 size={14} /> },
    { key: 'warehouse', label: 'Warehouse Inward Modal', icon: <ClipboardList size={14} /> },
  ];

  const submitForm = (form, title, closeAfter = false) => {
    if (!form.validate()) {
      show({
        type: 'error',
        title: 'Please check the form',
        message: 'Mandatory fields are missing. The first invalid field has been focused.',
      });
      return;
    }

    show({
      type: 'success',
      title: `${title} saved`,
      message: 'Mock form submitted successfully.',
    });

    if (closeAfter) setOpen('');
  };

  return (
    <>
      <div className={compact ? 'flex flex-wrap gap-3' : 'space-y-4'}>
        {!compact && (
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">ERP form modal patterns</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                These examples now include required-field validation, inline error messages, and focus-to-first-invalid
                behavior on submit, so they behave more like real ERP forms.
              </p>
            </div>
            <div className="rounded-xl border border-primary-200 bg-primary-50/60 p-4">
              <p className="text-sm font-semibold text-primary-700">Validation behavior</p>
              <p className="mt-1 text-xs leading-relaxed text-primary-700/80">
                Try clicking Save without filling required fields. You will see an alert, field-level errors, and the
                first invalid input will automatically receive focus.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {launchers.map((item) => (
            <Button
              key={item.key}
              variant={compact ? 'secondary' : 'primary'}
              onClick={() => setOpen(item.key)}
              icon={item.icon}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      <Modal
        open={open === 'event'}
        onClose={() => setOpen('')}
        title="Add Event Master"
        size="sm"
        footer={footer({
          onSave: () => submitForm(eventForm, 'Event Master'),
          onSaveAndClose: () => submitForm(eventForm, 'Event Master', true),
          onClose: () => setOpen(''),
        })}
      >
        <EventMasterForm form={eventForm} />
      </Modal>

      <Modal
        open={open === 'vehicle'}
        onClose={() => setOpen('')}
        title="Add Vehicle Account"
        size="2xl"
        footer={footer({
          onSave: () => submitForm(vehicleForm, 'Vehicle Account'),
          onSaveAndClose: () => submitForm(vehicleForm, 'Vehicle Account', true),
          onClose: () => setOpen(''),
        })}
      >
        <VehicleAccountForm form={vehicleForm} />
      </Modal>

      <Modal
        open={open === 'emt'}
        onClose={() => setOpen('')}
        title="Add EMT Account"
        size="2xl"
        headerExtra={<Settings size={14} className="text-slate-300" />}
        footer={footer({
          onSave: () => submitForm(emtForm, 'EMT Account'),
          onSaveAndClose: () => submitForm(emtForm, 'EMT Account', true),
          onClose: () => setOpen(''),
        })}
      >
        <EmtAccountForm form={emtForm} />
      </Modal>

      <Modal
        open={open === 'warehouse'}
        onClose={() => setOpen('')}
        title="Add Warehouse Inward"
        size="xl"
        headerExtra={(
          <div className="w-48">
            <Select
              options={warehouseOptions}
              value="Pune-HO"
              onChange={() => {}}
              size="sm"
            />
          </div>
        )}
        footer={footer({
          onSave: () => submitForm(warehouseForm, 'Warehouse Inward'),
          onSaveAndClose: () => submitForm(warehouseForm, 'Warehouse Inward', true),
          onClose: () => setOpen(''),
        })}
      >
        <WarehouseInwardForm form={warehouseForm} />
      </Modal>
    </>
  );
}

export function ErpFormPageExamples() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <FormSection title="Single Section Vertical Form" icon={<FileText size={14} />} collapsible={false}>
          <div className="space-y-3">
            <Input label="Event Name" placeholder="Annual Fleet Review" required />
            <Input label="Event Code" placeholder="EVT-2026-04" />
            <Textarea label="Description" rows={3} placeholder="Enter event description..." />
            <Select label="Status" options={['Active', 'Draft', 'Hold']} value={null} onChange={() => {}} placeholder="Choose status..." />
            <div className="flex gap-2 pt-1">
              <Button size="sm">Save</Button>
              <Button size="sm" variant="secondary">Cancel</Button>
            </div>
          </div>
        </FormSection>

        <FormSection title="Horizontal Operations Form" icon={<ClipboardList size={14} />} collapsible={false}>
          <div className="space-y-3">
            <InlineField label="Warehouse">
              <Select options={warehouseOptions} value="Pune-HO" onChange={() => {}} />
            </InlineField>
            <InlineField label="Inward Date">
              <Input type="date" value="2026-03-25" readOnly />
            </InlineField>
            <InlineField label="Vehicle No">
              <Select options={['MH12AB1234', 'MH14ZT1102']} value={null} onChange={() => {}} placeholder="Select vehicle..." />
            </InlineField>
            <InlineField label="Driver Name">
              <Select options={['Nisha', 'Viswa', 'Ramesh']} value={null} onChange={() => {}} placeholder="Select driver..." />
            </InlineField>
            <InlineField label="Driver Number">
              <Input placeholder="+91 9898989898" />
            </InlineField>
          </div>
        </FormSection>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1fr_0.88fr]">
        <FormSection title="Business Section" icon={<Building2 size={14} />} collapsible={false}>
          <div className="space-y-3">
            <Input label="Name" placeholder="North India Transport Pvt Ltd" required />
            <Select label="Business Type" options={businessTypes} value={null} onChange={() => {}} placeholder="Select..." />
            <Textarea label="Business Address" rows={3} placeholder="Business address..." />
            <div className="grid grid-cols-2 gap-3">
              <Input label="City" placeholder="Pune" />
              <Input label="State" placeholder="Maharashtra" />
            </div>
            <Input label="GST Number" placeholder="27AAACX1023P1ZS" />
          </div>
        </FormSection>

        <FormSection title="Proprietor Section" icon={<UserRound size={14} />} collapsible={false}>
          <div className="space-y-3">
            <Input label="Proprietor Name" placeholder="Madhu Sharma" />
            <Textarea label="Residential Address" rows={3} placeholder="Residential address..." />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Mobile Number" placeholder="+91 9811122233" />
              <Input label="Land Line" placeholder="02040112233" />
            </div>
            <Input label="Aadhaar Number" placeholder="3487 2281 1290" />
            <Input label="Pan Number" placeholder="AAACX1023P" />
          </div>
        </FormSection>

        <FormSection title="Documents Section" icon={<FileText size={14} />} collapsible={false}>
          <div className="space-y-0.5">
            <DocumentRow label="Aadhaar Card" status="uploaded" />
            <DocumentRow label="Pan Card" status="uploaded" />
            <DocumentRow label="GST Certificate" status="pending" />
            <DocumentRow label="Office Board Photo" status="pending" />
            <DocumentRow label="Other Doc 1" status="pending" />
          </div>
        </FormSection>
      </div>
    </div>
  );
}
