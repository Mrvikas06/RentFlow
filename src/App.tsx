import React, { useState } from 'react';
import { RentFlowProvider, useRentFlow } from './context/RentFlowContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { ToastContainer } from './components/layout/ToastContainer';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { TenantDetailDrawer } from './components/tenants/TenantDetailDrawer';
import { RecordPaymentModal } from './components/modals/RecordPaymentModal';
import { RegisterTenantModal } from './components/modals/RegisterTenantModal';

// Screens
import { MainDashboard } from './screens/MainDashboard';
import { BuildingsManagement } from './screens/BuildingsManagement';
import { PropertyOwners } from './screens/PropertyOwners';
import { RoomManagement } from './screens/RoomManagement';
import { TenantManagement } from './screens/TenantManagement';
import { RentManagement } from './screens/RentManagement';
import { FixedElectricityCharges } from './screens/FixedElectricityCharges';
import { PaymentsTransactions } from './screens/PaymentsTransactions';
import { PendingDues } from './screens/PendingDues';
import { ReportsAnalytics } from './screens/ReportsAnalytics';
import { Settings } from './screens/Settings';

const AppContent: React.FC = () => {
  const { activeScreen, isSidebarCollapsed } = useRentFlow();

  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  const [isAddTenantOpen, setIsAddTenantOpen] = useState(false);
  const [selectedTenantForPayment, setSelectedTenantForPayment] = useState<string | undefined>(
    undefined
  );

  const handleOpenRecordPaymentForTenant = (tenantId: string) => {
    setSelectedTenantForPayment(tenantId);
    setIsRecordPaymentOpen(true);
  };

  const handleOpenGeneralRecordPayment = () => {
    setSelectedTenantForPayment(undefined);
    setIsRecordPaymentOpen(true);
  };

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return (
          <MainDashboard
            onOpenRecordPayment={handleOpenGeneralRecordPayment}
            onOpenAddTenant={() => setIsAddTenantOpen(true)}
          />
        );
      case 'buildings':
        return <BuildingsManagement />;
      case 'owners':
        return <PropertyOwners />;
      case 'rooms':
        return <RoomManagement />;
      case 'tenants':
        return (
          <TenantManagement
            onOpenRegisterTenant={() => setIsAddTenantOpen(true)}
            onOpenRecordPaymentForTenant={handleOpenRecordPaymentForTenant}
          />
        );
      case 'rent':
        return (
          <RentManagement
            onOpenRecordPaymentForTenant={handleOpenRecordPaymentForTenant}
          />
        );
      case 'electricity':
        return <FixedElectricityCharges />;
      case 'payments':
        return (
          <RentManagement
            onOpenRecordPaymentForTenant={handleOpenRecordPaymentForTenant}
          />
        );
      case 'dues':
        return (
          <PendingDues
            onOpenRecordPaymentForTenant={handleOpenRecordPaymentForTenant}
          />
        );
      case 'reports':
        return <ReportsAnalytics />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <MainDashboard
            onOpenRecordPayment={handleOpenGeneralRecordPayment}
            onOpenAddTenant={() => setIsAddTenantOpen(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0e11] text-neutral-100 flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Container */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* Topbar */}
        <Topbar
          onOpenRecordPayment={handleOpenGeneralRecordPayment}
          onOpenAddTenant={() => setIsAddTenantOpen(true)}
        />

        {/* Screen Page Canvas */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {renderActiveScreen()}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <TenantDetailDrawer
        onRecordPaymentForTenant={handleOpenRecordPaymentForTenant}
      />

      <RecordPaymentModal
        isOpen={isRecordPaymentOpen}
        onClose={() => {
          setIsRecordPaymentOpen(false);
          setSelectedTenantForPayment(undefined);
        }}
        preselectedTenantId={selectedTenantForPayment}
      />

      <RegisterTenantModal
        isOpen={isAddTenantOpen}
        onClose={() => setIsAddTenantOpen(false)}
      />

      {/* Toasts */}
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <RentFlowProvider>
        <AppContent />
      </RentFlowProvider>
    </ErrorBoundary>
  );
}

export default App;

