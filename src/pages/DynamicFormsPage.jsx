import { useState, useMemo } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';
import { Button } from '../components/ui/Button';
import { parseSchema, useForm, useFieldDependencies, DynamicFormRenderer, CrudFormModal } from '../components/forms';
import { FileText, Building, Truck, Plus } from 'lucide-react';

// ─── Mock: Vehicle Management API Response (simple form) ──────────────────────
const vehicleApiResponse = {
  formSectionAndFields: [
    {
      _id: 'sec1',
      name: 'Vehicle_Category_Details',
      Serial_Number: 1,
      fields: [
        {
          _id: 'f1', name: 'Account_ID', label: 'Account', type: null,
          isRequired: true, dropdowncontent: [],
          Additional_Info: '{ type: "InputDropForQuery", masterName: "Search_Accounts_By_Profile_Type", autoFocus: true }',
          Serial_Number: 1,
        },
        {
          _id: 'f2', name: 'Nick_Name', label: 'Nick Name', type: null,
          isRequired: null, dropdowncontent: [],
          Additional_Info: '{ min: 1, FirstCharCap: true }',
          Serial_Number: 2,
        },
        {
          _id: 'f3', name: 'Vehicle_No', label: 'Vehicle No', type: 'Text Box(Single Line)',
          isRequired: true, dropdowncontent: [],
          Additional_Info: '{ AllCaps: true, min: 1 }',
          Serial_Number: 3,
        },
        {
          _id: 'f4', name: 'Vehicle_Length', label: 'Vehicle Length (FT)', type: 'Number',
          isRequired: true, dropdowncontent: [],
          Serial_Number: 4,
        },
        {
          _id: 'f5', name: 'Payload_Capacity', label: 'Payload Capacity (MT)', type: 'Number',
          isRequired: true, dropdowncontent: [],
          Additional_Info: '{ min: 1 }',
          Serial_Number: 5,
        },
      ],
    },
  ],
};

