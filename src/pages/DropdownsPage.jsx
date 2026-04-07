import { useState } from 'react';
import { Select, MultiSelect } from '../components/ui/Select';
import { MultiColumnSelect } from '../components/ui/MultiColumnSelect';
import { DocsLayout, Section } from './DocsLayout';
import { parties, cities, serviceTypes, packagingTypes } from '../data/consignmentNotes';

const partyColumns = [
  { key: 'code', header: 'Code', width: 80 },
  { key: 'name', header: 'Party Name', width: 200 },
  { key: 'city', header: 'City', width: 100 },
  { key: 'gstin', header: 'GSTIN', width: 160 },
  { key: 'balance', header: 'Balance', width: 100 },
];

export default function DropdownsPage() {
  const [single, setSingle] = useState(null);
  const [city, setCity] = useState(null);
  const [multi, setMulti] = useState([]);
  const [services, setServices] = useState([]);
  const [party, setParty] = useState(null);
  const [state, setState] = useState(null);
  const [mCity, setMCity] = useState(null);

  const stateOptions = ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Delhi', 'Gujarat', 'West Bengal', 'Rajasthan'];
  const cityByState = {
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
    Karnataka: ['Bengaluru', 'Mysuru', 'Hubli', 'Mangaluru'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem'],
    Delhi: ['New Delhi', 'Dwarka', 'Rohini', 'Noida'],
    Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol'],
    Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota'],
  };

  return (
    <DocsLayout title="Dropdowns & Select" description="Single select, multi-select, and the powerful multi-column searchable table overlay used for party/account selection.">

      <Section title="Single Select (Searchable)" description="Click to open, type to search, click to select.">
        <div className="grid grid-cols-3 gap-4">
          <Select
            label="Service Type"
            options={serviceTypes}
            value={single}
            onChange={setSingle}
            placeholder="Select service..."
            clearable
          />
          <Select
            label="From City"
            options={cities}
            value={city}
            onChange={setCity}
            placeholder="Select city..."
            clearable
          />
          <Select
            label="Error State"
            options={serviceTypes}
            value={null}
            onChange={() => {}}
            error="Please select a service type"
          />
          <Select
            label="Disabled"
            options={serviceTypes}
            value="Door-to-Door"
            onChange={() => {}}
            disabled
          />
          <Select
            label="With Grouped Options"
            options={[
              { value: 'air', label: 'Air Freight' },
              { value: 'sea', label: 'Sea Freight' },
              { value: 'road', label: 'Road Freight' },
              { value: 'rail', label: 'Rail Freight' },
              { value: 'express', label: 'Express Delivery' },
            ]}
            value={null}
            onChange={() => {}}
            placeholder="Select mode..."
          />
        </div>
      </Section>

      <Section title="Multi-Select with Chips" description="Select multiple values, shown as removable chips/tags.">
        <div className="grid grid-cols-2 gap-4">
          <MultiSelect
            label="Select Services"
            options={serviceTypes}
            value={services}
            onChange={setServices}
            placeholder="Select services..."
          />
          <MultiSelect
            label="Select Packaging Types"
            options={packagingTypes}
            value={multi}
            onChange={setMulti}
            placeholder="Select packaging..."
          />
          <MultiSelect
            label="Disabled Multi-Select"
            options={serviceTypes}
            value={['Door-to-Door', 'Hub-to-Hub']}
            onChange={() => {}}
            disabled
          />
        </div>
        {services.length > 0 && (
          <p className="mt-3 text-xs text-slate-500">Selected: <strong>{services.join(', ')}</strong></p>
        )}
      </Section>

      <Section title="Cascading Dropdowns" description="City options update based on selected state.">
        <div className="grid grid-cols-3 gap-4">
          <Select
            label="State"
            options={stateOptions}
            value={state}
            onChange={(v) => { setState(v); setMCity(null); }}
            placeholder="Select state..."
            clearable
          />
          <Select
            label="City"
            options={state ? cityByState[state] : []}
            value={mCity}
            onChange={setMCity}
            placeholder={state ? 'Select city...' : 'Select state first'}
            disabled={!state}
            clearable
          />
          {state && mCity && (
            <div className="flex items-end pb-1">
              <div className="text-xs bg-primary-50 text-primary-700 border border-primary-200 px-3 py-2 rounded-md">
                📍 {mCity}, {state}
              </div>
            </div>
          )}
        </div>
      </Section>

      <Section
        title="Multi-Column Select (Table Overlay)"
        description="A searchable overlay that shows a full data table — used for selecting Parties, Consignors, Consignees, Bill Accounts etc. Click the field to see all 10 parties."
      >
        <div className="grid grid-cols-2 gap-4">
          <MultiColumnSelect
            label="Consignor"
            columns={partyColumns}
            data={parties}
            value={party?.id}
            onChange={(row) => setParty(row)}
            placeholder="Select consignor party..."
            displayKey="name"
            required
          />
          <MultiColumnSelect
            label="Consignee"
            columns={partyColumns}
            data={parties}
            value={null}
            onChange={() => {}}
            placeholder="Select consignee party..."
            displayKey="name"
          />
        </div>
        {party && (
          <div className="mt-4 p-3 bg-primary-50 rounded-lg border border-primary-200">
            <p className="text-xs font-semibold text-primary-800 mb-2">Selected Party Details</p>
            <div className="grid grid-cols-5 gap-3">
              {partyColumns.map(c => (
                <div key={c.key}>
                  <p className="text-[10px] text-primary-600 uppercase font-medium">{c.header}</p>
                  <p className="text-xs text-slate-700 mt-0.5">{party[c.key]}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Section>

    </DocsLayout>
  );
}
