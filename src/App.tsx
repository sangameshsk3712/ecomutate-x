/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { PATIENT_CASES } from './data/clinicalDatasets';
import { PatientCase } from './types/oncology';
import { Header, ActiveTab } from './components/Header';
import { Workstation } from './components/Workstation';
import { EnvironmentalBioremediation } from './components/EnvironmentalBioremediation';
import { MRIViewer } from './components/MRIViewer';
import { ArchitectureGraph } from './components/ArchitectureGraph';
import { ClonalEvolutionTracker } from './components/ClonalEvolutionTracker';
import { SOTABenchmark } from './components/SOTABenchmark';
import { PipelineSandbox } from './components/PipelineSandbox';
import { FederatedNodeView } from './components/FederatedNodeView';
import { ColabExporter } from './components/ColabExporter';
import { ISEFDeck } from './components/ISEFDeck';
import { BlueprintVerificationModal } from './components/BlueprintVerificationModal';
import { GitHubPublishModal } from './components/GitHubPublishModal';
import { GuidedJudgeTour } from './components/GuidedJudgeTour';
import { PatientReportModal } from './components/PatientReportModal';

export default function App() {
  const [patientCases, setPatientCases] = useState<PatientCase[]>(PATIENT_CASES);
  const [selectedPatientId, setSelectedPatientId] = useState<string>(PATIENT_CASES[0].id);
  const [activeTab, setActiveTab] = useState<ActiveTab>('workstation');
  const [isVerificationOpen, setIsVerificationOpen] = useState<boolean>(false);
  const [isGitHubOpen, setIsGitHubOpen] = useState<boolean>(false);
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  const selectedPatient = patientCases.find((p) => p.id === selectedPatientId) || patientCases[0];

  const handleCustomPatientUpload = (customCase: PatientCase) => {
    setPatientCases((prev) => [customCase, ...prev]);
    setSelectedPatientId(customCase.id);
    setActiveTab('workstation');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col bg-grid-subtle">
      {/* Header and Global Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedPatient={selectedPatient}
        setSelectedPatientId={setSelectedPatientId}
        patientCases={patientCases}
        onOpenVerification={() => setIsVerificationOpen(true)}
        onOpenGitHubPublish={() => setIsGitHubOpen(true)}
        onStartTour={() => {
          setTourStepIndex(0);
          setActiveTab('workstation');
          setIsTourOpen(true);
        }}
        onOpenReport={() => setIsReportOpen(true)}
      />

      {/* Guided Judge Tour Walkthrough */}
      <GuidedJudgeTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentStepIndex={tourStepIndex}
        setCurrentStepIndex={setTourStepIndex}
      />

      {/* Environmental Exposure & Mutagenesis Report Modal */}
      <PatientReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        patient={selectedPatient}
      />

      {/* Architecture Verification Modal */}
      <BlueprintVerificationModal
        isOpen={isVerificationOpen}
        onClose={() => setIsVerificationOpen(false)}
        setActiveTab={setActiveTab}
      />

      {/* GitHub 1-Click Publishing Modal */}
      <GitHubPublishModal
        isOpen={isGitHubOpen}
        onClose={() => setIsGitHubOpen(false)}
      />

      {/* Main Scientific Canvas */}
      <main className="flex-1 max-w-[1340px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'workstation' && (
          <Workstation
            patient={selectedPatient}
            setActiveTab={setActiveTab}
            onCustomPatientUpload={handleCustomPatientUpload}
          />
        )}

        {activeTab === 'bioremediation' && (
          <EnvironmentalBioremediation patient={selectedPatient} />
        )}

        {activeTab === 'mri_viewer' && (
          <MRIViewer patient={selectedPatient} />
        )}

        {activeTab === 'architecture' && (
          <ArchitectureGraph />
        )}

        {activeTab === 'clonal_tracker' && (
          <ClonalEvolutionTracker patient={selectedPatient} />
        )}

        {activeTab === 'benchmark' && (
          <SOTABenchmark />
        )}

        {activeTab === 'pipeline' && (
          <PipelineSandbox />
        )}

        {activeTab === 'federated_learning' && (
          <FederatedNodeView />
        )}

        {activeTab === 'code_colab' && (
          <ColabExporter />
        )}

        {activeTab === 'isef_defense' && (
          <ISEFDeck />
        )}
      </main>

      {/* Domain-Native Academic / Environmental Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-4 text-xs text-slate-500">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-300 font-medium">EcoMutate-X</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-300 font-medium">Lead Researcher: Sangamesh S Khatge</span>
            <span aria-hidden="true">·</span>
            <span>Environmental Carcinogenesis &amp; Ecosystem Toxicity</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span>Open Source PyTorch 2.4</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-emerald-400">Environmental Health &amp; Computational Toxicology Prototype</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
