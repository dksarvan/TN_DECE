import React, { useState } from 'react';
import { Network, Search, Database } from 'lucide-react';

export const KnowledgeFabricGraph: React.FC = () => {
  const [searchVectorQuery, setSearchVectorQuery] = useState('');
  const [vectorResults, setVectorResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleVectorSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVectorQuery) return;
    setIsSearching(true);
    setTimeout(() => {
      setVectorResults([
        {
          id: 'vec-1',
          document_name: 'EIA_Comprehensive_Report_Unit4.pdf',
          application_id: 'APP-2026-EC-002',
          similarity: 0.93,
          snippet: 'Zero Liquid Discharge effluent recovery system with thermal evaporator and crystallization units...'
        },
        {
          id: 'vec-2',
          document_name: 'Project_Proposal_Shola_Restoration.pdf',
          application_id: 'APP-2026-ER-001',
          similarity: 0.86,
          snippet: 'Bio-shield reforestation species planting along degraded Nilgiris catchment slopes...'
        }
      ]);
      setIsSearching(false);
    }, 600);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-purple-700 uppercase tracking-wider">
          <Network className="w-4 h-4 text-purple-600" /> Central Intelligence Layer (US-12: FR-022, FR-023, FR-024)
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-heading">
          Knowledge Graph & Vector Store Fabric
        </h2>
        <p className="text-xs text-slate-600 font-medium">
          Neo4j Graph modeling Applicant, Organization, Project, Scheme, Reviewer, Location, and Certificate entities connected by APPLIED_FOR, SUBMITTED, REVIEWED_BY, FUNDED_UNDER, and LOCATED_AT relationships, alongside Qdrant Vector Search.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Knowledge Graph Visual Canvas */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
            <span>Neo4j Graph Network Neighborhood</span>
            <span className="text-xs text-purple-700 font-mono">7 Entity Classes • 5 Relationship Types</span>
          </h3>

          <div className="h-80 rounded-2xl bg-emerald-50/40 border border-emerald-200 relative flex items-center justify-center p-6 overflow-hidden shadow-inner">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.1)_0,transparent_70%)]"></div>

            {/* Central App Node */}
            <div className="relative z-10 flex flex-col items-center gap-1 p-4 rounded-2xl bg-emerald-600 text-white shadow-lg text-center font-bold">
              <span className="text-[10px] font-mono opacity-80">Node: Application</span>
              <span className="text-xs">APP-2026-ER-001</span>
            </div>

            {/* Orbiting Relationship Nodes */}
            <div className="absolute top-8 left-12 p-3 rounded-xl bg-white border border-purple-300 text-center text-xs shadow-sm">
              <div className="text-[9px] text-purple-700 font-bold font-mono">SUBMITTED</div>
              <div className="font-bold text-slate-900">GreenEarth NGO</div>
            </div>

            <div className="absolute bottom-8 right-12 p-3 rounded-xl bg-white border border-blue-300 text-center text-xs shadow-sm">
              <div className="text-[9px] text-blue-700 font-bold font-mono">REVIEWED_BY</div>
              <div className="font-bold text-slate-900">Dr. R. Sundaram</div>
            </div>

            <div className="absolute top-10 right-16 p-3 rounded-xl bg-white border border-amber-300 text-center text-xs shadow-sm">
              <div className="text-[9px] text-amber-700 font-bold font-mono">APPLIED_FOR</div>
              <div className="font-bold text-slate-900">Restoration Grant</div>
            </div>

            <div className="absolute bottom-10 left-16 p-3 rounded-xl bg-white border border-teal-300 text-center text-xs shadow-sm">
              <div className="text-[9px] text-teal-700 font-bold font-mono">LOCATED_AT</div>
              <div className="font-bold text-slate-900">Nilgiris District</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-medium">
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-slate-700 shadow-sm">
              Applicants: <strong className="text-emerald-800 font-bold">1,482</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-slate-700 shadow-sm">
              Organizations: <strong className="text-teal-800 font-bold">892</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-slate-700 shadow-sm">
              Projects: <strong className="text-blue-800 font-bold">1,482</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-slate-700 shadow-sm">
              Certificates: <strong className="text-purple-800 font-bold">3,120</strong>
            </div>
          </div>
        </div>

        {/* Vector Store Search */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-600" /> Vector Store Search (Qdrant)
          </h3>

          <form onSubmit={handleVectorSearch} className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-700 font-bold">Semantic Query Search</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Zero liquid discharge effluent treatment..."
                  value={searchVectorQuery}
                  onChange={e => setSearchVectorQuery(e.target.value)}
                  className="w-full p-3 pl-9 rounded-xl glass-input text-xs border-emerald-200"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm"
            >
              {isSearching ? 'Searching Vector Embeddings...' : 'Execute Vector Search'}
            </button>
          </form>

          {/* Search Results */}
          <div className="space-y-2 pt-2">
            <div className="text-xs font-bold text-slate-800">Vector Matches ({vectorResults.length}):</div>
            {vectorResults.map(r => (
              <div key={r.id} className="p-3 rounded-xl bg-white border border-emerald-200 space-y-1 text-xs shadow-sm">
                <div className="flex justify-between font-bold text-emerald-800">
                  <span>{r.document_name}</span>
                  <span className="font-mono text-emerald-700">{(r.similarity * 100).toFixed(0)}% Match</span>
                </div>
                <p className="text-[11px] text-slate-600 font-medium">{r.snippet}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
