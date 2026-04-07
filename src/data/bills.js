export const billStatuses = ['Draft', 'Pending Approval', 'Approved', 'Posted', 'On Hold'];

export const salesPartyAccounts = [
  'Madhu Test Account',
  'ITC Limited',
  'Reliance Retail',
  'Tata Motors',
  'Asian Paints',
];

export const purchasePartyAccounts = [
  'North Star Vendors',
  'Sai Fleet Services',
  'Metro Diesel Works',
  'Shree Cargo Partners',
  'BlueLine Supplies',
];

export const salesPartyProfiles = {
  'Madhu Test Account': { businessState: 'Maharashtra', stateCode: 'MH' },
  'ITC Limited': { businessState: 'West Bengal', stateCode: 'WB' },
  'Reliance Retail': { businessState: 'Maharashtra', stateCode: 'MH' },
  'Tata Motors': { businessState: 'Maharashtra', stateCode: 'MH' },
  'Asian Paints': { businessState: 'Maharashtra', stateCode: 'MH' },
};

export const purchasePartyProfiles = {
  'North Star Vendors': { businessState: 'Tamil Nadu', stateCode: 'TN' },
  'Sai Fleet Services': { businessState: 'Maharashtra', stateCode: 'MH' },
  'Metro Diesel Works': { businessState: 'Maharashtra', stateCode: 'MH' },
  'Shree Cargo Partners': { businessState: 'Karnataka', stateCode: 'KA' },
  'BlueLine Supplies': { businessState: 'Gujarat', stateCode: 'GJ' },
};

export const salesAccounts = [
  'SALES IGST A/C',
  'SALES GST A/C',
  'TRANSPORT SALES A/C',
  'LOGISTICS SERVICE A/C',
];

export const purchaseAccounts = [
  'PURCHASE GST A/C',
  'FREIGHT PURCHASE A/C',
  'VEHICLE HIRE A/C',
  'SERVICE PURCHASE A/C',
];

export const salesOrderRefs = [
  'CPO-2401',
  'CPO-2402',
  'CPO-2403',
  'CPO-2404',
];

export const purchaseOrderRefs = [
  'VREF-8801',
  'VREF-8802',
  'VREF-8803',
  'VREF-8804',
];

export const taxOptions = [
  { label: 'GST 5%', rate: 5 },
  { label: 'GST 12%', rate: 12 },
  { label: 'GST 18%', rate: 18 },
  { label: 'GST 28%', rate: 28 },
];

export const salesItemCatalog = [
  { itemName: '3 Shift Package ET', particular: 'Monthly vehicle package', tax: 'GST 18%', taxRate: 18, hsn: '8519000', rate: 1319298 },
  { itemName: '17 Seater - Package', particular: 'Crew transport package', tax: 'GST 18%', taxRate: 18, hsn: '8519000', rate: 58000 },
  { itemName: '32 Str - Extra Trip', particular: 'Additional route trip', tax: 'GST 18%', taxRate: 18, hsn: '8519000', rate: 6200 },
  { itemName: '6 Str - Extra Trip', particular: 'Short shuttle trip', tax: 'GST 12%', taxRate: 12, hsn: '8519000', rate: 2000 },
  { itemName: '17 Str - Night Trip', particular: 'Night shift movement', tax: 'GST 18%', taxRate: 18, hsn: '8511400', rate: 2000 },
  { itemName: 'Sunday 17 Str Discount', particular: 'Weekend adjustment', tax: 'GST 12%', taxRate: 12, hsn: '996411', rate: 3500 },
];

export const purchaseItemCatalog = [
  { itemName: 'Diesel Purchase', particular: 'Fleet diesel supply', tax: 'GST 18%', taxRate: 18, hsn: '271019', rate: 96 },
  { itemName: 'Vehicle Hire', particular: 'Trip vendor charge', tax: 'GST 18%', taxRate: 18, hsn: '996601', rate: 28500 },
  { itemName: 'Tyre Service', particular: 'Vehicle maintenance', tax: 'GST 18%', taxRate: 18, hsn: '401120', rate: 6500 },
  { itemName: 'Warehouse Handling', particular: 'Loading and unloading', tax: 'GST 12%', taxRate: 12, hsn: '996719', rate: 4200 },
  { itemName: 'Fastag Recharge', particular: 'Toll support expense', tax: 'GST 18%', taxRate: 18, hsn: '998599', rate: 3500 },
];

