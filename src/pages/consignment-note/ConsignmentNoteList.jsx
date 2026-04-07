import { useState } from 'react';
import {
  Plus, Eye, Pencil, Copy, Trash2, RefreshCw, Printer, Lock,
  Columns3, Download, X, Filter
} from 'lucide-react';
import { PageLayout } from '../../components/layout/PageLayout';
import { DataTable } from '../../components/data-display/DataTable';
import { Button } from '../../components/ui/Button';
import { SearchInput } from '../../components/ui/Input';
import { StatusBadge } from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import ConsignmentNoteForm from './ConsignmentNoteForm';
import { consignmentNotes, cnStatuses } from '../../data/consignmentNotes';

const columns = [
  { key: 'cnNo', header: 'CN No', width: 90 },
  { key: 'date', header: 'Date', width: 110 },
  { key: 'from', header: 'From', width: 100 },
  { key: 'to', header: 'To', width: 100 },
  { key: 'consignor', header: 'Consignor', width: 190 },
  { key: 'consignee', header: 'Consignee', width: 190 },
  { key: 'boxes', header: 'Boxes', width: 65 },
  { key: 'actualWeight', header: 'Actual Wt', width: 90, render: v => `${v} kg` },
  { key: 'freight', header: 'Freight', width: 90, render: v => `₹${v?.toLocaleString()}` },
  { key: 'serviceType', header: 'Service', width: 120 },
  { key: 'freightType', header: 'Pay Mode', width: 85 },
  { key: 'prsNo', header: 'PRS No', width: 85 },
  { key: 'drsNo', header: 'DRS No', width: 85, render: v => v || '—' },
  { key: 'invoiceNo', header: 'Invoice', width: 85 },
  { key: 'status', header: 'Status', width: 130, render: v => <StatusBadge status={v} /> },
];

export default function ConsignmentNoteList() {
  const { show } = useToast();
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteRow, setDeleteRow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  // Filter data
  let data = consignmentNotes;
  if (search) data = data.filter(r => Object.values(r).some(v => String(v ?? '').toLowerCase().includes(search.toLowerCase())));
  if (statusFilter) data = data.filter(r => r.status === statusFilter);

  const filterChips = [];
  if (dateFrom || dateTo) filterChips.push({ label: `Date: ${dateFrom || '…'} → ${dateTo || '…'}`, onRemove: () => { setDateFrom(''); setDateTo(''); } });
  if (statusFilter) filterChips.push({ label: `Status: ${statusFilter}`, onRemove: () => setStatusFilter('') });
  if (search) filterChips.push({ label: `Search: "${search}"`, onRemove: () => setSearch('') });

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => { setLoading(false); show({ type: 'success', title: 'Refreshed', message: 'Data updated successfully.' }); }, 1000);
  };

  return (
    <PageLayout>
      <div className="p-4 flex flex-col gap-3 min-h-full">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-900">Consignment Notes (LR)</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage and track all LR records</p>
          </div>
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Operations</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-800 font-medium">Consignment Notes</span>
          </div>
        </div>

        {/* Date range + search + status filter */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-600">From Date</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-600">To Date</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none" />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-600">Status</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none bg-white"
            >
              <option value="">All Statuses</option>
              {cnStatuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <SearchInput
            placeholder="Search consignor, consignee, CN No..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            size="md"
            className="w-72"
          />
          <Button size="md" variant="secondary" icon={<Filter size={13} />} onClick={() => {}}>Filter</Button>
          {filterChips.length > 0 && (
            <button onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); setStatusFilter(''); }}
              className="text-xs text-red-500 hover:underline ml-auto">
              Clear All
            </button>
          )}
        </div>

        {/* Active filter chips */}
        {filterChips.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filterChips.map((chip, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 text-xs bg-primary-50 text-primary-700 border border-primary-200 px-2.5 py-1 rounded-full">
                {chip.label}
                <button onClick={chip.onRemove} className="hover:text-primary-900"><X size={10} /></button>
              </span>
            ))}
          </div>
        )}

        {/* Action toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center gap-1.5">
          <Button size="sm" icon={<Plus size={13} />} onClick={() => { setEditData(null); setFormOpen(true); }}>ADD</Button>
          <Button size="sm" variant="secondary" icon={<Eye size={13} />} disabled={!selectedRow} onClick={() => show({ type: 'info', title: 'View', message: `Viewing ${selectedRow?.cnNo}` })}>VIEW</Button>
          <Button size="sm" variant="secondary" icon={<Pencil size={13} />} disabled={!selectedRow} onClick={() => { setEditData(selectedRow); setFormOpen(true); }}>EDIT</Button>
          <Button size="sm" variant="secondary" icon={<Copy size={13} />} disabled={!selectedRow}>COPY</Button>
          <Button size="sm" variant="danger-outline" icon={<Trash2 size={13} />} disabled={!selectedRow}
            onClick={() => { setDeleteRow(selectedRow); setDeleteOpen(true); }}>
            DELETE
          </Button>
          <div className="w-px bg-slate-200 mx-1 h-5" />
          <Button size="sm" variant="ghost" iconOnly icon={<RefreshCw size={14} />} title="Refresh" onClick={handleRefresh} />
          <Button size="sm" variant="ghost" iconOnly icon={<Printer size={14} />} title="Print" />
          <Button size="sm" variant="ghost" iconOnly icon={<Lock size={14} />} title="Lock" />
          <Button size="sm" variant="ghost" iconOnly icon={<Download size={14} />} title="Export" />
          <div className="ml-auto text-xs text-slate-500">
            {data.length} record{data.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          onView={r => show({ type: 'info', title: 'View CN', message: `Viewing ${r.cnNo}` })}
          onEdit={r => { setEditData(r); setFormOpen(true); }}
          onDelete={r => { setDeleteRow(r); setDeleteOpen(true); }}
          onRowClick={r => setSelectedRow(prev => prev?.id === r.id ? null : r)}
          rowClassName={r => r?.id === selectedRow?.id ? 'bg-primary-50 ring-1 ring-inset ring-primary-200' : ''}
          className="flex-1"
        />
      </div>

      {/* Add / Edit Form Modal */}
      <ConsignmentNoteForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editData={editData}
        onSave={() => {
          setFormOpen(false);
          show({ type: 'success', title: editData ? 'CN Updated' : 'CN Created', message: `Consignment note ${editData ? 'updated' : 'created'} successfully.` });
        }}
      />

      {/* Delete confirm */}
      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => { setDeleteOpen(false); show({ type: 'success', title: 'Deleted', message: `CN ${deleteRow?.cnNo} has been deleted.` }); }}
        title="Delete Consignment Note"
        message={`Are you sure you want to delete CN ${deleteRow?.cnNo}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
      />
    </PageLayout>
  );
}
