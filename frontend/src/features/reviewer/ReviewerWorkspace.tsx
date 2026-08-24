import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReviewAction } from '../../types';
import { MockPlatformApi } from '../../services/mockApi';
import { 
  Sparkles, 
  AlertTriangle, 
  ShieldAlert, 
  ChevronLeft, 
  Building, 
  DollarSign, 
  MapPin, 
  Check,
  X,
  ArrowUpRight,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';

interface ReviewerWorkspaceProps {
  applicationId: string;
  onBack: () => void;
}

export const ReviewerWorkspace: React.FC<ReviewerWorkspaceProps> = ({ applicationId, onBack }) => {
  const { applications, refreshApplications, refreshAuditTrail, role, t } = useApp();
  const app = applications.find(a => a.id === applicationId);

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'DOCS' | 'SUMMARIES' | 'SCORE' | 'FRAUD' | 'AUDIT'>('OVERVIEW');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(app?.documents[0]?.id || null);

  const [decisionComments, setDecisionComments] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [decisionSuccess, setDecisionSuccess] = useState<string | null>(null);

  if (!app) {
    return (
      <div className="glass-panel p-8 text-center rounded-2xl">
        <p className="text-slate-600">Application not found.</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs">Back to Queues</button>
      </div>
    );
  }

  const handleDecision = async (action: ReviewAction) => {
    if (!decisionComments) {
      alert('Mandatory requirement: Please enter reviewer rationale/comments before executing decision.');
      return;
    }

    try {
      setIsSubmitting(true);
      const decision = await MockPlatformApi.submitReviewDecision(
        app.id,
        'reviewer-user-99',
        role === 'SENIOR_REVIEWER' ? 'K. Meenakshi IAS (Senior Reviewer)' : 'Dr. R. Sundaram (District Env Officer)',
        action,
        decisionComments
      );

      await refreshApplications();
      await refreshAuditTrail();
      setDecisionSuccess(`Decision '${action}' executed successfully! Recorded in Immutable Audit Trail.`);
    } catch (err: any) {
      alert(err.message || 'Failed to submit decision');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedDoc = app.documents.find(d => d.id === selectedDocId) || app.documents[0];
  const docExtractedFields = app.extracted_fields.filter(f => f.document_id === selectedDoc?.id);

  return (
    <div className="space-y-6">
      {/* Top Action & Meta Bar */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-sm"
          >
            <ChevronLeft className="w-4 h-4" /> Back to Queues
          </button>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-100 text-emerald-800 border border-emerald-300">
              {app.id}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
              Queue: {app.queue_type}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">
              Status: {app.status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 font-heading">{app.title}</h2>
            <div className="flex items-center gap-4 text-xs text-slate-600 mt-1 flex-wrap font-medium">
              <span className="flex items-center gap-1"><Building className="w-3.5 h-3.5 text-emerald-600" /> {app.applicant_name} ({app.applicant_type})</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-teal-600" /> District: {app.district}</span>
              <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-amber-600" /> ₹{app.requested_funding_amount.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* AI Score Badge Header */}
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center flex items-center gap-4 shadow-sm">
            <div>
              <div className="text-[10px] text-slate-500 font-bold uppercase">Aggregated AI Score</div>
              <div className="text-2xl font-bold font-mono text-emerald-700">
                {app.score?.final_score || 'N/A'}<span className="text-xs text-slate-400">/100</span>
              </div>
            </div>
            <div className="text-left border-l border-emerald-200 pl-4 text-[11px] space-y-0.5 font-semibold">
              <div>Risk Level: <strong className="text-amber-700">{app.score?.risk_score}%</strong></div>
              <div>Confidence: <strong className="text-emerald-700">{app.score?.confidence_level}</strong></div>
              <div>Fraud Flags: <strong className="text-rose-700">{app.fraud_flags.length}</strong></div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-t border-emerald-100 pt-3 overflow-x-auto text-xs">
          {[
            { id: 'OVERVIEW', label: 'Evaluation Overview' },
            { id: 'DOCS', label: `Documents & OCR (${app.documents.length})` },
            { id: 'SUMMARIES', label: 'AI Summaries (4)' },
            { id: 'SCORE', label: 'Explainable Score Breakdown' },
            { id: 'FRAUD', label: `Fraud Flags (${app.fraud_flags.length})` }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2 rounded-xl font-bold transition-all shrink-0 ${
                activeTab === t.id
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Summaries & Validation */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" /> Executive AI Summary (FR-006)
                </h3>
                <span className="text-[10px] text-slate-500 font-semibold">LLM Generated • 10s latency SLA</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed bg-emerald-50/50 p-4 rounded-xl border border-emerald-200 font-medium">
                {app.summaries?.executive_summary || 'AI summarization processing complete.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-white border border-emerald-100 space-y-1 shadow-sm">
                  <div className="text-xs font-bold text-amber-700">Risk Profile</div>
                  <p className="text-[11px] text-slate-600 leading-snug">{app.summaries?.risk_summary}</p>
                </div>
                <div className="p-4 rounded-xl bg-white border border-emerald-100 space-y-1 shadow-sm">
                  <div className="text-xs font-bold text-emerald-700">Environmental Impact</div>
                  <p className="text-[11px] text-slate-600 leading-snug">{app.summaries?.environmental_impact_summary}</p>
                </div>
              </div>
            </div>

            {/* Validation Engine Results */}
            <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" /> Validation Engine Status (FR-007)
              </h3>

              <div className="grid grid-cols-3 gap-3 text-center text-xs font-bold">
                <div className={`p-3 rounded-xl border ${app.validation_results?.completeness_passed ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800'}`}>
                  Completeness: {app.validation_results?.completeness_passed ? 'PASSED' : 'FAILED'}
                </div>
                <div className={`p-3 rounded-xl border ${app.validation_results?.eligibility_passed ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-rose-50 border-rose-300 text-rose-800'}`}>
                  Eligibility: {app.validation_results?.eligibility_passed ? 'PASSED' : 'FAILED'}
                </div>
                <div className={`p-3 rounded-xl border ${app.validation_results?.cross_document_passed ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-amber-50 border-amber-300 text-amber-800'}`}>
                  Cross-Doc: {app.validation_results?.cross_document_passed ? 'MATCHED' : 'WARNING'}
                </div>
              </div>

              {app.validation_results?.issues && app.validation_results.issues.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  {app.validation_results.issues.map((iss, i) => (
                    <div key={i} className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2 font-medium">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                      <span><strong>{iss.field_or_doc}:</strong> {iss.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Score Breakdown & Evidence */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Score Components (FR-008)
              </h3>

              <div className="space-y-3">
                {[
                  { label: t('scoreCompleteness'), val: app.score?.completeness_score || 0, color: 'bg-emerald-600' },
                  { label: t('scoreCompliance'), val: app.score?.compliance_score || 0, color: 'bg-teal-600' },
                  { label: t('scoreImpact'), val: app.score?.impact_score || 0, color: 'bg-blue-600' },
                  { label: t('scoreRisk'), val: app.score?.risk_score || 0, color: 'bg-amber-600' }
                ].map(sc => (
                  <div key={sc.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-700">{sc.label}</span>
                      <span className="font-mono text-emerald-800">{sc.val}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className={`h-full ${sc.color} rounded-full`} style={{ width: `${sc.val}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-emerald-100">
                <div className="text-xs font-bold text-slate-900 mb-2">{t('evidenceTitle')}</div>
                <ul className="space-y-1.5 text-[11px] text-slate-600 font-medium">
                  {app.score?.evidence.map((ev, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Docs & Extracted Fields Tab */}
      {activeTab === 'DOCS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Uploaded Documents</h3>
            <div className="space-y-2">
              {app.documents.map(d => (
                <button
                  key={d.id}
                  onClick={() => setSelectedDocId(d.id)}
                  className={`w-full p-3 rounded-xl text-left border transition-all ${
                    selectedDoc?.id === d.id
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                      : 'bg-white border-emerald-100 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  <div className="text-xs font-bold">{d.name}</div>
                  <div className="text-[10px] opacity-80 mt-1">Format: {d.file_format} • Lang: {d.detected_language}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
              <span>Extracted Structured Entities (FR-005)</span>
              <span className="text-xs text-emerald-700 font-mono">Confidence Threshold &gt; 90%</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {docExtractedFields.map(ef => (
                <div key={ef.id} className="p-3.5 rounded-xl bg-white border border-emerald-200 space-y-1 shadow-sm">
                  <div className="text-[11px] font-bold text-slate-500 uppercase">{ef.field_name}</div>
                  <div className="text-xs font-bold text-slate-900 font-mono">{ef.field_value}</div>
                  <div className="text-[10px] text-emerald-700 font-mono font-bold text-right">Confidence: {(ef.confidence * 100).toFixed(0)}%</div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-emerald-100 space-y-2">
              <div className="text-xs font-bold text-slate-900">Raw OCR Text Output (FR-003)</div>
              <pre className="p-4 rounded-xl bg-emerald-50/50 text-[11px] font-mono text-slate-700 whitespace-pre-wrap max-h-48 overflow-y-auto border border-emerald-200">
                {selectedDoc?.ocr_text || 'No OCR text extracted.'}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Fraud Flags Tab */}
      {activeTab === 'FRAUD' && (
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" /> Fraud Detection Engine (FR-009)
          </h3>

          {app.fraud_flags.length === 0 ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs text-center font-bold">
              ✓ No fraud patterns or duplicate submissions detected across 7 heuristic and graph analysis models.
            </div>
          ) : (
            <div className="space-y-3">
              {app.fraud_flags.map(ff => (
                <div key={ff.id} className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">{ff.flag_type.replace(/_/g, ' ')}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200 text-rose-900 border border-rose-300">
                      Severity: {ff.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">{ff.evidence.description}</p>
                  {ff.evidence.graph_relation && (
                    <div className="text-[11px] font-mono text-amber-800 font-bold">Neo4j Graph Link: {ff.evidence.graph_relation}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Human-in-the-Loop Decision Actions Bar (FR-010 & FR-029) */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-300 bg-white space-y-4 shadow-md">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            Human Review Decision & Rationale (FR-010, NON-NEGOTIABLE)
          </h3>
          <span className="text-xs text-emerald-700 font-bold">AI output is advisory only</span>
        </div>

        {decisionSuccess && (
          <div className="p-3 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold border border-emerald-300">
            {decisionSuccess}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700">
            Reviewer Decision Rationale / Comments (Mandatory for Audit Trail) *
          </label>
          <textarea
            value={decisionComments}
            onChange={e => setDecisionComments(e.target.value)}
            placeholder="Enter objective justification for approval, rejection, escalation, or clarification request..."
            className="w-full p-3 rounded-xl glass-input text-xs h-24 border-emerald-200"
            required
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            onClick={() => handleDecision('REQUEST_CLARIFICATION')}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs border border-amber-300 transition-colors"
          >
            <HelpCircle className="w-4 h-4" /> Request Clarification
          </button>
          <button
            onClick={() => handleDecision('ESCALATE')}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 font-bold text-xs border border-purple-300 transition-colors"
          >
            <ArrowUpRight className="w-4 h-4" /> Escalate Application
          </button>
          <button
            onClick={() => handleDecision('REJECT')}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 font-bold text-xs border border-rose-300 transition-colors"
          >
            <X className="w-4 h-4" /> Reject Application
          </button>
          <button
            onClick={() => handleDecision('APPROVE')}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all"
          >
            <Check className="w-4 h-4" /> Approve Application
          </button>
        </div>
      </div>
    </div>
  );
};
