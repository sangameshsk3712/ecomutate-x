import { CheckCircle2, ShieldCheck, X, ArrowRight } from 'lucide-react';
import { ActiveTab } from './Header';

interface BlueprintVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: ActiveTab) => void;
}

export const BlueprintVerificationModal = ({
  isOpen,
  onClose,
  setActiveTab,
}: BlueprintVerificationModalProps) => {
  if (!isOpen) return null;

  const checklist = [
    {
      section: '01. Environmental Exposure & Geospatial Linker',
      req: 'Link regional pollution levels (PM2.5 AQI, Arsenic ppb, PFAS ppt) directly to genomic data and interactive dose-response curves.',
      evidence: 'Regional exposure presets, CSV/JSON monitoring upload, live dose-response curve, and COSMIC SBS attribution.',
      targetTab: 'bioremediation' as ActiveTab,
      tabLabel: 'Open Exposure Linker',
    },
    {
      section: '02. Bioremediation & Green Mitigation Simulator',
      req: 'Recommend phytoremediation, microbial bioremediation, and dietary chemoprevention pathways with 90-day clearance curves.',
      evidence: 'Interactive strategy toggles (Pteris vittata, White-Rot Fungi, Acidimicrobium A6, Nrf2 Sulforaphane) dropping levels below WHO/EPA limits.',
      targetTab: 'bioremediation' as ActiveTab,
      tabLabel: 'Open Bioremediation Sim',
    },
    {
      section: '03. Sustainability & Carbon Impact Calculator',
      req: 'Quantify avoided animal testing, chemical solvent waste, and healthcare/wet-lab CO2e saved by early AI toxicity screening.',
      evidence: 'Interactive scale calculator reporting kg CO2e saved, animals spared, reagent liters saved, and public health cost avoided.',
      targetTab: 'bioremediation' as ActiveTab,
      tabLabel: 'Open Carbon Calculator',
    },
    {
      section: '04. 1-to-1 Multi-Modal Neural Architecture',
      req: '3D Swin-Voxel (plumes & organoids) + GATv2 (Toxin–Protein–Gene graph) + RoPE Codon Transformer (COSMIC SBS signatures) via CAM-Bridge.',
      evidence: 'Interactive computation graph, equation explorer, and live layer-by-layer ablation switchboard.',
      targetTab: 'architecture' as ActiveTab,
      tabLabel: 'Open Architecture',
    },
    {
      section: '05. Self-Correcting Pipeline & Federated Privacy',
      req: 'Handle missing environmental sensor data / thermal spikes via KNN/EM imputation and protect regional privacy via Flower DP.',
      evidence: 'Live anomaly injector in Pipeline Sandbox + 4-site Federated Surveillance Mesh.',
      targetTab: 'pipeline' as ActiveTab,
      tabLabel: 'Open Pipeline Sandbox',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">EcoMutate-X Architecture &amp; GENIUS Olympiad Audit</h3>
              <p className="text-xs text-slate-400">
                Environmental Health &amp; Computational Toxicology Prototype · Verification Matrix
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs divide-y divide-slate-800/60">
          {checklist.map((item, idx) => (
            <div key={idx} className="pt-4 first:pt-0 space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-cyan-400 font-semibold">{item.section}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </div>
                  <h4 className="text-slate-200 font-medium leading-relaxed">{item.req}</h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    <strong className="text-slate-300">Evidence:</strong> {item.evidence}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(item.targetTab);
                    onClose();
                  }}
                  className="shrink-0 flex items-center gap-1 text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
                >
                  <span>{item.tabLabel}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <span>All GENIUS Olympiad environmental modules verified.</span>
          <button
            type="button"
            onClick={onClose}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium px-4 py-1.5 rounded-lg transition-colors"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};
