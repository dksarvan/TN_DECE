import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { QueueType } from '../../types';
import { 
  Inbox, 
  AlertOctagon, 
  ShieldAlert, 
  Award, 
  Search, 
  ChevronRight, 
  AlertTriangle,
  Building,
  MapPin,
  Clock
} from 'lucide-react';

interface QueueViewProps {
  onSelectApplication: (id: string) => void;
}

export const QueueView: React.FC<QueueViewProps> = ({ onSelectApplication }) => {
  const { applications, t } = useApp();
  const [activeQueue, setActiveQueue] = useState<QueueType>('NORMAL_REVIEW');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');

  const filteredApps = applications.filter(app => {
    let matchQueue = true;
    if (activeQueue === 'NORMAL_REVIEW') matchQueue = app.queue_type === 'NORMAL_REVIEW' || !app.queue_type;
    else matchQueue = app.queue_type === activeQueue;

    const matchSearch = app.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        app.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        app.applicant_name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchDistrict = districtFilter === 'ALL' || app.district === districtFilter;

    return matchQueue && matchSearch && matchDistrict;
  });

  const getQueueCount = (q: QueueType) => {
    if (q === 'NORMAL_REVIEW') return applications.filter(a => a.queue_type === 'NORMAL_REVIEW' || !a.queue_type).length;
    return applications.filter(a => a.queue_type === q).length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-heading">
            Workflow Review Queues (US-8: FR-011, FR-012, FR-013)
          </h2>
          <p className="text-xs text-slate-600 font-medium">
            Applications automatically routed by Scheme Type, District, Risk Level, Fraud Score (&gt;70), and High Funding Outlay (&gt;₹50L).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search applications..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl glass-input text-xs w-64 border-emerald-200"
            />
          </div>

          <select
            value={districtFilter}
            onChange={e => setDistrictFilter(e.target.value)}
            className="p-2 rounded-xl glass-input text-xs border-emerald-200"
          >
            <option value="ALL">All Districts</option>
            <option value="Nilgiris">Nilgiris</option>
            <option value="Cuddalore">Cuddalore</option>
            <option value="Chennai">Chennai</option>
          </select>
        </div>
      </div>

      {/* Queue Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { id: 'NORMAL_REVIEW', label: t('tabNormalQueue'), icon: Inbox },
          { id: 'ESCALATION_REVIEW', label: t('tabEscalationQueue'), icon: AlertOctagon },
          { id: 'FRAUD_INVESTIGATION', label: t('tabFraudQueue'), icon: ShieldAlert },
          { id: 'SENIOR_COMMITTEE_REVIEW', label: t('tabSeniorQueue'), icon: Award }
        ].map(q => {
          const Icon = q.icon;
          const count = getQueueCount(q.id as QueueType);
          const isActive = activeQueue === q.id;

          return (
            <button
              key={q.id}
              onClick={() => setActiveQueue(q.id as QueueType)}
              className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between shadow-sm ${
                isActive
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-md glow-emerald'
                  : 'bg-white border-emerald-100 text-slate-700 hover:bg-emerald-50/60'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${isActive ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold">{q.label}</div>
                  <div className={`text-[10px] ${isActive ? 'text-emerald-100' : 'text-slate-500'}`}>Automated Routing</div>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                isActive 
                  ? 'bg-white text-emerald-800' 
                  : count > 0 ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-100 text-slate-400'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Queue Applications List */}
      <div className="space-y-3">
        {filteredApps.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 text-xs">
            No applications currently in this queue matching filters.
          </div>
        ) : (
          filteredApps.map(app => (
            <div
              key={app.id}
              onClick={() => onSelectApplication(app.id)}
              className="glass-panel-interactive p-5 rounded-2xl border border-emerald-100 cursor-pointer flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold text-emerald-700">{app.id}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {app.scheme_type.replace(/_/g, ' ')}
                  </span>
                  {app.fraud_flags.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-600" /> {app.fraud_flags.length} Fraud Alert(s)
                    </span>
                  )}
                  {app.requested_funding_amount > 5000000 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      High Outlay (&gt;₹50L)
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                  {app.title}
                </h3>

                <div className="flex items-center gap-4 text-xs text-slate-600 flex-wrap font-medium">
                  <span className="flex items-center gap-1"><Building className="w-3.5 h-3.5 text-emerald-600" /> {app.applicant_name} ({app.applicant_type})</span>
                  <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-teal-600" /> {app.district}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-600" /> Submitted: {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : 'Pending'}</span>
                </div>
              </div>

              {/* AI Score Badge & Action */}
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">AI Score</div>
                  <div className="text-xl font-bold font-mono text-emerald-700">
                    {app.score?.final_score || 'N/A'}<span className="text-xs text-slate-400">/100</span>
                  </div>
                </div>

                <div className="text-right hidden sm:block">
                  <div className="text-[10px] text-slate-500 font-semibold">Funding Requested</div>
                  <div className="text-sm font-bold font-mono text-amber-700">
                    ₹{app.requested_funding_amount.toLocaleString('en-IN')}
                  </div>
                </div>

                <button className="p-2.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