export const salesBills = [
  {
    id: 1,
    billNo: 'SBL2526-10',
    billDate: '2026-01-06',
    partyAccount: 'Madhu Test Account',
    accountName: 'SALES IGST A/C',
    orderRef: 'CPO-2401',
    totalQty: 27,
    taxableAmount: 2638596,
    totalAmount: 3402487,
    status: 'Approved',
    rcm: false,
    narration: 'January shuttle billing for site package routes and extra trips.',
    discount: 0,
    roundOff: 0.28,
    items: [
      { id: 11, itemName: '3 Shift Package ET', particular: 'Monthly vehicle package', tax: 'GST 18%', taxRate: 18, hsn: '8519000', quantity: 2, rate: 1319298, amount: 2638596 },
      { id: 12, itemName: '17 Seater - Package', particular: 'Crew transport package', tax: 'GST 18%', taxRate: 18, hsn: '8519000', quantity: 3, rate: 58000, amount: 174000 },
      { id: 13, itemName: '32 Str - Extra Trip', particular: 'Additional route trip', tax: 'GST 18%', taxRate: 18, hsn: '8519000', quantity: 4, rate: 6200, amount: 24800 },
      { id: 14, itemName: '6 Str - Extra Trip', particular: 'Short shuttle trip', tax: 'GST 12%', taxRate: 12, hsn: '8519000', quantity: 2, rate: 2000, amount: 4000 },
      { id: 15, itemName: '17 Str - Night Trip', particular: 'Night shift movement', tax: 'GST 18%', taxRate: 18, hsn: '8511400', quantity: 5, rate: 2000, amount: 10000 },
      { id: 16, itemName: '17 Str - Extra Trip', particular: 'Additional route trip', tax: 'GST 18%', taxRate: 18, hsn: '8511400', quantity: 8, rate: 3500, amount: 28000 },
      { id: 17, itemName: 'Sunday 17 Str Discount', particular: 'Weekend adjustment', tax: 'GST 12%', taxRate: 12, hsn: '996411', quantity: 1, rate: 3500, amount: 3500 },
      { id: 18, itemName: '6 Seater Package', particular: 'Mini shuttle package', tax: 'GST 12%', taxRate: 12, hsn: '996411', quantity: 2, rate: 500, amount: 1000 },
    ],
  },
  {
    id: 2,
    billNo: 'SBL2526-11',
    billDate: '2026-01-08',
    partyAccount: 'ITC Limited',
    accountName: 'TRANSPORT SALES A/C',
    orderRef: 'CPO-2402',
    totalQty: 14,
    taxableAmount: 284500,
    totalAmount: 335710,
    status: 'Pending Approval',
    rcm: false,
    narration: 'Shift movement billing awaiting commercial approval.',
    discount: 2500,
    roundOff: 0.12,
    items: [
      { id: 21, itemName: '17 Seater - Package', particular: 'Crew transport package', tax: 'GST 18%', taxRate: 18, hsn: '8519000', quantity: 4, rate: 58000, amount: 232000 },
      { id: 22, itemName: '6 Str - Extra Trip', particular: 'Short shuttle trip', tax: 'GST 12%', taxRate: 12, hsn: '8519000', quantity: 10, rate: 5500, amount: 55000 },
    ],
  },
  {
    id: 3,
    billNo: 'SBL2526-12',
    billDate: '2026-01-10',
    partyAccount: 'Reliance Retail',
    accountName: 'SALES GST A/C',
    orderRef: 'CPO-2403',
    totalQty: 9,
    taxableAmount: 118000,
    totalAmount: 136880,
    status: 'Draft',
    rcm: true,
    narration: 'Draft sales bill for branch run support services.',
    discount: 0,
    roundOff: -0.42,
    items: [
      { id: 31, itemName: '32 Str - Extra Trip', particular: 'Additional route trip', tax: 'GST 18%', taxRate: 18, hsn: '8519000', quantity: 9, rate: 13111.11, amount: 118000 },
    ],
  },
];