// ─── Mock: Customer Account API Response (complex multi-column form) ──────────
const customerAccountApiResponse = {
  data: {
    formSectionAndFields: [
      {
        _id: 'p1', name: 'ParentVerticalSection1', Serial_Number: 1,
        sections: [
          {
            _id: 's1', name: 'Business_Details', VerticalSection: true, Serial_Number: 1,
            fields: [
              { _id: 'c1', name: 'Name', label: 'Name', type: 'Text Box(Single Line)', isRequired: true, dropdowncontent: [], Additional_Info: '{ FirstCharCap: true, min: 0 }', Serial_Number: 1 },
              { _id: 'c2', name: 'Business_Type', label: 'Business Type', type: 'Dropdown', isRequired: null, dropdowncontent: ['Manufacturer', 'Trader', 'Agri Trader', 'Service Provider', 'Transporter', 'Fleet Owner'], Serial_Number: 2 },
              { _id: 'c3', name: 'Business_Address', label: 'Business Address', type: 'Text Box(Multi Line)', isRequired: null, dropdowncontent: null, Additional_Info: '{ FirstCharCap: true, min: 0 }', Serial_Number: 3 },
              { _id: 'c4', name: 'Business_Pincode', label: 'Pincode', type: 'Number', isRequired: false, dropdowncontent: [], Additional_Info: '{ min: 6, max: 6 }', Serial_Number: 4 },
              {
                _id: 'sbs1', name: 'Sidebyside', Subfields: [
                  { _id: 'c5', name: 'Business_City', label: 'City', type: 'Text Box(Single Line)', Is_Sidebyside: true, Serial_Number: 5 },
                  { _id: 'c6', name: 'Business_State', label: 'State', type: 'Text Box(Single Line)', Is_Sidebyside: true, Serial_Number: 6 },
                ],
              },
              {
                _id: 'sbs2', name: 'Sidebyside', Subfields: [
                  { _id: 'c7', name: 'Business_Mobile_Number', label: 'Mobile No', type: 'Number', Is_Sidebyside: true, Additional_Info: '{ min: 10, max: 10 }', Serial_Number: 7 },
                  { _id: 'c8', name: 'Land_Line', label: 'Land Line', type: 'Number', Is_Sidebyside: true, Serial_Number: 8 },
                ],
              },
              { _id: 'c9', name: 'Email', label: 'Email', type: 'Text Box(Single Line)', isRequired: null, dropdowncontent: [], Serial_Number: 9 },
              { _id: 'c10', name: 'Business_Pan', label: 'Business PAN', type: 'Text Box(Single Line)', isRequired: null, dropdowncontent: [], Additional_Info: '{ min: 10, max: 10, AllCaps: true, ValidationType: "PAN" }', Serial_Number: 10 },
              { _id: 'c11', name: 'GST_Number', label: 'GST Number', type: 'Text Box(Single Line)', isRequired: null, dropdowncontent: [], Additional_Info: '{ min: 15, max: 15, AllCaps: true, ValidationType: "GST" }', Serial_Number: 10 },
            ],
          },
          {
            _id: 's1b', name: 'Account_Details', VerticalSection: true, Serial_Number: 2,
            fields: [
              { _id: 'ad1', name: 'IFSC_Code', label: 'IFSC Code', type: 'Text Box(Single Line)', Additional_Info: '{ min: 11, max: 11, AllCaps: true, ValidationType: "IFSC" }', Serial_Number: 1 },
              { _id: 'ad2', name: 'Account_Number', label: 'Account Number', type: 'Text Box(Single Line)', Is_Sidebyside: true, Serial_Number: 2 },
            ],
          },
        ],
      },
      {
        _id: 'p2', name: 'ParentVerticalSection2', Serial_Number: 2,
        sections: [
          {
            _id: 's2', name: 'Proprietor_Details', VerticalSection: true, Serial_Number: 1,
            fields: [
              { _id: 'p1f', name: 'Proprietor_Name', label: 'Proprietor Name (As Per Aadhaar)', type: 'Text Box(Single Line)', Additional_Info: '{ FirstCharCap: true }', Serial_Number: 1 },
              { _id: 'p2f', name: 'Residential_Address', label: 'Residential Address', type: 'Text Box(Multi Line)', Additional_Info: '{ FirstCharCap: true }', Serial_Number: 2 },
              { _id: 'p3f', name: 'Residential_Pincode', label: 'Pincode', type: 'Number', Additional_Info: '{ min: 6, max: 6 }', Serial_Number: 3 },
              {
                _id: 'sbs3', name: 'Sidebyside', Subfields: [
                  { _id: 'p4f', name: 'Residential_City', label: 'City', type: 'Text Box(Single Line)', Is_Sidebyside: true, Serial_Number: 4 },
                  { _id: 'p5f', name: 'Residential_State', label: 'State', type: 'Text Box(Single Line)', Is_Sidebyside: true, Serial_Number: 5 },
                ],
              },
              { _id: 'p8f', name: 'Aadhar_Number', label: 'Aadhaar Number', type: null, Additional_Info: '{ type: "inputMask", mask: "9999-9999-9999", min: 12, max: 12, ValidationType: "AADHAAR" }', Serial_Number: 9 },
              { _id: 'p9f', name: 'Pan_Number', label: 'PAN Number', type: 'Text Box(Single Line)', Additional_Info: '{ min: 10, max: 10, AllCaps: true, ValidationType: "PAN" }', Serial_Number: 10 },
              { _id: 'p10f', name: 'Account_Type', label: 'Account Type', type: 'Dropdown', dropdowncontent: ['Vendor Account', 'Customer Account', 'Bank And Cash Account', 'General Account'], Serial_Number: 11 },
              { _id: 'p11f', name: 'Description', label: 'Narration', type: 'Text Box(Multi Line)', Additional_Info: '{ FirstCharCap: true }', Serial_Number: 12 },
            ],
          },
          {
            _id: 's2b', name: 'Accounting_Details', VerticalSection: true, Serial_Number: 2,
            fields: [
              { _id: 'ac1', name: 'transactionReference', label: 'Transaction Reference', type: 'Check-Box', Serial_Number: 1 },
              {
                _id: 'sbs4', name: 'Sidebyside', Subfields: [
                  { _id: 'ac2', name: 'Opening_Balance', label: 'Opening Balance', type: 'Number', Is_Sidebyside: true, Serial_Number: 2 },
                  { _id: 'ac3', name: 'Credit_Or_Debit', label: 'Cr/Db', type: 'Dropdown', dropdowncontent: ['Cr', 'Db'], Is_Sidebyside: true, Serial_Number: 3 },
                ],
              },
              {
                _id: 'sbs5', name: 'Sidebyside', Subfields: [
                  { _id: 'ac4', name: 'credit_days', label: 'Credit Period', type: 'Number', Is_Sidebyside: true, Serial_Number: 4 },
                  { _id: 'ac5', name: 'Credit_Limit', label: 'Credit Limit', type: 'Number', Is_Sidebyside: true, Serial_Number: 5 },
                ],
              },
              { _id: 'ac6', name: 'Grace_Period', label: 'Grace Period', type: 'Number', Is_Sidebyside: true, Serial_Number: 7 },
            ],
          },
        ],
      },
      {
        _id: 'p3', name: 'ParentVerticalSection3', Serial_Number: 3,
        sections: [
          {
            _id: 's3', name: 'Documents', VerticalSection: true, Serial_Number: 1,
            fields: [
              { _id: 'd1', name: 'Aadhar_Card', label: 'Aadhar Card', Serial_Number: 1 },
              { _id: 'd2', name: 'Pan_Card', label: 'Pan Card', Serial_Number: 2 },
              { _id: 'd3', name: 'Proprietor_Photo', label: 'Proprietor Photo', Serial_Number: 3 },
              { _id: 'd4', name: 'Visiting_Card', label: 'Visiting Card', Serial_Number: 4 },
              { _id: 'd5', name: 'GST_Certificate', label: 'GST Certificate', Serial_Number: 5 },
              { _id: 'd6', name: 'Shop_Act_Licence', label: 'Shop Act Licence', Serial_Number: 6 },
              { _id: 'd7', name: 'Office_Board_Photo', label: 'Office Board Photo', Serial_Number: 7 },
              { _id: 'd8', name: 'MSME_certificate', label: 'MSME Certificate', Serial_Number: 8 },
            ],
          },
          {
            _id: 's4', name: 'Controls', VerticalSection: true, Serial_Number: 2,
            fields: [
              { _id: 'ctrl1', name: 'TBB_Rights', label: 'TBB', type: 'Check-Box', Serial_Number: 1 },
              { _id: 'ctrl2', name: 'Is_Verified', label: 'Verified', type: 'Check-Box', Serial_Number: 2 },
              { _id: 'ctrl3', name: 'Is_Document_Verified', label: 'Document Verified', type: 'Check-Box', Serial_Number: 3 },
              { _id: 'ctrl4', name: 'Is_Lock', label: 'Lock', type: 'Check-Box', Serial_Number: 4 },
              { _id: 'ctrl5', name: 'Is_Mobile_Number_Verified', label: 'Mobile Number Verified', type: 'Check-Box', disabled: true, Serial_Number: 5 },
              { _id: 'ctrl6', name: 'Is_Email_Verified', label: 'Email Verified', type: 'Check-Box', Serial_Number: 6 },
              { _id: 'ctrl7', name: 'Is_Aadhar_Verified', label: 'Aadhar Verified', type: 'Check-Box', disabled: true, Serial_Number: 7 },
              { _id: 'ctrl8', name: 'Is_Pan_Verified', label: 'Pan Verified', type: 'Check-Box', disabled: true, Serial_Number: 8 },
              { _id: 'ctrl9', name: 'Is_Gst_Verified', label: 'GST Verified', type: 'Check-Box', disabled: true, Serial_Number: 9 },
              { _id: 'ctrl10', name: 'Is_Bank_Verified', label: 'Bank Verified', type: 'Check-Box', disabled: true, Serial_Number: 10 },
              { _id: 'ctrl11', name: 'KYC_Complete', label: 'KYC Complete', type: 'Check-Box', disabled: true, Serial_Number: 11 },
            ],
          },
        ],
      },
    ],
  },
};

