import { useState } from 'react';
import { Plus, Eye, Pencil, Trash2, RefreshCw, Download, Users } from 'lucide-react';
import { PageLayout } from '../../components/layout/PageLayout';
import { DataTable } from '../../components/data-display/DataTable';
import { Button } from '../../components/ui/Button';
import { SearchInput } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import CustomerAccountForm from './CustomerAccountForm';

const sampleAccounts = [
  { id: 1, code: 'CA-001', name: 'ITC Limited', type: 'Customer Account', city: 'Mumbai', gstin: '27AAACS0296G2Z7', mobile: '9876543210', kam: 'Rahul Sharma', balance: '₹1,24,500', status: 'Active' },
  { id: 2, code: 'CA-002', name: 'Tata Motors Ltd', type: 'Customer Account', city: 'Pune', gstin: '27AAACT2727Q1ZP', mobile: '9876543211', kam: 'Priya Mehta', balance: '₹2,80,000', status: 'Active' },
  { id: 3, code: 'CA-003', name: 'Reliance Industries', type: 'Both', city: 'Mumbai', gstin: '27AAACR5055K1ZC', mobile: '9876543212', kam: 'Suresh Kumar', balance: '₹5,60,000', status: 'Active' },
  { id: 4, code: 'CA-004', name: 'Infosys BPM Ltd', type: 'Customer Account', city: 'Bengaluru', gstin: '29AABCI1681L1ZH', mobile: '9876543213', kam: 'Anjali Singh', balance: '₹95,200', status: 'Verified' },
  { id: 5, code: 'CA-005', name: 'Mahindra & Mahindra', type: 'Customer Account', city: 'Mumbai', gstin: '27AAACM0248N1ZP', mobile: '9876543214', kam: 'Rahul Sharma', balance: '₹3,40,000', status: 'Active' },
  { id: 6, code: 'CA-006', name: 'Bajaj Auto Ltd', type: 'Customer Account', city: 'Pune', gstin: '27AAACB0118H1ZU', mobile: '9876543215', kam: 'Dnyanshwar Late', balance: '₹2,10,500', status: 'KYC Pending' },
  { id: 7, code: 'CA-007', name: 'Asian Paints Ltd', type: 'Customer Account', city: 'Mumbai', gstin: '27AAACA1350L1ZQ', mobile: '9876543216', kam: 'Priya Mehta', balance: '₹75,000', status: 'Active' },
  { id: 8, code: 'CA-008', name: 'Godrej & Boyce', type: 'Both', city: 'Mumbai', gstin: '27AAACG0408Q1Z9', mobile: '9876543217', kam: 'Suresh Kumar', balance: '₹1,85,000', status: 'Locked' },
];

const columns = [
  { key: 'code', header: 'Code', width: 90 },
  { key: 'name', header: 'Party Name', width: 220 },
  { key: 'type', header: 'Type', width: 150 },
  { key: 'city', header: 'City', width: 110 },
  { key: 'gstin', header: 'GSTIN', width: 180 },
  { key: 'mobile', header: 'Mobile', width: 120 },
  { key: 'kam', header: 'KAM', width: 140 },
  { key: 'balance', header: 'Balance', width: 110 },
  { key: 'status', header: 'Status', width: 120, render: v => <StatusBadge status={v} /> },
];

export default function CustomerAccountList() {
  const { show } = useToast();
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [loading, setLoading] = useState(false);

  let data = sampleAccounts;
  if (search) data = data.filter(r => Object.values(r).some(v => String(v ?? '').toLowerCase().includes(search.toLowerCase())));

  return (
    <PageLayout>
      <div className="p-4 flex flex-col gap-3 min-h-full">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-900">Customer Accounts</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage customers, vendors and party accounts</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Masters</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-800 font-medium">Customer Accounts</span>
          </div>
        </div>

        {/* Search bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3">
          <SearchInput
            placeholder="Search by name, GSTIN, city, KAM..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            size="md"
            className="w-80"
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-xs text-red-500 hover:underline">Clear</button>
          )}
        </div>

        {/* Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center gap-1.5">
          <Button size="sm" icon={<Plus size={13} />} onClick={() => { setEditData(null); setFormOpen(true); }}>ADD</Button>
          <Button size="sm" variant="secondary" icon={<Eye size={13} />} disabled={!selectedRow}>VIEW</Button>
          <Button size="sm" variant="secondary" icon={<Pencil size={13} />} disabled={!selectedRow}
            onClick={() => { setEditData(selectedRow); setFormOpen(true); }}>EDIT</Button>
          <Button size="sm" variant="danger-outline" icon={<Trash2 size={13} />} disabled={!selectedRow}
            onClick={() => { setDeleteRow(selectedRow); setDeleteOpen(true); }}>DELETE</Button>
          <div className="w-px bg-slate-200 mx-1 h-5" />
          <Button size="sm" variant="ghost" iconOnly icon={<RefreshCw size={14} />} title="Refresh"
            onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); show({ type: 'success', title: 'Refreshed' }); }, 800); }} />
          <Button size="sm" variant="ghost" iconOnly icon={<Download size={14} />} title="Export" />
          <div className="ml-auto text-xs text-slate-500">{data.length} record{data.length !== 1 ? 's' : ''}</div>
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          onView={r => show({ type: 'info', title: 'View Account', message: r.name })}
          onEdit={r => { setEditData(r); setFormOpen(true); }}
          onDelete={r => { setDeleteRow(r); setDeleteOpen(true); }}
          onRowClick={r => setSelectedRow(prev => prev?.id === r.id ? null : r)}
          rowClassName={r => r?.id === selectedRow?.id ? 'bg-primary-50 ring-1 ring-inset ring-primary-200' : ''}
          className="flex-1"
        />
      </div>

      <CustomerAccountForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editData={editData}
        onSave={() => {
          setFormOpen(false);
          show({ type: 'success', title: editData ? 'Account Updated' : 'Account Created', message: `Customer account ${editData ? 'updated' : 'created'} successfully.` });
        }}
      />

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => { setDeleteOpen(false); show({ type: 'success', title: 'Deleted', message: `Account ${deleteRow?.name} deleted.` }); }}
        title="Delete Account"
        message={`Are you sure you want to delete ${deleteRow?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
      />
    </PageLayout>
  );
}