export const purchaseBills = [
  {
    id: 101,
    billNo: 'PBL2526-31',
    billDate: '2026-01-05',
    partyAccount: 'Sai Fleet Services',
    accountName: 'VEHICLE HIRE A/C',
    orderRef: 'VREF-8801',
    totalQty: 12,
    taxableAmount: 342000,
    totalAmount: 403560,
    status: 'Approved',
    rcm: false,
    narration: 'Vendor bill for monthly vehicle hire and diesel support.',
    discount: 0,
    roundOff: 0.44,
    items: [
      { id: 111, itemName: 'Vehicle Hire', particular: 'Trip vendor charge', tax: 'GST 18%', taxRate: 18, hsn: '996601', quantity: 10, rate: 28500, amount: 285000 },
      { id: 112, itemName: 'Diesel Purchase', particular: 'Fleet diesel supply', tax: 'GST 18%', taxRate: 18, hsn: '271019', quantity: 500, rate: 96, amount: 48000 },
      { id: 113, itemName: 'Fastag Recharge', particular: 'Toll support expense', tax: 'GST 18%', taxRate: 18, hsn: '998599', quantity: 3, rate: 3000, amount: 9000 },
    ],
  },
  {
    id: 102,
    billNo: 'PBL2526-32',
    billDate: '2026-01-09',
    partyAccount: 'Metro Diesel Works',
    accountName: 'PURCHASE GST A/C',
    orderRef: 'VREF-8802',
    totalQty: 18,
    taxableAmount: 132600,
    totalAmount: 153136,
    status: 'Posted',
    rcm: false,
    narration: 'Workshop and diesel vendor bill posted to January expenses.',
    discount: 1200,
    roundOff: 0.24,
    items: [
      { id: 121, itemName: 'Diesel Purchase', particular: 'Fleet diesel supply', tax: 'GST 18%', taxRate: 18, hsn: '271019', quantity: 900, rate: 96, amount: 86400 },
      { id: 122, itemName: 'Tyre Service', particular: 'Vehicle maintenance', tax: 'GST 18%', taxRate: 18, hsn: '401120', quantity: 6, rate: 6500, amount: 39000 },
      { id: 123, itemName: 'Warehouse Handling', particular: 'Loading and unloading', tax: 'GST 12%', taxRate: 12, hsn: '996719', quantity: 2, rate: 3600, amount: 7200 },
    ],
  },
  {
    id: 103,
    billNo: 'PBL2526-33',
    billDate: '2026-01-11',
    partyAccount: 'BlueLine Supplies',
    accountName: 'SERVICE PURCHASE A/C',
    orderRef: 'VREF-8803',
    totalQty: 7,
    taxableAmount: 61800,
    totalAmount: 71706,
    status: 'Draft',
    rcm: true,
    narration: 'Draft bill for branch support and handling services.',
    discount: 0,
    roundOff: -0.18,
    items: [
      { id: 131, itemName: 'Warehouse Handling', particular: 'Loading and unloading', tax: 'GST 12%', taxRate: 12, hsn: '996719', quantity: 7, rate: 4200, amount: 29400 },
      { id: 132, itemName: 'Fastag Recharge', particular: 'Toll support expense', tax: 'GST 18%', taxRate: 18, hsn: '998599', quantity: 4, rate: 3500, amount: 14000 },
      { id: 133, itemName: 'Tyre Service', particular: 'Vehicle maintenance', tax: 'GST 18%', taxRate: 18, hsn: '401120', quantity: 2, rate: 9200, amount: 18400 },
    ],
  },
];
