import { useState } from 'react';
import { Plus, RefreshCw, Download, Printer } from 'lucide-react';
import { DataTable } from '../components/data-display/DataTable';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { SearchInput } from '../components/ui/Input';
import { DocsLayout, Section } from './DocsLayout';
import { consignmentNotes, cnColumns } from '../data/consignmentNotes';
import { useToast } from '../components/ui/Toast';

const columns = cnColumns.map(c => ({
  ...c,
  render: c.key === 'status'
    ? (v) => <StatusBadge status={v} />
    : c.key === 'freight'
    ? (v) => <span className="font-medium">₹{v?.toLocaleString()}</span>
    : undefined,
}));

export default function TablesPage() {
  const { show } = useToast();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const filtered = search
    ? consignmentNotes.filter(r =>
        Object.values(r).some(v => String(v ?? '').toLowerCase().includes(search.toLowerCase()))
      )
    : consignmentNotes;

  const simulateLoad = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <DocsLayout title="Tables" description="Data table with sorting, column filtering, row selection, expandable rows, and toolbar.">

      <Section title="Full-Featured Data Table" description="Click column headers to sort. Click the filter icon (▽) in any header for per-column filtering. Select rows with checkboxes.">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          onView={r => show({ type: 'info', title: 'View CN', message: `Viewing ${r.cnNo}` })}
          onEdit={r => show({ type: 'success', title: 'Edit CN', message: `Editing ${r.cnNo}` })}
          onDelete={r => show({ type: 'warning', title: 'Delete', message: `Delete ${r.cnNo}?` })}
          toolbar={
            <>
              <SearchInput
                placeholder="Search all columns..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onClear={() => setSearch('')}
                size="sm"
                className="w-52"
              />
              <Button size="sm" variant="ghost" iconOnly icon={<RefreshCw size={13} />} onClick={simulateLoad} title="Refresh" />
              <Button size="sm" variant="ghost" iconOnly icon={<Download size={13} />} title="Export" />
              <Button size="sm" variant="ghost" iconOnly icon={<Printer size={13} />} title="Print" />
            </>
          }
        />
      </Section>

      <Section title="Expandable Rows" description="Click the expand arrow to see sub-row details.">
        <DataTable
          columns={[
            { key: 'cnNo', header: 'CN No', width: 90 },
            { key: 'date', header: 'Date', width: 110 },
            { key: 'consignor', header: 'Consignor' },
            { key: 'status', header: 'Status', width: 130, render: v => <StatusBadge status={v} /> },
          ]}
          data={consignmentNotes.slice(0, 8)}
          selectable={false}
          expandable={(row) => (
            <div className="grid grid-cols-4 gap-4">
              {[
                { label: 'From → To', value: `${row.from} → ${row.to}` },
                { label: 'Boxes', value: row.boxes },
                { label: 'Actual Weight', value: `${row.actualWeight} kg` },
                { label: 'Freight', value: `₹${row.freight?.toLocaleString()}` },
                { label: 'PRS No', value: row.prsNo },
                { label: 'DRS No', value: row.drsNo || '—' },
                { label: 'Invoice', value: row.invoiceNo },
                { label: 'E-way Bill', value: row.ewayBill || '—' },
              ].map(f => (
                <div key={f.label}>
                  <p className="text-[10px] text-slate-400 uppercase font-medium">{f.label}</p>
                  <p className="text-xs text-slate-700 mt-0.5 font-medium">{f.value}</p>
                </div>
              ))}
            </div>
          )}
        />
      </Section>

      <Section title="Grouped Rows (groupBy)" description="Rows grouped by Status. Click a group header to collapse/expand. Subtotals shown per group.">
        <DataTable
          columns={[
            { key: 'cnNo', header: 'CN No', width: 90 },
            { key: 'date', header: 'Date', width: 110 },
            { key: 'consignor', header: 'Consignor' },
            { key: 'status', header: 'Status', width: 130, render: v => <StatusBadge status={v} /> },
            { key: 'freight', header: 'Freight', width: 110, align: 'right', total: 'sum', format: 'currency',
              render: v => <span className="font-medium">₹{v?.toLocaleString()}</span> },
          ]}
          data={consignmentNotes}
          selectable={false}
          actions={false}
          groupBy="status"
          groupCollapsedByDefault={false}
        />
      </Section>

      <Section title="Loading Skeleton" description="Shown while data is fetching.">
        <DataTable columns={columns.slice(0, 6)} data={[]} loading={true} />
      </Section>

      <Section title="Empty State">
        <DataTable
          columns={columns.slice(0, 5)}
          data={[]}
          emptyMessage="No consignment notes found. Click ADD to create the first one."
        />
      </Section>

      <Section title="Status Badges Reference" description="All status badges used in CN module.">
        <div className="flex flex-wrap gap-2">
          {['Booked', 'In Transit', 'Out for Delivery', 'Delivered', 'Cancelled', 'On Hold', 'Pending'].map(s => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {['default', 'primary', 'success', 'warning', 'danger', 'info', 'purple', 'orange'].map(v => (
            <Badge key={v} variant={v} dot>{v}</Badge>
          ))}
        </div>
      </Section>

    </DocsLayout>
  );
}
