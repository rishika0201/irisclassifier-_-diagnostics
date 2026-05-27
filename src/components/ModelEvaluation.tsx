import React, { useMemo } from 'react';
import { irisData } from '../data/iris';
import { 
  stratifiedSplit, MinMaxScaler, KNNClassifier, 
  GaussianNBClassifier, calculateMetrics, kFoldCV 
} from '../lib/ml';

export function ModelEvaluation() {
  const result = useMemo(() => {
    // 1. Prepare Data
    const formattedData = irisData.map(d => ({
      features: [d.sepal_length, d.sepal_width, d.petal_length, d.petal_width],
      label: d.species
    }));
    
    // 2. Perform 80/20 Stratified Split
    const { train, test } = stratifiedSplit(formattedData, 0.2);
    
    // 3. Preprocessing (MinMax Scaler)
    const scaler = new MinMaxScaler();
    const X_train = scaler.fitTransform(train.map(d => d.features));
    const y_train = train.map(d => d.label);
    
    const X_test = scaler.transform(test.map(d => d.features));
    const y_test = test.map(d => d.label);

    const classes = ['Iris-setosa', 'Iris-versicolor', 'Iris-virginica'];

    // 4. Train & Evaluate KNN
    const knn = new KNNClassifier(5);
    knn.fit(X_train, y_train);
    const knnPreds = knn.predict(X_test);
    const knnMetrics = calculateMetrics(y_test, knnPreds, classes);
    
    // 5. Train & Evaluate Gaussian Naive Bayes
    const nb = new GaussianNBClassifier();
    nb.fit(X_train, y_train);
    const nbPreds = nb.predict(X_test);
    const nbMetrics = calculateMetrics(y_test, nbPreds, classes);
    
    // 6. Cross Validation (5-fold)
    const knnCV = kFoldCV(formattedData, 5, () => new KNNClassifier(5));
    const nbCV = kFoldCV(formattedData, 5, () => new GaussianNBClassifier());

    return {
      trainSize: train.length,
      testSize: test.length,
      classes,
      knn: { metrics: knnMetrics, cv: knnCV },
      nb: { metrics: nbMetrics, cv: nbCV }
    };
  }, []);

  return (
    <div className="space-y-6">
      
      {/* Model Split & Info */}
      <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-wrap gap-6 items-center justify-between relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
        <div className="pl-2">
          <h3 className="text-[10px] font-bold text-cyan-500 uppercase tracking-[0.2em] mb-1 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">Data Preprocessing //</h3>
          <p className="text-sm font-medium text-slate-300">Stratified 80/20 train-test split + Min-Max scaling.</p>
        </div>
        <div className="flex gap-8">
          <div className="text-center group">
            <div className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] group-hover:text-cyan-400 transition-colors">{result.trainSize}</div>
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Training Samples</div>
          </div>
          <div className="text-center group">
            <div className="text-2xl font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] group-hover:text-orange-400 transition-colors">{result.testSize}</div>
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Testing Samples</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ModelCard title="K-Nearest Neighbors (k=5)" data={result.knn} classes={result.classes} />
        <ModelCard title="Gaussian Naive Bayes" data={result.nb} classes={result.classes} />
      </div>

    </div>
  );
}

function ModelCard({ title, data, classes }: { title: string, data: any, classes: string[] }) {
  const { metrics, cv } = data;
  
  return (
    <div className="bg-slate-900/60 backdrop-blur-lg p-5 rounded-xl border border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col gap-6 relative overflow-hidden group hover:border-cyan-500/20 transition-all">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-all pointer-events-none" />
      
      <div className="flex justify-between items-start relative z-10">
        <h3 className="text-sm font-medium text-white">{title}</h3>
        <span className="inline-flex items-center rounded bg-cyan-950/50 px-2 py-1 text-[10px] font-bold text-cyan-400 border border-cyan-500/30 shadow-[0_0_10px_rgba(34,211,238,0.1)] uppercase tracking-wider">
          {(metrics.accuracy * 100).toFixed(1)}% Accuracy
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 relative z-10">
        <div className="bg-slate-950/60 rounded border border-slate-800/80 p-3 text-center shadow-inner">
          <div className="text-xl font-bold text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]">{(metrics.macroPrecision * 100).toFixed(1)}%</div>
          <div className="text-[9px] uppercase font-bold text-slate-500 tracking-widest mt-1">Precision</div>
        </div>
        <div className="bg-slate-950/60 rounded border border-slate-800/80 p-3 text-center shadow-inner">
          <div className="text-xl font-bold text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.2)]">{(metrics.macroRecall * 100).toFixed(1)}%</div>
          <div className="text-[9px] uppercase font-bold text-slate-500 tracking-widest mt-1">Recall</div>
        </div>
        <div className="bg-slate-950/60 rounded border border-slate-800/80 p-3 text-center shadow-inner">
          <div className="text-xl font-bold text-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]">{(metrics.macroF1 * 100).toFixed(1)}%</div>
          <div className="text-[9px] uppercase font-bold text-cyan-700 tracking-widest mt-1">F1 Score</div>
        </div>
      </div>

      <div className="relative z-10">
        <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Confusion Matrix</h4>
        <div className="overflow-x-auto bg-slate-950/60 rounded border border-slate-800/80 p-2 shadow-inner">
          <table className="min-w-full divide-y divide-slate-800/50 text-[10px] font-mono">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-[9px] font-bold text-slate-600 uppercase tracking-widest">Actual \ Pred</th>
                {classes.map(c => (
                  <th key={c} className="px-3 py-2 text-center text-[9px] font-bold text-slate-600 uppercase tracking-widest">{c.replace('Iris-', '')}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {classes.map(actual => (
                <tr key={actual}>
                  <td className="px-3 py-2 whitespace-nowrap font-medium text-slate-400 tracking-wide">{actual.replace('Iris-', '')}</td>
                  {classes.map(pred => {
                    const val = metrics.confusionMatrix[actual][pred];
                    const isCorrect = actual === pred && val > 0;
                    return (
                      <td key={pred} className="px-1 py-1 align-middle">
                        <div className={`mx-auto w-8 h-8 flex items-center justify-center font-mono text-xs ${isCorrect ? 'bg-cyan-500/20 text-cyan-300 font-bold rounded border border-cyan-500/50 shadow-[0_0_8px_rgba(34,211,238,0.3)]' : (val > 0 ? 'bg-orange-500/20 text-orange-400 font-bold rounded border border-orange-500/50 shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'bg-slate-900 border border-slate-800 text-slate-600 rounded')}`}>
                          {val}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border-t border-slate-800/50 pt-4 relative z-10">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">5-Fold CV</h4>
          <span className="text-[10px] font-bold text-cyan-500 uppercase tracking-widest">Mean: {(cv.meanAccuracy * 100).toFixed(1)}%</span>
        </div>
        <div className="flex gap-2">
          {cv.accuracies.map((acc: number, idx: number) => (
            <div key={idx} className="flex-1 bg-slate-950/80 rounded h-6 relative group overflow-hidden shadow-inner border border-slate-800">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-600 to-cyan-400"
                style={{ width: `${acc * 100}%` }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white drop-shadow-md">
                {(acc * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
