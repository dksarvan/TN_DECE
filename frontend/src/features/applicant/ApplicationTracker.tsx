import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MockPlatformApi } from '../../services/mockApi';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  XCircle, 
  Building, 
  Calendar,
  MessageSquare
} from 'lucide-react';

export const ApplicationTracker: React.FC = () => {
  const { applications, refreshApplications, setSelectedApplicationId, t } = useApp();
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComments, setFeedbackComments] = useState<string>('');
  const [feedbackSuccess, setFeedbackSuccess] = useState<boolean>(false);

  const handleFeedbackSubmit = async (appId: string) => {
    await MockPlatformApi.submitFeedback({
      application_id: appId,
      submitted_by_type: 'APPLICANT',
      feedback_type: 'REVIEW_EXPERIENCE',
      rating: feedbackRating,
      comments: feedbackComments
    });
    setFeedbackSuccess(true);
    setTimeout(() => setFeedbackSuccess(false), 4000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <span className="badge-chip bg-emerald-100 text-emerald-800 border border-emerald-300"><CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Approved</span>;
      case 'REJECTED':
        return <span className="badge-chip bg-rose-100 text-rose-800 border border-rose-300"><XCircle className="w-3.5 h-3.5 text-rose-600" /> Rejected</span>;
      case 'ESCALATED':
        return <span className="badge-chip bg-purple-100 text-purple-800 border border-purple-300"><AlertTriangle className="w-3.5 h-3.5 text-purple-600" /> Escalated (High Value)</span>;
      case 'CLARIFICATION_REQUESTED':
        return <span className="badge-chip bg-amber-100 text-amber-800 border border-amber-300"><Clock className="w-3.5 h-3.5 text-amber-600" /> Action Needed</span>;
      case 'IN_REVIEW':
        return <span className="badge-chip bg-blue-100 text-blue-800 border border-blue-300"><Clock className="w-3.5 h-3.5 text-blue-600" /> Under Review</span>;
      default:
        return <span className="badge-chip bg-slate-100 text-slate-700 border border-slate-300">{status}</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 font-heading">Application Tracking Portal</h2>
          <p className="text-xs text-slate-600 font-medium">Track application evaluation status, AI scores, and reviewer communications.</p>
        </div>
        <button
          onClick={() => refreshApplications()}
          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
        >
          Refresh Status
        </button>
      </div>

      <div className="space-y-4">
        {applications.map(app => (
          <div key={app.id} className="glass-panel-interactive p-6 rounded-2xl border border-emerald-100 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-700">{app.id}</span>
                  {getStatusBadge(app.status)}
                </div>
                <h3 className="text-base font-bold text-slate-900">{app.title}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1"><Building className="w-3.5 h-3.5 text-emerald-600" /> {app.applicant_name}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-blue-600" /> Submitted: {app.submitted_at ? new Date(app.submitted_at).toLocaleDateString() : 'Draft'}</span>
                  <span>District: <strong className="text-slate-900">{app.district}</strong></span>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-500 font-semibold">Requested Outlay</div>
                <div className="text-base font-bold text-amber-700 font-mono">
                  ₹{app.requested_funding_amount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Application Progress Stepper */}
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200">
              <div className="text-[11px] font-bold text-slate-700 mb-3 uppercase tracking-wider">Evaluation Timeline</div>
              <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                <div className={`p-2 rounded-lg border ${app.created_at ? 'bg-emerald-600 text-white font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-400'}`}>
                  1. Application Created
                </div>
                <div className={`p-2 rounded-lg border ${app.submitted_at ? 'bg-emerald-600 text-white font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-400'}`}>
                  2. Documents Uploaded & OCR
                </div>
                <div className={`p-2 rounded-lg border ${app.score ? 'bg-emerald-600 text-white font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-400'}`}>
                  3. AI Scoring ({app.score?.final_score || '--'}/100)
                </div>
                <div className={`p-2 rounded-lg border ${app.status === 'APPROVED' || app.status === 'REJECTED' ? 'bg-emerald-600 text-white font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-400'}`}>
                  4. Final Human Decision
                </div>
              </div>
            </div>

            {/* Applicant Feedback Box */}
            <div className="pt-2 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> Share Review Experience Feedback (FR-019)
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={feedbackRating}
                  onChange={e => setFeedbackRating(Number(e.target.value))}
                  className="p-1.5 rounded-lg glass-input text-xs border-emerald-200"
                >
                  <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                  <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                  <option value={3}>⭐⭐⭐ (3/5)</option>
                </select>
                <button
                  onClick={() => handleFeedbackSubmit(app.id)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                >
                  Submit Feedback
                </button>
              </div>
            </div>

            {feedbackSuccess && (
              <div className="text-[11px] text-emerald-800 font-bold">
                Thank you! Your feedback has been recorded in the Model Learning engine.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
