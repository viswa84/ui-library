import { useState } from 'react';
import { Mail, Lock, User, Phone, MapPin, DollarSign } from 'lucide-react';
import { Input, SearchInput, Textarea } from '../components/ui/Input';
import { DocsLayout, Section } from './DocsLayout';

export default function InputsPage() {
  const [vals, setVals] = useState({});
  const set = (k, v) => setVals(p => ({ ...p, [k]: v }));

  return (
    <DocsLayout title="Inputs" description="All input types and states used across the ERP system.">

      <Section title="Basic Types">
        <div className="grid grid-cols-3 gap-4">
          <Input label="Text" placeholder="Enter text..." value={vals.text || ''} onChange={e => set('text', e.target.value)} />
          <Input label="Email" type="email" placeholder="user@example.com" value={vals.email || ''} onChange={e => set('email', e.target.value)} />
          <Input label="Number" type="number" placeholder="0" value={vals.num || ''} onChange={e => set('num', e.target.value)} />
          <Input label="Password" type="password" placeholder="Enter password..." value={vals.pwd || ''} onChange={e => set('pwd', e.target.value)} />
          <Input label="Date" type="date" value={vals.date || ''} onChange={e => set('date', e.target.value)} />
          <Input label="Time" type="time" value={vals.time || ''} onChange={e => set('time', e.target.value)} />
        </div>
      </Section>

      <Section title="States" description="Default, focus (click), error, success, disabled, readonly.">
        <div className="grid grid-cols-3 gap-4">
          <Input label="Default" placeholder="Default state" />
          <Input label="With Value" value="Mumbai" onChange={() => {}} />
          <Input label="Error State" value="invalid@" error="Please enter a valid email address." />
          <Input label="Success State" value="viswa@headtler.com" success="Email is available." />
          <Input label="Disabled" placeholder="Cannot edit" disabled />
          <Input label="Read-only" value="Read only value" readOnly />
          <Input label="Required Field" placeholder="This is required" required />
        </div>
      </Section>

      <Section title="With Icons">
        <div className="grid grid-cols-3 gap-4">
          <Input label="Icon Left" placeholder="Search..." iconLeft={<User size={14} />} />
          <Input label="Email with Icon" type="email" placeholder="user@example.com" iconLeft={<Mail size={14} />} />
          <Input label="Phone" placeholder="+91 00000 00000" iconLeft={<Phone size={14} />} />
          <SearchInput placeholder="Search consignment notes..." value={vals.search || ''} onChange={e => set('search', e.target.value)} onClear={() => set('search', '')} />
        </div>
      </Section>

      <Section title="Prefix & Suffix" description="Currency, units, country codes.">
        <div className="grid grid-cols-3 gap-4">
          <Input label="Freight Amount" type="number" placeholder="0.00" prefix="₹" />
          <Input label="Weight" type="number" placeholder="0.0" suffix="kg" />
          <Input label="Percentage" type="number" placeholder="0.0" suffix="%" />
          <Input label="Phone (ISD)" placeholder="99999 99999" prefix="+91" />
          <Input label="Distance" type="number" placeholder="0" suffix="km" />
          <Input label="Volume" type="number" placeholder="0.0" suffix="m³" />
        </div>
      </Section>

      <Section title="Sizes">
        <div className="space-y-3 max-w-xs">
          <Input label="Small" size="sm" placeholder="Small input (h-7)" />
          <Input label="Medium (default)" size="md" placeholder="Medium input (h-8)" />
          <Input label="Large" size="lg" placeholder="Large input (h-10)" />
        </div>
      </Section>

      <Section title="Textarea">
        <div className="grid grid-cols-2 gap-4">
          <Textarea label="Notes" placeholder="Enter any notes..." rows={3} />
          <Textarea label="Description (Error)" placeholder="Enter description..." error="This field is required." rows={3} />
          <Textarea label="Customer Note" placeholder="Note for customer..." helper="This will appear on the delivery note." rows={3} />
          <Textarea label="Read-only Textarea" value="This is a pre-filled read-only note that cannot be edited." readOnly rows={3} />
        </div>
      </Section>

      <Section title="OTP / PIN Input" description="6-digit OTP entry boxes.">
        <div>
          <label className="text-xs font-medium text-slate-600 block mb-2">Enter OTP</label>
          <div className="flex gap-2">
            {[0,1,2,3,4,5].map(i => (
              <input
                key={i}
                maxLength={1}
                className="w-10 h-10 text-center text-base font-semibold border border-slate-300 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                onInput={e => { if (e.target.value && e.target.nextSibling) e.target.nextSibling.focus(); }}
              />
            ))}
          </div>
        </div>
      </Section>

    </DocsLayout>
  );
}
