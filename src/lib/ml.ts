export type DataPoint = {
  features: number[];
  label: string;
};

// Data Preprocessing: MinMax Scaler
export class MinMaxScaler {
  min: number[] = [];
  max: number[] = [];

  fit(data: number[][]) {
    const numFeatures = data[0].length;
    this.min = Array(numFeatures).fill(Infinity);
    this.max = Array(numFeatures).fill(-Infinity);

    for (const row of data) {
      for (let i = 0; i < numFeatures; i++) {
        if (row[i] < this.min[i]) this.min[i] = row[i];
        if (row[i] > this.max[i]) this.max[i] = row[i];
      }
    }
  }

  transform(data: number[][]): number[][] {
    return data.map(row => 
      row.map((val, i) => {
        const range = this.max[i] - this.min[i];
        return range === 0 ? 0 : (val - this.min[i]) / range;
      })
    );
  }

  fitTransform(data: number[][]): number[][] {
    this.fit(data);
    return this.transform(data);
  }
}

// Data Preprocessing: Stratified Split
export function stratifiedSplit(data: DataPoint[], testRatio: number = 0.2): { train: DataPoint[], test: DataPoint[] } {
  const grouped: Record<string, DataPoint[]> = {};
  for (const item of data) {
    if (!grouped[item.label]) grouped[item.label] = [];
    grouped[item.label].push(item);
  }

  const train: DataPoint[] = [];
  const test: DataPoint[] = [];

  for (const label in grouped) {
    const group = grouped[label];
    // Shuffle group
    const shuffled = [...group].sort(() => 0.5 - Math.random());
    const splitIdx = Math.floor(shuffled.length * (1 - testRatio));
    train.push(...shuffled.slice(0, splitIdx));
    test.push(...shuffled.slice(splitIdx));
  }

  return { train, test };
}

// Model 1: K-Nearest Neighbors (KNN)
export class KNNClassifier {
  k: number;
  data: DataPoint[] = [];

  constructor(k: number = 5) {
    this.k = k;
  }

  fit(X: number[][], y: string[]) {
    this.data = X.map((features, i) => ({ features, label: y[i] }));
  }

  private euclideanDistance(a: number[], b: number[]): number {
    return Math.sqrt(a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0));
  }

  predict(X: number[][]): string[] {
    return X.map(target => {
      const distances = this.data.map(item => ({
        label: item.label,
        dist: this.euclideanDistance(target, item.features)
      }));

      distances.sort((a, b) => a.dist - b.dist);
      const kNearest = distances.slice(0, this.k);
      
      const counts: Record<string, number> = {};
      let maxCount = 0;
      let predictedLabel = '';
      
      for (const neighbor of kNearest) {
        counts[neighbor.label] = (counts[neighbor.label] || 0) + 1;
        if (counts[neighbor.label] > maxCount) {
          maxCount = counts[neighbor.label];
          predictedLabel = neighbor.label;
        }
      }
      return predictedLabel;
    });
  }
}

// Model 2: Gaussian Naive Bayes
export class GaussianNBClassifier {
  classes: string[] = [];
  means: Record<string, number[]> = {};
  variances: Record<string, number[]> = {};
  priors: Record<string, number> = {};

  fit(X: number[][], y: string[]) {
    const numFeatures = X[0].length;
    const grouped: Record<string, number[][]> = {};
    
    y.forEach((label, i) => {
      if (!grouped[label]) grouped[label] = [];
      grouped[label].push(X[i]);
    });

    this.classes = Object.keys(grouped);
    
    for (const label of this.classes) {
      const group = grouped[label];
      const count = group.length;
      this.priors[label] = count / y.length;
      
      this.means[label] = [];
      this.variances[label] = [];
      
      for (let j = 0; j < numFeatures; j++) {
        const featureVals = group.map(row => row[j]);
        const mean = featureVals.reduce((a, b) => a + b, 0) / count;
        this.means[label].push(mean);
        
        const variance = featureVals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / count;
        this.variances[label].push(variance === 0 ? 1e-9 : variance); // epsilon for zero variance
      }
    }
  }

  private calculateProbability(x: number, mean: number, variance: number): number {
    const exponent = Math.exp(-Math.pow(x - mean, 2) / (2 * variance));
    return (1 / Math.sqrt(2 * Math.PI * variance)) * exponent;
  }

  predict(X: number[][]): string[] {
    return X.map(row => {
      let bestLabel = '';
      let bestProb = -Infinity;

      for (const label of this.classes) {
        let logProb = Math.log(this.priors[label]);
        for (let j = 0; j < row.length; j++) {
          const p = this.calculateProbability(row[j], this.means[label][j], this.variances[label][j]);
          logProb += Math.log(Math.max(p, 1e-9)); // avoid log(0)
        }
        
        if (logProb > bestProb) {
          bestProb = logProb;
          bestLabel = label;
        }
      }
      return bestLabel;
    });
  }
}

