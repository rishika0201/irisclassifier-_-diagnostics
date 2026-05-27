/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { DataExploration } from './components/DataExploration';
import { ModelEvaluation } from './components/ModelEvaluation';
import { FeatureAnalysis } from './components/FeatureAnalysis';
import { Conclusions } from './components/Conclusions';
import { AdvancedAnalysis } from './components/AdvancedAnalysis';
import { DecisionBoundary } from './components/DecisionBoundary';
import { Activity } from 'lucide-react';

export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-[#050508] font-sans text-slate-300 overflow-hidden relative selection:bg-cyan-900/50 selection:text-cyan-100">
      {/* Background cyber grid effect */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(rgba(34,211,238,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#050508]/10 via-[#050508]/80 to-[#050508] pointer-events-none" />

      <header className="h-16 flex items-center justify-between px-8 bg-slate-900/40 backdrop-blur-md border-b border-cyan-500/20 shrink-0 z-10 relative shadow-[0_0_20px_rgba(34,211,238,0.05)]">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 bg-cyan-950/80 border border-cyan-400/50 rounded shadow-[0_0_10px_rgba(34,211,238,0.3)] flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-cyan-400/20 animate-pulse"></div>
            <Activity className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)] relative z-10" />
          </div>
          <h1 className="text-xl font-bold tracking-wider text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] uppercase">
            IrisClassifier <span className="text-cyan-600 font-light">| Diagnostics</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <span className="px-3 py-1 bg-cyan-950/40 text-cyan-400 text-[10px] font-bold rounded border border-cyan-500/30 flex items-center gap-2 shadow-[0_0_10px_rgba(34,211,238,0.15)] backdrop-blur-sm tracking-widest uppercase">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_5px_rgba(34,211,238,1)] animate-pulse"></span> ONLINE
          </span>
          <button className="px-4 py-1.5 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white text-[10px] font-bold uppercase tracking-widest rounded transition-all shadow-[0_0_15px_rgba(249,115,22,0.4)] border border-orange-400/50">
            Export Data
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col p-6 gap-8 w-full max-w-7xl mx-auto z-10 relative overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#334155 transparent' }}>
        <DataExploration />
        <ModelEvaluation />
        <FeatureAnalysis />
        <AdvancedAnalysis />
        <DecisionBoundary />
        <Conclusions />
      </main>
      
      <footer className="h-8 bg-slate-950/80 backdrop-blur-md border-t border-cyan-500/20 text-cyan-800 px-8 flex items-center justify-between text-[9px] font-bold shrink-0 uppercase tracking-widest relative z-10">
        <div className="flex gap-6">
          <span>Node: SEC-7G</span>
          <span>Core: QTM-3.10.2</span>
        </div>
        <div>© 3024 IRIS CYBERNETICS • HUD V1.0.4</div>
      </footer>
    </div>
  );
}
