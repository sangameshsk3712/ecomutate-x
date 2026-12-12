import { useState } from 'react';
import { ShieldCheck, Lock, Server, Play, RefreshCw, Key } from 'lucide-react';

interface EnvironmentalNode {
  id: string;
  name: string;
  location: string;
  sampleCount: number;
  localEpochs: number;
  epsilonDP: number;
  loss: number;
}

export const FederatedNodeView = () => {
  const [currentRound, setCurrentRound] = useState<number>(4);
  const [isTrainingRound, setIsTrainingRound] = useState<boolean>(false);
  const [globalLoss, setGlobalLoss] = useState<number>(0.074);
  const [aggregationAlgorithm, setAggregationAlgorithm] = useState<'SecAgg+ (SMPC)' | 'FedAvg (DP-SGD)'>('SecAgg+ (SMPC)');

  const regionalNodes: EnvironmentalNode[] = [
    {
      id: 'node-air-basin',
      name: 'Indo-Gangetic Air Quality & Bronchial Biobank Node',
      location: 'Kanpur / Delhi Monitoring Mesh',
      sampleCount: 340,
      localEpochs: 5,
      epsilonDP: 0.48,
      loss: 0.082,
    },
    {
      id: 'node-delta-water',
      name: 'Deltaic Groundwater Arsenic Surveillance Node',
      location: 'Alluvial Aquifer Field Station',
      sampleCount: 290,
      localEpochs: 5,
      epsilonDP: 0.45,
      loss: 0.076,
    },
    {
      id: 'node-pfas-watershed',
      name: 'Cape Fear PFAS Watershed Ecotoxicology Node',
      location: 'North Carolina Watershed Mesh',
      sampleCount: 410,
      localEpochs: 5,
      epsilonDP: 0.52,
      loss: 0.069,
    },
    {
      id: 'node-coastal-estuary',
      name: 'Helmholtz / European Environmental Biobank Node',
      location: 'Munich / Coastal Sentinel Mesh (GDPR)',
      sampleCount: 260,
      localEpochs: 5,
      epsilonDP: 0.42,
      loss: 0.078,
    },
  ];

  const runFederatedRound = () => {
    setIsTrainingRound(true);
    setTimeout(() => {
      setCurrentRound((r) => r + 1);
      setGlobalLoss((l) => +(Math.max(0.038, l - 0.008)).toFixed(3));
      setIsTrainingRound(false);
    }, 900);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800/80 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Privacy-Preserving Environmental &amp; Biobank Mesh</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-mono">HIPAA &amp; GDPR Compliant</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-cyan-400">Zero Raw Cohort Data Egress</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
            Decentralized Environmental Biobank Federation (SecAgg+)
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
            {(['SecAgg+ (SMPC)', 'FedAvg (DP-SGD)'] as const).map((algo) => (
              <button
                key={algo}
                type="button"
                onClick={() => setAggregationAlgorithm(algo)}
                className={`px-3 py-1 font-medium rounded transition-colors ${
                  aggregationAlgorithm === algo ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {algo}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={runFederatedRound}
            disabled={isTrainingRound}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 text-white font-medium text-xs px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            {isTrainingRound ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Aggregating Gradients...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Trigger Aggregation (Round {currentRound})</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono tabular-nums">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 font-sans text-xs">Global Federation Round</span>
          <p className="text-xl font-bold text-cyan-300">Round {currentRound} / 20</p>
          <span className="text-[11px] text-slate-500">Convergence target: ε &lt; 0.04</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 font-sans text-xs">Global Multi-Modal Loss</span>
          <p className="text-xl font-bold text-emerald-300">{globalLoss}</p>
          <span className="text-[11px] text-emerald-400">-9.2% per consensus round</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 font-sans text-xs">Participating Sentinel Samples</span>
          <p className="text-xl font-bold text-white">1,300 Cohorts</p>
          <span className="text-[11px] text-slate-500">4 Global Monitoring Sites</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 font-sans text-xs">Differential Privacy Budget</span>
          <p className="text-xl font-bold text-purple-300">ε = 0.48, δ = 10⁻⁵</p>
          <span className="text-[11px] text-purple-400">Encrypted weights only</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400" />
          Regional Environmental &amp; Biobank Training Nodes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {regionalNodes.map((node) => (
            <div key={node.id} className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-xs font-bold text-white leading-tight">{node.name}</h4>
                  <span className="text-[11px] text-slate-400 font-mono">{node.location}</span>
                </div>
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Encrypted
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-[11px] pt-1 font-mono tabular-nums">
                <div className="p-2 bg-slate-950/70 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block font-sans">Samples</span>
                  <span className="text-white font-bold">{node.sampleCount}</span>
                </div>
                <div className="p-2 bg-slate-950/70 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block font-sans">Local Epochs</span>
                  <span className="text-cyan-300 font-bold">{node.localEpochs} / rnd</span>
                </div>
                <div className="p-2 bg-slate-950/70 rounded border border-slate-800/80">
                  <span className="text-slate-500 text-[10px] block font-sans">Node Loss</span>
                  <span className="text-emerald-400 font-bold">{node.loss}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <Key className="w-3 h-3 text-cyan-400" />
                  Rényi DP Noise Applied
                </span>
                <span className="text-slate-300 font-mono">Gradients Only (3.2 MB)</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-cyan-400">
          <ShieldCheck className="w-5 h-5" />
          <h3 className="text-sm font-bold text-white">Cross-Border Environmental Health &amp; Privacy Compliance</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Regional public health agencies and municipal water boards face strict privacy regulations (HIPAA, GDPR) when linking residential exposure coordinates with human genomic biomarkers. EcoMutate-X trains locally via <strong className="text-emerald-300">Flower Federated Learning + Opacus Differential Privacy</strong>, transmitting only encrypted gradient updates (ΔW) so communities gain global predictive power with zero raw data exposure.
        </p>
      </div>
    </div>
  );
};
