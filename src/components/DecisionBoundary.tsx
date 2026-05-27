import React, { useEffect, useRef, useState } from 'react';
import { irisData } from '../data/iris';
import { KNNClassifier } from '../lib/ml';

const SPECIES_COLORS = {
  'Iris-setosa': { rgb: [34, 211, 238], hex: '#22d3ee' },       // cyan-400
  'Iris-versicolor': { rgb: [249, 115, 22], hex: '#f97316' },   // orange-500
  'Iris-virginica': { rgb: [168, 85, 247], hex: '#a855f7' }     // purple-500
};

export function DecisionBoundary() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modelType, setModelType] = useState('knn'); // currently just KNN is implemented for grid visualization
  
  // Extract features just for petal length & petal width
  const points = irisData.map(d => ({
    x: d.petal_length,
    y: d.petal_width,
    label: d.species
  }));
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Bounds
    const xMin = 0.5, xMax = 7;
    const yMin = 0, yMax = 3;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // Train a 2D model
    const knn = new KNNClassifier(5); // K=5
    // No scaler for raw visual mapping
    knn.fit(points.map(p => [p.x, p.y]), points.map(p => p.label));
    
    // Draw Decision Boundary (Background space)
    const res = Math.floor(width / 80); // Grid resolution
    const numX = Math.ceil(width / res);
    const numY = Math.ceil(height / res);
    
    // Batch prediction
    const gridX = [];
    for (let c = 0; c < numX; c++) {
      for (let r = 0; r < numY; r++) {
        const px = c * res;
        const py = r * res;
        
        // Map px pixel back to coordinate value
        const valX = xMin + (px / width) * (xMax - xMin);
        const valY = yMax - (py / height) * (yMax - yMin); // Y is flipped in canvas
        gridX.push([valX, valY]);
      }
    }
    
    const preds = knn.predict(gridX);
    
    // Draw cells
    let idx = 0;
    for (let c = 0; c < numX; c++) {
      for (let r = 0; r < numY; r++) {
        const px = c * res;
        const py = r * res;
        
        const label = preds[idx++];
        const color = SPECIES_COLORS[label as keyof typeof SPECIES_COLORS];
        
        ctx.fillStyle = `rgba(${color.rgb.join(',')}, 0.25)`; // Slightly higher opacity for dark mode
        ctx.fillRect(px, py, res, res);
      }
    }
    
    // Draw actual data points on top
    points.forEach(p => {
      const px = ((p.x - xMin) / (xMax - xMin)) * width;
      const py = height - ((p.y - yMin) / (yMax - yMin)) * height;
      
      const color = SPECIES_COLORS[p.label as keyof typeof SPECIES_COLORS];
      
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, 2 * Math.PI);
      ctx.fillStyle = color.hex;
      ctx.fill();
      ctx.strokeStyle = '#050505'; // Dark background
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    
  }, [modelType]);

  return (
    <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col mb-6 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <div className="flex justify-between items-center mb-4 relative z-10">
        <div>
          <h3 className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">Boundary Topology //</h3>
          <p className="text-sm font-medium text-slate-300">Spatial feature mapping (2D projection)</p>
        </div>
        <div className="flex gap-4 text-[9px] font-bold uppercase tracking-widest text-slate-400 border border-slate-700/50 bg-slate-950/80 px-3 py-1.5 rounded shadow-inner">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_5px_rgba(34,211,238,0.8)] animate-pulse"></span> Setosa</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_5px_rgba(249,115,22,0.8)] animate-pulse"></span> Versicolor</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_5px_rgba(168,85,247,0.8)] animate-pulse"></span> Virginica</span>
        </div>
      </div>
      
      <div className="w-full relative bg-[#020617] border border-cyan-500/20 rounded overflow-hidden shadow-[inset_0_0_20px_rgba(34,211,238,0.05)] z-10 scanline-container">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={400} 
          className="w-full h-auto block opacity-90 mix-blend-screen"
          style={{ aspectRatio: '2/1' }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] mix-blend-overlay pointer-events-none" />
        
        {/* Simple Axes Labels */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-bold text-cyan-500 uppercase tracking-[0.2em] bg-slate-950/80 px-3 py-1 rounded border border-cyan-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(0,0,0,0.5)]">
          Petal Length (cm)
        </div>
        <div className="absolute top-1/2 left-2 -translate-y-1/2 -rotate-90 text-[9px] font-bold text-cyan-500 uppercase tracking-[0.2em] bg-slate-950/80 px-3 py-1 rounded border border-cyan-500/30 backdrop-blur-sm shadow-[0_0_10px_rgba(0,0,0,0.5)] whitespace-nowrap transform origin-center">
          Petal Width (cm)
        </div>
      </div>
      
      <p className="mt-5 text-xs text-slate-400 leading-relaxed bg-slate-900/50 p-3 rounded border-l-2 border-cyan-500 border-y border-y-slate-800 border-r border-r-slate-800 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] relative z-10 font-mono">
        <strong className="text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">System Assessment:</strong> Visualized topology confirms high-confidence clustering. Setosa <span className="text-cyan-400">(cyan)</span> occupies a distinct linear sector. Interface boundaries between Versicolor and Virginica exhibit localized entanglements that the KNN algorithm successfully maps.
      </p>
    </div>
  );
}
