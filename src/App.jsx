import { Routes, Route } from 'react-router-dom';
import ComponentsPage from './pages/ComponentsPage';
import ButtonsPage from './pages/ButtonsPage';
import InputsPage from './pages/InputsPage';
import DropdownsPage from './pages/DropdownsPage';
import TablesPage from './pages/TablesPage';
import ModalsPage from './pages/ModalsPage';
import FormsPage from './pages/FormsPage';
import CardsPage from './pages/CardsPage';
import FileUploadPage from './pages/FileUploadPage';
import ToastPage from './pages/ToastPage';
import TabsAccordionPage from './pages/TabsAccordionPage';
import ConsignmentNoteList from './pages/consignment-note/ConsignmentNoteList';
import CustomerAccountList from './pages/masters/CustomerAccountList';
import SalesBillList from './pages/bills/SalesBillList';
import PurchaseBillList from './pages/bills/PurchaseBillList';
import MockLoginPage from './pages/MockLoginPage';
import DynamicFormsPage from './pages/DynamicFormsPage';
import VehicleAccountDemo from './pages/VehicleAccountDemo';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ComponentsPage />} />
      <Route path="/buttons" element={<ButtonsPage />} />
      <Route path="/inputs" element={<InputsPage />} />
      <Route path="/dropdowns" element={<DropdownsPage />} />
      <Route path="/tables" element={<TablesPage />} />
      <Route path="/modals" element={<ModalsPage />} />
      <Route path="/forms" element={<FormsPage />} />
      <Route path="/dynamic-forms" element={<DynamicFormsPage />} />
      <Route path="/vehicle-account-demo" element={<VehicleAccountDemo />} />
      <Route path="/cards" element={<CardsPage />} />
      <Route path="/file-upload" element={<FileUploadPage />} />
      <Route path="/toasts" element={<ToastPage />} />
      <Route path="/tabs" element={<TabsAccordionPage />} />
      <Route path="/cn-list" element={<ConsignmentNoteList />} />
      <Route path="/customer-accounts" element={<CustomerAccountList />} />
      <Route path="/sales-bill" element={<SalesBillList />} />
      <Route path="/purchase-bill" element={<PurchaseBillList />} />
      <Route path="/login" element={<MockLoginPage />} />
    </Routes>
  );
}
