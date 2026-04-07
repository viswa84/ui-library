import BillListPage from './BillListPage';
import {
  purchaseBills,
  purchasePartyAccounts,
  purchasePartyProfiles,
  purchaseAccounts,
  purchaseOrderRefs,
  purchaseItemCatalog,
  taxOptions,
} from '../../data/bills';

export default function PurchaseBillList() {
  return (
    <BillListPage
      pageTitle="Purchase Bill"
      pageDescription="Manage vendor bills, purchase references, and item-level tax entries with mock data."
      breadcrumbLabel="Purchase Bill"
      billType="purchase"
      initialRows={purchaseBills}
      partyAccounts={purchasePartyAccounts}
      partyProfiles={purchasePartyProfiles}
      accountOptions={purchaseAccounts}
      orderOptions={purchaseOrderRefs}
      itemCatalog={purchaseItemCatalog}
      taxOptions={taxOptions}
      orderLabel="Vendor Reference"
    />
  );
}
