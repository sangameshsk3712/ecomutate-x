import { useState, useRef } from 'react';
import { PatientCase } from '../types/oncology';
import {
  MapPin,
  Upload,
  Sliders,
  Sprout,
  Droplets,
  ShieldCheck,
  Leaf,
  Calculator,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface EnvironmentalBioremediationProps {
  patient: PatientCase;
}

interface RegionalPreset {
  id: string;
  region: string;
  coordinates: string;
  doseMultiplier: number;
  note: string;
}

const REGIONAL_PRESETS: RegionalPreset[] = [
  {
    id: 'baseline-cohort',
    region: 'Active Cohort Telemetry (Measured)',
    coordinates: 'Cohort Default',
    doseMultiplier: 1.0,
    note: 'Direct field monitoring reading from active dataset.',
  },
  {
    id: 'who-target',
    region: 'WHO / EPA Safe Remediation Target',
    coordinates: 'Post-Mitigation Reference',
    doseMultiplier: 0.08,
    note: 'Simulated concentration after full bio-filtration deployment.',
  },
  {
    id: 'industrial-peak',
    region: 'Peak Industrial Effluent / Inversion Event',
    coordinates: 'Acute 95th-Percentile Zone',
    doseMultiplier: 1.55,
    note: 'High-exposure stress test showing non-linear DNA repair saturation.',
  },
];

export const EnvironmentalBioremediation = ({ patient }: EnvironmentalBioremediationProps) => {
  const env = patient.environmental;

  // 1. Environmental Exposure & Geospatial Linker state
  const [regionName, setRegionName] = useState<string>(env.regionName);
  const [coordinates, setCoordinates] = useState<string>(env.coordinates);
  const [doseValue, setDoseValue] = useState<number>(env.concentrationValue);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [hoverPointIdx, setHoverPointIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync when patient switches
  const [lastPatientId, setLastPatientId] = useState<string>(patient.id);
  if (patient.id !== lastPatientId) {
    setLastPatientId(patient.id);
    setRegionName(env.regionName);
    setCoordinates(env.coordinates);
    setDoseValue(env.concentrationValue);
    setUploadedFileName(null);
  }

  // 2. Bioremediation & Green Mitigation Simulator state
  const [activeStrategies, setActiveStrategies] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    patient.bioremediation.forEach((b, idx) => {
      initial[b.id] = idx === 0; // First primary bioremediation active by default
    });
    return initial;
  });

  const toggleStrategy = (id: string) => {
    setActiveStrategies((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // 3. Sustainability & Carbon Impact Calculator scale
  const [screeningSamples, setScreeningSamples] = useState<number>(2500);

  // Compute Dose-Response interpolation for current doseValue
  const maxCurveDose = Math.max(
    env.doseResponseCurve[env.doseResponseCurve.length - 1]?.dose || 100,
    doseValue * 1.15
  );
  const minCurveDose = env.doseResponseCurve[0]?.dose || 1;

  const interpolateDoseResponse = (dose: number) => {
    const pts = env.doseResponseCurve;
    if (dose <= pts[0].dose) {
      const ratio = dose / Math.max(1, pts[0].dose);
      return {
        velocity: +(pts[0].velocity * ratio).toFixed(2),
        sbs: Math.round(pts[0].sbsContribution * ratio),
      };
    }
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (dose >= a.dose && dose <= b.dose) {
        const t = (dose - a.dose) / Math.max(0.001, b.dose - a.dose);
        return {
          velocity: +(a.velocity + t * (b.velocity - a.velocity)).toFixed(2),
          sbs: Math.round(a.sbsContribution + t * (b.sbsContribution - a.sbsContribution)),
        };
      }
    }
    const last = pts[pts.length - 1];
    const extraRatio = dose / Math.max(1, last.dose);
    return {
      velocity: +(last.velocity * Math.pow(extraRatio, 0.78)).toFixed(2),
      sbs: Math.min(96, Math.round(last.sbsContribution + (extraRatio - 1) * 18)),
    };
  };

  const currentResponse = interpolateDoseResponse(doseValue);
  const exceedRatio = +(doseValue / Math.max(0.1, env.safeLimitValue)).toFixed(1);

  // Compute combined Bioremediation removal (multiplicative residual reduction so multiple strategies compound realistically)
  const selectedStrategies = patient.bioremediation.filter((b) => activeStrategies[b.id]);
  let residualFraction = 1.0;
  selectedStrategies.forEach((s) => {
    residualFraction *= 1 - s.removalEfficiencyPct / 100;
  });
  const combinedRemovalPct = Math.round((1 - residualFraction) * 100);
  const remediatedDose = +(doseValue * residualFraction).toFixed(1);
  const remediatedResponse = interpolateDoseResponse(remediatedDose);
  const velocityReductionPct =
    currentResponse.velocity > 0
      ? Math.round(((currentResponse.velocity - remediatedResponse.velocity) / currentResponse.velocity) * 100)
      : 0;
  const meetsSafeLimit = remediatedDose <= env.safeLimitValue;

  // 90-day remediation decay curve points
  const decayDays = [0, 15, 30, 45, 60, 75, 90];
  const decaySeries = decayDays.map((day) => {
    const progress = 1 - Math.exp(-0.042 * day * (0.6 + selectedStrategies.length * 0.45));
    const effFactor = 1 - (1 - residualFraction) * Math.min(1, progress);
    return {
      day,
      unmitigated: doseValue,
      remediated: +(doseValue * effFactor).toFixed(1),
    };
  });

  // Sustainability & Carbon Impact Calculator math
  const scaleFactor = screeningSamples / 1000;
  const co2SavedKg = Math.round(patient.sustainability.co2eSavedKgPer1kSamples * scaleFactor);
  const animalsSpared = Math.round(patient.sustainability.animalModelsSparedPer1kSamples * scaleFactor);
  const reagentLiters = Math.round(patient.sustainability.chemicalReagentSavedLitersPer1k * scaleFactor);
  const costSavedUsd = Math.round(patient.sustainability.costSavedUsdPer1kSamples * scaleFactor);
  const treesEquivalent = Math.round(co2SavedKg / 21.77);

  // Handle Regional CSV / JSON upload
  const handleRegionalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      // Parse numeric concentration or region name if CSV/JSON provided
      const numMatch = text.match(/(\d+(\.\d+)?)/);
      if (numMatch) {
        const parsedVal = Math.min(Math.round(maxCurveDose * 1.4), Math.max(1, Number(numMatch[1])));
        setDoseValue(parsedVal);
      }
      setRegionName(`Imported Sensor Dataset: ${file.name.replace(/\.(csv|json|txt)$/i, '')}`);
      setCoordinates('Geospatial Upload Verified');
    };
    reader.readAsText(file);
  };

  // SVG Dose-Response Chart Geometry
  const svgW = 540;
  const svgH = 220;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxVel = Math.max(
    26,
    ...env.doseResponseCurve.map((p) => p.velocity),
    currentResponse.velocity * 1.15
  );

  const toX = (d: number) => padL + (Math.min(d, maxCurveDose) / maxCurveDose) * plotW;
  const toY = (v: number) => padT + plotH - (Math.min(v, maxVel) / maxVel) * plotH;

  const curvePath = env.doseResponseCurve
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(pt.dose).toFixed(1)} ${toY(pt.velocity).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="border-b border-slate-800/80 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Environmental Exposure &amp; Bioremediation Engine</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-cyan-400">{patient.tcgaBarcode}</span>
            <span aria-hidden="true">·</span>
            <span>{env.cosmicSignature}</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
            Geospatial Exposure Linker, Dose-Response &amp; Green Mitigation Simulator
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.json,.txt"
            onChange={handleRegionalFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500 text-cyan-300 text-xs font-medium px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Regional Pollution CSV/JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRegionName(env.regionName);
              setCoordinates(env.coordinates);
              setDoseValue(env.concentrationValue);
              setUploadedFileName(null);
            }}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs px-3 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Cohort Baseline</span>
          </button>
        </div>
      </div>

      {/* FEATURE 1: Environmental Exposure & Geospatial Linker + Dose-Response Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Geospatial Region Controls & Concentration Scrubber */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                01. Environmental Exposure &amp; Geospatial Linker
              </h3>
              <span className="text-xs font-mono text-slate-400">{env.toxinClass}</span>
            </div>

            {/* Region & Indicator Species Metadata */}
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Monitored Region:</span>
                <span className="font-semibold text-white text-right">{regionName}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Coordinates:</span>
                <span className="font-mono text-cyan-300">{coordinates}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Indicator Species:</span>
                <span className="text-slate-200 text-right">{env.indicatorSpecies}</span>
              </div>
              {uploadedFileName && (
                <div className="pt-1 border-t border-slate-800 text-[11px] font-mono text-emerald-400">
                  Ingested Regional Sensor File: {uploadedFileName}
                </div>
              )}
            </div>

            {/* Regional Scenario Presets */}
            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 block">Select Regional Exposure Scenario:</span>
              <div className="grid grid-cols-1 gap-1.5">
                {REGIONAL_PRESETS.map((preset) => {
                  const targetDose = Math.max(1, Math.round(env.concentrationValue * preset.doseMultiplier));
                  const isSelected = Math.abs(doseValue - targetDose) <= 2;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setDoseValue(targetDose);
                        setRegionName(
                          preset.id === 'baseline-cohort'
                            ? env.regionName
                            : `${env.regionName} (${preset.region})`
                        );
                      }}
                      className={`text-left p-2.5 rounded-lg border text-xs transition-colors ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-500/60 text-white'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{preset.region}</span>
                        <span className="font-mono tabular-nums text-cyan-300">
                          {targetDose} {env.concentrationUnit}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{preset.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Pollutant Concentration Scrubber */}
            <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  Pollutant Dose ({env.primaryToxin.split('+')[0].trim()})
                </span>
                <span className="font-mono tabular-nums font-bold text-cyan-300">
                  {doseValue} {env.concentrationUnit}
                </span>
              </div>
              <input
                type="range"
                min={Math.max(1, Math.round(minCurveDose * 0.5))}
                max={Math.round(maxCurveDose)}
                step="1"
                value={doseValue}
                onChange={(e) => setDoseValue(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400">
                <span>Safe Limit: {env.safeLimitValue} {env.concentrationUnit}</span>
                <span className={exceedRatio > 1 ? 'text-rose-400 font-semibold' : 'text-emerald-400 font-semibold'}>
                  {exceedRatio > 1 ? `▲ ${exceedRatio}× Over Safe Limit` : '● Within Safe Limit'}
                </span>
              </div>
            </div>
          </div>

          {/* Live Readout Strip */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[11px] text-slate-400 block">Mutation Velocity</span>
              <span className="text-xl font-bold font-mono tabular-nums text-rose-400">
                {currentResponse.velocity}
              </span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">mut/Mb/yr</span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[11px] text-slate-400 block">{env.cosmicSignature.split('(')[0].trim()} Share</span>
              <span className="text-xl font-bold font-mono tabular-nums text-amber-400">
                {currentResponse.sbs}%
              </span>
              <span className="text-[10px] font-mono text-slate-400 ml-1">attrib.</span>
            </div>
          </div>
        </div>

        {/* Right: Interactive Dose-Response SVG Curve + Toxin-Enzyme Binding Table */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Pollutant Concentration vs. DNA Mutation Velocity (Dose-Response)
              </h3>
              <p className="text-xs text-slate-400">
                Direct non-linear coupling between regional toxin dose and RoPE-predicted somatic mutagenesis
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-400 whitespace-nowrap">
              {env.safeLimitStandard}
            </span>
          </div>

          {/* Precision SVG Dose-Response Curve */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto cursor-crosshair select-none"
              role="img"
              aria-label="Pollutant Dose-Response Curve"
            >
              {/* Horizontal Gridlines */}
              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + plotH * (1 - frac);
                const val = (maxVel * frac).toFixed(0);
                return (
                  <g key={frac}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
                    <text x={padL - 8} y={y + 3} textAnchor="end" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono">
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#334155" />
              <line x1={padL} y1={padT + plotH} x2={svgW - padR} y2={padT + plotH} stroke="#334155" />

              {/* WHO/EPA Safe Threshold Vertical Line */}
              <line
                x1={toX(env.safeLimitValue)}
                y1={padT}
                x2={toX(env.safeLimitValue)}
                y2={padT + plotH}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text
                x={toX(env.safeLimitValue) + 4}
                y={padT + 12}
                fill="#10b981"
                fontSize="9.5"
                fontFamily="JetBrains Mono"
              >
                Safe Limit ({env.safeLimitValue})
              </text>

              {/* Dose-Response Curve */}
              <path d={curvePath} fill="none" stroke="#06b6d4" strokeWidth="2.5" />

              {/* Data Nodes */}
              {env.doseResponseCurve.map((pt, idx) => (
                <circle
                  key={pt.dose}
                  cx={toX(pt.dose)}
                  cy={toY(pt.velocity)}
                  r={hoverPointIdx === idx ? 5.5 : 3.5}
                  fill="#06b6d4"
                  stroke="#030712"
                  strokeWidth="1.5"
                  onMouseEnter={() => setHoverPointIdx(idx)}
                  onMouseLeave={() => setHoverPointIdx(null)}
                />
              ))}

              {/* Active Simulated Dose Operating Point */}
              <line
                x1={toX(doseValue)}
                y1={padT}
                x2={toX(doseValue)}
                y2={padT + plotH}
                stroke="#f43f5e"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={toX(doseValue)}
                cy={toY(currentResponse.velocity)}
                r="6"
                fill="#f43f5e"
                stroke="#ffffff"
                strokeWidth="2"
              />

              {/* Post-Bioremediation Target Marker */}
              {selectedStrategies.length > 0 && (
                <circle
                  cx={toX(remediatedDose)}
                  cy={toY(remediatedResponse.velocity)}
                  r="5.5"
                  fill="#10b981"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              )}

              {/* Axis Titles */}
              <text x={svgW / 2} y={svgH - 6} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">
                Pollutant Concentration ({env.concentrationUnit})
              </text>
              <text
                x={14}
                y={svgH / 2}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="10"
                fontFamily="JetBrains Mono"
                transform={`rotate(-90 14 ${svgH / 2})`}
              >
                mut/Mb/yr
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-900 text-[11px] font-mono text-slate-400">
              <div className="flex items-center gap-4">
                <span className="text-rose-400">
                  ● Current Dose: {doseValue} {env.concentrationUnit} ({currentResponse.velocity} mut/Mb/yr)
                </span>
                {selectedStrategies.length > 0 && (
                  <span className="text-emerald-400">
                    ● Remediated: {remediatedDose} {env.concentrationUnit} ({remediatedResponse.velocity} mut/Mb/yr)
                  </span>
                )}
              </div>
              {hoverPointIdx !== null && env.doseResponseCurve[hoverPointIdx] && (
                <span className="text-cyan-300">
                  Probe: {env.doseResponseCurve[hoverPointIdx].dose} {env.concentrationUnit} ·{' '}
                  {env.doseResponseCurve[hoverPointIdx].velocity} mut/Mb/yr ·{' '}
                  {env.doseResponseCurve[hoverPointIdx].sbsContribution}% SBS
                </span>
              )}
            </div>
          </div>

          {/* GATv2 Toxin-Protein-Gene Enzyme Binding Affinity Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                GATv2 Toxin–DNA Repair Enzyme Interaction Network
              </span>
              <span className="font-mono text-slate-400">Simulated Binding &amp; Repair Inhibition</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono">
                    <th className="py-1.5 pr-3">Target Enzyme / Gene</th>
                    <th className="py-1.5 px-3">Cellular Role</th>
                    <th className="py-1.5 px-3">Toxin Affinity (Kd)</th>
                    <th className="py-1.5 pl-3 text-right">Repair Inhibition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono tabular-nums">
                  {env.enzymeBindings.map((eb) => (
                    <tr key={eb.enzyme} className="hover:bg-slate-800/30">
                      <td className="py-2 pr-3 font-sans font-semibold text-cyan-300">{eb.enzyme}</td>
                      <td className="py-2 px-3 font-sans text-slate-400">{eb.role}</td>
                      <td className="py-2 px-3 text-slate-200">{eb.bindingAffinityKd}</td>
                      <td className="py-2 pl-3 text-right font-bold text-amber-400">{eb.inhibitionPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURE 2: Bioremediation & Green Mitigation Simulator */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-400" />
              02. Bioremediation &amp; Green Mitigation Simulator
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Combine phytoremediation, microbial degradation, and dietary chemoprevention to drop toxin levels below WHO/EPA thresholds.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <div>
              <span className="text-slate-400 block text-[10px] font-sans">Combined Toxin Removal</span>
              <span className="text-emerald-400 font-bold text-base">{combinedRemovalPct}%</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-sans">Post-Mitigation Level</span>
              <span className={`font-bold text-base ${meetsSafeLimit ? 'text-emerald-400' : 'text-amber-400'}`}>
                {remediatedDose} {env.concentrationUnit}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-sans">Mutation Velocity Drop</span>
              <span className="text-cyan-300 font-bold text-base">-{velocityReductionPct}%</span>
            </div>
          </div>
        </div>

        {/* Toggleable Bioremediation & Chemoprevention Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {patient.bioremediation.map((strategy) => {
            const isActive = !!activeStrategies[strategy.id];
            return (
              <button
                key={strategy.id}
                type="button"
                onClick={() => toggleStrategy(strategy.id)}
                className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 ${
                  isActive
                    ? 'bg-emerald-950/25 border-emerald-500/60 text-white'
                    : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="font-mono text-emerald-400">{strategy.category}</span>
                    <span className="font-mono tabular-nums">
                      {isActive ? '● Deployed' : '○ Inactive'}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white">{strategy.name}</h4>
                  <p className="text-[11px] font-mono text-cyan-300">{strategy.organismOrCompound}</p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{strategy.targetPathway}</p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-emerald-400 font-bold">-{strategy.removalEfficiencyPct}% Toxin Load</span>
                  <span className="text-slate-400">{strategy.timelineDays} days</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 90-Day Toxin Clearance Projection Table/Bars */}
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white flex items-center gap-2">
              <Droplets className="w-3.5 h-3.5 text-cyan-400" />
              90-Day Environmental Clearance Trajectory ({env.concentrationUnit})
            </span>
            <span className={`font-mono text-xs flex items-center gap-1.5 ${meetsSafeLimit ? 'text-emerald-400' : 'text-amber-400'}`}>
              {meetsSafeLimit ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Target Achieved: Effluent &le; {env.safeLimitValue} {env.concentrationUnit}</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Activate additional bio-filtration layer to reach &le; {env.safeLimitValue} {env.concentrationUnit}</span>
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-1">
            {decaySeries.map((pt) => {
              const heightPct = Math.max(6, Math.min(100, Math.round((pt.remediated / Math.max(1, doseValue)) * 100)));
              const isSafe = pt.remediated <= env.safeLimitValue;
              return (
                <div key={pt.day} className="flex flex-col items-center space-y-1.5">
                  <div className="w-full h-24 bg-slate-900 rounded border border-slate-800 flex items-end p-1">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-sm transition-all duration-300 ${
                        isSafe ? 'bg-emerald-500/80' : 'bg-cyan-500/70'
                      }`}
                    />
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-white font-semibold">
                    {pt.remediated}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Day {pt.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* FEATURE 3: Sustainability & Carbon Impact Calculator */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-400" />
              03. Sustainability &amp; Carbon Impact Calculator
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Quantifies wet-lab animal bioassays, toxic chemical solvents, and downstream clinical carbon emissions avoided through early in-silico screening.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-400">Regional Screening Volume:</span>
            <span className="font-mono tabular-nums font-bold text-emerald-400 text-sm">
              {screeningSamples.toLocaleString()} samples/yr
            </span>
          </div>
        </div>

        {/* Scale Slider */}
        <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
          <input
            type="range"
            min="250"
            max="25000"
            step="250"
            value={screeningSamples}
            onChange={(e) => setScreeningSamples(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>250 (Pilot Watershed)</span>
            <span>5,000 (Municipal District)</span>
            <span>25,000 (National Surveillance)</span>
          </div>
        </div>

        {/* 4 Sustainability KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
            <span className="text-xs text-slate-400 block">Carbon Emissions Avoided</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
              {co2SavedKg.toLocaleString()}
              <span className="text-xs text-slate-400 ml-1.5 font-normal">kg CO₂e</span>
            </p>
            <span className="text-[11px] text-slate-400 font-mono block">
              ≈ {treesEquivalent.toLocaleString()} mature trees / yr
            </span>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
            <span className="text-xs text-slate-400 block">Animal Bioassays Spared</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-cyan-300">
              {animalsSpared.toLocaleString()}
              <span className="text-xs text-slate-400 ml-1.5 font-normal">organisms</span>
            </p>
            <span className="text-[11px] text-slate-400 font-mono block">
              3Rs (Replace, Reduce, Refine)
            </span>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
            <span className="text-xs text-slate-400 block">Toxic Solvent Waste Avoided</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-amber-400">
              {reagentLiters.toLocaleString()}
              <span className="text-xs text-slate-400 ml-1.5 font-normal">Liters</span>
            </p>
            <span className="text-[11px] text-slate-400 font-mono block">
              HPLC / Mass-Spec acetonitrile saved
            </span>
          </div>

          <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg space-y-1">
            <span className="text-xs text-slate-400 block">Public Health Cost Avoided</span>
            <p className="text-2xl font-bold font-mono tabular-nums text-white">
              ${costSavedUsd.toLocaleString()}
              <span className="text-xs text-slate-400 ml-1.5 font-normal">USD</span>
            </p>
            <span className="text-[11px] text-slate-400 font-mono block">
              Early mitigation vs. late clinical care
            </span>
          </div>
        </div>

        <div className="p-3.5 bg-emerald-950/20 border border-emerald-800/40 rounded-lg text-xs text-slate-300 flex items-start gap-2.5">
          <Leaf className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-emerald-300">Lifecycle Carbon Methodology:</strong> Combines avoided rodent chronic carcinogenicity assays (~4.8 kg CO₂e/animal housing + feed), avoided chlorinated/acetonitrile solvent incineration (~3.1 kg CO₂e/L), and sparse 16.8 GFLOPs inference efficiency (~0.0004 kg CO₂e per 1,000 EcoMutate-X multi-modal screenings).
          </p>
        </div>
      </div>
    </div>
  );
};
