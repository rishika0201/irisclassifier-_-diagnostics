import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { irisData } from '../data/iris';

export function FeatureAnalysis() {
  
  // Calculate average measurements per species
  const stats = ['Iris-setosa', 'Iris-versicolor', 'Iris-virginica'].map(species => {
    const subset = irisData.filter(d => d.species === species);
    
    const avg = (feature: keyof typeof subset[0]) => 
      subset.reduce((sum, d) => sum + (d[feature] as number), 0) / subset.length;

    return {
      name: species.replace('Iris-', ''),
      'Sepal Length': avg('sepal_length'),
      'Sepal Width': avg('sepal_width'),
      'Petal Length': avg('petal_length'),
      'Petal Width': avg('petal_width'),
    };
  });

  return (
    <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] mb-6 flex flex-col h-full relative overflow-hidden group">
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-orange-500/10 transition-all" />

      <h3 className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_5px_rgba(249,115,22,0.5)] relative z-10">Feature Analysis //</h3>
      <p className="text-sm font-medium text-slate-300 mb-4 relative z-10">Cross-species volumetric comparison.</p>
      
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center mt-2 relative z-10">
        <div className="h-[300px] bg-slate-950/60 rounded-lg relative overflow-hidden border border-slate-800/80 p-4 shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#334155' }} tick={{ fill: '#475569', fontSize: 10, fontFamily: 'monospace' }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fill: '#475569', fontSize: 10, fontFamily: 'monospace' }} />
              <Tooltip 
                cursor={{ fill: 'rgba(30, 41, 59, 0.5)' }}
                contentStyle={{ backgroundColor: 'rgba(2,6,23,0.85)', borderRadius: '4px', border: '1px solid rgba(249,115,22,0.3)', boxShadow: '0 0 15px rgba(0,0,0,0.8), inset 0 0 10px rgba(249,115,22,0.1)', fontSize: '12px', color: '#e2e8f0', backdropFilter: 'blur(8px)', fontFamily: 'monospace' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }} />
              <Bar dataKey="Sepal Length" fill="#334155" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Sepal Width" fill="#475569" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Petal Length" fill="#22d3ee" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Petal Width" fill="#f97316" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-white border-b border-slate-800 pb-2">Discriminative Power of Features</h3>
          <p className="text-slate-400 text-sm leading-relaxed font-mono">
            As shown in the multi-bar projection, the <strong className="text-white">petal dimensions</strong> (length and width - highlighted in <span className="text-cyan-400">cyan</span> and <span className="text-orange-400">orange</span>) 
            are far more discriminative than the sepal dimensions. 
          </p>
          <ul className="space-y-3 text-[13px] text-slate-400 font-mono">
            <li className="flex items-start gap-2 bg-slate-950/40 p-2 rounded border border-slate-800">
              <span className="text-cyan-400 font-bold mt-0.5 animate-pulse">■</span>
              <span><strong className="text-slate-300">Setosa isolation:</strong> <em>Setosa</em> flowers have remarkably short and narrow petals compared to the others, allowing precise classification using only physical petal thresholds.</span>
            </li>
            <li className="flex items-start gap-2 bg-slate-950/40 p-2 rounded border border-slate-800">
              <span className="text-orange-500 font-bold mt-0.5 animate-pulse" style={{ animationDelay: '300ms' }}>■</span>
              <span><strong className="text-slate-300">Versicolor vs Virginica:</strong> While their sepal lengths overlap significantly (averaging ~5.9cm vs ~6.5cm), their petal lengths show a much clearer margin (~4.2cm vs ~5.5cm).</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
