import BillListPage from './BillListPage';
import {
  salesBills,
  salesPartyAccounts,
  salesPartyProfiles,
  salesAccounts,
  salesOrderRefs,
  salesItemCatalog,
  taxOptions,
} from '../../data/bills';

export default function SalesBillList() {
  return (
    <BillListPage
      pageTitle="Sales Bill"
      pageDescription="Manage sales billing, customer invoices, and item-level tax calculation with mock data."
      breadcrumbLabel="Sales Bill"
      billType="sales"
      initialRows={salesBills}
      partyAccounts={salesPartyAccounts}
      partyProfiles={salesPartyProfiles}
      accountOptions={salesAccounts}
      orderOptions={salesOrderRefs}
      itemCatalog={salesItemCatalog}
      taxOptions={taxOptions}
      orderLabel="Customer Purchase Order"
    />
  );
}
