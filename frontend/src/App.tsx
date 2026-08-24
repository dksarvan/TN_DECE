import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ApplicationWizard } from './features/applicant/ApplicationWizard';
import { ApplicationTracker } from './features/applicant/ApplicationTracker';
import { QueueView } from './features/reviewer/QueueView';
import { ReviewerWorkspace } from './features/reviewer/ReviewerWorkspace';
import { WorkflowConfigurator } from './features/admin/WorkflowConfigurator';
import { AnalyticsDashboards } from './features/admin/AnalyticsDashboards';
import { AuditTrailViewer } from './features/admin/AuditTrailViewer';
import { KnowledgeFabricGraph } from './features/knowledge/KnowledgeFabricGraph';
import { CopilotDrawer } from './features/copilots/CopilotDrawer';
import { MockIntegrationsPanel } from './features/integrations/MockIntegrationsPanel';

const AppContent: React.FC = () => {
  const { role, selectedApplicationId, setSelectedApplicationId } = useApp();
  const [activeTab, setActiveTab] = useState<string>('queue');

  // Sync default tab when persona role switches
  useEffect(() => {
    if (role === 'APPLICANT') {
      setActiveTab('wizard');
    } else if (role === 'DISTRICT_ENVIRONMENTAL_OFFICER' || role === 'SENIOR_REVIEWER') {
      setActiveTab('queue');
    } else if (role === 'DEPARTMENT_ADMINISTRATOR') {
      setActiveTab('queue');
    }
  }, [role]);

  const handleSelectApplication = (id: string) => {
    setSelectedApplicationId(id);
    setActiveTab('workspace');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500 selection:text-white">
      <Header />

      <div className="flex-1 flex flex-col md:flex-row">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {activeTab === 'wizard' && <ApplicationWizard />}
          {activeTab === 'tracker' && <ApplicationTracker />}
          {activeTab === 'queue' && <QueueView onSelectApplication={handleSelectApplication} />}
          {activeTab === 'workspace' && selectedApplicationId && (
            <ReviewerWorkspace
              applicationId={selectedApplicationId}
              onBack={() => setActiveTab('queue')}
            />
          )}
          {activeTab === 'adminConfig' && <WorkflowConfigurator />}
          {activeTab === 'analytics' && <AnalyticsDashboards />}
          {activeTab === 'audit' && <AuditTrailViewer />}
          {activeTab === 'graph' && <KnowledgeFabricGraph />}
          {activeTab === 'integrations' && <MockIntegrationsPanel />}
        </main>
      </div>

      <CopilotDrawer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
