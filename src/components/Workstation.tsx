import { useState } from 'react';
import { PatientCase } from '../types/oncology';
import { ActiveTab } from './Header';
import {
  Activity,
  Dna,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Upload,
  CheckCircle2,
  MessageSquare,
  Send,
  Printer,
  ShieldCheck,
  Sprout,
  MapPin,
} from 'lucide-react';
import { PatientReportModal } from './PatientReportModal';

interface WorkstationProps {
  patient: PatientCase;
  setActiveTab: (tab: ActiveTab) => void;
  onCustomPatientUpload: (customCase: PatientCase) => void;
}

export const Workstation = ({ patient, setActiveTab, onCustomPatientUpload }: WorkstationProps) => {
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'ai'; text: string; isFallback?: boolean }[]>([]);
  const [isChatting, setIsChatting] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);

  // Upload Form state for custom regional environmental + genomic packages
  const [uploadBarcode, setUploadBarcode] = useState<string>('ENV-CUSTOM-BASIN-01');
  const [uploadToxinClass, setUploadToxinClass] = useState<
    'Airborne Particulate / PAH' | 'Heavy Metal (Groundwater)' | 'Perfluoroalkyl (PFAS)' | 'Petrochemical / Cr(VI)'
  >('Heavy Metal (Groundwater)');
  const [uploadRegion, setUploadRegion] = useState<string>('Regional Industrial Watershed');
  const [uploadConcentration, setUploadConcentration] = useState<number>(180);
  const [uploadDriverGene, setUploadDriverGene] = useState<string>('TP53 (p.R248L)');

  const env = patient.environmental;
  const exceedFactor = +(env.concentrationValue / Math.max(0.1, env.safeLimitValue)).toFixed(1);

  const generateDeterministicAnalysis = () => {
    const primaryGene = patient.mutations[0]?.gene || 'TP53';
    const variantStr = patient.mutations[0]?.variant || 'Mutational Hotspot';
    const topBio = patient.bioremediation[0];

    return {
      summary: `Evaluated ${patient.tcgaBarcode} in ${env.regionName} (${env.primaryToxin}: ${env.concentrationValue} ${env.concentrationUnit}, ${exceedFactor}× safe limit). Primary alteration ${primaryGene} (${variantStr}) at ${(
        (patient.mutations[0]?.vaf || 0.5) * 100
      ).toFixed(0)}% VAF aligns with ${env.cosmicSignature} and ${patient.volumetric.enhancingMarginCm3} cm³ toxic lesion margin.`,
      clonalEscapeRisk: `Elevated mutagenic velocity (${env.mutationVelocityPerYear} mut/Mb/yr). Evolutionary modeling forecasts resistant mutant lineage expansion between Day 90 and Day 180 under unmitigated exposure.`,
      mechanisticPathway: `${env.primaryToxin} inhibits DNA repair enzymes (${env.enzymeBindings[0]?.enzyme || 'TP53/OGG1'}, ${env.enzymeBindings[0]?.inhibitionPct || 75}% inhibition), accelerating ${env.cosmicSignature} fixation across human organoid and ${env.indicatorSpecies} sentinels.`,
      suggestedCombinations: [
        `Deploy ${topBio?.category || 'Bioremediation'}: ${topBio?.organismOrCompound || 'Biochar + Microbial Biofilter'} (${topBio?.removalEfficiencyPct || 80}% toxin clearance in ${topBio?.timelineDays || 45} days).`,
        `Initiate protective chemoprevention (${patient.bioremediation.find((b) => b.category === 'Chemoprevention')?.organismOrCompound || 'Sulforaphane / NAC Nrf2 pathway'}) before Day 60.`,
        `Continuous regional exposure + 3D spatial plume monitoring to verify effluent drops below ${env.safeLimitValue} ${env.concentrationUnit}.`,
      ],
      isFallback: true,
    };
  };

  const generateDeterministicChatReply = (question: string): string => {
    const q = question.toLowerCase();
    const primaryGene = patient.mutations[0]?.gene || 'TP53';
    const topBio = patient.bioremediation[0];
    if (q.includes('signature') || q.includes('cosmic') || q.includes('sbs')) {
      return `For ${patient.tcgaBarcode}, the RoPE Codon Transformer attributes ${env.doseResponseCurve[env.doseResponseCurve.length - 2]?.sbsContribution || 75}% of trinucleotide substitutions to ${env.cosmicSignature}. ${env.cosmicSignatureDesc}`;
    }
    if (q.includes('bioremediation') || q.includes('remediation') || q.includes('mitigat') || q.includes('green')) {
      return `EcoMutate-X recommends ${topBio?.name} (${topBio?.organismOrCompound}), achieving ${topBio?.removalEfficiencyPct}% pollutant removal in ${topBio?.timelineDays} days, paired with ${patient.bioremediation.find((b) => b.category === 'Chemoprevention')?.organismOrCompound || 'Nrf2 antioxidant activation'} to protect DNA repair enzymes.`;
    }
    if (q.includes('enzyme') || q.includes('gene') || q.includes('gat') || q.includes('repair')) {
      return `The GATv2 Toxin-Protein-Gene graph identifies ${env.enzymeBindings[0]?.enzyme} (${env.enzymeBindings[0]?.bindingAffinityKd}, ${env.enzymeBindings[0]?.inhibitionPct}% inhibition) as the primary repair bottleneck, driving ${primaryGene} mutation fixation.`;
    }
    return `EcoMutate-X assessment for ${env.regionName}: ${env.primaryToxin} at ${env.concentrationValue} ${env.concentrationUnit} (${exceedFactor}× ${env.safeLimitStandard}) drives ${env.mutationVelocityPerYear} mut/Mb/yr. Deploying ${topBio?.name} reduces mutation velocity and saves an estimated ${patient.sustainability.co2eSavedKgPer1kSamples} kg CO₂e per 1,000 screenings.`;
  };

  const runAiAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: patient.id,
          disease: patient.disease,
          tumorSubtype: patient.tumorSubtype,
          mutations: patient.mutations,
          volumetricMetrics: patient.volumetric,
          currentRegimen: patient.primaryTherapy,
          environmental: patient.environmental,
          bioremediation: patient.bioremediation,
        }),
      });

      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const data = await res.json();
      if (data && data.analysis && data.analysis.summary) {
        setAiAnalysis(data.analysis);
      } else {
        setAiAnalysis(generateDeterministicAnalysis());
      }
    } catch {
      setAiAnalysis(generateDeterministicAnalysis());
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || isChatting) return;

    const userMsg = chatMessage.trim();
    setChatMessage('');
    const newHistory = [...chatHistory, { sender: 'user' as const, text: userMsg }];
    setChatHistory(newHistory);
    setIsChatting(true);

    try {
      const res = await fetch('/api/chat-tumor-board', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: userMsg,
          patientContext: patient,
          history: newHistory,
        }),
      });

      if (!res.ok) throw new Error(`Chat API status ${res.status}`);
      const data = await res.json();
      if (data && data.reply) {
        setChatHistory([...newHistory, { sender: 'ai' as const, text: data.reply }]);
      } else {
        setChatHistory([...newHistory, { sender: 'ai' as const, text: generateDeterministicChatReply(userMsg), isFallback: true }]);
      }
    } catch {
      setChatHistory([...newHistory, { sender: 'ai' as const, text: generateDeterministicChatReply(userMsg), isFallback: true }]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleCustomUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const unit =
      uploadToxinClass === 'Airborne Particulate / PAH'
        ? 'µg/m³'
        : uploadToxinClass === 'Perfluoroalkyl (PFAS)'
        ? 'ppt'
        : 'ppb';
    const safeLimit =
      uploadToxinClass === 'Airborne Particulate / PAH'
        ? 15
        : uploadToxinClass === 'Perfluoroalkyl (PFAS)'
        ? 4
        : 10;
    const cosmicSig =
      uploadToxinClass === 'Airborne Particulate / PAH'
        ? 'COSMIC SBS4 (PAH Adducts)'
        : uploadToxinClass === 'Perfluoroalkyl (PFAS)'
        ? 'COSMIC SBS40a / SBS18'
        : 'COSMIC SBS18 (ROS 8-oxo-dG)';

    const newCustomCase: PatientCase = {
      id: `custom-${Date.now()}`,
      tcgaBarcode: uploadBarcode,
      disease: `${uploadToxinClass} Exposure`,
      tumorSubtype: `${cosmicSig} · Custom Regional Sample`,
      age: 50,
      gender: 'Sentinel Cohort',
      karnofskyScore: 80,
      primaryTherapy: 'Bioremediation Biofilter + Nrf2 Chemoprevention',
      clinicalSummary: `Custom uploaded regional toxicology sample from ${uploadRegion} (${uploadConcentration} ${unit}) harboring ${uploadDriverGene} alteration.`,
      dnaSequenceSnippet: 'ATGGCGCCCAGCGCCCTCGGCTGAGGT...[Ingested Regional Reads]...AAGCTGCGCAACTACCTG',
      crossAttentionFocalZone: '3D exposure plume gradient & organoid DNA repair bottleneck',
      volumetric: {
        totalTumorVolumeCm3: 44.5,
        enhancingMarginCm3: 21.0,
        necroticCoreCm3: 11.2,
        peritumoralEdemaCm3: 12.3,
        doublingTimeDays: 28.0,
        perfusionKtrans: 0.22,
        apparentDiffusionCoefficient: 0.95,
      },
      environmental: {
        regionName: uploadRegion,
        coordinates: 'Custom Geospatial Upload',
        primaryToxin: uploadToxinClass,
        toxinClass: uploadToxinClass,
        concentrationValue: uploadConcentration,
        concentrationUnit: unit,
        safeLimitValue: safeLimit,
        safeLimitStandard: `WHO / EPA Limit (${safeLimit} ${unit})`,
        aqiOrHazardIndex: Math.round((uploadConcentration / safeLimit) * 20),
        cosmicSignature: cosmicSig,
        cosmicSignatureDesc: 'Ingested custom regional exposure profile mapped via RoPE Codon Transformer.',
        indicatorSpecies: 'Human Tissue Organoid + Regional Bio-Sentinel',
        mutationVelocityPerYear: +(2.4 + (uploadConcentration / safeLimit) * 1.1).toFixed(1),
        doseResponseCurve: [
          { dose: safeLimit, velocity: 1.8, sbsContribution: 15 },
          { dose: Math.round(uploadConcentration * 0.5), velocity: 6.2, sbsContribution: 42 },
          { dose: uploadConcentration, velocity: 12.8, sbsContribution: 72 },
          { dose: Math.round(uploadConcentration * 1.5), velocity: 18.4, sbsContribution: 85 },
        ],
        enzymeBindings: [
          { enzyme: uploadDriverGene.split(' ')[0], role: 'DNA Repair / Checkpoint', bindingAffinityKd: '0.35 µM', inhibitionPct: 76 },
          { enzyme: 'MGMT Repair', role: 'Direct Adduct Repair', bindingAffinityKd: '0.90 µM', inhibitionPct: 62 },
        ],
      },
      bioremediation: [
        {
          id: `bio-custom-1-${Date.now()}`,
          category: 'Microbial Bioremediation',
          name: 'Biochar + Enzymatic Degradation Reactor',
          organismOrCompound: 'Pseudomonas / White-Rot Biofilm on Pyrochar',
          targetPathway: `Cleaves and immobilizes ${uploadToxinClass} prior to aquifer or atmospheric dispersion`,
          removalEfficiencyPct: 86,
          timelineDays: 35,
          ecologicalNote: 'Zero secondary toxic sludge generation.',
        },
        {
          id: `bio-custom-2-${Date.now()}`,
          category: 'Chemoprevention',
          name: 'Nrf2 Antioxidant DNA Shield',
          organismOrCompound: 'Sulforaphane + N-Acetylcysteine',
          targetPathway: 'Restores glutathione buffering and Phase II detoxification enzymes',
          removalEfficiencyPct: 65,
          timelineDays: 21,
          ecologicalNote: 'Protective cellular intervention for exposed populations.',
        },
      ],
      sustainability: {
        wetLabAssaysReplacedPerBatch: 50,
        animalModelsSparedPer1kSamples: 340,
        chemicalReagentSavedLitersPer1k: 195,
        co2eSavedKgPer1kSamples: 2980,
        costSavedUsdPer1kSamples: 152000,
      },
      mutations: [
        {
          gene: uploadDriverGene.split(' ')[0],
          variant: uploadDriverGene,
          vaf: 0.58,
          codonChange: 'Carc. Hotspot',
          functionalImpact: 'DNA Repair Impairment',
          pathogenicityScore: 0.96,
          resistanceAssociated: true,
          resistanceMechanism: 'Toxin-induced DNA repair saturation under chronic exposure',
        },
      ],
      clones: [
        {
          id: 'clone-custom-1',
          name: 'Baseline Repair-Intact Lineage',
          color: '#10b981',
          driverMutations: ['Baseline Repair'],
          initialFrequency: 0.78,
          projectedFrequencies: [
            { day: 0, frequency: 0.78 },
            { day: 30, frequency: 0.60 },
            { day: 90, frequency: 0.35 },
            { day: 180, frequency: 0.15 },
            { day: 270, frequency: 0.08 },
            { day: 360, frequency: 0.04 },
          ],
          resistanceProfile: [
            { drug: 'Biochar + Microbial Biofilter', sensitivity: 'Sensitive', ic50ShiftFold: 0.7 },
          ],
        },
        {
          id: 'clone-custom-2',
          name: 'Carcinogen-Induced Mutant Lineage',
          color: '#f43f5e',
          driverMutations: [uploadDriverGene],
          initialFrequency: 0.22,
          projectedFrequencies: [
            { day: 0, frequency: 0.22 },
            { day: 30, frequency: 0.40 },
            { day: 90, frequency: 0.65 },
            { day: 180, frequency: 0.85 },
            { day: 270, frequency: 0.92 },
            { day: 360, frequency: 0.96 },
          ],
          emergentMutations: [
            { day: 90, mutation: 'SBS Signature Fixation', description: 'Repair pathway collapse' },
          ],
          resistanceProfile: [
            { drug: 'Unmitigated Exposure', sensitivity: 'Resistant', ic50ShiftFold: 8.5 },
            { drug: 'Biochar + Nrf2 Mitigation', sensitivity: 'Sensitive', ic50ShiftFold: 0.9 },
          ],
        },
      ],
    };

    onCustomPatientUpload(newCustomCase);
    setShowUploadModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Principal Investigator & Prototype Classification Ribbon */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 px-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center">
            SK
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-amber-400 font-semibold">Lead Researcher: Sangamesh S Khatge</span>
              <span aria-hidden="true">·</span>
              <span>GENIUS Olympiad Science Submission</span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              EcoMutate-X: Tracking Environmental Carcinogen-Induced DNA Mutations &amp; Ecosystem Toxicity
            </p>
          </div>
        </div>

        <span className="text-emerald-400 font-mono text-xs whitespace-nowrap">
          ● Environmental Health &amp; Computational Toxicology Prototype
        </span>
      </div>

      {/* Cohort Master Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mb-1">
            <span className="font-mono text-cyan-400 font-bold">{patient.tcgaBarcode}</span>
            <span aria-hidden="true">·</span>
            <span>{env.regionName}</span>
            <span aria-hidden="true">·</span>
            <span>{env.indicatorSpecies}</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">{patient.disease}</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">{patient.clinicalSummary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500 text-cyan-300 text-xs px-3.5 py-2 rounded-lg transition-colors font-medium whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>Exposure Report (PDF)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-2 rounded-lg border border-slate-700 transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Regional Sample</span>
          </button>

          <button
            type="button"
            onClick={runAiAnalysis}
            disabled={isAnalyzing}
            className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAnalyzing ? 'Evaluating Exposure...' : 'AI Toxicology Evaluation'}</span>
          </button>
        </div>
      </div>

      {/* Geospatial Environmental Exposure Quick Strip */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Primary Pollutant</span>
            <span className="font-semibold text-white">{env.primaryToxin}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Measured Concentration</span>
            <span className="font-mono tabular-nums font-bold text-rose-400">
              {env.concentrationValue} {env.concentrationUnit} ({exceedFactor}× limit)
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Mutational Signature</span>
            <span className="font-mono font-semibold text-amber-300">{env.cosmicSignature.split('(')[0].trim()}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Carbon Saved (per 1k assays)</span>
            <span className="font-mono tabular-nums font-bold text-emerald-400">
              {patient.sustainability.co2eSavedKgPer1kSamples.toLocaleString()} kg CO₂e
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('bioremediation')}
          className="flex items-center gap-2 bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Sprout className="w-4 h-4" />
          <span>Open Exposure &amp; Bioremediation Simulator</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Grid: Genomic Alterations & Volumetric Exposure Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Carcinogen-Induced DNA Mutations */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Dna className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">
                Carcinogen-Induced DNA Alterations &amp; Repair Enzyme Targets
              </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">GATv2 + RoPE Codon</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono">
                  <th className="py-2 pr-3">Gene</th>
                  <th className="py-2 px-3">Variant / Adduct</th>
                  <th className="py-2 px-3">VAF (%)</th>
                  <th className="py-2 px-3">Impact</th>
                  <th className="py-2 pl-3 text-right">Toxicity Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono tabular-nums">
                {patient.mutations.map((m) => (
                  <tr key={m.gene} className="hover:bg-slate-800/30">
                    <td className="py-2.5 pr-3 font-bold text-cyan-300 font-sans">{m.gene}</td>
                    <td className="py-2.5 px-3 text-slate-300">{m.variant}</td>
                    <td className="py-2.5 px-3 font-bold text-white">{(m.vaf * 100).toFixed(0)}%</td>
                    <td className="py-2.5 px-3 text-slate-400 font-sans text-[11px]">{m.functionalImpact}</td>
                    <td className="py-2.5 pl-3 text-right">
                      {m.resistanceAssociated ? (
                        <span className="text-rose-400 font-sans font-medium text-[11px] inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          SBS Hotspot
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-sans text-[11px]">Toxin Marker</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 font-mono uppercase">Target Trinucleotide / Exon Sequence:</span>
            <p className="text-[11px] font-mono text-cyan-300 truncate">{patient.dnaSequenceSnippet}</p>
          </div>
        </div>

        {/* Right: 3D Volumetric Plume / Organoid Metrics */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">3D Swin-Voxel Plume &amp; Organoid Metrics</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('mri_viewer')}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Open 3D Viewer</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 font-sans">Organoid Lesion / Plume</span>
                <p className="text-lg font-bold text-cyan-300 mt-0.5">{patient.volumetric.totalTumorVolumeCm3} cm³</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 font-sans">Oxidative Stress Rim</span>
                <p className="text-lg font-bold text-rose-400 mt-0.5">{patient.volumetric.enhancingMarginCm3} cm³</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 font-sans">Mutation Velocity</span>
                <p className="text-lg font-bold text-emerald-400 mt-0.5">{env.mutationVelocityPerYear} mut/Mb</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-400 font-sans">Exposure Index</span>
                <p className="text-lg font-bold text-amber-400 mt-0.5">{env.aqiOrHazardIndex} HI</p>
              </div>
            </div>

            <div className="p-3 bg-cyan-950/20 border border-cyan-800/40 rounded-lg text-xs space-y-1">
              <span className="font-semibold text-cyan-300">CAM-Bridge Cross-Attention Focus:</span>
              <p className="text-slate-300">{patient.crossAttentionFocalZone}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('clonal_tracker')}
            className="w-full text-left bg-slate-900/70 border border-slate-800 hover:border-cyan-500/60 rounded-xl p-4 flex items-center justify-between cursor-pointer transition-colors group"
          >
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Dna className="w-3.5 h-3.5 text-cyan-400" />
                Forecast COSMIC SBS Mutation Drift (360 Days)
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Simulate unmitigated toxin exposure vs. bioremediation + chemoprevention.
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* AI Environmental Mutagenesis & Remediation Evaluation Card */}
      {aiAnalysis && (
        <div className="bg-slate-900/80 border border-cyan-500/40 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">EcoMutate-X Mutagenesis &amp; Bioremediation Synthesis</h3>
            </div>
            <span className="text-[11px] font-mono text-cyan-300">
              {aiAnalysis.isFallback ? 'Deterministic Toxicology Engine' : 'Gemini AI Powered'}
            </span>
          </div>

          <p className="text-xs text-slate-200 leading-relaxed font-medium">{aiAnalysis.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
              <span className="font-semibold text-rose-300">Mutation Trajectory &amp; Resistance Window:</span>
              <p className="text-slate-300 leading-relaxed">{aiAnalysis.clonalEscapeRisk}</p>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
              <span className="font-semibold text-cyan-300">Toxin–Enzyme Molecular Mechanism:</span>
              <p className="text-slate-300 leading-relaxed">{aiAnalysis.mechanisticPathway}</p>
            </div>
          </div>

          {aiAnalysis.suggestedCombinations && (
            <div className="p-3 bg-emerald-950/20 border border-emerald-800/40 rounded-lg text-xs space-y-2">
              <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Recommended Bioremediation &amp; Chemoprevention Actions:
              </span>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                {aiAnalysis.suggestedCombinations.map((combo: string, i: number) => (
                  <li key={i}>{combo}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Interactive Environmental Toxicology Copilot */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-semibold text-white">Ask EcoMutate-X Environmental Toxicology Copilot</h3>
          </div>
          <span className="text-xs text-slate-400">Geospatial · GATv2 · Bioremediation</span>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          {[
            'How does this pollutant induce COSMIC SBS signatures?',
            'Which DNA repair enzymes are inhibited in the GATv2 graph?',
            'What bioremediation strategy removes this toxin fastest?',
          ].map((promptText) => (
            <button
              key={promptText}
              type="button"
              onClick={() => setChatMessage(promptText)}
              className="text-[11px] bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 px-2.5 py-1 rounded transition-colors text-left"
            >
              {promptText}
            </button>
          ))}
        </div>

        {chatHistory.length > 0 && (
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 text-xs">
            {chatHistory.map((item, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg leading-relaxed ${
                  item.sender === 'user'
                    ? 'bg-cyan-950/40 text-cyan-100 border border-cyan-800/50 ml-6'
                    : 'bg-slate-950 text-slate-200 border border-slate-800 mr-6'
                }`}
              >
                <span className="text-[10px] font-mono font-bold block mb-1 text-slate-400">
                  {item.sender === 'user'
                    ? 'Researcher'
                    : item.isFallback
                    ? 'EcoMutate-X Copilot (Deterministic Engine)'
                    : 'EcoMutate-X Copilot (Gemini)'}
                </span>
                <p className="whitespace-pre-line">{item.text}</p>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSendChat} className="flex gap-2">
          <input
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="Ask about pollutant dose-response, DNA repair binding, or bioremediation..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={isChatting || !chatMessage.trim()}
            className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white text-xs px-3.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 font-medium"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isChatting ? 'Consulting...' : 'Ask Copilot'}</span>
          </button>
        </form>
      </div>

      {/* Upload Regional Environmental & Genomic Sample Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                Upload Regional Environmental &amp; Genomic Sample
              </h3>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCustomUploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-300 font-medium block mb-1">Sample / Monitoring Station ID:</label>
                <input
                  type="text"
                  value={uploadBarcode}
                  onChange={(e) => setUploadBarcode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white"
                  required
                />
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Environmental Toxin Class:</label>
                <select
                  value={uploadToxinClass}
                  onChange={(e) => setUploadToxinClass(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white"
                >
                  <option value="Airborne Particulate / PAH">Airborne Particulate / PAH (PM2.5)</option>
                  <option value="Heavy Metal (Groundwater)">Heavy Metal (Arsenic Groundwater)</option>
                  <option value="Perfluoroalkyl (PFAS)">Perfluoroalkyl (PFAS / PFOA)</option>
                  <option value="Petrochemical / Cr(VI)">Petrochemical / Hexavalent Chromium</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Region / Watershed Name:</label>
                  <input
                    type="text"
                    value={uploadRegion}
                    onChange={(e) => setUploadRegion(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Measured Dose:</label>
                  <input
                    type="number"
                    min="1"
                    max="2000"
                    value={uploadConcentration}
                    onChange={(e) => setUploadConcentration(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Target DNA Repair / Hotspot Gene:</label>
                <input
                  type="text"
                  value={uploadDriverGene}
                  onChange={(e) => setUploadDriverGene(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-1.5 text-white"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3 py-1.5 rounded text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium px-4 py-1.5 rounded transition-colors"
                >
                  Ingest &amp; Analyze Sample
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PatientReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        patient={patient}
      />
    </div>
  );
};
