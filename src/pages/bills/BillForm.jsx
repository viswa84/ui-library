import { useState } from 'react';
import {
  Plus, Save, X, Printer, ReceiptText, Calculator, Paperclip,
} from 'lucide-react';
import { DataTable } from '../../components/data-display/DataTable';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';

function nextId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function createEmptyItem(catalog) {
  const first = catalog[0];
  return {
    id: nextId(),
    itemName: first?.itemName || '',
    particular: first?.particular || '',
    tax: first?.tax || 'GST 18%',
    taxRate: first?.taxRate || 18,
    hsn: first?.hsn || '',
    quantity: 1,
    rate: first?.rate || 0,
    amount: first?.rate || 0,
  };
}

function createInitialBill({ billType, editData, partyAccounts, accountOptions, orderOptions, itemCatalog }) {
  if (editData) {
    return {
      billDate: editData.billDate,
      billNo: editData.billNo,
      partyAccount: editData.partyAccount,
      accountName: editData.accountName,
      orderRef: editData.orderRef,
      status: editData.status,
      rcm: Boolean(editData.rcm),
      narration: editData.narration || '',
      discount: editData.discount ?? 0,
      roundOff: editData.roundOff ?? 0,
      items: editData.items?.map((item) => ({ ...item })) || [],
    };
  }

  return {
    billDate: new Date().toISOString().split('T')[0],
    billNo: `${billType === 'sales' ? 'SBL' : 'PBL'}2526-${String(Math.floor(Math.random() * 90) + 10)}`,
    partyAccount: partyAccounts[0] || '',
    accountName: accountOptions[0] || '',
    orderRef: orderOptions[0] || '',
    status: 'Draft',
    rcm: false,
    narration: '',
    discount: 0,
    roundOff: 0,
    items: [createEmptyItem(itemCatalog)],
  };
}