// ─── Mock: HSN Code API Response (simple with radio selection concept) ─────────
const hsnApiResponse = {
  formSectionAndFields: [
    {
      _id: 'hsn1',
      name: 'HSN_Info',
      Serial_Number: 1,
      fields: [
        { _id: 'h1', name: 'Tax_Code', label: 'HSN Code', type: 'Text Box(Single Line)', isRequired: true, Serial_Number: 1 },
        {
          _id: 'sbs_hsn', name: 'Sidebyside', Label: 'GST Percentage:',
          Subfields: [
            { _id: 'h2', name: 'FCM', label: 'FCM', type: 'Number', isRequired: true, Is_Sidebyside: true, Serial_Number: 2 },
            { _id: 'h3', name: 'FCM_For_Unregister', label: 'FCM Unregister', type: 'Number', isRequired: true, Is_Sidebyside: true, Serial_Number: 3 },
            { _id: 'h4', name: 'RCM', label: 'RCM', type: 'Number', isRequired: true, Is_Sidebyside: true, Serial_Number: 4 },
          ],
        },
        { _id: 'h5', name: 'HSN_Description', label: 'Description', type: 'Text Box(Multi Line)', Serial_Number: 5 },
      ],
    },
  ],
};

// ─── Page Component ───────────────────────────────────────────────────────────

