import React, { useMemo } from 'react';
import { irisData } from '../data/iris';
import { 
  stratifiedSplit, MinMaxScaler, KNNClassifier, 
  GaussianNBClassifier, VotingClassifier, tuneKNN, calculateMetrics 
} from '../lib/ml';

export function AdvancedAnalysis() {
  const result = useMemo(() => {
    const formattedData = irisData.map(d => ({
      features: [d.sepal_length, d.sepal_width, d.petal_length, d.petal_width],
      label: d.species
    }));
    
    // 1. Hyperparameter Tuning for KNN
    // Search grid for k from 1 to 15 (odd numbers usually preferred to avoid ties)
    const kGrid = [1, 3, 5, 7, 9, 11, 13, 15];
    const tuningResults = tuneKNN(formattedData, kGrid, 5);
    
    // 2. Train-Test Split for Ensemble comparison
    const { train, test } = stratifiedSplit(formattedData, 0.2);
    
    const scaler = new MinMaxScaler();
    const X_train = scaler.fitTransform(train.map(d => d.features));
    const y_train = train.map(d => d.label);
    
    const X_test = scaler.transform(test.map(d => d.features));
    const y_test = test.map(d => d.label);
    const classes = ['Iris-setosa', 'Iris-versicolor', 'Iris-virginica'];

    // Base Models
    const knn = new KNNClassifier(tuningResults.bestK);
    const nb = new GaussianNBClassifier();
    
    // Ensemble
    const ensemble = new VotingClassifier([
      new KNNClassifier(tuningResults.bestK), 
      new GaussianNBClassifier(),
      new KNNClassifier(3) // Add a slightly different KNN for diversity
    ]);
    
    ensemble.fit(X_train, y_train);
    knn.fit(X_train, y_train);
    nb.fit(X_train, y_train);
    
    const metrics = {
      ensemble: calculateMetrics(y_test, ensemble.predict(X_test), classes),
      knn: calculateMetrics(y_test, knn.predict(X_test), classes),
      nb: calculateMetrics(y_test, nb.predict(X_test), classes)
    };

    return { tuningResults, metrics };
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Hyperparameter Tuning Results */}
        <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none transition-all group-hover:bg-cyan-500/10" />

          <h3 className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)] relative z-10">Tuning Matrix //</h3>
          <p className="text-sm font-medium text-slate-300 mb-4 relative z-10">Grid Search CV: K-Nearest Neighbors</p>
          
          <div className="bg-cyan-950/30 border border-cyan-500/30 rounded-lg p-4 mb-4 flex justify-between items-center shadow-[inset_0_0_15px_rgba(34,211,238,0.1)] relative z-10">
            <div>
              <p className="text-[9px] font-bold text-cyan-500/80 uppercase tracking-widest">Optimal K-Value</p>
              <p className="text-2xl font-bold text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)] mt-1">k = {result.tuningResults.bestK}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-bold text-cyan-500/80 uppercase tracking-widest">Top CV Accuracy</p>
              <p className="text-2xl font-bold text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)] mt-1">{(result.tuningResults.bestAccuracy * 100).toFixed(1)}%</p>
            </div>
          </div>
          
          <div className="flex-1 space-y-2 relative z-10 font-mono">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">5-Fold CV Iterations</p>
            {result.tuningResults.results.map((res: any) => (
              <div key={res.k} className="flex items-center gap-3">
                <div className="w-12 text-xs font-medium text-slate-500">k={res.k.toString().padStart(2, '0')}</div>
                <div className="flex-1 bg-slate-950/60 rounded h-1.5 overflow-hidden shadow-inner flex border border-slate-800">
                  <div 
                    className={`h-full ${res.k === result.tuningResults.bestK ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,1)]' : 'bg-slate-600'}`}
                    style={{ width: `${res.accuracy * 100}%` }}
                  />
                </div>
                <div className={`w-12 text-right text-xs font-bold ${res.k === result.tuningResults.bestK ? 'text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]' : 'text-slate-500'}`}>
                  {(res.accuracy * 100).toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ensemble Evaluation */}
        <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl pointer-events-none transition-all group-hover:bg-orange-500/10" />

          <h3 className="text-[10px] font-bold text-orange-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_5px_rgba(249,115,22,0.5)] relative z-10">Ensemble Architecture //</h3>
          <p className="text-sm font-medium text-slate-300 mb-4 relative z-10">Hard Voting Classifier</p>

          <p className="text-xs text-slate-400 mb-6 leading-relaxed font-mono relative z-10">
            By aggregating independent models (KNN[opt], Naive Bayes, KNN[div]), 
            the ensemble strategy corrects individual node biases.
          </p>

          <div className="border border-slate-700/50 rounded-lg overflow-hidden relative z-10">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-950/80">
                <tr>
                  <th className="px-4 py-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800">Network Node</th>
                  <th className="px-4 py-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800">Precision</th>
                  <th className="px-4 py-3 text-[9px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800">F1 Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-[11px] font-mono bg-slate-900/40">
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-400">&gt; BASE_KNN_K{result.tuningResults.bestK}</td>
                  <td className="px-4 py-3 text-cyan-100">{(result.metrics.knn.accuracy * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-cyan-100">{(result.metrics.knn.macroF1 * 100).toFixed(1)}%</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-slate-400">&gt; BASE_NAIVE_BAYES</td>
                  <td className="px-4 py-3 text-cyan-100">{(result.metrics.nb.accuracy * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3 text-cyan-100">{(result.metrics.nb.macroF1 * 100).toFixed(1)}%</td>
                </tr>
                <tr className="bg-orange-500/10 border-t border-orange-500/30">
                  <td className="px-4 py-3 font-bold text-orange-400 drop-shadow-[0_0_5px_rgba(249,115,22,0.5)]">&gt; META_ENSEMBLE_VOTE</td>
                  <td className="px-4 py-3 font-bold text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">{(result.metrics.ensemble.accuracy * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3 font-bold text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">{(result.metrics.ensemble.macroF1 * 100).toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div className="mt-5 p-3 bg-slate-950/80 rounded border-l-2 border-orange-500 border-y border-y-slate-800 border-r border-r-slate-800 text-[11px] text-slate-400 font-mono shadow-[inset_0_0_10px_rgba(0,0,0,0.5)] relative z-10">
            {result.metrics.ensemble.accuracy >= Math.max(result.metrics.knn.accuracy, result.metrics.nb.accuracy) 
              ? "> SYSTEM LOG: Ensemble matches or exceeds peak individual performance." 
              : "> SYSTEM LOG: Local minimum detected. Ensemble parity not achieved in this split."}
          </div>
        </div>
      </div>
    </div>
  );
}