function toNumber(value) {
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function updateItemAmount(item) {
  const quantity = toNumber(item.quantity);
  const rate = toNumber(item.rate);
  return {
    ...item,
    taxRate: toNumber(item.taxRate),
    amount: Number((quantity * rate).toFixed(2)),
  };
}

function buildSummary(items, discountValue, roundOffValue) {
  const subtotal = items.reduce((sum, item) => sum + toNumber(item.amount), 0);
  const totalQty = items.reduce((sum, item) => sum + toNumber(item.quantity), 0);
  const discount = toNumber(discountValue);
  const taxableAmount = Math.max(subtotal - discount, 0);

  const buckets = {};
  items.forEach((item) => {
    const baseAmount = toNumber(item.amount);
    const taxRate = toNumber(item.taxRate);
    if (!taxRate) return;

    const halfRate = Number((taxRate / 2).toFixed(2));
    const halfTaxValue = Number(((baseAmount * taxRate) / 100 / 2).toFixed(2));
    const key = String(halfRate);

    buckets[key] = {
      label: `${halfRate}%`,
      rate: halfRate,
      cgst: Number(((buckets[key]?.cgst || 0) + halfTaxValue).toFixed(2)),
      sgst: Number(((buckets[key]?.sgst || 0) + halfTaxValue).toFixed(2)),
    };
  });

  const taxRows = Object.values(buckets).sort((a, b) => a.rate - b.rate);
  const taxTotal = taxRows.reduce((sum, row) => sum + row.cgst + row.sgst, 0);
  const roundOff = toNumber(roundOffValue);
  const total = Number((taxableAmount + taxTotal + roundOff).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    totalQty: Number(totalQty.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    taxableAmount: Number(taxableAmount.toFixed(2)),
    taxRows,
    taxTotal: Number(taxTotal.toFixed(2)),
    roundOff: Number(roundOff.toFixed(2)),
    total,
  };
}

function formatCurrency(value) {
  return `Rs. ${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function AddBillItemModal({ open, onClose, onSave, editData, catalog, taxOptions }) {
  const [form, setForm] = useState(() => updateItemAmount(editData || createEmptyItem(catalog)));

  const itemNames = catalog.map((item) => item.itemName);

  const setField = (key, value) => {
    setForm((previous) => updateItemAmount({ ...previous, [key]: value }));
  };

  const syncFromCatalog = (itemName) => {
    const selected = catalog.find((item) => item.itemName === itemName);
    if (!selected) {
      setField('itemName', itemName);
      return;
    }

    setForm((previous) => updateItemAmount({
      ...previous,
      itemName: selected.itemName,
      particular: selected.particular,
      tax: selected.tax,
      taxRate: selected.taxRate,
      hsn: selected.hsn,
      rate: selected.rate,
    }));
  };

  const syncTax = (taxLabel) => {
    const selected = taxOptions.find((option) => option.label === taxLabel);
    setForm((previous) => updateItemAmount({
      ...previous,
      tax: taxLabel,
      taxRate: selected?.rate || 0,
    }));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editData ? 'Edit Bill Item' : 'Add Bill Item'}
      size="lg"
      footer={(
        <div className="flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={() => { onSave(updateItemAmount(form)); onClose(); }}>Save Item</Button>
        </div>
      )}
    >
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Item Name"
          options={itemNames}
          value={form.itemName}
          onChange={syncFromCatalog}
          placeholder="Select item..."
          size="sm"
        />
        <Input
          label="Particular"
          value={form.particular}
          onChange={(event) => setField('particular', event.target.value)}
          placeholder="Description"
          size="sm"
        />
        <Select
          label="Tax"
          options={taxOptions.map((option) => option.label)}
          value={form.tax}
          onChange={syncTax}
          size="sm"
        />
        <Input
          label="Tax Rate"
          type="number"
          value={form.taxRate}
          onChange={(event) => setField('taxRate', event.target.value)}
          suffix="%"
          size="sm"
        />
        <Input
          label="HSN"
          value={form.hsn}
          onChange={(event) => setField('hsn', event.target.value)}
          size="sm"
        />
        <Input
          label="Quantity"
          type="number"
          value={form.quantity}
          onChange={(event) => setField('quantity', event.target.value)}
          size="sm"
        />
        <Input
          label="Rate"
          type="number"
          value={form.rate}
          onChange={(event) => setField('rate', event.target.value)}
          prefix="Rs."
          size="sm"
        />
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Amount</label>
          <div className="h-8 rounded-md border border-primary-200 bg-primary-50 px-3 text-sm font-semibold text-primary-700 flex items-center">
            {formatCurrency(form.amount)}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function BillForm({
  open,
  onClose,
  editData,
  onSave,
  billType,
  partyAccounts,
  accountOptions,
  orderOptions,
  itemCatalog,
  taxOptions,
}) {
  const [form, setForm] = useState(() => createInitialBill({
    billType,
    editData,
    partyAccounts,
    accountOptions,
    orderOptions,
    itemCatalog,
  }));
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const openAddItem = () => {
    setEditItem(null);
    setItemModalOpen(true);
  };

  const openEditItem = (item) => {
    setEditItem(item);
    setItemModalOpen(true);
  };

  const saveItem = (item) => {
    setForm((previous) => ({
      ...previous,
      items: editItem
        ? previous.items.map((row) => (row.id === item.id ? item : row))
        : [...previous.items, { ...item, id: item.id || nextId() }],
    }));
  };

  const removeItem = (itemId) => {
    setForm((previous) => ({
      ...previous,
      items: previous.items.filter((item) => item.id !== itemId),
    }));
  };

  const summary = buildSummary(form.items, form.discount, form.roundOff);
  const accountLabel = billType === 'sales' ? 'Sales Account' : 'Purchase Account';
  const orderLabel = billType === 'sales' ? 'Customer Purchase Order' : 'Vendor Reference';
  const titlePrefix = billType === 'sales' ? 'Sales Bill' : 'Purchase Bill';
  const itemColumns = [
    {
      key: 'itemName',
      header: 'Item Name',
      width: 220,
      footer: ({ rows }) => `Rows: ${rows.length}`,
    },
    { key: 'particular', header: 'Particular', width: 220 },
    { key: 'tax', header: 'Tax', width: 110 },
    { key: 'taxRate', header: 'Tax Rate', width: 90, align: 'right', render: (value) => `${value}%` },
    { key: 'hsn', header: 'HSN', width: 110 },
    {
      key: 'quantity',
      header: 'Quantity',
      width: 100,
      align: 'right',
      total: 'sum',
      format: 'decimal',
      render: (value) => toNumber(value).toFixed(2),
    },
    {
      key: 'rate',
      header: 'Rate',
      width: 120,
      align: 'right',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'amount',
      header: 'Amount',
      width: 140,
      align: 'right',
      total: 'sum',
      format: 'currency',
      render: (value) => formatCurrency(value),
    },
  ];

  const submit = () => {
    onSave({
      ...form,
      billDate: form.billDate,
      billNo: form.billNo,
      partyAccount: form.partyAccount,
      accountName: form.accountName,
      orderRef: form.orderRef,
      totalQty: summary.totalQty,
      taxableAmount: summary.taxableAmount,
      totalAmount: summary.total,
      items: form.items,
    });
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={`${editData ? 'Edit' : 'Add'} ${titlePrefix}`}
        size="2xl"
        closeOnBackdrop={false}
        footer={(
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" icon={<Printer size={13} />}>Save & Print</Button>
            <Button size="sm" variant="secondary">Reference</Button>
            <div className="flex-1" />
            <Button size="sm" onClick={submit} icon={<Save size={13} />}>Save & Close</Button>
            <Button size="sm" variant="secondary" onClick={onClose} icon={<X size={13} />}>Cancel</Button>
          </div>
        )}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-6">
            <Input
              label="Bill Date"
              type="date"
              value={form.billDate}
              onChange={(event) => setField('billDate', event.target.value)}
              size="sm"
              required
            />
            <Input
              label="Invoice No"
              value={form.billNo}
              onChange={(event) => setField('billNo', event.target.value)}
              size="sm"
              required
            />
            <Select
              label="Party Account"
              options={partyAccounts}
              value={form.partyAccount}
              onChange={(value) => setField('partyAccount', value)}
              size="sm"
            />
            <Select
              label={accountLabel}
              options={accountOptions}
              value={form.accountName}
              onChange={(value) => setField('accountName', value)}
              size="sm"
            />
            <div className="flex flex-col justify-end gap-2 pb-1">
              <label className="text-xs font-medium text-slate-600">RCM</label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.rcm}
                  onChange={(event) => setField('rcm', event.target.checked)}
                  className="h-4 w-4 accent-primary-600"
                />
                Reverse charge
              </label>
            </div>
            <Select
              label={orderLabel}
              options={orderOptions}
              value={form.orderRef}
              onChange={(value) => setField('orderRef', value)}
              size="sm"
            />
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2">
              <div className="flex items-center gap-2">
                <ReceiptText size={14} className="text-slate-500" />
                <p className="text-sm font-semibold text-slate-800">Bill Items</p>
              </div>
              <Button size="xs" icon={<Plus size={11} />} onClick={openAddItem}>Add Item</Button>
            </div>

            <DataTable
              columns={itemColumns}
              data={form.items}
              selectable={false}
              onEdit={openEditItem}
              onDelete={(item) => removeItem(item.id)}
              onRowDoubleClick={openEditItem}
              bodyHeight={280}
              virtualized={form.items.length > 8}
              className="rounded-none border-0"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4">
              <div>
                <Button size="sm" icon={<Plus size={12} />} onClick={openAddItem}>Add</Button>
              </div>

              <Textarea
                label="Narration"
                rows={5}
                placeholder="Enter narration, remarks, or billing note..."
                value={form.narration}
                onChange={(event) => setField('narration', event.target.value)}
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {['Acknowledgement', 'Invoice', 'E-way Bill', 'Doc', 'File'].map((name) => (
                  <div key={name} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2">
                    <span className="text-sm text-slate-600">{name}</span>
                    <button
                      type="button"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-white hover:bg-primary-700"
                    >
                      <Paperclip size={11} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2">
                <Calculator size={14} className="text-slate-500" />
                <p className="text-sm font-semibold text-slate-800">Tax Summary</p>
              </div>

              <div className="p-3 space-y-2">
                <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                  <span className="text-sm text-slate-600">Discount</span>
                  <Input
                    value={form.discount}
                    onChange={(event) => setField('discount', event.target.value)}
                    type="number"
                    size="sm"
                    className="w-36"
                    inputClassName="text-right"
                  />
                </div>

                <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm">
                  <span className="text-slate-600">Taxable Amount</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(summary.taxableAmount)}</span>
                </div>

                {summary.taxRows.map((row) => (
                  <div key={row.label} className="rounded-md border border-slate-100">
                    <div className="flex items-center justify-between px-3 py-2 text-sm">
                      <span className="text-slate-600">CGST {row.label}</span>
                      <span className="font-medium text-slate-900">{formatCurrency(row.cgst)}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 text-sm">
                      <span className="text-slate-600">SGST {row.label}</span>
                      <span className="font-medium text-slate-900">{formatCurrency(row.sgst)}</span>
                    </div>
                  </div>
                ))}

                <div className="grid grid-cols-[1fr_auto] items-center gap-2">
                  <span className="text-sm text-slate-600">Round Off</span>
                  <Input
                    value={form.roundOff}
                    onChange={(event) => setField('roundOff', event.target.value)}
                    type="number"
                    size="sm"
                    className="w-36"
                    inputClassName="text-right"
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg bg-primary-50 px-3 py-3">
                  <span className="text-sm font-semibold text-primary-700">Total</span>
                  <span className="text-base font-bold text-primary-700">{formatCurrency(summary.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {itemModalOpen && (
        <AddBillItemModal
          key={editItem ? editItem.id : 'new-item'}
          open={itemModalOpen}
          onClose={() => setItemModalOpen(false)}
          onSave={saveItem}
          editData={editItem}
          catalog={itemCatalog}
          taxOptions={taxOptions}
        />
      )}
    </>
  );
}
