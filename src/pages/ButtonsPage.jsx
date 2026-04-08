import { Plus, Trash2, Download, ChevronDown, ArrowRight, Save, Send } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DocsLayout, Section, Preview } from './DocsLayout';

export default function ButtonsPage() {
  return (
    <DocsLayout title="Buttons" description="All button variants, sizes, states, and compositions used across the ERP.">

      <Section title="Variants" description="All button variants side by side.">
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="success">Success</Button>
          <Button variant="warning">Warning</Button>
          <Button variant="dark">Dark</Button>
          <Button variant="danger-outline">Danger Outline</Button>
        </div>
      </Section>

      <Section title="Sizes" description="xs, sm, md (default), lg, xl.">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="xs">XSmall</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">XLarge</Button>
        </div>
      </Section>

      <Section title="States" description="Default, hover (move cursor over), disabled, loading.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Loading...</Button>
          <Button variant="outline" loading>Loading...</Button>
          <Button variant="danger" loading>Saving...</Button>
        </div>
      </Section>

      <Section title="With Icons" description="Icon left, icon right, icon-only.">
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={<Plus size={14} />}>Add New</Button>
          <Button variant="secondary" icon={<Download size={14} />}>Export</Button>
          <Button variant="outline" iconRight={<ArrowRight size={14} />}>View All</Button>
          <Button variant="danger" icon={<Trash2 size={14} />}>Delete</Button>
          <Button icon={<Save size={14} />} size="sm">Save</Button>
          {/* Icon only */}
          <Button iconOnly icon={<Plus size={16} />} title="Add" />
          <Button iconOnly variant="secondary" icon={<Download size={16} />} title="Download" />
          <Button iconOnly variant="danger-outline" icon={<Trash2 size={16} />} title="Delete" />
          <Button iconOnly variant="ghost" icon={<Send size={16} />} title="Send" />
        </div>
      </Section>

      <Section title="Button Groups" description="Related buttons grouped together.">
        <div className="flex flex-wrap gap-6">
          {/* Segmented */}
          <div className="inline-flex rounded-md border border-slate-200 overflow-hidden">
            {['Day', 'Week', 'Month'].map((l, i) => (
              <button key={l} className={`px-3 py-1.5 text-xs font-medium transition-colors ${i === 1 ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'} ${i > 0 ? 'border-l border-slate-200' : ''}`}>{l}</button>
            ))}
          </div>
          {/* Toolbar group */}
          <div className="inline-flex gap-1">
            <Button size="sm" variant="secondary" icon={<Plus size={13} />}>ADD</Button>
            <Button size="sm" variant="secondary" icon={<Download size={13} />}>Export</Button>
            <Button size="sm" variant="danger-outline" icon={<Trash2 size={13} />}>Delete</Button>
          </div>
          {/* Split button */}
          <div className="inline-flex">
            <Button size="sm" icon={<Save size={13} />} className="rounded-r-none">Save</Button>
            <button className="px-2 bg-primary-700 text-white rounded-r-md border-l border-primary-500 hover:bg-primary-800 transition-colors">
              <ChevronDown size={14} />
            </button>
          </div>
        </div>
      </Section>

      <Section title="Full Width" description="Block-level button spanning full container width.">
        <div className="max-w-xs space-y-2">
          <Button fullWidth>Save & Continue</Button>
          <Button fullWidth variant="outline">Cancel</Button>
        </div>
      </Section>

      <Section title="ERP Toolbar Buttons" description="Exact toolbar layout used in CN list and other list pages.">
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-wrap gap-1.5">
          <Button size="sm" icon={<Plus size={13} />} variant="primary">ADD</Button>
          <Button size="sm" variant="secondary">VIEW</Button>
          <Button size="sm" variant="secondary">EDIT</Button>
          <Button size="sm" variant="secondary">COPY</Button>
          <Button size="sm" variant="danger-outline" icon={<Trash2 size={13} />}>DELETE</Button>
          <div className="w-px bg-slate-200 mx-1" />
          <Button size="sm" variant="ghost" iconOnly icon={<Download size={14} />} title="Export" />
          <Button size="sm" variant="ghost" iconOnly icon={<Save size={14} />} title="Save" />
        </div>
      </Section>

    </DocsLayout>
  );
}
//viswanath gouda