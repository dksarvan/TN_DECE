import React, { useState } from 'react';
import { 
  PieChart, 
  CheckCircle, 
  Clock, 
  BrainCircuit,
  Layers
} from 'lucide-react';

export const AnalyticsDashboards: React.FC = () => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-2">
        <h2 className="text-xl font-bold text-slate-900 font-heading">
          Reporting & Analytics Dashboards (US-16: FR-034)
        </h2>
        <p className="text-xs text-slate-600 font-medium">
          Real-time operational metrics across Application Volume, Approval/Rejection Rates, District Breakdown, SLA Performance, Fraud Cases, Reviewer Throughput, AI Accuracy, and Model Override Statistics.
        </p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-1">
          <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
            <span>Total Volume</span>
            <Layers className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">1,482</div>
          <div className="text-[10px] text-emerald-700 font-bold">+14% increase vs last month</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-1">
          <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
            <span>Approval Rate</span>
            <CheckCircle className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-800 font-mono">78.4%</div>
          <div className="text-[10px] text-emerald-700 font-bold">1,162 applications approved</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-1">
          <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
            <span>AI Agreement Rate</span>
            <BrainCircuit className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-900 font-mono">91.2%</div>
          <div className="text-[10px] text-purple-700 font-bold">Low model drift (8.8% override)</div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-emerald-100 space-y-1">
          <div className="text-xs text-slate-500 font-bold flex items-center justify-between">
            <span>Processing SLA</span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-900 font-mono">94.6%</div>
          <div className="text-[10px] text-blue-700 font-bold">Avg 1.8 days turnaround</div>
        </div>
      </div>

      {/* Visual Analytics Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* District Breakdown Table */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <PieChart className="w-4 h-4 text-emerald-600" /> District Metrics Breakdown
          </h3>
          <div className="space-y-3 text-xs">
            {[
              { district: 'Nilgiris', volume: 342, approval: '84%', fraud: 2 },
              { district: 'Cuddalore', volume: 290, approval: '72%', fraud: 8 },
              { district: 'Chennai', volume: 410, approval: '81%', fraud: 4 },
              { district: 'Coimbatore', volume: 240, approval: '79%', fraud: 1 },
              { district: 'Tiruppur', volume: 200, approval: '75%', fraud: 6 }
            ].map(d => (
              <div key={d.district} className="flex items-center justify-between p-3 rounded-xl bg-white border border-emerald-200 shadow-sm">
                <div>
                  <div className="font-bold text-slate-900">{d.district}</div>
                  <div className="text-[10px] text-slate-500 font-medium">{d.volume} applications submitted</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-emerald-800 font-bold">{d.approval} Approved</div>
                  <div className="text-[10px] text-rose-700 font-mono font-bold">{d.fraud} Fraud Flags</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Accuracy & Model Override Stats */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-purple-600" /> AI Model Learning & Override Stats (FR-021)
          </h3>
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-white border border-emerald-200 space-y-2 shadow-sm">
              <div className="flex justify-between font-bold">
                <span className="text-slate-800">Human-Reviewer Agreement Rate</span>
                <span className="text-emerald-800 font-mono">91.2%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: '91.2%' }}></div>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Reviewers agreed with AI score recommendations in 91.2% of completed evaluations.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-emerald-200 space-y-2 shadow-sm">
              <div className="flex justify-between font-bold">
                <span className="text-slate-800">Human Override Rate</span>
                <span className="text-amber-800 font-mono">8.8%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-amber-600 rounded-full" style={{ width: '8.8%' }}></div>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">
                Overrides primary reason: Community consultation factors & localized land title nuances.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-slate-800 flex items-center justify-between font-medium">
              <span>Model Drift Indicator (30 Days):</span>
              <span className="font-bold text-emerald-800 font-mono">LOW (0.02% drift)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
