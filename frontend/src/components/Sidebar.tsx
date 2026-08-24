import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  FilePlus, 
  Search, 
  Inbox, 
  Sliders, 
  BarChart3, 
  FileText, 
  Network, 
  Server,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { role, t } = useApp();

  const isApplicant = role === 'APPLICANT';
  const isReviewer = role === 'DISTRICT_ENVIRONMENTAL_OFFICER' || role === 'SENIOR_REVIEWER';
  const isAdmin = role === 'DEPARTMENT_ADMINISTRATOR';

  return (
    <aside className="w-full md:w-64 bg-white/95 backdrop-blur-md border-r border-emerald-100 p-4 shrink-0 flex flex-col justify-between shadow-sm">
      <div className="space-y-6">
        <div>
          <div className="px-3 mb-2 text-[10px] font-bold tracking-wider text-emerald-800 uppercase">
            Main Navigation
          </div>
          <nav className="space-y-1">
            {/* Applicant Navigation */}
            {isApplicant && (
              <>
                <button
                  onClick={() => setActiveTab('wizard')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'wizard'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <FilePlus className="w-4 h-4 text-emerald-600" />
                  <span>{t('navWizard')}</span>
                </button>
                <button
                  onClick={() => setActiveTab('tracker')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'tracker'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <Search className="w-4 h-4 text-emerald-600" />
                  <span>{t('navTracker')}</span>
                </button>
              </>
            )}

            {/* Reviewer & Admin Queue Navigation */}
            {(isReviewer || isAdmin) && (
              <>
                <button
                  onClick={() => setActiveTab('queue')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'queue' || activeTab === 'workspace'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <Inbox className="w-4 h-4 text-emerald-700" />
                  <span>{t('navQueue')}</span>
                </button>
              </>
            )}

            {/* Admin Configuration & Analytics */}
            {isAdmin && (
              <>
                <button
                  onClick={() => setActiveTab('adminConfig')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'adminConfig'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <Sliders className="w-4 h-4 text-amber-600" />
                  <span>{t('navAdminConfig')}</span>
                </button>
                <button
                  onClick={() => setActiveTab('analytics')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'analytics'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  <span>{t('navAnalytics')}</span>
                </button>
                <button
                  onClick={() => setActiveTab('audit')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === 'audit'
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                      : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
                  }`}
                >
                  <FileText className="w-4 h-4 text-rose-600" />
                  <span>{t('navAudit')}</span>
                </button>
              </>
            )}

            {/* Shared Intelligence & Integrations */}
            <div className="pt-4 px-3 mb-2 text-[10px] font-bold tracking-wider text-emerald-800 uppercase">
              Intelligence & Services
            </div>

            <button
              onClick={() => setActiveTab('graph')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'graph'
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                  : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              <Network className="w-4 h-4 text-purple-600" />
              <span>{t('navGraph')}</span>
            </button>

            <button
              onClick={() => setActiveTab('integrations')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'integrations'
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-sm'
                  : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              <Server className="w-4 h-4 text-teal-600" />
              <span>{t('navIntegrations')}</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Footer Info Box */}
      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 mt-6 space-y-1.5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          <span>AI Advisory Active</span>
        </div>
        <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
          Human oversight mandatory. AI outputs are decision-support only (FR-010).
        </p>
      </div>
    </aside>
  );
};
