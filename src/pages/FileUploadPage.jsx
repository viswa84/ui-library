import { FileUpload, DocumentRow } from '../components/ui/FileUpload';
import { DocsLayout, Section } from './DocsLayout';

export default function FileUploadPage() {
  return (
    <DocsLayout title="File Upload" description="Drag-and-drop zones, file lists with progress, image previews, and document row components.">

      <Section title="Drag & Drop Upload Zone" description="Drag files here or click to browse.">
        <div className="max-w-md">
          <FileUpload label="Upload Documents" multiple accept=".pdf,.doc,.docx,.xls,.xlsx" maxSize={5 * 1024 * 1024} />
        </div>
      </Section>

      <Section title="Image Upload (Multiple)" description="Upload images with thumbnail preview.">
        <div className="max-w-md">
          <FileUpload label="Upload Images" multiple accept=".jpg,.jpeg,.png,.gif,.webp" />
        </div>
      </Section>

      <Section title="Single File Upload">
        <div className="max-w-xs">
          <FileUpload label="Upload LR Copy (PDF only)" accept=".pdf" maxSize={2 * 1024 * 1024} />
        </div>
      </Section>

      <Section title="Document List (CN Form Style)" description="Each document type shown as a row with upload/view actions — used in the Consignment Note form.">
        <div className="max-w-sm bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-700 mb-3">Required Documents</p>
          <DocumentRow label="Request / Approval Form" status="uploaded" />
          <DocumentRow label="Material Document" status="uploaded" />
          <DocumentRow label="LR Copy" status="pending" />
          <DocumentRow label="POD (Proof of Delivery)" status="required" />
          <DocumentRow label="Other Documents" status="pending" />
        </div>
      </Section>

      <Section title="Excel / CSV Upload with Validation" description="Bulk import with row-level validation feedback.">
        <div className="max-w-lg">
          <FileUpload label="Import CN Data (Excel)" accept=".xlsx,.xls,.csv" />
          {/* Validation result preview */}
          <div className="mt-4 border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Validation Result</span>
              <div className="flex gap-3">
                <span className="text-xs text-emerald-600 font-medium">✓ 18 valid rows</span>
                <span className="text-xs text-red-500 font-medium">✗ 2 errors</span>
              </div>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-left text-slate-600 font-medium">Row</th>
                  <th className="px-3 py-2 text-left text-slate-600 font-medium">CN No</th>
                  <th className="px-3 py-2 text-left text-slate-600 font-medium">Status</th>
                  <th className="px-3 py-2 text-left text-slate-600 font-medium">Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { row: 1, cn: 'HT-2848', ok: true },
                  { row: 2, cn: 'HT-2849', ok: true },
                  { row: 3, cn: '', ok: false, error: 'CN No is required' },
                  { row: 4, cn: 'HT-2851', ok: true },
                  { row: 5, cn: 'HT-INVALID', ok: false, error: 'Invalid CN format' },
                ].map(r => (
                  <tr key={r.row} className={r.ok ? '' : 'bg-red-50'}>
                    <td className="px-3 py-2 text-slate-500">{r.row}</td>
                    <td className="px-3 py-2 text-slate-700 font-medium">{r.cn || '—'}</td>
                    <td className="px-3 py-2">
                      {r.ok
                        ? <span className="text-emerald-600 font-medium">✓ Valid</span>
                        : <span className="text-red-600 font-medium">✗ Error</span>
                      }
                    </td>
                    <td className="px-3 py-2 text-red-500">{r.error || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

    </DocsLayout>
  );
}
