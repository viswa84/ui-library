import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

const PAGE_SIZE_OPTIONS = [25, 50, 100, 200];

/**
 * PaginationBar
 *
 * Shared pagination control used by SimpleTable and useListPage.
 * Gracefully degrades when totalCount is unknown.
 *
 * Props:
 *   page          {number}   current page (1-based)
 *   limit         {number}   rows per page
 *   totalCount    {number|null} total records (null = unknown)
 *   totalPages    {number|null} total pages  (null = unknown)
 *   hasNextPage   {boolean}
 *   hasPreviousPage {boolean}
 *   goToPage      {(n: number) => void}
 *   setLimit      {(n: number) => void}
 *   className     {string}
 */
export function PaginationBar({
  page,
  limit,
  totalCount = null,
  totalPages = null,
  hasNextPage,
  hasPreviousPage,
  goToPage,
  setLimit,
  className = '',
}) {
  const from = totalCount !== null ? (page - 1) * limit + 1 : null;
  const to   = totalCount !== null ? Math.min(page * limit, totalCount) : null;

  return (
    <div className={`flex items-center justify-between px-3 py-2 border-t border-slate-200 bg-white text-xs text-slate-500 select-none ${className}`}>
      {/* Left: record count + page size selector */}
      <div className="flex items-center gap-3">
        <span className="text-slate-600">
          {totalCount !== null
            ? `${from.toLocaleString('en-IN')}–${to.toLocaleString('en-IN')} of ${totalCount.toLocaleString('en-IN')} records`
            : `Page ${page}`}
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-400">Show</span>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="h-6 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-700 focus:outline-none focus:border-primary-500 cursor-pointer"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
          <span className="text-slate-400">/ page</span>
        </div>
      </div>

      {/* Right: navigation */}
      <div className="flex items-center gap-1">
        <NavBtn onClick={() => goToPage(1)} disabled={!hasPreviousPage} title="First page">
          <ChevronsLeft size={13} />
        </NavBtn>
        <NavBtn onClick={() => goToPage(page - 1)} disabled={!hasPreviousPage} title="Previous page">
          <ChevronLeft size={13} />
        </NavBtn>

        {/* Page indicator */}
        <div className="flex items-center gap-1 px-2">
          <span className="min-w-[22px] h-6 flex items-center justify-center rounded bg-primary-600 text-white font-semibold px-1.5">
            {page}
          </span>
          {totalPages !== null && (
            <span className="text-slate-400">of {totalPages.toLocaleString('en-IN')}</span>
          )}
        </div>

        <NavBtn onClick={() => goToPage(page + 1)} disabled={!hasNextPage} title="Next page">
          <ChevronRight size={13} />
        </NavBtn>
        {totalPages !== null && (
          <NavBtn onClick={() => goToPage(totalPages)} disabled={!hasNextPage} title="Last page">
            <ChevronsRight size={13} />
          </NavBtn>
        )}
      </div>
    </div>
  );
}

function NavBtn({ onClick, disabled, title, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="w-6 h-6 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
    >
      {children}
    </button>
  );
}