export default function DynamicFormsPage() {
  const [vehicleOpen, setVehicleOpen] = useState(false);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [hsnOpen, setHsnOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Inline example: Customer Account form using individual hooks
  const customerSchema = useMemo(() => parseSchema(customerAccountApiResponse), []);
  const customerForm = useForm({
    fields: customerSchema.fields,
    onSubmit: async (values) => {
      console.log('Customer Account submitted:', values);
      alert('Customer Account saved! Check console for values.');
    },
  });
  const customerDeps = useFieldDependencies({
    dependencies: customerSchema.dependencies,
    values: customerForm.values,
    setField: customerForm.setField,
  });

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-xl font-bold text-slate-900 mb-1">Dynamic Form System</h1>
            <p className="text-sm text-slate-500 mb-6">
              Schema-driven forms rendered from backend API responses. All field types, layouts, and validation handled automatically.
            </p>

            {/* ─── Quick Actions ─────────────────────────────────────── */}
            <div className="grid grid-cols-4 gap-4 mb-8">
              <button
                onClick={() => setVehicleOpen(true)}
                className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all"
              >
                <Truck size={24} className="text-primary-600" />
                <span className="text-sm font-medium text-slate-700">Add Vehicle</span>
                <span className="text-xs text-slate-400">Simple form + CrudFormModal</span>
              </button>

              <button
                onClick={() => setCustomerOpen(true)}
                className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all"
              >
                <Building size={24} className="text-primary-600" />
                <span className="text-sm font-medium text-slate-700">Add Customer Account</span>
                <span className="text-xs text-slate-400">Multi-column + documents</span>
              </button>

              <button
                onClick={() => setHsnOpen(true)}
                className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-all"
              >
                <FileText size={24} className="text-primary-600" />
                <span className="text-sm font-medium text-slate-700">Add HSN Code</span>
                <span className="text-xs text-slate-400">Side-by-side fields</span>
              </button>

              <button
                onClick={() => setDeleteOpen(true)}
                className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50 transition-all"
              >
                <AlertTriangleIcon />
                <span className="text-sm font-medium text-slate-700">Delete Confirm</span>
                <span className="text-xs text-slate-400">Confirmation dialog mode</span>
              </button>
            </div>

            {/* ─── Inline Demo: Customer Account ─────────────────────────── */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-800">Inline Rendered Form: Customer Account</h2>
                  <p className="text-xs text-slate-400 mt-0.5">3-column layout with sections, side-by-side, documents, and checkboxes</p>
                </div>
                <div className="flex gap-2">
                  <Button size="xs" variant="secondary" onClick={() => customerForm.reset()}>Reset</Button>
                  <Button size="xs" variant="primary" onClick={() => customerForm.submit()}>
                    Validate & Submit
                  </Button>
                </div>
              </div>

              {Object.values(customerForm.errors).some(Boolean) && (
                <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-600">
                  Please fill all mandatory fields marked with *
                </div>
              )}

              <DynamicFormRenderer
                schema={customerSchema}
                form={customerForm}
                deps={customerDeps}
                size="sm"
              />
            </div>
          </div>
        </main>
      </div>

      {/* ─── Modal: Vehicle Management (CrudFormModal) ──────────────── */}
      <CrudFormModal
        open={vehicleOpen}
        onClose={() => setVehicleOpen(false)}
        title="Add Vehicle Management"
        schema={vehicleApiResponse}
        mode="add"
        size="md"
        onSubmit={async (values) => {
          console.log('Vehicle submitted:', values);
          alert('Vehicle saved! Check console.');
        }}
      />

      {/* ─── Modal: Customer Account (CrudFormModal) ────────────────── */}
      <CrudFormModal
        open={customerOpen}
        onClose={() => setCustomerOpen(false)}
        title="Add Customer Account"
        schema={customerAccountApiResponse}
        mode="add"
        size="2xl"
        onSubmit={async (values) => {
          console.log('Customer Account submitted:', values);
          alert('Customer Account saved! Check console.');
        }}
      />

      {/* ─── Modal: HSN Code (CrudFormModal) ────────────────────────── */}
      <CrudFormModal
        open={hsnOpen}
        onClose={() => setHsnOpen(false)}
        title="Add HSN Code"
        schema={hsnApiResponse}
        mode="add"
        size="md"
        onSubmit={async (values) => {
          console.log('HSN submitted:', values);
          alert('HSN saved! Check console.');
        }}
      />

      {/* ─── Modal: Delete Confirmation ─────────────────────────────── */}
      <CrudFormModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Record"
        mode="delete"
        confirmMessage="Are you sure you want to delete this Vehicle record? This action cannot be undone."
        onSubmit={async () => {
          console.log('Delete confirmed');
          alert('Record deleted!');
        }}
      />
    </div>
  );
}

function AlertTriangleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>
    </svg>
  );
}
