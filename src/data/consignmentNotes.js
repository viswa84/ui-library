export const cnStatuses = ['Booked', 'In Transit', 'Out for Delivery', 'Delivered', 'Cancelled', 'On Hold'];

export const cities = [
  'Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Hyderabad', 'Pune', 'Ahmedabad',
  'Kolkata', 'Jaipur', 'Surat', 'Lucknow', 'Kochi', 'Nagpur', 'Indore', 'Bhopal',
];

export const parties = [
  { id: 'P001', code: 'REL001', name: 'Reliance Industries Ltd', city: 'Mumbai', gstin: '27AAACR5055K1ZS', balance: '₹1,24,500' },
  { id: 'P002', code: 'TCS001', name: 'Tata Consultancy Services', city: 'Mumbai', gstin: '27AABCT0342Q1ZS', balance: '₹89,200' },
  { id: 'P003', code: 'INF001', name: 'Infosys Limited', city: 'Bengaluru', gstin: '29AACCI1681G1Z7', balance: '₹2,10,000' },
  { id: 'P004', code: 'WIP001', name: 'Wipro Technologies', city: 'Bengaluru', gstin: '29AAACW0632G1ZE', balance: '₹56,800' },
  { id: 'P005', code: 'MAR001', name: 'Maruti Suzuki India', city: 'Delhi', gstin: '07AAACM3025E1ZX', balance: '₹3,45,000' },
  { id: 'P006', code: 'HIN001', name: 'Hindustan Unilever Ltd', city: 'Mumbai', gstin: '27AAACH5922M1ZF', balance: '₹1,78,500' },
  { id: 'P007', code: 'ITC001', name: 'ITC Limited', city: 'Kolkata', gstin: '19AAACI3862P1ZB', balance: '₹94,200' },
  { id: 'P008', code: 'BAJ001', name: 'Bajaj Auto Ltd', city: 'Pune', gstin: '27AAACB4849H1ZJ', balance: '₹2,67,000' },
  { id: 'P009', code: 'SUN001', name: 'Sun Pharma Industries', city: 'Ahmedabad', gstin: '24AAACS3462G1ZF', balance: '₹1,12,000' },
  { id: 'P010', code: 'LNT001', name: 'Larsen & Toubro Ltd', city: 'Mumbai', gstin: '27AAACL0120H1ZS', balance: '₹4,50,000' },
];

export const serviceTypes = ['Door-to-Door', 'Door-to-Hub', 'Hub-to-Door', 'Hub-to-Hub'];
export const freightTypes = ['Paid', 'To Pay', 'TBB'];
export const packagingTypes = ['Box', 'Carton', 'Pallet', 'Bag', 'Roll', 'Bundle', 'Drum'];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randNum(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function dateStr(daysAgo) {
  const d = new Date(); d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const consignmentNotes = Array.from({ length: 25 }, (_, i) => {
  const from = rand(cities);
  const toCity = cities.filter(c => c !== from);
  const to = rand(toCity);
  const consignor = rand(parties);
  const consignee = parties.filter(p => p.id !== consignor.id);
  const boxes = randNum(1, 50);
  const weight = (Math.random() * 500 + 10).toFixed(2);
  const freight = randNum(500, 25000);

  return {
    id: `CN${String(i + 1).padStart(4, '0')}`,
    cnNo: `HT-${2800 + i}`,
    date: dateStr(randNum(0, 30)),
    serviceType: rand(serviceTypes),
    freightType: rand(freightTypes),
    from,
    to,
    consignor: consignor.name,
    consignee: rand(consignee).name,
    boxes,
    packaging: rand(packagingTypes),
    actualWeight: parseFloat(weight),
    chargeWeight: parseFloat((parseFloat(weight) * 1.05).toFixed(2)),
    freight,
    status: rand(cnStatuses),
    prsNo: `PRS-${1000 + i}`,
    drsNo: Math.random() > 0.4 ? `DRS-${500 + i}` : null,
    invoiceNo: `INV-${5000 + i}`,
    ewayBill: Math.random() > 0.5 ? `EWB${String(randNum(100000000000, 999999999999))}` : null,
  };
});

export const cnColumns = [
  { key: 'cnNo', header: 'CN No', width: 90 },
  { key: 'date', header: 'Date', width: 110 },
  { key: 'from', header: 'From', width: 100 },
  { key: 'to', header: 'To', width: 100 },
  { key: 'consignor', header: 'Consignor', width: 180 },
  { key: 'consignee', header: 'Consignee', width: 180 },
  { key: 'boxes', header: 'Boxes', width: 70 },
  { key: 'actualWeight', header: 'Actual Wt (kg)', width: 110 },
  { key: 'freight', header: 'Freight (₹)', width: 100 },
  { key: 'serviceType', header: 'Service', width: 110 },
  { key: 'freightType', header: 'Pay Mode', width: 90 },
  { key: 'prsNo', header: 'PRS No', width: 90 },
  { key: 'invoiceNo', header: 'Invoice', width: 90 },
  { key: 'status', header: 'Status', width: 120, filterable: true },
];