// Evaluation Metrics
export function calculateMetrics(yTrue: string[], yPred: string[], classes: string[]) {
  let correct = 0;
  const confusion: Record<string, Record<string, number>> = {};
  
  classes.forEach(c1 => {
    confusion[c1] = {};
    classes.forEach(c2 => confusion[c1][c2] = 0);
  });

  for (let i = 0; i < yTrue.length; i++) {
    const act = yTrue[i];
    const pred = yPred[i];
    if (act === pred) correct++;
    confusion[act][pred]++;
  }

  const result: Record<string, any> = {};
  result.accuracy = correct / yTrue.length;
  result.confusionMatrix = confusion;
  
  // Calculate Precision, Recall, F1 for each class
  result.classMetrics = {};
  let macroPrecision = 0;
  let macroRecall = 0;
  let macroF1 = 0;

  classes.forEach(c => {
    let tp = confusion[c][c];
    let fp = 0;
    let fn = 0;
    
    classes.forEach(other => {
      if (other !== c) {
        fp += confusion[other][c];
        fn += confusion[c][other];
      }
    });

    const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
    const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
    const f1 = precision + recall === 0 ? 0 : 2 * (precision * recall) / (precision + recall);

    result.classMetrics[c] = { precision, recall, f1 };
    
    macroPrecision += precision;
    macroRecall += recall;
    macroF1 += f1;
  });

  result.macroPrecision = macroPrecision / classes.length;
  result.macroRecall = macroRecall / classes.length;
  result.macroF1 = macroF1 / classes.length;

  return result;
}

// K-Fold Cross Validation
export function kFoldCV(data: DataPoint[], k: number, modelFactory: () => any) {
  // Shuffle data
  const shuffled = [...data].sort(() => 0.5 - Math.random());
  const foldSize = Math.floor(shuffled.length / k);
  
  const accuracies = [];
  
  for (let i = 0; i < k; i++) {
    const testStart = i * foldSize;
    const testEnd = i === k - 1 ? shuffled.length : (i + 1) * foldSize;
    
    const testSubset = shuffled.slice(testStart, testEnd);
    const trainSubset = [...shuffled.slice(0, testStart), ...shuffled.slice(testEnd)];
    
    const scaler = new MinMaxScaler();
    const X_train = scaler.fitTransform(trainSubset.map(d => d.features));
    const y_train = trainSubset.map(d => d.label);
    
    const X_test = scaler.transform(testSubset.map(d => d.features));
    const y_test = testSubset.map(d => d.label);
    
    const model = modelFactory();
    model.fit(X_train, y_train);
    const predictions = model.predict(X_test);
    
    let correct = 0;
    for (let j = 0; j < y_test.length; j++) {
      if (y_test[j] === predictions[j]) correct++;
    }
    accuracies.push(correct / y_test.length);
  }
  
  return {
    accuracies,
    meanAccuracy: accuracies.reduce((a, b) => a + b, 0) / k
  };
}

// Hyperparameter Tuning (Grid Search)
export function tuneKNN(data: DataPoint[], kValues: number[], cvFolds: number = 5) {
  let bestK = kValues[0];
  let bestAccuracy = -1;
  const results = [];
  
  for (const k of kValues) {
    const cv = kFoldCV(data, cvFolds, () => new KNNClassifier(k));
    results.push({ k, accuracy: cv.meanAccuracy });
    if (cv.meanAccuracy > bestAccuracy) {
      bestAccuracy = cv.meanAccuracy;
      bestK = k;
    }
  }
  
  return { bestK, bestAccuracy, results };
}

// Ensemble: Majority Voting Classifier
export class VotingClassifier {
  models: any[];
  
  constructor(models: any[]) {
    this.models = models;
  }
  
  fit(X: number[][], y: string[]) {
    for (const model of this.models) {
      model.fit(X, y);
    }
  }
  
  predict(X: number[][]): string[] {
    const allPreds = this.models.map(m => m.predict(X));
    const finalPreds: string[] = [];
    
    for (let i = 0; i < X.length; i++) {
      const votes: Record<string, number> = {};
      let maxVotes = 0;
      let bestClass = '';
      
      for (let j = 0; j < this.models.length; j++) {
        const pred = allPreds[j][i];
        votes[pred] = (votes[pred] || 0) + 1;
        if (votes[pred] > maxVotes) {
          maxVotes = votes[pred];
          bestClass = pred;
        }
      }
      finalPreds.push(bestClass);
    }
    return finalPreds;
  }
}

