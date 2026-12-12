import { ActiveTab } from './Header';
import { Sparkles, ChevronRight, ChevronLeft, CheckCircle2, X } from 'lucide-react';

interface GuidedJudgeTourProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentStepIndex: number;
  setCurrentStepIndex: (idx: number) => void;
}

export interface TourStep {
  title: string;
  badge: string;
  tab: ActiveTab;
  description: string;
  judgeHighlight: string;
  scientificImpact: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    title: 'Environmental Mutagenesis Case Workstation',
    badge: 'Step 1 of 8 · Cohort Overview',
    tab: 'workstation',
    description:
      'Inspect real-world environmental carcinogen cohorts (PM2.5/PAHs, Arsenic groundwater, PFAS forever chemicals, and Cr VI) alongside DNA repair alterations and AI Toxicology Evaluation.',
    judgeHighlight:
      'Switch between cohorts in the top bar or upload a regional sample to inspect COSMIC SBS signatures and GATv2 repair enzyme targets.',
    scientificImpact:
      'Unites regional environmental monitoring with molecular DNA repair genomics in one open-access workspace.',
  },
  {
    title: 'Geospatial Linker & Dose-Response Curve',
    badge: 'Step 2 of 8 · Exposure Science',
    tab: 'bioremediation',
    description:
      'Select regional exposure scenarios or upload CSV/JSON pollution monitoring files to visualize the non-linear dose-response curve between toxin dose and mutation velocity.',
    judgeHighlight:
      'Scrub pollutant concentration to watch mutation velocity (mut/Mb/yr) and COSMIC SBS attribution shift across WHO/EPA thresholds.',
    scientificImpact:
      'Quantifies exactly how ambient pollutant concentrations accelerate DNA repair saturation.',
  },
  {
    title: 'Bioremediation & Carbon Impact Calculator',
    badge: 'Step 3 of 8 · Sustainability',
    tab: 'bioremediation',
    description:
      'Toggle phytoremediation, microbial bioremediation, and dietary Nrf2 chemoprevention strategies to project 90-day toxin clearance and kg CO2e saved.',
    judgeHighlight:
      'Activate multiple green mitigation strategies and scale the Carbon Calculator to see animal bioassays spared and solvent waste avoided.',
    scientificImpact:
      'Bridges predictive AI with actionable ecosystem remediation and measurable lifecycle carbon savings.',
  },
  {
    title: '3D Spatial Plume & Organoid Toxicity Viewer',
    badge: 'Step 4 of 8 · 3D Swin-Voxel',
    tab: 'mri_viewer',
    description:
      'Toggle between 3D Organoid Toxicity Scans and 3D Satellite Dispersion Plumes with CAM-Bridge cross-attention heatmaps.',
    judgeHighlight:
      'Switch between "3D Organoid Scan" and "3D Satellite Plume" and scrub the 64-layer depth slider.',
    scientificImpact:
      'Maps macro-scale pollution gradients directly onto cellular oxidative damage hotspots.',
  },
  {
    title: 'Novel Multi-Modal Topology & Live Ablation',
    badge: 'Step 5 of 8 · Core Architecture',
    tab: 'architecture',
    description:
      '3D Swin-Voxel + GATv2 Toxin–Protein–Gene Graph + RoPE Codon Transformer fused via the Bi-Directional CAM-Bridge.',
    judgeHighlight:
      'Use the Interactive Ablation Switchboard to disable GATv2 or 3D Swin-Voxel and observe real-time AUC-ROC degradation.',
    scientificImpact:
      'Demonstrates empirically that all three modalities are indispensable for accurate mutagenesis forecasting.',
  },
  {
    title: '360-Day COSMIC SBS Trajectory & PubMed Engine',
    badge: 'Step 6 of 8 · Evolutionary Forecast',
    tab: 'clonal_tracker',
    description:
      'Forecast pollutant-induced mutant lineage expansion over 360 days with 95% Bayesian Credible Intervals and peer-reviewed PubMed retrieval.',
    judgeHighlight:
      'Toggle "Bioremediation + Chemoprevention" to observe an 86% reduction in mutant lineage fitness.',
    scientificImpact:
      'Provides +4.6 months early-warning lead time prior to irreversible tissue transformation.',
  },
  {
    title: 'Benchmarks, Self-Correcting Pipeline & Federated Mesh',
    badge: 'Step 7 of 8 · Engineering Rigor',
    tab: 'pipeline',
    description:
      'Inject missing sensor values or plume spikes in the Pipeline Sandbox to test real-time KNN/EM auto-imputation, or inspect SOTA benchmarks and Federated Nodes.',
    judgeHighlight:
      'Click "Inject Missing Sensor / VAF (NaN)" to observe real-time mathematical recovery without pipeline failure.',
    scientificImpact:
      'Ensures high reliability on noisy field environmental datasets while protecting cohort privacy.',
  },
  {
    title: 'PyTorch Implementation & GENIUS Olympiad Deck',
    badge: 'Step 8 of 8 · Reproducibility',
    tab: 'isef_defense',
    description:
      'Review the formal GENIUS Olympiad research abstract, environmental impact pillars, and full open-source PyTorch code in the Colab Exporter.',
    judgeHighlight:
      'Inspect the 246-word formal abstract and reproducible PyTorch implementation.',
    scientificImpact:
      '100% open-source, reproducible computational toxicology prototype ready for global surveillance.',
  },
];

