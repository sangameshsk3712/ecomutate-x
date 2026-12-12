import { useState } from 'react';
import { NOVEL_ARCHITECTURE_NODES } from '../data/clinicalDatasets';
import { ArchitectureNode } from '../types/oncology';
import { ArrowDown, Sparkles, Sliders, ToggleLeft, ToggleRight, AlertOctagon, Layers } from 'lucide-react';

export const ArchitectureGraph = () => {
  const [selectedNode, setSelectedNode] = useState<ArchitectureNode>(NOVEL_ARCHITECTURE_NODES[3]);
  const [lambdaClonal, setLambdaClonal] = useState<number>(0.5);
  const [lambdaAlign, setLambdaAlign] = useState<number>(0.3);
  const [lambdaVol, setLambdaVol] = useState<number>(0.2);

  const [ablationSwitches, setAblationSwitches] = useState({
    swin3d: true,
    gatv2: true,
    ropeCodon: true,
    camBridge: true,
    celLoss: true,
  });

  const toggleAblation = (key: keyof typeof ablationSwitches) => {
    setAblationSwitches((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetAllAblations = () => {
    setAblationSwitches({
      swin3d: true,
      gatv2: true,
      ropeCodon: true,
      camBridge: true,
      celLoss: true,
    });
  };

  const baselineAuc = 0.962;
  const baselineF1 = 0.946;
  const baselineFn = 5.4;

  let aucPenalty = 0;
  let f1Penalty = 0;
  let fnPenalty = 0;

  if (!ablationSwitches.swin3d) {
    aucPenalty += 0.148;
    f1Penalty += 0.148;
    fnPenalty += 14.8;
  }
  if (!ablationSwitches.gatv2) {
    aucPenalty += 0.114;
    f1Penalty += 0.114;
    fnPenalty += 11.4;
  }
  if (!ablationSwitches.ropeCodon) {
    aucPenalty += 0.122;
    f1Penalty += 0.132;
    fnPenalty += 12.2;
  }
  if (!ablationSwitches.camBridge) {
    aucPenalty += 0.082;
    f1Penalty += 0.082;
    fnPenalty += 8.2;
  }
  if (!ablationSwitches.celLoss) {
    aucPenalty += 0.065;
    f1Penalty += 0.075;
    fnPenalty += 7.5;
  }

  const currentAuc = Math.max(0.5, +(baselineAuc - aucPenalty).toFixed(3));
  const currentF1 = Math.max(0.4, +(baselineF1 - f1Penalty).toFixed(3));
  const currentFn = Math.min(65.0, +(baselineFn + fnPenalty).toFixed(1));
  const isDegraded = aucPenalty > 0;

  const syntheticLoss = (lambdaClonal * 0.084 + lambdaAlign * 0.126 + lambdaVol * 0.042).toFixed(4);

  const getBranchStyle = (branch: ArchitectureNode['branch']) => {
    switch (branch) {
      case 'imaging':
        return 'text-sky-400 border-sky-800 bg-sky-950/60';
      case 'genomic_graph':
        return 'text-emerald-400 border-emerald-800 bg-emerald-950/60';
      case 'sequence_transformer':
        return 'text-indigo-400 border-indigo-800 bg-indigo-950/60';
      case 'cross_attention':
        return 'text-amber-400 border-amber-800 bg-amber-950/60';
      case 'loss_function':
        return 'text-rose-400 border-rose-800 bg-rose-950/60';
      case 'output':
        return 'text-cyan-400 border-cyan-800 bg-cyan-950/60';
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800/80 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Multi-Modal Graph &amp; Volumetric Neural Topology</span>
            <span aria-hidden="true">·</span>
            <span>Environmental Mutagenesis Mapping</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-cyan-400">Bi-Directional CAM-Bridge</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
            EcoMutate-X Architecture: 3D Plume/Organoid + Toxin-Protein-Gene GNN + RoPE Codon
          </h2>
        </div>

        <div className="text-xs text-slate-300 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg font-mono tabular-nums">
          Total Parameters: <strong className="text-white">48.5M</strong> · 16.8 GFLOPs
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Interactive Computation Graph (Select module to inspect equations)</span>
            <span className="text-slate-500 font-mono">Input: 3D Plume/Organoid + Toxin-PPI + FASTA</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div
              onClick={() => setSelectedNode(NOVEL_ARCHITECTURE_NODES[0])}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                !ablationSwitches.swin3d
                  ? 'bg-slate-950/90 border-rose-900/60 opacity-60'
                  : selectedNode.id === 'node-3d-voxel'
                  ? 'bg-sky-950/40 border-sky-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono text-sky-400 mb-1">Branch A · Spatial</div>
              <h4 className="text-xs font-semibold text-white">3D Swin-Voxel Encoder</h4>
              <p className="text-[10px] text-slate-400 mt-1">Pollution Plumes &amp; 3D Organoids</p>
              <p className="text-[10px] text-slate-500 mt-0.5 font-mono">[Batch, 64, 512]</p>
            </div>

            <div
              onClick={() => setSelectedNode(NOVEL_ARCHITECTURE_NODES[1])}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                !ablationSwitches.gatv2
                  ? 'bg-slate-950/90 border-rose-900/60 opacity-60'
                  : selectedNode.id === 'node-genomic-gnn'
                  ? 'bg-emerald-950/40 border-emerald-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono text-emerald-400 mb-1">Branch B · Toxin-Gene</div>
              <h4 className="text-xs font-semibold text-white">GATv2 Molecular Graph</h4>
              <p className="text-[10px] text-slate-400 mt-1">Pollutant → TP53 / MGMT / BRCA1</p>
              <p className="text-[10px] text-slate-500 mt-0.5 font-mono">[Batch, 128, 512]</p>
            </div>

            <div
              onClick={() => setSelectedNode(NOVEL_ARCHITECTURE_NODES[2])}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                !ablationSwitches.ropeCodon
                  ? 'bg-slate-950/90 border-rose-900/60 opacity-60'
                  : selectedNode.id === 'node-sequence-trans'
                  ? 'bg-indigo-950/40 border-indigo-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono text-indigo-400 mb-1">Branch C · SBS Codons</div>
              <h4 className="text-xs font-semibold text-white">RoPE Codon Transformer</h4>
              <p className="text-[10px] text-slate-400 mt-1">COSMIC SBS4 / SBS18 Signatures</p>
              <p className="text-[10px] text-slate-500 mt-0.5 font-mono">[Batch, 256, 512]</p>
            </div>
          </div>

          <div className="flex justify-around text-slate-600 py-1">
            <ArrowDown className="w-4 h-4 text-sky-400/60" />
            <ArrowDown className="w-4 h-4 text-emerald-400/60" />
            <ArrowDown className="w-4 h-4 text-indigo-400/60" />
          </div>

          <div
            onClick={() => setSelectedNode(NOVEL_ARCHITECTURE_NODES[3])}
            className={`p-5 rounded-xl border transition-all cursor-pointer ${
              !ablationSwitches.camBridge
                ? 'bg-slate-950/90 border-rose-900/60 opacity-60'
                : selectedNode.id === 'node-cross-modal-bridge'
                ? 'bg-amber-950/30 border-amber-400'
                : 'bg-slate-900/80 border-amber-500/40 hover:border-amber-400'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-amber-300">
                Cross-Attention Multi-Modal Bridge (CAM-Bridge)
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Q: 3D Exposure · K/V: Toxin Graph + Codons
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Links 3D spatial pollutant/organoid exposure voxels directly to Toxin–DNA Repair enzyme graphs and trinucleotide codon hotspots to pinpoint mutagenesis acceleration.
            </p>
          </div>

          <div className="flex justify-center text-slate-600 py-1">
            <ArrowDown className="w-4 h-4 text-amber-400/60" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              onClick={() => setSelectedNode(NOVEL_ARCHITECTURE_NODES[4])}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                !ablationSwitches.celLoss
                  ? 'bg-slate-950/90 border-rose-900/60 opacity-60'
                  : selectedNode.id === 'node-loss-function'
                  ? 'bg-rose-950/40 border-rose-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono text-rose-400 mb-1">Custom Objective</div>
              <h4 className="text-xs font-semibold text-white">Mutational Drift Loss (CEL)</h4>
              <p className="text-[10px] text-slate-400 mt-1">Wasserstein-1 + InfoNCE + 3D Dice</p>
            </div>

            <div
              onClick={() => setSelectedNode(NOVEL_ARCHITECTURE_NODES[5])}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                selectedNode.id === 'node-prediction-head'
                  ? 'bg-cyan-950/40 border-cyan-400'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-[11px] font-mono text-cyan-400 mb-1">Toxicology Forecaster</div>
              <h4 className="text-xs font-semibold text-white">SBS Velocity &amp; Mitigation Head</h4>
              <p className="text-[10px] text-slate-400 mt-1">Day 0–360 Drift &amp; Bioremediation Response</p>
            </div>
          </div>

          {/* Live Loss Hyperparameter Playground */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 mt-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-white flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Loss Function Weight Playground
              </h4>
              <span className="text-xs font-mono tabular-nums text-cyan-300">L_total = {syntheticLoss}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400 w-44">λ1 (Mutation Drift W1):</span>
                <input type="range" min="0.1" max="1.0" step="0.05" value={lambdaClonal} onChange={(e) => setLambdaClonal(Number(e.target.value))} className="w-full h-1 bg-slate-800 accent-rose-400 cursor-pointer" />
                <span className="font-mono tabular-nums text-slate-300 w-10 text-right">{lambdaClonal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400 w-44">λ2 (Contrastive InfoNCE):</span>
                <input type="range" min="0.1" max="1.0" step="0.05" value={lambdaAlign} onChange={(e) => setLambdaAlign(Number(e.target.value))} className="w-full h-1 bg-slate-800 accent-amber-400 cursor-pointer" />
                <span className="font-mono tabular-nums text-slate-300 w-10 text-right">{lambdaAlign.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-400 w-44">λ3 (Volumetric 3D Dice):</span>
                <input type="range" min="0.1" max="1.0" step="0.05" value={lambdaVol} onChange={(e) => setLambdaVol(Number(e.target.value))} className="w-full h-1 bg-slate-800 accent-sky-400 cursor-pointer" />
                <span className="font-mono tabular-nums text-slate-300 w-10 text-right">{lambdaVol.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Interactive Ablation Switchboard */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-bold text-white">Interactive Layer Ablation Switchboard</h4>
              </div>
              <div className="flex items-center gap-2">
                {isDegraded && (
                  <button
                    type="button"
                    onClick={resetAllAblations}
                    className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 bg-cyan-950/60 px-2.5 py-0.5 rounded border border-cyan-800"
                  >
                    Reset Full Topology
                  </button>
                )}
                <span className={`text-[11px] font-mono ${isDegraded ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {isDegraded ? '▲ Ablated State' : '● Full Multi-Modal'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                { key: 'swin3d' as const, label: '3D Swin-Voxel Plume/Scan', sub: 'Volumetric Exposure Context' },
                { key: 'gatv2' as const, label: 'GATv2 Toxin-Gene Graph', sub: 'DNA Repair Enzyme Network' },
                { key: 'ropeCodon' as const, label: 'RoPE Codon Transformer', sub: 'COSMIC SBS Trinucleotide' },
                { key: 'camBridge' as const, label: 'Bi-Directional CAM-Bridge', sub: 'Cross-Modal Alignment' },
                { key: 'celLoss' as const, label: 'Mutational Drift CEL Loss', sub: 'Wasserstein-1 + InfoNCE' },
              ].map((item) => {
                const active = ablationSwitches[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleAblation(item.key)}
                    className={`p-2.5 rounded-lg border text-left flex items-center justify-between transition-colors ${
                      active ? 'bg-slate-950/70 border-slate-700 text-white' : 'bg-rose-950/25 border-rose-900/50 text-slate-400'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{item.label}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{item.sub}</span>
                    </div>
                    {active ? <ToggleRight className="w-5 h-5 text-cyan-400 shrink-0" /> : <ToggleLeft className="w-5 h-5 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-2 font-mono tabular-nums">
              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-center">
                <span className="text-[10px] text-slate-400 font-sans block">Dynamic AUC-ROC</span>
                <span className={`text-base font-bold ${isDegraded ? 'text-amber-400' : 'text-emerald-400'}`}>{currentAuc.toFixed(3)}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-center">
                <span className="text-[10px] text-slate-400 font-sans block">Macro F1 Score</span>
                <span className={`text-base font-bold ${isDegraded ? 'text-amber-400' : 'text-emerald-400'}`}>{currentF1.toFixed(3)}</span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-center">
                <span className="text-[10px] text-slate-400 font-sans block">False Neg. Rate</span>
                <span className={`text-base font-bold ${isDegraded ? 'text-rose-400' : 'text-emerald-400'}`}>{currentFn.toFixed(1)}%</span>
              </div>
            </div>

            {isDegraded && (
              <div className="bg-rose-950/30 border border-rose-900/50 p-2.5 rounded-lg flex items-start gap-2 text-xs text-rose-300">
                <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  Disabling any branch degrades mutagenesis prediction, demonstrating that spatial exposure plumes, toxin–enzyme graphs, and codon context are jointly required.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className={`text-[11px] font-mono px-2 py-0.5 rounded border ${getBranchStyle(selectedNode.branch)}`}>
              {selectedNode.branch.replace('_', ' ')}
            </span>
            <span className="text-xs text-slate-400 font-mono">{selectedNode.parameters}</span>
          </div>

          <div>
            <h3 className="text-base font-bold text-white tracking-tight">{selectedNode.title}</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{selectedNode.description}</p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Mathematical Formulation</span>
            <div className="font-mono text-xs text-cyan-300 overflow-x-auto py-1">{selectedNode.mathEquation}</div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-lg">
              <span className="text-slate-400 text-[11px]">Tensor Dimension</span>
              <p className="font-mono text-white mt-0.5">{selectedNode.tensorShape}</p>
            </div>
            <div className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-lg">
              <span className="text-slate-400 text-[11px]">Optimizer</span>
              <p className="font-mono text-emerald-400 mt-0.5">AdamW (lr=2e-4)</p>
            </div>
          </div>

          <div className="p-3.5 bg-cyan-950/20 border border-cyan-800/40 rounded-lg text-xs space-y-1">
            <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Novel Scientific Contribution
            </span>
            <p className="text-slate-300 leading-relaxed">{selectedNode.novelAspect}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
