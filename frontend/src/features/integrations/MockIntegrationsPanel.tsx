import React, { useState } from 'react';
import { MockPlatformApi } from '../../services/mockApi';
import { Server, Send } from 'lucide-react';

export const MockIntegrationsPanel: React.FC = () => {
  const [activeAdapter, setActiveAdapter] = useState<'AADHAAR' | 'DIGILOCKER' | 'SMS' | 'SCHEME_PORTAL'>('AADHAAR');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState<any>(null);
  const [attemptCount, setAttemptCount] = useState(0);

  const handleTestCall = async () => {
    setIsLoading(true);
    setAttemptCount(1);
    setLastResponse(null);

    if (simulateFailure) {
      setTimeout(() => setAttemptCount(2), 600);
      setTimeout(() => setAttemptCount(3), 1200);
      setTimeout(() => {
        setIsLoading(false);
        setLastResponse({
          status: 'FAILED_PENDING_MANUAL_VERIFICATION',
          error: 'Mock Adapter Timeout after 3 retries (FR-045)',
          action_taken: 'Flagged step for manual reviewer verification without blocking application pipeline.'
        });
      }, 1800);
    } else {
      try {
        const res = await MockPlatformApi.invokeMockAdapter(activeAdapter, { name: 'GreenEarth Trust', phone: '+91 98401 23456' });
        setLastResponse(res);
      } catch (err: any) {
        setLastResponse({ error: err.message });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-teal-700 uppercase tracking-wider">
          <Server className="w-4 h-4 text-teal-600" /> Mock Government Integrations (US-15: FR-030-033, FR-045)
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-heading">
          External Systems Resilience Testbench
        </h2>
        <p className="text-xs text-slate-600 font-medium">
          Simulates Aadhaar identity verification, DigiLocker document fetch, SMS alerts, and Scheme Portal eligibility rules. Per FR-045, calls retry up to 3x with exponential backoff before fallback to manual verification.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { id: 'AADHAAR', name: 'Aadhaar Adapter', desc: 'FR-030: Identity & Profile' },
          { id: 'DIGILOCKER', name: 'DigiLocker Adapter', desc: 'FR-031: Fetch Certificates' },
          { id: 'SMS', name: 'SMS Gateway', desc: 'FR-032: Submission Alerts' },
          { id: 'SCHEME_PORTAL', name: 'Scheme Portal', desc: 'FR-033: Scheme Rules' }
        ].map(a => (
          <button
            key={a.id}
            onClick={() => { setActiveAdapter(a.id as any); setLastResponse(null); }}
            className={`p-4 rounded-xl border text-left transition-all ${
              activeAdapter === a.id
                ? 'bg-emerald-600 border-emerald-700 text-white shadow-md'
                : 'bg-white border-emerald-100 text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <div className="text-xs font-bold">{a.name}</div>
            <div className={`text-[10px] ${activeAdapter === a.id ? 'text-emerald-100' : 'text-slate-500'} mt-0.5`}>{a.desc}</div>
          </button>
        ))}
      </div>

      {/* Control & Live Response Sandbox */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-700 font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={e => setSimulateFailure(e.target.checked)}
                className="rounded bg-white border-emerald-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Simulate Adapter Failure (FR-045 3x Retry Test)</span>
            </label>
          </div>

          <button
            onClick={handleTestCall}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-600/30"
          >
            <Send className="w-4 h-4" /> {isLoading ? `Retrying (Attempt ${attemptCount}/3)...` : `Invoke ${activeAdapter} Mock`}
          </button>
        </div>

        {/* Live Response Box */}
        {lastResponse && (
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-800">Response Payload Output:</span>
              <span className={`font-mono text-[10px] ${lastResponse.status === 'FAILED_PENDING_MANUAL_VERIFICATION' ? 'text-amber-700 font-bold' : 'text-emerald-800 font-bold'}`}>
                Status: {lastResponse.status}
              </span>
            </div>
            <pre className="p-4 rounded-xl bg-emerald-50/50 text-xs font-mono text-emerald-900 whitespace-pre-wrap border border-emerald-200">
              {JSON.stringify(lastResponse, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