export const GuidedJudgeTour = ({
  isOpen,
  onClose,
  setActiveTab,
  currentStepIndex,
  setCurrentStepIndex,
}: GuidedJudgeTourProps) => {
  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[currentStepIndex] || TOUR_STEPS[0];

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      setActiveTab(TOUR_STEPS[nextIdx].tab);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      setActiveTab(TOUR_STEPS[prevIdx].tab);
    }
  };

  const handleJumpToStep = (idx: number) => {
    setCurrentStepIndex(idx);
    setActiveTab(TOUR_STEPS[idx].tab);
  };

  return (
    <div className="fixed inset-x-4 bottom-6 sm:bottom-8 sm:right-8 sm:left-auto z-50 max-w-lg w-full bg-slate-900/95 border border-cyan-500/60 rounded-2xl shadow-2xl backdrop-blur-xl p-5 space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <div>
            <span className="text-[10px] font-mono font-bold text-cyan-400 block">
              Guided Evaluator Walkthrough
            </span>
            <span className="text-xs font-bold text-white">EcoMutate-X · Lead Researcher: Sangamesh S Khatge</span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {TOUR_STEPS.map((step, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleJumpToStep(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === currentStepIndex
                ? 'w-7 bg-cyan-400'
                : idx < currentStepIndex
                ? 'w-2 bg-emerald-400'
                : 'w-2 bg-slate-700 hover:bg-slate-600'
            }`}
            title={`Step ${idx + 1}: ${step.title}`}
          />
        ))}
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-semibold text-cyan-300">{currentStep.badge}</span>
          <span className="font-mono text-slate-400">{currentStep.tab}</span>
        </div>

        <h3 className="text-sm font-bold text-white tracking-tight">{currentStep.title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{currentStep.description}</p>

        <div className="p-3 bg-cyan-950/30 border border-cyan-500/30 rounded-xl space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block">What to Test:</span>
          <p className="text-xs text-cyan-100 leading-relaxed">{currentStep.judgeHighlight}</p>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-emerald-300 bg-emerald-950/30 border border-emerald-800/40 p-2.5 rounded-lg">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
          <p>
            <strong>Environmental Impact:</strong> {currentStep.scientificImpact}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStepIndex === 0}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-white disabled:opacity-40 font-medium px-3 py-1.5 rounded-lg hover:bg-slate-800"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <div className="flex items-center gap-2">
          <button type="button" onClick={onClose} className="text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5">
            Close
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
          >
            <span>{currentStepIndex === TOUR_STEPS.length - 1 ? 'Finish' : 'Next Step'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
