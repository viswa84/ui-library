import { useMemo, useState } from 'react';
import {
  Plus, Eye, Pencil, Copy, Trash2, RefreshCw, Printer, Download, X, Filter, CalendarDays,
} from 'lucide-react';
import { PageLayout } from '../../components/layout/PageLayout';
import { DataTable } from '../../components/data-display/DataTable';
import { Button } from '../../components/ui/Button';
import { SearchInput } from '../../components/ui/Input';
import { ConfirmModal } from '../../components/ui/Modal';
import { useToast } from '../../components/ui/Toast';
import { Badge } from '../../components/ui/Badge';
import BillForm from './BillForm';

function StatusChip({ status }) {
  const variantMap = {
    Draft: 'default',
    'Pending Approval': 'warning',
    Approved: 'success',
    Posted: 'info',
    'On Hold': 'danger',
  };

  return (
    <Badge variant={variantMap[status] || 'default'} dot>
      {status}
    </Badge>
  );
}

function formatMoney(value) {
  return `Rs. ${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function getUniqueJoined(items, key, separator = ', ') {
  return [...new Set((items || []).map((item) => String(item?.[key] ?? '').trim()).filter(Boolean))].join(separator);
}

function calculateTotalTax(items) {
  return Number((items || []).reduce((sum, item) => {
    const amount = toNumber(item.amount);
    const taxRate = toNumber(item.taxRate);
    return sum + ((amount * taxRate) / 100);
  }, 0).toFixed(2));
}

function normalizeBillRow(row, partyProfiles) {
  const items = row.items || [];
  const taxRates = [...new Set(items.map((item) => toNumber(item.taxRate)).filter(Boolean))].sort((a, b) => a - b);
  const taxGroups = [...new Set(items.map((item) => item.tax).filter(Boolean))];
  const profile = partyProfiles?.[row.partyAccount] || {};

  return {
    ...row,
    gstPercentage: taxRates.join(', '),
    hsnCode: getUniqueJoined(items, 'hsn'),
    totalTax: row.totalTax ?? calculateTotalTax(items),
    taxMode: row.taxMode || (taxGroups.length > 1 ? 'Line Itemwise' : 'Common'),
    businessState: row.businessState || profile.businessState || 'Maharashtra',
    taxGroupName: row.taxGroupName || taxGroups.join(', '),
    rcmLabel: row.rcm ? 'YES' : 'NO',
  };
}

export default function BillListPage({
  pageTitle,
  pageDescription,
  breadcrumbLabel,
  billType,
  initialRows,
  partyAccounts,
  partyProfiles,
  accountOptions,
  orderOptions,
  itemCatalog,
  taxOptions,
  orderLabel,
}) {
  const { show } = useToast();
  const [rows, setRows] = useState(initialRows);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [editData, setEditData] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const columns = useMemo(() => [
    {
      key: 'billDate',
      header: 'Bill Date',
      width: 110,
      footer: ({ rows: footerRows }) => `Rows: ${footerRows.length}`,
    },
    { key: 'billNo', header: 'Invoice No', width: 130 },
    { key: 'partyAccount', header: 'Party Account', width: 260 },
    { key: 'gstPercentage', header: 'GST Percentage', width: 130 },
    { key: 'hsnCode', header: 'HSN Code', width: 190 },
    {
      key: 'taxableAmount',
      header: 'Taxable Amount',
      width: 150,
      align: 'right',
      total: 'sum',
      format: 'currency',
      render: (value) => formatMoney(value),
    },
    {
      key: 'totalTax',
      header: 'Total Tax',
      width: 140,
      align: 'right',
      total: 'sum',
      format: 'currency',
      render: (value) => formatMoney(value),
    },
    {
      key: 'totalAmount',
      header: 'Amount',
      width: 150,
      align: 'right',
      total: 'sum',
      format: 'currency',
      render: (value) => formatMoney(value),
    },
    { key: 'taxMode', header: 'Tax', width: 140 },
    { key: 'rcmLabel', header: 'RCM', width: 80, align: 'center' },
    { key: 'businessState', header: 'Business State', width: 150 },
    { key: 'taxGroupName', header: 'Tax Group Name', width: 190 },
    {
      key: 'totalQty',
      header: 'Quantity',
      width: 100,
      align: 'right',
      total: 'sum',
      format: 'decimal',
      render: (value) => Number(value || 0).toFixed(2),
    },
    { key: 'accountName', header: billType === 'sales' ? 'Sales Account' : 'Purchase Account', width: 190 },
    { key: 'orderRef', header: orderLabel, width: 170 },
    { key: 'status', header: 'Status', width: 150, render: (value) => <StatusChip status={value} /> },
  ], [billType, orderLabel]);

  const normalizedRows = useMemo(
    () => rows.map((row) => normalizeBillRow(row, partyProfiles)),
    [partyProfiles, rows],
  );

  let data = normalizedRows;
  if (search) {
    data = data.filter((row) => Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(search.toLowerCase())));
  }
  if (statusFilter) {
    data = data.filter((row) => row.status === statusFilter);
  }
  if (dateFrom) {
    data = data.filter((row) => row.billDate >= dateFrom);
  }
  if (dateTo) {
    data = data.filter((row) => row.billDate <= dateTo);
  }

  const filterChips = [];
  if (dateFrom || dateTo) filterChips.push({ label: `Date: ${dateFrom || '...'} -> ${dateTo || '...'}`, onRemove: () => { setDateFrom(''); setDateTo(''); } });
  if (statusFilter) filterChips.push({ label: `Status: ${statusFilter}`, onRemove: () => setStatusFilter('') });
  if (search) filterChips.push({ label: `Search: "${search}"`, onRemove: () => setSearch('') });

  const openAdd = () => {
    setEditData(null);
    setFormMode('add');
  };

  const openEdit = (row) => {
    setSelectedRow(row);
    setEditData(row);
    setFormMode('edit');
  };

  const handleSave = (bill) => {
    const nextBill = normalizeBillRow(bill, partyProfiles);

    setRows((previous) => {
      if (formMode === 'edit' && editData) {
        return previous.map((row) => (row.id === editData.id ? { ...row, ...nextBill, id: editData.id } : row));
      }
      return [{ ...nextBill, id: Date.now() }, ...previous];
    });

    setSelectedRow((previous) => (
      previous?.id === editData?.id
        ? { ...nextBill, id: editData.id }
        : previous
    ));
    setFormMode(null);
    setEditData(null);
    show({
      type: 'success',
      title: formMode === 'edit' ? `${pageTitle} updated` : `${pageTitle} created`,
      message: `${nextBill.billNo} saved successfully.`,
    });
  };

  const handleRefresh = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      show({ type: 'success', title: 'Refreshed', message: `${pageTitle} data updated.` });
    }, 800);
  };

  return (
    <PageLayout>
      <div className="p-4 flex flex-col gap-3 min-h-full">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-900">{pageTitle}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{pageDescription}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Billing</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-800 font-medium">{breadcrumbLabel}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-600">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(event) => setDateFrom(event.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-600">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(event) => setDateTo(event.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-600">Status</label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-8 text-xs px-2.5 rounded-md border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none bg-white"
            >
              <option value="">All Statuses</option>
              {['Draft', 'Pending Approval', 'Approved', 'Posted', 'On Hold'].map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>
          <SearchInput
            placeholder={`Search ${pageTitle.toLowerCase()}, party, account...`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onClear={() => setSearch('')}
            size="md"
            className="w-80"
          />
          <Button size="md" variant="secondary" icon={<Filter size={13} />}>Filter</Button>
          <Button size="md" variant="secondary" icon={<CalendarDays size={13} />}>GO</Button>
          {filterChips.length > 0 && (
            <button
              onClick={() => { setSearch(''); setDateFrom(''); setDateTo(''); setStatusFilter(''); }}
              className="text-xs text-red-500 hover:underline ml-auto"
            >
              Clear All
            </button>
          )}
        </div>

        {filterChips.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {filterChips.map((chip, index) => (
              <span key={index} className="inline-flex items-center gap-1.5 text-xs bg-primary-50 text-primary-700 border border-primary-200 px-2.5 py-1 rounded-full">
                {chip.label}
                <button onClick={chip.onRemove} className="hover:text-primary-900"><X size={10} /></button>
              </span>
            ))}
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex flex-wrap items-center gap-1.5">
          <Button size="sm" icon={<Plus size={13} />} onClick={openAdd}>ADD</Button>
          <Button size="sm" variant="secondary" icon={<Eye size={13} />} disabled={!selectedRow} onClick={() => show({ type: 'info', title: 'View', message: `Viewing ${selectedRow?.billNo}` })}>VIEW</Button>
          <Button size="sm" variant="secondary" icon={<Pencil size={13} />} disabled={!selectedRow} onClick={() => openEdit(selectedRow)}>EDIT</Button>
          <Button size="sm" variant="secondary" icon={<Copy size={13} />} disabled={!selectedRow} onClick={() => show({ type: 'info', title: 'Copy', message: `${selectedRow?.billNo} copied into a new draft.` })}>COPY</Button>
          <Button size="sm" variant="danger-outline" icon={<Trash2 size={13} />} disabled={!selectedRow} onClick={() => setDeleteOpen(true)}>DELETE</Button>
          <div className="w-px bg-slate-200 mx-1 h-5" />
          <Button size="sm" variant="ghost" iconOnly icon={<RefreshCw size={14} />} title="Refresh" onClick={handleRefresh} />
          <Button size="sm" variant="ghost" iconOnly icon={<Printer size={14} />} title="Print" />
          <Button size="sm" variant="ghost" iconOnly icon={<Download size={14} />} title="Export" />
          <div className="ml-auto text-xs text-slate-500">{data.length} record{data.length !== 1 ? 's' : ''}</div>
        </div>

        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          onView={(row) => show({ type: 'info', title: 'View Bill', message: `Viewing ${row.billNo}` })}
          onEdit={(row) => openEdit(row)}
          onDelete={(row) => { setSelectedRow(row); setDeleteOpen(true); }}
          onRowClick={(row) => setSelectedRow((previous) => (previous?.id === row.id ? null : row))}
          onRowDoubleClick={openEdit}
          hiddenColumns={['accountName', 'orderRef']}
          bodyHeight={520}
          virtualized
          toolbar={(
            <>
              <SearchInput
                placeholder="Table Search (F1)"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onClear={() => setSearch('')}
                size="sm"
                className="w-56"
              />
              <span className="text-[11px] text-slate-400">Double-click a row to open edit mode</span>
            </>
          )}
          rowClassName={(row) => row?.id === selectedRow?.id ? 'bg-primary-50 ring-1 ring-inset ring-primary-200' : ''}
          className="flex-1"
        />
      </div>

      {formMode && (
        <BillForm
          key={`${billType}-${formMode}-${editData?.id || 'new'}`}
          open={Boolean(formMode)}
          onClose={() => { setFormMode(null); setEditData(null); }}
          editData={editData}
          onSave={handleSave}
          billType={billType}
          partyAccounts={partyAccounts}
          accountOptions={accountOptions}
          orderOptions={orderOptions}
          itemCatalog={itemCatalog}
          taxOptions={taxOptions}
        />
      )}

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          if (selectedRow) {
            setRows((previous) => previous.filter((row) => row.id !== selectedRow.id));
            show({ type: 'success', title: 'Deleted', message: `${selectedRow.billNo} has been deleted.` });
          }
          setDeleteOpen(false);
          setSelectedRow(null);
        }}
        title={`Delete ${pageTitle}`}
        message={`Are you sure you want to delete ${selectedRow?.billNo}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmVariant="danger"
      />
    </PageLayout>
  );
}
