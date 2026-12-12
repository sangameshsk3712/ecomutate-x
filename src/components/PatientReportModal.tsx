import { useRef } from 'react';
import { PatientCase } from '../types/oncology';
import { Printer, X, ShieldCheck, Activity, Dna, Sprout, FileText } from 'lucide-react';

interface PatientReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: PatientCase;
}

export const PatientReportModal = ({ isOpen, onClose, patient }: PatientReportModalProps) => {
  const reportRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const env = patient.environmental;
  const topBio = patient.bioremediation[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        <div className="print:hidden flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Environmental Mutagenesis &amp; Bioremediation Dossier (Printable PDF)
              </h3>
              <p className="text-xs text-slate-400">
                EcoMutate-X · Environmental Health &amp; Computational Toxicology Prototype
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          ref={reportRef}
          className="p-8 overflow-y-auto space-y-6 bg-slate-950 text-slate-100 print:p-0 print:bg-white print:text-slate-950"
        >
          <div className="border-b-2 border-emerald-500/70 pb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-lg font-bold tracking-tight text-white print:text-black block">
                ECOMUTATE-X ENVIRONMENTAL TOXICOLOGY REPORT
              </span>
              <p className="text-xs text-slate-400 print:text-slate-600 mt-1">
                3D Swin-Voxel Plume/Organoid + GATv2 Toxin–Gene Graph + RoPE Codon Transformer
              </p>
            </div>

            <div className="text-left sm:text-right text-xs">
              <span className="text-[11px] font-mono text-amber-400 print:text-amber-800 block">
                Lead Researcher: Sangamesh S Khatge
              </span>
              <span className="text-slate-300 print:text-slate-700 font-medium block">
                GENIUS Olympiad Science Prototype
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-900/60 rounded-xl border border-slate-800 print:bg-slate-50 print:border-slate-300 text-xs">
            <div>
              <span className="text-slate-400 print:text-slate-500 block text-[10px] font-mono">Cohort ID</span>
              <span className="font-bold font-mono text-cyan-400 print:text-cyan-800">{patient.tcgaBarcode}</span>
            </div>
            <div>
              <span className="text-slate-400 print:text-slate-500 block text-[10px] uppercase font-mono">Region</span>
              <span className="font-semibold text-white print:text-black">{env.regionName}</span>
            </div>
            <div>
              <span className="text-slate-400 print:text-slate-500 block text-[10px] uppercase font-mono">Primary Toxin</span>
              <span className="font-semibold text-rose-400 print:text-rose-700">
                {env.concentrationValue} {env.concentrationUnit}
              </span>
            </div>
            <div>
              <span className="text-slate-400 print:text-slate-500 block text-[10px] uppercase font-mono">Signature</span>
              <span className="font-semibold text-amber-300 print:text-amber-800">{env.cosmicSignature.split('(')[0].trim()}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 print:text-cyan-800 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              1. 3D Spatial Exposure &amp; Organoid Toxicity Metrics
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg print:border-slate-300 print:bg-white">
                <span className="text-slate-400 text-[10px] block font-sans">Affected Volume</span>
                <span className="text-base font-bold text-white print:text-black">{patient.volumetric.totalTumorVolumeCm3} cm³</span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg print:border-slate-300 print:bg-white">
                <span className="text-slate-400 text-[10px] block font-sans">Mutation Velocity</span>
                <span className="text-base font-bold text-rose-400 print:text-rose-700">{env.mutationVelocityPerYear} mut/Mb/yr</span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg print:border-slate-300 print:bg-white">
                <span className="text-slate-400 text-[10px] block font-sans">WHO/EPA Safe Limit</span>
                <span className="text-base font-bold text-emerald-400 print:text-emerald-700">{env.safeLimitValue} {env.concentrationUnit}</span>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg print:border-slate-300 print:bg-white">
                <span className="text-slate-400 text-[10px] block font-sans">CO₂e Saved / 1k Tests</span>
                <span className="text-base font-bold text-cyan-400 print:text-cyan-700">{patient.sustainability.co2eSavedKgPer1kSamples} kg</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-800 flex items-center gap-1.5">
              <Dna className="w-3.5 h-3.5" />
              2. Carcinogen-Induced DNA Mutations &amp; Repair Enzyme Targets
            </h4>
            <div className="border border-slate-800 rounded-lg overflow-hidden print:border-slate-300">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-900 print:bg-slate-100 text-slate-400 print:text-slate-700">
                  <tr>
                    <th className="p-2.5 font-medium">Gene &amp; Variant</th>
                    <th className="p-2.5 font-medium">VAF</th>
                    <th className="p-2.5 font-medium">Impact</th>
                    <th className="p-2.5 font-medium">Mechanism</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                  {patient.mutations.map((m) => (
                    <tr key={m.variant}>
                      <td className="p-2.5 font-semibold text-white print:text-black">
                        {m.gene} <span className="font-mono text-cyan-400 print:text-cyan-800 text-[11px] font-normal">({m.variant})</span>
                      </td>
                      <td className="p-2.5 font-mono tabular-nums">{(m.vaf * 100).toFixed(1)}%</td>
                      <td className="p-2.5 text-slate-300 print:text-slate-700">{m.functionalImpact}</td>
                      <td className="p-2.5 text-slate-300 print:text-slate-700 text-[11px]">{m.resistanceMechanism || 'Primary marker'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-emerald-800 flex items-center gap-1.5">
              <Sprout className="w-3.5 h-3.5" />
              3. Recommended Green Bioremediation &amp; Mitigation Strategy
            </h4>
            <div className="p-4 bg-emerald-950/20 border border-emerald-500/40 rounded-xl print:bg-emerald-50 print:border-emerald-300 text-xs space-y-2">
              <span className="font-bold text-emerald-300 print:text-emerald-900 text-sm block">
                {topBio?.name} ({topBio?.organismOrCompound})
              </span>
              <p className="text-slate-300 print:text-slate-700 leading-relaxed">
                {topBio?.targetPathway}. Achieves <strong>{topBio?.removalEfficiencyPct}%</strong> contaminant reduction within{' '}
                <strong>{topBio?.timelineDays} days</strong>, lowering mutation velocity and sparing{' '}
                <strong>{patient.sustainability.animalModelsSparedPer1kSamples}</strong> animal bioassays per 1,000 screenings.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 print:border-slate-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-slate-400 print:text-slate-600">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400 print:text-cyan-800" />
              <span>EcoMutate-X Federated Privacy Verified · Environmental Health &amp; Computational Toxicology Prototype</span>
            </div>
            <div className="text-right">
              <span className="font-mono">Generated: {new Date().toISOString().split('T')[0]}</span>
              <span className="block font-bold text-white print:text-black">Lead Researcher: Sangamesh S Khatge</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
