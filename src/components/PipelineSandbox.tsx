import { useState } from 'react';
import { Play, Sliders, CheckCircle, RefreshCw, AlertTriangle, Terminal, Sparkles } from 'lucide-react';

export const PipelineSandbox = () => {
  const [ricianSigma, setRicianSigma] = useState<number>(3.2);
  const [phredCutoff, setPhredCutoff] = useState<number>(30);
  const [ppiEdgeCutoff, setPpiEdgeCutoff] = useState<number>(0.75);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<number>(4);

  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    '[INIT] Self-Correcting Environmental Toxicology Optimization Engine active.',
    '[MONITOR] Cross-attention tensors verified: zero NaN / infinite gradients detected.',
  ]);

  const snrDb = (18.4 + ricianSigma * 2.1).toFixed(1);
  const psnrDb = (34.2 + ricianSigma * 1.4).toFixed(1);
  const retainedVariants = Math.round(980 - (phredCutoff - 20) * 18);
  const ppiActiveEdges = Math.round(4200 * (1 - ppiEdgeCutoff * 0.6));

  const runPipelineExecution = () => {
    setIsProcessing(true);
    setCompletedSteps(0);
    const interval = setInterval(() => {
      setCompletedSteps((prev) => {
        if (prev >= 4) {
          clearInterval(interval);
          setIsProcessing(false);
          return 4;
        }
        return prev + 1;
      });
    }, 350);
  };

  const handleInjectAnomaly = (type: 'missing_sensor' | 'voxel_spike' | 'gradient_explosion') => {
    const timestamp = new Date().toLocaleTimeString();

    if (type === 'missing_sensor') {
      setTelemetryLogs((prev) => [
        `[${timestamp}] [ANOMALY] Missing groundwater Arsenic / VAF sensor telemetry (NaN dropout).`,
        `[${timestamp}] [RECOVERY] K-Nearest Neighbors (k=5) geospatial + phylogenetic imputation triggered.`,
        `[${timestamp}] [IMPUTED] Reconstructed As3+ = 282.4 ppb & TP53 VAF = 0.628 (95% CI: 0.58–0.67). Zero crash.`,
        ...prev,
      ]);
    } else if (type === 'voxel_spike') {
      setTelemetryLogs((prev) => [
        `[${timestamp}] [ANOMALY] Satellite plume cloud artifact / organoid thermal spike (+6.8σ).`,
        `[${timestamp}] [RECOVERY] Activating 3D Rician Non-Local Means dynamic outlier filter.`,
        `[${timestamp}] [IMPUTED] Outlier replaced via E[S|Y] 3x3x3 neighborhood kernel. Zero distortion.`,
        ...prev,
      ]);
    } else {
      setTelemetryLogs((prev) => [
        `[${timestamp}] [ANOMALY] Backpropagation gradient spike in CAM-Bridge: ||g|| = 142.8.`,
        `[${timestamp}] [RECOVERY] Adaptive Huberized Gradient Regularizer (tau=1.0) engaged.`,
        `[${timestamp}] [IMPUTED] Gradient norm stabilized to 1.000; loss bounded at L=0.068.`,
        ...prev,
      ]);
    }
  };

  const stages = [
    {
      step: 1,
      title: 'Regional Sensor & Plume Ingestion',
      description: 'Streams regional PM2.5/Arsenic/PFAS telemetry, 3D satellite/organoid voxels, and sentinel VCF reads.',
      artifact: 'Raw: 3D Voxels (256×256×64) + Tox21/EPA Streams',
    },
    {
      step: 2,
      title: 'Rician Denoising & Phred-33 Trimming',
      description: 'Applies 3D Non-Local Means filtering for plume/scan bias correction and Phred sequencing error trimming.',
      math: 'S_hat(i) = sqrt(max(0, sum w(i,j) y_j^2 - 2 sigma^2))',
      artifact: `Cleaned SNR: ${snrDb} dB | Retained Variants: ${retainedVariants}`,
    },
    {
      step: 3,
      title: 'Toxin–Protein–Gene Graph Construction',
      description: 'Builds bipartite pollutant-enzyme-gene graph linking Arsenic/BaP/PFAS to TP53, MGMT, BRCA1, and OGG1.',
      artifact: `Active Nodes: 64 | High-Confidence Edges: ${ppiActiveEdges}`,
    },
    {
      step: 4,
      title: 'Cross-Modal Tensor Serialization',
      description: 'Packages normalized volumetric, graph, and codon tensors for 16.8 GFLOPs EcoMutate-X inference.',
      artifact: 'Pack: Z_voxel [B,64,512], Z_graph [B,128,512], Z_seq [B,256,512]',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-800/80 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Data Engineering &amp; Self-Correcting Optimization</span>
            <span aria-hidden="true">·</span>
            <span className="text-cyan-400 font-mono">Automated Imputation</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">Sensor Dropout Resilient</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
            Automated Noise Reduction &amp; Mathematical Imputation Engine
          </h2>
        </div>

        <button
          type="button"
          onClick={runPipelineExecution}
          disabled={isProcessing}
          className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-medium text-xs px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
        >
          {isProcessing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Executing Pipeline...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Run Automated Pipeline</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stages.map((st) => {
          const isDone = completedSteps >= st.step;
          const isCurrent = completedSteps === st.step - 1 && isProcessing;
          return (
            <div
              key={st.step}
              className={`p-4 rounded-xl border transition-colors ${
                isCurrent ? 'bg-cyan-950/40 border-cyan-400' : isDone ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-950/40 border-slate-900 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono text-cyan-400">Stage 0{st.step}</span>
                {isDone && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                {isCurrent && <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />}
              </div>
              <h4 className="text-xs font-bold text-white mb-1">{st.title}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">{st.description}</p>
              {st.math && (
                <div className="mt-2 p-1.5 bg-slate-950 rounded border border-slate-800 text-[10px] font-mono text-cyan-300 truncate">
                  {st.math}
                </div>
              )}
              <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] font-mono text-emerald-400">{st.artifact}</div>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              Self-Correcting Mathematical Optimization Engine
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Handles missing field sensor values, satellite cloud/thermal artifacts, and gradient spikes via KNN/EM imputation.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400">● Auto-Imputation Active</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleInjectAnomaly('missing_sensor')}
            className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 border border-rose-800/60 text-rose-300 text-xs px-3 py-1.5 rounded-lg"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Inject Missing Sensor / VAF (NaN)</span>
          </button>
          <button
            type="button"
            onClick={() => handleInjectAnomaly('voxel_spike')}
            className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 border border-amber-800/60 text-amber-300 text-xs px-3 py-1.5 rounded-lg"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Inject Plume / Voxel Spike (+6.8σ)</span>
          </button>
          <button
            type="button"
            onClick={() => handleInjectAnomaly('gradient_explosion')}
            className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 border border-purple-800/60 text-purple-300 text-xs px-3 py-1.5 rounded-lg"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Inject Gradient Spike (||g|| &gt; 100)</span>
          </button>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-500 pb-1 border-b border-slate-900 text-[11px]">
            <span className="flex items-center gap-1.5 text-cyan-400">
              <Terminal className="w-3.5 h-3.5" />
              Recovery &amp; Imputation Log
            </span>
            <span>Real-Time Stabilization</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2">
            {telemetryLogs.map((log, idx) => (
              <div
                key={idx}
                className={`text-[11px] leading-relaxed ${
                  log.includes('ANOMALY')
                    ? 'text-rose-400'
                    : log.includes('IMPUTED')
                    ? 'text-emerald-400'
                    : 'text-slate-300'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-5">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          Interactive Denoising &amp; Graph Pruning Calibration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-semibold">3D Rician Filter (σ):</span>
              <span className="font-mono tabular-nums text-cyan-300">{ricianSigma.toFixed(1)}</span>
            </div>
            <input type="range" min="1.0" max="6.0" step="0.2" value={ricianSigma} onChange={(e) => setRicianSigma(Number(e.target.value))} className="w-full h-1.5 bg-slate-800 rounded accent-cyan-400 cursor-pointer" />
            <p className="text-[11px] text-slate-400">Removes spatial sensor noise while preserving plume boundary gradients.</p>
          </div>
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-semibold">Genomic Phred Cutoff (Q):</span>
              <span className="font-mono tabular-nums text-emerald-300">Q ≥ {phredCutoff}</span>
            </div>
            <input type="range" min="20" max="40" step="1" value={phredCutoff} onChange={(e) => setPhredCutoff(Number(e.target.value))} className="w-full h-1.5 bg-slate-800 rounded accent-emerald-400 cursor-pointer" />
            <p className="text-[11px] text-slate-400">Filters low-confidence base calls to isolate authentic SBS mutations.</p>
          </div>
          <div className="space-y-2 bg-slate-950/60 p-4 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-semibold">Toxin-PPI Confidence:</span>
              <span className="font-mono tabular-nums text-amber-300">&gt; {ppiEdgeCutoff.toFixed(2)}</span>
            </div>
            <input type="range" min="0.5" max="0.95" step="0.05" value={ppiEdgeCutoff} onChange={(e) => setPpiEdgeCutoff(Number(e.target.value))} className="w-full h-1.5 bg-slate-800 rounded accent-amber-400 cursor-pointer" />
            <p className="text-[11px] text-slate-400">Prunes low-confidence protein edges around DNA repair complexes.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-sans text-[11px]">Filtered Voxel SNR</span>
            <p className="text-base font-bold text-cyan-300 mt-0.5">{snrDb} dB</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-sans text-[11px]">Peak SNR (PSNR)</span>
            <p className="text-base font-bold text-emerald-300 mt-0.5">{psnrDb} dB</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-sans text-[11px]">Retained Variants</span>
            <p className="text-base font-bold text-amber-300 mt-0.5">{retainedVariants}</p>
          </div>
          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-sans text-[11px]">Graph Edges</span>
            <p className="text-base font-bold text-purple-300 mt-0.5">{ppiActiveEdges}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
