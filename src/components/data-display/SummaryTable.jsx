import { useRef } from 'react';
import { Download, Printer } from 'lucide-react';

/**
 * SummaryTable
 *
 * Report-style table for MIS, P&L, Balance Sheet, GST Summary.
 * No virtualization, no sorting, no filters.
 * Sections with group headers, per-section totals, grand total row.
 * Print-optimized via @media print CSS.
 *
 * Props:
 *   title      {string}    - Report title shown above table
 *   subtitle   {string}    - Date range / period label
 *   columns    {Array}     - [{ key, header, width?, align?, format? }]
 *   sections   {Array}     - [{
 *                              label: string,         // Section group header
 *                              rows: object[],        // data rows
 *                              totalRow?: object,     // summary row for this section
 *                              labelColSpan?: number, // how many cols the group label spans
 *                            }]
 *   grandTotal {object}    - grand total values (keyed by column key)
 *   loading    {boolean}
 *   onExport   {() => void} - custom export handler (overrides default print)
 *   onPrint    {() => void} - custom print handler
 *   className  {string}
 *   rowKey     {string}    - unique key field in row objects (default: '_id')
 *
 * Column format values:
 *   'currency' → ₹1,23,456.00
 *   'decimal'  → 1,23,456.00
 *   'percent'  → 12.50%
 *   (default)  → plain value
 */
export function SummaryTable({
  title,
  subtitle,
  columns = [],
  sections = [],
  grandTotal = null,
  loading = false,
  onExport,
  onPrint,
  className = '',
  rowKey = '_id',
}) {
  const tableRef = useRef(null);

  const handlePrint = () => {
    if (onPrint) { onPrint(); return; }
    window.print();
  };

  const formatValue = (col, value) => {
    if (value === null || value === undefined) return '-';
    if (col.format === 'currency') {
      return `₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    if (col.format === 'decimal') {
      return Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    if (col.format === 'percent') {
      return `${Number(value).toFixed(2)}%`;
    }
    return value;
  };

  const colAlign = (col) => {
    if (col.align) return col.align;
    if (['currency', 'decimal', 'percent'].includes(col.format)) return 'right';
    return 'left';
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-xl border border-slate-200 p-6 ${className}`}>
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-8 bg-slate-100 rounded animate-pulse" style={{ width: `${60 + i * 5}%` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-xl border border-slate-200 overflow-hidden ${className}`}>
      {/* Header bar */}
      <div className="flex items-start justify-between px-5 py-4 border-b border-slate-200">
        <div>
          {title && <h2 className="text-base font-bold text-slate-900">{title}</h2>}
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2 no-print">
          {onExport && (
            <button
              onClick={onExport}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Download size={13} /> Export
            </button>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Printer size={13} /> Print
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table
          ref={tableRef}
          className="w-full text-xs border-collapse"
          style={{ minWidth: columns.reduce((w, c) => w + (c.width || 140), 0) }}
        >
          {/* Column headers */}
          <thead>
            <tr className="bg-slate-800 text-white">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width, minWidth: col.width || 80 }}
                  className={`px-4 py-3 font-semibold whitespace-nowrap ${
                    colAlign(col) === 'right' ? 'text-right' : colAlign(col) === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {sections.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400">
                  No data available
                </td>
              </tr>
            )}

            {sections.map((section, sIdx) => (
              <>
                {/* Section group header */}
                {section.label && (
                  <tr key={`section-${sIdx}-header`} className="bg-slate-100">
                    <td
                      colSpan={section.labelColSpan || columns.length}
                      className="px-4 py-2 font-semibold text-slate-700 text-[11px] uppercase tracking-wide"
                    >
                      {section.label}
                    </td>
                    {section.labelColSpan && section.labelColSpan < columns.length &&
                      columns.slice(section.labelColSpan).map((col) => (
                        <td key={col.key} className="px-4 py-2 text-right font-semibold text-slate-700">
                          {section.totalRow?.[col.key] !== undefined
                            ? formatValue(col, section.totalRow[col.key])
                            : ''}
                        </td>
                      ))
                    }
                  </tr>
                )}

                {/* Data rows */}
                {(section.rows || []).map((row, rIdx) => (
                  <tr
                    key={row[rowKey] || `${sIdx}-${rIdx}`}
                    className={`border-b border-slate-100 ${rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-2 text-slate-700 ${
                          colAlign(col) === 'right' ? 'text-right' : colAlign(col) === 'center' ? 'text-center' : 'text-left'
                        }`}
                      >
                        {col.render ? col.render(row[col.key], row) : formatValue(col, row[col.key])}
                      </td>
                    ))}
                  </tr>
                ))}

                {/* Section total row */}
                {section.totalRow && !section.label && (
                  <tr key={`section-${sIdx}-total`} className="bg-slate-100 border-t border-slate-300 font-semibold">
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-2.5 text-slate-800 ${
                          colAlign(col) === 'right' ? 'text-right' : colAlign(col) === 'center' ? 'text-center' : 'text-left'
                        }`}
                      >
                        {section.totalRow[col.key] !== undefined
                          ? formatValue(col, section.totalRow[col.key])
                          : ''}
                      </td>
                    ))}
                  </tr>
                )}
              </>
            ))}

            {/* Grand total row */}
            {grandTotal && (
              <tr className="bg-slate-800 text-white font-bold border-t-2 border-slate-400">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 ${
                      colAlign(col) === 'right' ? 'text-right' : colAlign(col) === 'center' ? 'text-center' : 'text-left'
                    }`}
                  >
                    {grandTotal[col.key] !== undefined
                      ? formatValue(col, grandTotal[col.key])
                      : grandTotal.__label && col.key === columns[0].key
                        ? grandTotal.__label
                        : ''}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { font-size: 11px; }
          table { page-break-inside: auto; }
          tr { page-break-inside: avoid; page-break-after: auto; }
        }
      `}</style>
    </div>
  );
}
