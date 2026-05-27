import React, { useState } from 'react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { irisData } from '../data/iris';

const SPECIES_COLORS: Record<string, string> = {
  'Iris-setosa': '#22d3ee', // cyan-400
  'Iris-versicolor': '#f97316', // orange-500
  'Iris-virginica': '#a855f7', // purple-500
};

export function DataExploration() {
  const [xAxisFeature, setXAxisFeature] = useState<keyof typeof irisData[0]>('sepal_length');
  const [yAxisFeature, setYAxisFeature] = useState<keyof typeof irisData[0]>('sepal_width');

  const features = ['sepal_length', 'sepal_width', 'petal_length', 'petal_width'];
  
  const speciesData = {
    'Iris-setosa': irisData.filter(d => d.species === 'Iris-setosa'),
    'Iris-versicolor': irisData.filter(d => d.species === 'Iris-versicolor'),
    'Iris-virginica': irisData.filter(d => d.species === 'Iris-virginica'),
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)] relative overflow-hidden group">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 relative z-10">
        <div>
          <h3 className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">Data Exploration //</h3>
          <p className="text-sm font-medium text-slate-300">Multidimensional feature relationships</p>
        </div>
        
        <div className="flex gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">X-Axis Param</label>
            <select 
              className="px-3 py-1.5 bg-slate-950/80 border border-slate-700/50 rounded text-xs text-cyan-100 outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner appearance-none pr-8 cursor-pointer"
              value={xAxisFeature}
              onChange={(e) => setXAxisFeature(e.target.value as any)}
            >
              {features.map(f => <option key={f} value={f}>{f.replace('_', ' ').toUpperCase()}</option>)}
            </select>
          </div>
          
          <div className="flex flex-col gap-1">
            <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Y-Axis Param</label>
            <select 
              className="px-3 py-1.5 bg-slate-950/80 border border-slate-700/50 rounded text-xs text-cyan-100 outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner appearance-none pr-8 cursor-pointer"
              value={yAxisFeature}
              onChange={(e) => setYAxisFeature(e.target.value as any)}
            >
              {features.map(f => <option key={f} value={f}>{f.replace('_', ' ').toUpperCase()}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="h-[400px] w-full bg-slate-950/60 rounded-lg border border-slate-800/60 p-2 shadow-inner relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="#1e293b" />
            <XAxis 
              type="number" 
              dataKey={xAxisFeature} 
              name={xAxisFeature.replace('_', ' ')} 
              domain={['auto', 'auto']}
              tick={{ fill: '#475569', fontSize: 10, fontFamily: 'monospace' }}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis 
              type="number" 
              dataKey={yAxisFeature} 
              name={yAxisFeature.replace('_', ' ')} 
              domain={['auto', 'auto']}
              tick={{ fill: '#475569', fontSize: 10, fontFamily: 'monospace' }}
              tickLine={false}
              axisLine={{ stroke: '#334155' }}
            />
            <Tooltip 
              cursor={{ strokeDasharray: '2 4', stroke: '#38bdf8' }}
              contentStyle={{ backgroundColor: 'rgba(2,6,23,0.85)', borderRadius: '4px', border: '1px solid rgba(34,211,238,0.3)', boxShadow: '0 0 15px rgba(0,0,0,0.8)', fontSize: '12px', color: '#e2e8f0', backdropFilter: 'blur(8px)', fontFamily: 'monospace' }}
            />
            <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontFamily: 'monospace', color: '#94a3b8' }} />
            
            {Object.entries(speciesData).map(([species, data]) => (
              <Scatter 
                key={species} 
                name={species.replace('Iris-', '')} 
                data={data} 
                fill={SPECIES_COLORS[species]} 
                shape="circle"
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-6 p-4 bg-slate-900/80 rounded border border-slate-800/80 text-xs text-slate-400 leading-relaxed shadow-inner relative z-10 font-mono">
        <strong className="text-cyan-400 font-sans tracking-wide">Analysis Node:</strong> Petal measurements (length and width) provide optimal vector separation, 
        especially for isolating <em className="text-cyan-200">setosa</em> clusters. Sepal nodes show structural overlap between <em className="text-orange-400">versicolor</em> and <em className="text-purple-400">virginica</em> entities.
      </div>
    </div>
  );
}
