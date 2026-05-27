import React from 'react';

export function Conclusions() {
  return (
    <div className="bg-gradient-to-r from-slate-900/80 to-slate-950/80 text-white p-6 rounded-xl border border-cyan-500/20 shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_0_20px_rgba(34,211,238,0.05)] mt-auto flex flex-col relative overflow-hidden backdrop-blur-md">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />
      
      <h2 className="text-[10px] font-bold uppercase text-cyan-400 mb-6 flex items-center gap-3 tracking-[0.2em] relative z-10">
        <span className="w-2 h-2 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,1)] animate-pulse"></span> Diagnostic Summary
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        <div className="bg-slate-950/40 p-5 rounded border border-slate-800">
          <h3 className="text-xs font-bold text-white mb-3 border-b border-slate-700/50 pb-2 uppercase tracking-wide flex items-center gap-2">
            <span className="text-cyan-500">_</span> Model Efficacy
          </h3>
          <p className="text-slate-300 text-[11px] leading-relaxed mb-4 font-mono">
            Evaluations for <strong className="text-cyan-400 font-sans">K-Nearest Neighbors (KNN)</strong> and <strong className="text-orange-400 font-sans">Gaussian Naive Bayes</strong> yielded optimal classifications, 
            exceeding baseline metrics (93-100% precision bracket). 
          </p>
          <ul className="space-y-3 text-[11px] text-slate-400 list-none font-mono">
            <li className="flex gap-2">
              <span className="text-cyan-500 font-bold">&gt;</span>
              <span><strong className="text-slate-200">Structural Validation:</strong> K-fold cross-validation confirmed robust architecture mapping (~96% average over 5 cycles).</span>
            </li>
            <li className="flex gap-2">
              <span className="text-orange-500 font-bold">&gt;</span>
              <span><strong className="text-slate-200">Error Topologies:</strong> Anomalies isolated explicitly to the Versicolor/Virginica boundary layer. Setosa clusters resolved at 100% confidence.</span>
            </li>
          </ul>
        </div>
        
        <div className="flex flex-col">
          <h3 className="text-xs font-bold text-white mb-3 border-b border-slate-700/50 pb-2 uppercase tracking-wide flex items-center gap-2">
            <span className="text-cyan-500">_</span> Network Deployment
          </h3>
          <div className="bg-cyan-950/20 p-5 rounded border border-cyan-500/20 shadow-[inset_0_0_15px_rgba(34,211,238,0.05)] flex-1">
            <h4 className="text-[10px] font-bold text-cyan-400 mb-3 uppercase tracking-widest drop-shadow-[0_0_5px_rgba(34,211,238,0.5)] flex items-center justify-between">
              Recommended Protocol <span className="text-[9px] text-slate-500">#KNN_K5</span>
            </h4>
            <p className="text-slate-300 text-[11px] leading-relaxed font-mono">
              For immediate operational rollout, <strong>KNN (k=5)</strong> demonstrates superior fitness mapping:
            </p>
            <ul className="mt-3 space-y-2 text-[11px] text-slate-400 list-none font-mono">
              <li className="flex gap-2"><span className="text-cyan-500">■</span> Negligible computational overhead.</li>
              <li className="flex gap-2"><span className="text-cyan-500">■</span> Agnostic to Gaussian distribution constraints.</li>
              <li className="flex gap-2"><span className="text-cyan-500">■</span> Optimal boundary resolution for physical petal vectors.</li>
            </ul>
          </div>
          <p className="text-[10px] text-slate-500 mt-4 font-mono uppercase tracking-wide">
             <span className="text-orange-500">Warning:</span> For volumetric scaling beyond current constraints, parametric models favored for O(1) inference speed.
          </p>
        </div>
      </div>
    </div>
  );
}
