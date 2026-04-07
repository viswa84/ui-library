/**
 * columnConfig.js
 *
 * Pure function — no React, no Apollo, no side effects.
 * Converts the backend GetUserTableColumnManagementWithUserId_Page_ID array
 * into TanStack-compatible column definitions for DataTable / ServerTable.
 *
 * DataTable/ServerTable column shape:
 *   { key, header, width?, align?, total?, format?, render?, sortable?, filterable? }
 *
 * @param {Array}  configItems     - raw array from column management query
 * @param {Object} renderOverrides - map of Field_Name → (value, row) => ReactNode
 * @param {Object} widthOverrides  - map of Field_Name → pixel width number
 * @returns {Array} column definitions
 */
export function buildColumnDefs(configItems = [], renderOverrides = {}, widthOverrides = {}) {
  return configItems
    // 1. Only show columns where Status is truthy
    .filter((item) => Boolean(item.Status))
    // 2. Sort by Serial_No (user-defined order)
    .sort((a, b) => (a.Serial_No ?? 999) - (b.Serial_No ?? 999))
    // 3. Map each config item to a column def
    .map((item) => {
      const fieldName = item.Field_Name;

      const def = {
        key: fieldName,
        header: item.Table_Column_Name || fieldName,
        width: widthOverrides[fieldName] ?? estimateWidth(item),
        align: item.Align || guessAlign(fieldName),
        // Column_Total: 0=none, 1=sum, 2=count
        total: columnTotalMode(item.Column_Total),
        format: item.Format || undefined,
        sortable: item.Sortable !== false,
        filterable: item.Filterable !== false,
      };

      // Caller-supplied custom render takes full priority
      if (renderOverrides[fieldName]) {
        def.render = renderOverrides[fieldName];
      } else if (item.Table_View) {
        // Table_View: show value with tooltip annotation
        def.render = (value) =>
          value !== null && value !== undefined
            ? <span title={item.Table_View}>{value}</span>
            : '-';
      }

      return def;
    });
}

/**
 * columnTotalMode
 * 0 / falsy → undefined (no footer)
 * 1 → 'sum'
 * 2 → 'count'
 */
function columnTotalMode(columnTotal) {
  if (!columnTotal) return undefined;
  if (columnTotal === 2 || columnTotal === '2') return 'count';
  return 'sum';
}

/**
 * estimateWidth
 * Heuristic: derive a sensible pixel width from the label length.
 */
function estimateWidth(item) {
  const label = item.Table_Column_Name || item.Field_Name || '';
  const len = label.length;
  if (len <= 4)  return 70;
  if (len <= 8)  return 100;
  if (len <= 12) return 130;
  if (len <= 18) return 160;
  return 200;
}

/**
 * guessAlign
 * Amount/price/qty/total columns are right-aligned by convention.
 */
function guessAlign(fieldName) {
  const lower = fieldName.toLowerCase();
  if (
    lower.includes('amount') ||
    lower.includes('total') ||
    lower.includes('price') ||
    lower.includes('rate') ||
    lower.includes('qty') ||
    lower.includes('quantity') ||
    lower.includes('tax') ||
    lower.includes('balance') ||
    lower.includes('debit') ||
    lower.includes('credit')
  ) {
    return 'right';
  }
  return 'left';
}
