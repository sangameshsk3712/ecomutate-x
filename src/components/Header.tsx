import { useState, useRef, useEffect } from 'react';
import {
  Dna,
  Brain,
  Network,
  Activity,
  BarChart3,
  Binary,
  Download,
  Award,
  Sparkles,
  Lock,
  Github,
  FileText,
  Sprout,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { PatientCase } from '../types/oncology';

export type ActiveTab =
  | 'workstation'
  | 'bioremediation'
  | 'mri_viewer'
  | 'architecture'
  | 'clonal_tracker'
  | 'benchmark'
  | 'pipeline'
  | 'federated_learning'
  | 'code_colab'
  | 'isef_defense';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedPatient: PatientCase;
  setSelectedPatientId: (id: string) => void;
  patientCases: PatientCase[];
  onOpenVerification?: () => void;
  onOpenGitHubPublish?: () => void;
  onStartTour?: () => void;
  onOpenReport?: () => void;
}

export const Header = ({
  activeTab,
  setActiveTab,
  selectedPatient,
  setSelectedPatientId,
  patientCases,
  onOpenVerification,
  onOpenGitHubPublish,
  onStartTour,
  onOpenReport,
}: HeaderProps) => {
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { id: 'workstation', label: 'Case Workstation', icon: Brain },
    { id: 'bioremediation', label: 'Exposure & Bioremediation', icon: Sprout },
    { id: 'mri_viewer', label: '3D Plume & Organoid', icon: Activity },
    { id: 'architecture', label: 'Architecture', icon: Network },
    { id: 'clonal_tracker', label: 'SBS Mutation Tracker', icon: Dna },
    { id: 'benchmark', label: 'Benchmarks', icon: BarChart3 },
    { id: 'pipeline', label: 'Pipeline', icon: Binary },
    { id: 'federated_learning', label: 'Federated Mesh', icon: Lock },
    { id: 'code_colab', label: 'PyTorch / Colab', icon: Download },
    { id: 'isef_defense', label: 'GENIUS Deck', icon: Award },
  ] as const;

  return (
    <header className="border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md sticky top-0 z-50">
      {/* Top Bar engineered to fit cleanly on 1366x768 without right-edge clipping */}
      <div className="max-w-[1340px] mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Zone 1: Clean Brand Mark */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
            <Network className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white whitespace-nowrap">
                EcoMutate-X
              </h1>
              <span className="hidden xl:inline text-xs text-slate-400 whitespace-nowrap">
                · Environmental Carcinogenesis AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate max-w-[320px] hidden sm:block">
              3D Swin-Voxel + GATv2 Toxin Graph + RoPE Codon Transformer
            </p>
          </div>
        </div>

        {/* Zone 2 & 3: Compact Cohort Switcher + Action Controls (Zero clipping at 1366px) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap hidden md:inline">
              Cohort:
            </span>
            <select
              value={selectedPatient.id}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              aria-label="Select Environmental Cohort"
              className="bg-transparent text-xs text-cyan-300 font-medium focus:outline-none cursor-pointer max-w-[175px] xl:max-w-[235px] truncate"
            >
              {patientCases.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                  {c.tcgaBarcode} · {c.environmental.primaryToxin.split('+')[0].trim()}
                </option>
              ))}
            </select>
          </div>

          {onStartTour && (
            <button
              type="button"
              onClick={onStartTour}
              className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Judge Tour</span>
            </button>
          )}

          {onOpenReport && (
            <button
              type="button"
              onClick={onOpenReport}
              className="hidden sm:flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500 text-cyan-300 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              title="Generate Printable Environmental Mutagenesis Dossier (PDF)"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span>Report (PDF)</span>
            </button>
          )}

          {/* Overflow Export & Audit Menu so header never clips on 1366x768 */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setToolsOpen((v) => !v)}
              className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Export &amp; Audit</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {toolsOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 z-50 text-xs">
                {onOpenVerification && (
                  <button
                    type="button"
                    onClick={() => {
                      setToolsOpen(false);
                      onOpenVerification();
                    }}
                    className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Architecture Audit Checklist</span>
                  </button>
                )}
                {onOpenGitHubPublish && (
                  <button
                    type="button"
                    onClick={() => {
                      setToolsOpen(false);
                      onOpenGitHubPublish();
                    }}
                    className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Github className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Publish to GitHub</span>
                  </button>
                )}
                <a
                  href="/api/download-zip"
                  download="ecomutate-x-project.zip"
                  onClick={() => setToolsOpen(false)}
                  className="w-full px-3.5 py-2 text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Download Source (.zip)</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Primary Tab Navigation */}
      <nav
        aria-label="Primary Workspace Sections"
        className="max-w-[1340px] mx-auto px-4 flex overflow-x-auto no-scrollbar gap-1 border-t border-slate-800/60"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                isActive
                  ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
