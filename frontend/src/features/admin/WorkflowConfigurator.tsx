import React, { useState, useEffect } from 'react';
import { RoutingRule, QueueType } from '../../types';
import { MockPlatformApi } from '../../services/mockApi';
import { Plus, CheckCircle2, ShieldAlert, Award, Clock } from 'lucide-react';

export const WorkflowConfigurator: React.FC = () => {
  const [rules, setRules] = useState<RoutingRule[]>([]);
  const [newRuleName, setNewRuleName] = useState('');
  const [minFunding, setMinFunding] = useState<number>(5000000);
  const [minFraud, setMinFraud] = useState<number>(70);
  const [targetQueue, setTargetQueue] = useState<QueueType>('SENIOR_COMMITTEE_REVIEW');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    MockPlatformApi.getRoutingRules().then(setRules);
  }, []);

  const handleAddRule = async () => {
    if (!newRuleName) return;
    const rule: RoutingRule = {
      id: `rr-${Date.now()}`,
      name: newRuleName,
      min_funding_amount: minFunding,
      min_fraud_score: minFraud,
      target_queue: targetQueue,
      priority: rules.length + 1,
      is_active: true
    };
    await MockPlatformApi.saveRoutingRule(rule);
    setRules(await MockPlatformApi.getRoutingRules());
    setNewRuleName('');
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-2">
        <h2 className="text-xl font-bold text-slate-900 font-heading">
          Department Workflow & Threshold Configurator (FR-047)
        </h2>
        <p className="text-xs text-slate-600 font-medium">
          Configure automated routing rules, escalation thresholds (Fraud Score &gt; 70, High Funding &gt; ₹50L), and approval chain templates.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Routing rule saved to Temporal Workflow Engine seed store!
        </div>
      )}

      {/* Threshold Defaults Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-2">
          <div className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" /> Fraud Escalation Threshold
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">Score &gt; 70</div>
          <p className="text-[11px] text-slate-600 font-medium">Routes automatically to Fraud Investigation Queue.</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-2">
          <div className="text-xs font-bold text-purple-700 flex items-center gap-1.5">
            <Award className="w-4 h-4" /> High Funding Outlay Threshold
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">₹50,00,000</div>
          <p className="text-[11px] text-slate-600 font-medium">Routes automatically to Senior Committee Review Queue.</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-2">
          <div className="text-xs font-bold text-amber-700 flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> Reviewer Timeout SLA
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">48 Hours</div>
          <p className="text-[11px] text-slate-600 font-medium">Escalates after timeout without reviewer decision.</p>
        </div>
      </div>

      {/* Add New Routing Rule */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Create New Routing Rule</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Rule Name (e.g. Coastal EIA High Risk)"
            value={newRuleName}
            onChange={e => setNewRuleName(e.target.value)}
            className="p-3 rounded-xl glass-input text-xs border-emerald-200"
          />
          <input
            type="number"
            placeholder="Min Funding (₹)"
            value={minFunding}
            onChange={e => setMinFunding(Number(e.target.value))}
            className="p-3 rounded-xl glass-input text-xs font-mono border-emerald-200"
          />
          <select
            value={targetQueue}
            onChange={e => setTargetQueue(e.target.value as QueueType)}
            className="p-3 rounded-xl glass-input text-xs border-emerald-200"
          >
            <option value="SENIOR_COMMITTEE_REVIEW">Senior Committee Review</option>
            <option value="FRAUD_INVESTIGATION">Fraud Investigation</option>
            <option value="ESCALATION_REVIEW">Escalation Review</option>
          </select>
        </div>
        <button
          onClick={handleAddRule}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Routing Rule
        </button>
      </div>

      {/* Active Rules List */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Active Routing Rules ({rules.length})</h3>
        <div className="space-y-2">
          {rules.map(r => (
            <div key={r.id} className="p-4 rounded-xl bg-white border border-emerald-200 flex items-center justify-between text-xs shadow-sm">
              <div className="space-y-1">
                <div className="font-bold text-slate-900">{r.name}</div>
                <div className="text-[11px] text-slate-600 font-medium">
                  Conditions: Min Funding ₹{r.min_funding_amount?.toLocaleString('en-IN')} | Fraud Threshold: {r.min_fraud_score}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-emerald-100 text-emerald-800 border border-emerald-300">
                Target: {r.target_queue}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
