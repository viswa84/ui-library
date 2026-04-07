import { useState, useMemo, useCallback } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, Eye } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { DataTable } from '../components/data-display/DataTable';
import { Button } from '../components/ui/Button';
import { SearchInput } from '../components/ui/Input';
import { useToast } from '../components/ui/Toast';
import { Modal, ConfirmModal } from '../components/ui/Modal';
import {
  parseSchema,
  useForm,
  useFieldDependencies,
  DynamicFormRenderer,
  CrudFormModal,
} from '../components/forms';

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK DATA — Accounts (for EntityPicker dropdown)
// ═══════════════════════════════════════════════════════════════════════════════
const MOCK_ACCOUNTS = [
  { _id: 'acc1', Search_Value: 'Sharma Transport Co.', Name: 'Sharma Transport Co.', Mobile: '9876543210', City: 'Mumbai', Business_Type: 'Fleet Owner' },
  { _id: 'acc2', Search_Value: 'RK Logistics Pvt Ltd', Name: 'RK Logistics Pvt Ltd', Mobile: '9876543211', City: 'Pune', Business_Type: 'Transporter' },
  { _id: 'acc3', Search_Value: 'Patel Freight Services', Name: 'Patel Freight Services', Mobile: '9876543212', City: 'Ahmedabad', Business_Type: 'Fleet Owner' },
  { _id: 'acc4', Search_Value: 'Gupta Carriers', Name: 'Gupta Carriers', Mobile: '9876543213', City: 'Delhi', Business_Type: 'Transporter' },
  { _id: 'acc5', Search_Value: 'Singh Road Lines', Name: 'Singh Road Lines', Mobile: '9876543214', City: 'Jaipur', Business_Type: 'Fleet Owner' },
  { _id: 'acc6', Search_Value: 'Verma Roadways', Name: 'Verma Roadways', Mobile: '9876543215', City: 'Lucknow', Business_Type: 'Transporter' },
  { _id: 'acc7', Search_Value: 'Kumar Express Cargo', Name: 'Kumar Express Cargo', Mobile: '9876543216', City: 'Chennai', Business_Type: 'Fleet Owner' },
  { _id: 'acc8', Search_Value: 'Bharat Transport Corp', Name: 'Bharat Transport Corp', Mobile: '9876543217', City: 'Hyderabad', Business_Type: 'Transporter' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK DATA — Drivers (for EntityPicker dropdown)
// ═══════════════════════════════════════════════════════════════════════════════
const MOCK_DRIVERS = [
  { _id: 'drv1', Search_Value: 'Rajesh Kumar', Name: 'Rajesh Kumar', Mobile: '9812345001', License_No: 'DL0120190012345', City: 'Delhi' },
  { _id: 'drv2', Search_Value: 'Suresh Yadav', Name: 'Suresh Yadav', Mobile: '9812345002', License_No: 'MH0420180067890', City: 'Mumbai' },
  { _id: 'drv3', Search_Value: 'Vikram Singh', Name: 'Vikram Singh', Mobile: '9812345003', License_No: 'RJ1420200045678', City: 'Jaipur' },
  { _id: 'drv4', Search_Value: 'Manoj Sharma', Name: 'Manoj Sharma', Mobile: '9812345004', License_No: 'UP3220190098765', City: 'Lucknow' },
  { _id: 'drv5', Search_Value: 'Anil Verma', Name: 'Anil Verma', Mobile: '9812345005', License_No: 'GJ0620200034567', City: 'Ahmedabad' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK DATA — Vehicle list (table rows)
// ═══════════════════════════════════════════════════════════════════════════════
const INITIAL_VEHICLES = [
  { _id: 'v1', Unique_Id: 'VM001', Vehicle_No: 'MH12HR5845', Account_Name: 'Sharma Transport Co.', Account_ID: MOCK_ACCOUNTS[0], Nick_Name: 'Tata 407', Vehicle_Length: 14, Payload_Capacity: 2.5, Driver_Name: 'Rajesh Kumar', Driver_ID: MOCK_DRIVERS[0], Vehicle_Type: 'LCV', Status: 'Active', createdAt: '20/03/2026' },
  { _id: 'v2', Unique_Id: 'VM002', Vehicle_No: 'MH14GD2992', Account_Name: 'RK Logistics Pvt Ltd', Account_ID: MOCK_ACCOUNTS[1], Nick_Name: 'Eicher 1110', Vehicle_Length: 17, Payload_Capacity: 5, Driver_Name: 'Suresh Yadav', Driver_ID: MOCK_DRIVERS[1], Vehicle_Type: 'ICV', Status: 'Active', createdAt: '18/03/2026' },
  { _id: 'v3', Unique_Id: 'VM003', Vehicle_No: 'GJ06AX2210', Account_Name: 'Patel Freight Services', Account_ID: MOCK_ACCOUNTS[2], Nick_Name: 'Ashok Leyland', Vehicle_Length: 24, Payload_Capacity: 9, Driver_Name: 'Vikram Singh', Driver_ID: MOCK_DRIVERS[2], Vehicle_Type: 'HCV', Status: 'Active', createdAt: '12/03/2026' },
  { _id: 'v4', Unique_Id: 'VM004', Vehicle_No: 'DL01AX1234', Account_Name: 'Gupta Carriers', Account_ID: MOCK_ACCOUNTS[3], Nick_Name: 'Tata Prima', Vehicle_Length: 32, Payload_Capacity: 15, Driver_Name: 'Manoj Sharma', Driver_ID: MOCK_DRIVERS[3], Vehicle_Type: 'Trailer', Status: 'Active', createdAt: '10/03/2026' },
  { _id: 'v5', Unique_Id: 'VM005', Vehicle_No: 'RJ14CD5678', Account_Name: 'Singh Road Lines', Account_ID: MOCK_ACCOUNTS[4], Nick_Name: 'BharatBenz', Vehicle_Length: 20, Payload_Capacity: 7, Driver_Name: 'Anil Verma', Driver_ID: MOCK_DRIVERS[4], Vehicle_Type: 'HCV', Status: 'Inactive', createdAt: '05/03/2026' },
  { _id: 'v6', Unique_Id: 'VM006', Vehicle_No: 'UP32AX9876', Account_Name: 'Verma Roadways', Account_ID: MOCK_ACCOUNTS[5], Nick_Name: 'Eicher Pro', Vehicle_Length: 19, Payload_Capacity: 6, Driver_Name: 'Rajesh Kumar', Driver_ID: MOCK_DRIVERS[0], Vehicle_Type: 'ICV', Status: 'Active', createdAt: '01/03/2026' },
  { _id: 'v7', Unique_Id: 'VM007', Vehicle_No: 'TN16U8611', Account_Name: 'Kumar Express Cargo', Account_ID: MOCK_ACCOUNTS[6], Nick_Name: 'Tata LPT', Vehicle_Length: 22, Payload_Capacity: 10, Driver_Name: 'Suresh Yadav', Driver_ID: MOCK_DRIVERS[1], Vehicle_Type: 'HCV', Status: 'Active', createdAt: '25/02/2026' },
  { _id: 'v8', Unique_Id: 'VM008', Vehicle_No: 'AP16AX5555', Account_Name: 'Bharat Transport Corp', Account_ID: MOCK_ACCOUNTS[7], Nick_Name: 'Mahindra Blazo', Vehicle_Length: 26, Payload_Capacity: 12, Driver_Name: 'Vikram Singh', Driver_ID: MOCK_DRIVERS[2], Vehicle_Type: 'HCV', Status: 'Active', createdAt: '20/02/2026' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// BACKEND SCHEMA — Vehicle Account form (from API)
// ═══════════════════════════════════════════════════════════════════════════════
const VEHICLE_FORM_SCHEMA = {
  formSectionAndFields: [
    {
      _id: 's1', name: 'Vehicle_Details', Serial_Number: 1,
      fields: [
        {
          _id: 'f1', name: 'Account_ID', label: 'Account', type: null,
          isRequired: true, dropdowncontent: [],
          Additional_Info: '{ type: "InputDropForQuery", masterName: "Search_Accounts", autoFocus: true }',
          Serial_Number: 1,
        },
        {
          _id: 'f1b', name: 'Driver_ID', label: 'Driver', type: null,
          isRequired: false, dropdowncontent: [],
          Additional_Info: '{ type: "InputDropForQuery", masterName: "Search_Drivers" }',
          Serial_Number: 2,
        },
        {
          _id: 'f2', name: 'Nick_Name', label: 'Nick Name', type: 'Text Box(Single Line)',
          isRequired: false, dropdowncontent: [],
          Additional_Info: '{ FirstCharCap: true }',
          Serial_Number: 3,
        },
        {
          _id: 'f3', name: 'Vehicle_No', label: 'Vehicle No', type: 'Text Box(Single Line)',
          isRequired: true, dropdowncontent: [],
          Additional_Info: '{ AllCaps: true, min: 1 }',
          Serial_Number: 4,
        },
        {
          _id: 'f5', name: 'Vehicle_Type', label: 'Vehicle Type', type: 'Dropdown',
          isRequired: true,
          dropdowncontent: ['LCV', 'ICV', 'HCV', 'Trailer', 'Container', 'Tanker'],
          Serial_Number: 5,
        },
        {
          _id: 'f_sbs', name: 'Sidebyside',
          Subfields: [
            {
              _id: 'f6', name: 'Vehicle_Length', label: 'Vehicle Length (FT)', type: 'Number',
              isRequired: true, Is_Sidebyside: true, dropdowncontent: [],
              Serial_Number: 6,
            },
            {
              _id: 'f7', name: 'Payload_Capacity', label: 'Payload (MT)', type: 'Number',
              isRequired: true, Is_Sidebyside: true, dropdowncontent: [],
              Additional_Info: '{ min: 1 }',
              Serial_Number: 7,
            },
          ],
        },
        {
          _id: 'f8', name: 'Status', label: 'Status', type: 'Dropdown',
          isRequired: false,
          dropdowncontent: ['Active', 'Inactive', 'Maintenance'],
          Serial_Number: 8,
        },
        {
          _id: 'f9', name: 'Remarks', label: 'Remarks', type: 'Text Box(Multi Line)',
          isRequired: false, dropdowncontent: [],
          Additional_Info: '{ FirstCharCap: true }',
          Serial_Number: 9,
        },
      ],
    },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════════
// TABLE COLUMNS
// ═══════════════════════════════════════════════════════════════════════════════
const TABLE_COLUMNS = [
  { key: 'Unique_Id', header: 'ID', width: 80 },
  { key: 'Vehicle_No', header: 'Vehicle No', width: 130 },
  { key: 'Account_Name', header: 'Account', width: 200 },
  { key: 'Nick_Name', header: 'Nick Name', width: 130 },
  { key: 'Vehicle_Type', header: 'Type', width: 90 },
  { key: 'Vehicle_Length', header: 'Length (FT)', width: 90 },
  { key: 'Payload_Capacity', header: 'Payload (MT)', width: 100 },
  { key: 'Driver_Name', header: 'Driver', width: 140 },
  { key: 'Status', header: 'Status', width: 90 },
  { key: 'createdAt', header: 'Created', width: 110 },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK ACCOUNT FORM SCHEMA (for F6 Edit Account popup)
// ═══════════════════════════════════════════════════════════════════════════════
const ACCOUNT_FORM_SCHEMA = {
  formSectionAndFields: [
    {
      _id: 'as1', name: 'Account_Info', Serial_Number: 1,
      fields: [
        { _id: 'af1', name: 'Name', label: 'Account Name', type: 'Text Box(Single Line)', isRequired: true, Additional_Info: '{ FirstCharCap: true }', Serial_Number: 1 },
        { _id: 'af2', name: 'Mobile', label: 'Mobile Number', type: 'Number', isRequired: false, Additional_Info: '{ min: 10, max: 10 }', Serial_Number: 2 },
        { _id: 'af3', name: 'City', label: 'City', type: 'Text Box(Single Line)', isRequired: false, Serial_Number: 3 },
        { _id: 'af4', name: 'Business_Type', label: 'Business Type', type: 'Dropdown', dropdowncontent: ['Fleet Owner', 'Transporter', 'Manufacturer', 'Trader'], Serial_Number: 4 },
      ],
    },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function VehicleAccountDemo() {
  const { show } = useToast();

  // ─── State ──────────────────────────────────────────────────────────────
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [search, setSearch] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);

  // Modal states
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewData, setViewData] = useState(null);

  // EntityPicker sub-modals (F5/F6 from dropdown)
  const [entityViewOpen, setEntityViewOpen] = useState(false);
  const [entityViewData, setEntityViewData] = useState(null);
  const [entityViewTitle, setEntityViewTitle] = useState('');
  const [entityEditOpen, setEntityEditOpen] = useState(false);
  const [entityEditData, setEntityEditData] = useState(null);
  const [entityEditConfig, setEntityEditConfig] = useState(null);
  const [entityAddOpen, setEntityAddOpen] = useState(false);
  const [entityAddConfig, setEntityAddConfig] = useState(null);

  // ─── Async options for EntityPicker (simulated API) ─────────────────────
  const [accountOptions, setAccountOptions] = useState(MOCK_ACCOUNTS);
  const [driverOptions, setDriverOptions] = useState(MOCK_DRIVERS);

  // Simulated async search for accounts
  const handleAccountSearch = useCallback((term) => {
    setTimeout(() => {
      if (!term) { setAccountOptions(MOCK_ACCOUNTS); return; }
      const filtered = MOCK_ACCOUNTS.filter(a =>
        a.Name.toLowerCase().includes(term.toLowerCase()) ||
        a.City.toLowerCase().includes(term.toLowerCase())
      );
      setAccountOptions(filtered);
    }, 200);
  }, []);

  // Simulated async search for drivers
  const handleDriverSearch = useCallback((term) => {
    setTimeout(() => {
      if (!term) { setDriverOptions(MOCK_DRIVERS); return; }
      const filtered = MOCK_DRIVERS.filter(d =>
        d.Name.toLowerCase().includes(term.toLowerCase()) ||
        d.License_No.toLowerCase().includes(term.toLowerCase())
      );
      setDriverOptions(filtered);
    }, 200);
  }, []);

  // ─── Parse schema ──────────────────────────────────────────────────────
  const parsedSchema = useMemo(() => parseSchema(VEHICLE_FORM_SCHEMA), []);

  // ─── Filter table data ─────────────────────────────────────────────────
  const filteredData = useMemo(() => {
    if (!search) return vehicles;
    return vehicles.filter(r =>
      Object.values(r).some(v =>
        typeof v === 'string' && v.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [vehicles, search]);

  // ─── CRUD Handlers ─────────────────────────────────────────────────────
  const handleAdd = async (values) => {
    const newVehicle = {
      _id: 'v' + Date.now(),
      Unique_Id: 'VM' + String(vehicles.length + 1).padStart(3, '0'),
      Vehicle_No: values.Vehicle_No,
      Account_Name: values.Account_ID?.Name || values.Account_ID?.Search_Value || '',
      Account_ID: values.Account_ID,
      Nick_Name: values.Nick_Name || '',
      Vehicle_Length: Number(values.Vehicle_Length) || 0,
      Payload_Capacity: Number(values.Payload_Capacity) || 0,
      Driver_Name: values.Driver_ID?.Name || values.Driver_ID?.Search_Value || '',
      Driver_ID: values.Driver_ID,
      Vehicle_Type: values.Vehicle_Type || '',
      Status: values.Status || 'Active',
      createdAt: new Date().toLocaleDateString('en-GB'),
    };
    setVehicles(prev => [newVehicle, ...prev]);
    show({ type: 'success', title: 'Vehicle added successfully', description: newVehicle.Vehicle_No });
  };

  const handleEdit = async (values) => {
    setVehicles(prev => prev.map(v => {
      if (v._id !== editData._id) return v;
      return {
        ...v,
        Vehicle_No: values.Vehicle_No,
        Account_Name: values.Account_ID?.Name || values.Account_ID?.Search_Value || v.Account_Name,
        Account_ID: values.Account_ID || v.Account_ID,
        Nick_Name: values.Nick_Name || '',
        Vehicle_Length: Number(values.Vehicle_Length) || 0,
        Payload_Capacity: Number(values.Payload_Capacity) || 0,
        Driver_Name: values.Driver_ID?.Name || values.Driver_ID?.Search_Value || v.Driver_Name,
        Driver_ID: values.Driver_ID || v.Driver_ID,
        Vehicle_Type: values.Vehicle_Type || '',
        Status: values.Status || 'Active',
      };
    }));
    show({ type: 'success', title: 'Vehicle updated', description: values.Vehicle_No });
  };

  const handleDelete = async () => {
    if (!deleteRow) return;
    setVehicles(prev => prev.filter(v => v._id !== deleteRow._id));
    show({ type: 'success', title: 'Vehicle deleted', description: deleteRow.Vehicle_No });
    setDeleteOpen(false);
    setDeleteRow(null);
  };

  // ─── EntityPicker callbacks ─────────────────────────────────────────────
  // These are called when user presses F5/F6 or clicks Add/Edit/View in the dropdown
  const handleEntityView = useCallback((fieldConfig, entity) => {
    if (!entity) return;
    const masterName = fieldConfig?.masterName || fieldConfig?.additionalInfo?.masterName;
    setEntityViewData(entity);
    setEntityViewTitle(masterName === 'Search_Drivers' ? 'View Driver' : 'View Account');
    setEntityViewOpen(true);
  }, []);

  const handleEntityEdit = useCallback((fieldConfig, entity) => {
    if (!entity) return;
    setEntityEditData(entity);
    setEntityEditConfig(fieldConfig);
    setEntityEditOpen(true);
  }, []);

  const handleEntityAdd = useCallback((fieldConfig, selectCallback) => {
    setEntityAddConfig({ ...fieldConfig, _selectCallback: selectCallback });
    setEntityAddOpen(true);
  }, []);

  // ─── Build initial values for edit mode ─────────────────────────────────
  const buildEditValues = useCallback((row) => {
    if (!row) return {};
    return {
      Account_ID: row.Account_ID || '',
      Driver_ID: row.Driver_ID || '',
      Nick_Name: row.Nick_Name || '',
      Vehicle_No: row.Vehicle_No || '',
      Vehicle_Type: row.Vehicle_Type || '',
      Vehicle_Length: String(row.Vehicle_Length || ''),
      Payload_Capacity: String(row.Payload_Capacity || ''),
      Status: row.Status || '',
      Remarks: '',
    };
  }, []);

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <PageLayout>
      <div className="p-4 flex flex-col gap-3 min-h-full">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-900">Vehicle Account</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Full CRUD demo with EntityPicker (F5 View / F6 Edit / F9 Add from dropdown)
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Demo</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-800 font-medium">Vehicle Account</span>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3">
          <SearchInput
            placeholder="Search vehicles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            size="md"
            className="w-80"
          />
          <span className="text-xs text-slate-400">{filteredData.length} records</span>
        </div>

        {/* Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center gap-1.5">
          <Button size="xs" icon={<Plus size={13} />} onClick={() => setAddOpen(true)}>Add</Button>
          <Button size="xs" variant="secondary" icon={<Eye size={13} />}
            disabled={!selectedRow}
            onClick={() => { setViewData(selectedRow); setViewOpen(true); }}>
            View
          </Button>
          <Button size="xs" variant="secondary" icon={<Pencil size={13} />}
            disabled={!selectedRow}
            onClick={() => { setEditData(selectedRow); setEditOpen(true); }}>
            Edit
          </Button>
          <Button size="xs" variant="danger-outline" icon={<Trash2 size={13} />}
            disabled={!selectedRow}
            onClick={() => { setDeleteRow(selectedRow); setDeleteOpen(true); }}>
            Delete
          </Button>
          <div className="flex-1" />
          <Button size="xs" variant="ghost" icon={<RefreshCw size={13} />}
            onClick={() => { setVehicles(INITIAL_VEHICLES); show({ type: 'info', title: 'Data refreshed' }); }}>
            Refresh
          </Button>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex-1">
          <DataTable
            columns={TABLE_COLUMNS}
            data={filteredData}
            rowHeight={36}
            onRowClick={(row) => setSelectedRow(row)}
            onRowDoubleClick={(row) => { setEditData(row); setEditOpen(true); }}
            selectedRowId={selectedRow?._id}
            height={500}
          />
        </div>
      </div>

      {/* ═══ ADD MODAL ═══════════════════════════════════════════════════════ */}
      {addOpen && (
        <VehicleFormModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          title="Add Vehicle Account"
          mode="add"
          schema={parsedSchema}
          onSubmit={handleAdd}
          accountOptions={accountOptions}
          driverOptions={driverOptions}
          onAccountSearch={handleAccountSearch}
          onDriverSearch={handleDriverSearch}
          onEntityView={handleEntityView}
          onEntityEdit={handleEntityEdit}
          onEntityAdd={handleEntityAdd}
        />
      )}

      {/* ═══ EDIT MODAL ══════════════════════════════════════════════════════ */}
      {editOpen && editData && (
        <VehicleFormModal
          open={editOpen}
          onClose={() => { setEditOpen(false); setEditData(null); }}
          title={`Edit Vehicle — ${editData.Vehicle_No}`}
          subtitle={editData.Unique_Id}
          mode="edit"
          schema={parsedSchema}
          initialValues={buildEditValues(editData)}
          onSubmit={handleEdit}
          accountOptions={accountOptions}
          driverOptions={driverOptions}
          onAccountSearch={handleAccountSearch}
          onDriverSearch={handleDriverSearch}
          onEntityView={handleEntityView}
          onEntityEdit={handleEntityEdit}
          onEntityAdd={handleEntityAdd}
        />
      )}

      {/* ═══ VIEW MODAL ══════════════════════════════════════════════════════ */}
      {viewOpen && viewData && (
        <Modal open={viewOpen} onClose={() => { setViewOpen(false); setViewData(null); }} title={`View Vehicle — ${viewData.Vehicle_No}`} subtitle={viewData.Unique_Id} size="md">
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['Account', viewData.Account_Name],
              ['Vehicle No', viewData.Vehicle_No],
              ['Nick Name', viewData.Nick_Name],
              ['Type', viewData.Vehicle_Type],
              ['Length (FT)', viewData.Vehicle_Length],
              ['Payload (MT)', viewData.Payload_Capacity],
              ['Driver', viewData.Driver_Name],
              ['Status', viewData.Status],
              ['Created', viewData.createdAt],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-sm font-medium text-slate-800">{value || '—'}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* ═══ DELETE CONFIRM ═══════════════════════════════════════════════════ */}
      <ConfirmModal
        open={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteRow(null); }}
        onConfirm={handleDelete}
        title="Delete Vehicle"
        message={`Are you sure you want to delete vehicle ${deleteRow?.Vehicle_No}? This cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
      />

      {/* ═══ ENTITY VIEW (F5 from dropdown) ═══════════════════════════════════ */}
      {entityViewOpen && entityViewData && (
        <Modal
          open={entityViewOpen}
          onClose={() => { setEntityViewOpen(false); setEntityViewData(null); }}
          title={entityViewTitle}
          size="lg"
        >
          <div className="flex flex-col gap-3 text-sm">
            {Object.entries(entityViewData)
              .filter(([k]) => !k.startsWith('_') && k !== 'Search_Value')
              .map(([key, value]) => (
                <div key={key}>
                  <p className="text-xs text-slate-500">{key.replace(/_/g, ' ')}</p>
                  <p className="text-sm font-medium text-slate-800">{String(value || '—')}</p>
                </div>
              ))}
          </div>
        </Modal>
      )}

      {/* ═══ ENTITY EDIT (F6 from dropdown) ═══════════════════════════════════ */}
      {entityEditOpen && entityEditData && (
        <CrudFormModal
          open={entityEditOpen}
          onClose={() => { setEntityEditOpen(false); setEntityEditData(null); }}
          title={`Edit — ${entityEditData.Name || entityEditData.Search_Value}`}
          schema={ACCOUNT_FORM_SCHEMA}
          initialValues={entityEditData}
          mode="edit"
          size="md"
          onSubmit={async (values) => {
            show({ type: 'success', title: 'Entity updated (mock)', description: values.Name });
          }}
        />
      )}

      {/* ═══ ENTITY ADD (F9 / Add button from dropdown) ═══════════════════════ */}
      {entityAddOpen && (
        <CrudFormModal
          open={entityAddOpen}
          onClose={() => { setEntityAddOpen(false); setEntityAddConfig(null); }}
          title="Add New Account"
          schema={ACCOUNT_FORM_SCHEMA}
          mode="add"
          size="md"
          onSubmit={async (values) => {
            const newAccount = {
              _id: 'acc' + Date.now(),
              Search_Value: values.Name,
              Name: values.Name,
              Mobile: values.Mobile || '',
              City: values.City || '',
              Business_Type: values.Business_Type || '',
            };
            MOCK_ACCOUNTS.push(newAccount);
            setAccountOptions([...MOCK_ACCOUNTS]);
            // Auto-select the newly created entity back in the picker
            entityAddConfig?._selectCallback?.(newAccount);
            show({ type: 'success', title: 'Account created', description: values.Name });
          }}
        />
      )}
    </PageLayout>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// VEHICLE FORM MODAL (uses hooks directly for full control over EntityPicker)
// ═══════════════════════════════════════════════════════════════════════════════

function VehicleFormModal({
  open, onClose, title, subtitle, mode,
  schema, initialValues,
  onSubmit,
  accountOptions, driverOptions,
  onAccountSearch, onDriverSearch,
  onEntityView, onEntityEdit, onEntityAdd,
}) {
  const form = useForm({
    fields: schema.fields,
    initialValues,
    onSubmit: async (values) => {
      await onSubmit(values);
      if (mode === 'add') form.reset();
    },
  });

  const deps = useFieldDependencies({
    dependencies: schema.dependencies,
    values: form.values,
    setField: form.setField,
  });

  const handleSave = async () => {
    const valid = await form.submit();
    return valid;
  };

  const handleSaveAndClose = async () => {
    const valid = await form.submit();
    if (valid) onClose();
  };

  // Build async options map per field
  const getAsyncOptions = useCallback((fieldName) => {
    const config = schema.fields[fieldName];
    const masterName = config?.masterName || config?.additionalInfo?.masterName;
    if (masterName === 'Search_Accounts') return accountOptions;
    if (masterName === 'Search_Drivers') return driverOptions;
    return [];
  }, [schema.fields, accountOptions, driverOptions]);

  const getAsyncSearch = useCallback((fieldName) => {
    const config = schema.fields[fieldName];
    const masterName = config?.masterName || config?.additionalInfo?.masterName;
    if (masterName === 'Search_Accounts') return onAccountSearch;
    if (masterName === 'Search_Drivers') return onDriverSearch;
    return undefined;
  }, [schema.fields, onAccountSearch, onDriverSearch]);

  // Custom render that injects async data into EntityPicker fields
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      size="sm"
      footer={
        <div className="flex items-center gap-2 justify-end">
          <Button size="sm" variant="primary" loading={form.isSubmitting} onClick={handleSave}>Save</Button>
          <Button size="sm" variant="success" loading={form.isSubmitting} onClick={handleSaveAndClose}>Save & Close</Button>
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
        </div>
      }
    >
      {Object.values(form.errors).some(Boolean) && (
        <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-600">
          Please fill all mandatory fields marked with *
        </div>
      )}

      <DynamicFormRenderer
        schema={schema}
        form={{
          ...form,
          // Override fieldProps to inject async data for EntityPicker fields
          fieldProps: (name) => {
            const base = form.fieldProps(name);
            const config = schema.fields[name];
            if (config?.fieldType === 'async-search-select') {
              return {
                ...base,
                asyncOptions: getAsyncOptions(name),
                onAsyncSearch: getAsyncSearch(name),
              };
            }
            return base;
          },
        }}
        deps={deps}
        size="sm"
        onEntityView={onEntityView}
        onEntityEdit={onEntityEdit}
        onEntityAdd={onEntityAdd}
      />
    </Modal>
  );
}
