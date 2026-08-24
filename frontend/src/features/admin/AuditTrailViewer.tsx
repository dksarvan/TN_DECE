import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AuditEventType } from '../../types';
import { Search, Lock } from 'lucide-react';

export const AuditTrailViewer: React.FC = () => {
  const { auditTrail } = useApp();
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = auditTrail.filter(log => {
    const matchType = eventTypeFilter === 'ALL' || log.event_type === eventTypeFilter;
    const matchSearch = log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        log.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        (log.application_id && log.application_id.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchType && matchSearch;
  });

  const getEventBadge = (type: AuditEventType) => {
    switch (type) {
      case 'HUMAN_OVERRIDE':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">Human Decision</span>;
      case 'AI_SCORING':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-300">AI Scoring</span>;
      case 'WORKFLOW_TRANSITION':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-300">Workflow Transition</span>;
      case 'VALIDATION':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-300">Validation</span>;
      case 'UPLOAD':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">Document Upload</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">{type}</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-rose-700 uppercase tracking-wider">
            <Lock className="w-4 h-4 text-rose-600" /> Immutable Audit Log (FR-035, FR-036, FR-044)
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-heading">
            System Event & Compliance Audit Trail
          </h2>
          <p className="text-xs text-slate-600 font-medium">
            Records every Upload, Validation, AI Scoring, Conversation, Workflow Transition, and Human Override with 7-year retention.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search audit trail..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl glass-input text-xs w-64 border-emerald-200"
            />
          </div>

          <select
            value={eventTypeFilter}
            onChange={e => setEventTypeFilter(e.target.value)}
            className="p-2 rounded-xl glass-input text-xs border-emerald-200"
          >
            <option value="ALL">All Event Types</option>
            <option value="HUMAN_OVERRIDE">Human Decisions</option>
            <option value="AI_SCORING">AI Scoring</option>
            <option value="WORKFLOW_TRANSITION">Workflow Transitions</option>
            <option value="VALIDATION">Validation</option>
            <option value="UPLOAD">Document Upload</option>
          </select>
        </div>
      </div>

      {/* Log Table */}
      <div className="glass-panel rounded-2xl border border-emerald-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-emerald-50 text-slate-800 font-bold uppercase text-[10px] tracking-wider border-b border-emerald-200">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Event Type</th>
                <th className="p-4">App ID</th>
                <th className="p-4">User / Role</th>
                <th className="p-4">Action Executed</th>
                <th className="p-4">Model & Prompt Ver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100 bg-white font-medium">
              {filteredLogs.map(log => (
                <tr key={log.id} className="hover:bg-emerald-50/50 transition-colors">
                  <td className="p-4 font-mono text-[11px] text-slate-500">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="p-4">{getEventBadge(log.event_type)}</td>
                  <td className="p-4 font-mono font-bold text-emerald-800">
                    {log.application_id || 'SYSTEM'}
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{log.user_id}</div>
                    <div className="text-[10px] text-slate-500 font-normal">{log.user_role}</div>
                  </td>
                  <td className="p-4 max-w-xs text-slate-800 font-medium">
                    {log.action}
                  </td>
                  <td className="p-4 font-mono text-[10px] text-slate-500">
                    {log.model_version || 'N/A'}<br />{log.prompt_version || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
