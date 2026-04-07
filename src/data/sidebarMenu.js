import {
  LayoutDashboard, Truck, Package, ClipboardList, FileText, Users, Settings,
  BarChart2, Warehouse, ArrowRightLeft, CreditCard, Building2, Route,
  ShoppingCart, ChevronRight
} from 'lucide-react';

export const sidebarMenu = [
  {
    id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/',
  },
  {
    id: 'operations', label: 'Operations', icon: Truck,
    children: [
      { id: 'cn', label: 'Consignment Note (LR)', path: '/cn-list' },
      { id: 'booking', label: 'Booking', path: '/booking' },
      { id: 'drs', label: 'DRS', path: '/drs' },
      { id: 'prs', label: 'PRS', path: '/prs' },
      { id: 'pod', label: 'POD', path: '/pod' },
    ],
  },
  {
    id: 'dispatch', label: 'Dispatch', icon: Route,
    children: [
      { id: 'manifest', label: 'Manifest', path: '/manifest' },
      { id: 'trip', label: 'Trip Sheet', path: '/trip' },
      { id: 'route-plan', label: 'Route Planning', path: '/route-plan' },
    ],
  },
  {
    id: 'stock', label: 'Stock', icon: Package,
    children: [
      { id: 'stock-in', label: 'Stock In', path: '/stock-in' },
      { id: 'stock-out', label: 'Stock Out', path: '/stock-out' },
      { id: 'stock-transfer', label: 'Transfer', path: '/stock-transfer' },
      { id: 'inventory', label: 'Inventory', path: '/inventory' },
    ],
  },
  {
    id: 'billing', label: 'Billing', icon: CreditCard,
    children: [
      { id: 'sales-bill', label: 'Sales Bill', path: '/sales-bill' },
      { id: 'purchase-bill', label: 'Purchase Bill', path: '/purchase-bill' },
      { id: 'credit-note', label: 'Credit Note', path: '/credit-note' },
      { id: 'debit-note', label: 'Debit Note', path: '/debit-note' },
      { id: 'receipt', label: 'Receipt', path: '/receipt' },
    ],
  },
  {
    id: 'warehouse', label: 'Warehouse', icon: Warehouse,
    children: [
      { id: 'inbound', label: 'Inbound', path: '/inbound' },
      { id: 'outbound', label: 'Outbound', path: '/outbound' },
      { id: 'locations', label: 'Locations', path: '/locations' },
    ],
  },
  {
    id: 'reports', label: 'Reports', icon: BarChart2,
    children: [
      { id: 'cn-report', label: 'CN Report', path: '/reports/cn' },
      { id: 'billing-report', label: 'Billing Report', path: '/reports/billing' },
      { id: 'performance', label: 'Performance', path: '/reports/performance' },
    ],
  },
  {
    id: 'masters', label: 'Masters', icon: Building2,
    children: [
      { id: 'customer-accounts', label: 'Customer Accounts', path: '/customer-accounts' },
      { id: 'parties', label: 'Parties', path: '/masters/parties' },
      { id: 'vehicles', label: 'Vehicles', path: '/masters/vehicles' },
      { id: 'drivers', label: 'Drivers', path: '/masters/drivers' },
      { id: 'routes', label: 'Routes', path: '/masters/routes' },
      { id: 'cities', label: 'Cities', path: '/masters/cities' },
    ],
  },
  {
    id: 'forms', label: 'Form System', icon: ClipboardList,
    children: [
      { id: 'static-forms', label: 'Static Forms', path: '/forms' },
      { id: 'dynamic-forms', label: 'Dynamic Forms', path: '/dynamic-forms' },
      { id: 'vehicle-demo', label: 'Vehicle Demo (CRUD)', path: '/vehicle-account-demo' },
    ],
  },
  {
    id: 'settings', label: 'Settings', icon: Settings, path: '/settings',
  },
];
