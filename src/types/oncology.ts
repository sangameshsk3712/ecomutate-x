export type DiseaseType = string;

export type AnatomicalPlane = 'axial' | 'sagittal' | 'coronal';
export type ScanSequence = 'T1-CE' | 'T2-FLAIR' | 'T1-Pre' | 'ADC-Diffusion';

export interface SomaticMutation {
  gene: string;
  variant: string;
  vaf: number; // Variant Allele Frequency (0 to 1)
  codonChange: string;
  functionalImpact: 'Activating Oncogene' | 'Loss of Function' | 'Dominant Negative' | 'DNA Repair Impairment' | 'Structural Inversion';
  pathogenicityScore: number; // 0 to 1
  resistanceAssociated: boolean;
  resistanceMechanism?: string;
}

export interface ClonalSubpopulation {
  id: string;
  name: string;
  color: string;
  driverMutations: string[];
  initialFrequency: number;
  projectedFrequencies: {
    day: number;
    frequency: number;
    ciLower?: number; // 95% Bayesian Confidence Interval lower bound
    ciUpper?: number; // 95% Bayesian Confidence Interval upper bound
    stdDev?: number;  // Monte Carlo Dropout standard deviation
  }[];
  resistanceProfile: {
    drug: string;
    sensitivity: 'Sensitive' | 'Partial Response' | 'Resistant';
    ic50ShiftFold: number;
    ic50CiLower?: number;
    ic50CiUpper?: number;
  }[];
  emergentMutations?: { day: number; mutation: string; description: string }[];
}

export interface CustomDicomUpload {
  fileName: string;
  fileSizeMb: number;
  format: 'DICOM (.dcm)' | 'NIfTI (.nii / .nii.gz)' | 'GeoTIFF / Satellite Plume' | 'Synthetic Voxel Array';
  dimensions: string; // e.g. "256 x 256 x 64"
  sliceCount: number;
  hounsfieldRange: string;
  sliceThicknessMm: number;
  uploadTimestamp: string;
  anonymizedPatientHash: string;
  parsedVoxelTensorShape: string;
}

export interface VolumetricMetrics {
  totalTumorVolumeCm3: number;
  enhancingMarginCm3: number;
  necroticCoreCm3: number;
  peritumoralEdemaCm3: number;
  doublingTimeDays: number;
  perfusionKtrans: number;
  apparentDiffusionCoefficient: number;
}

export interface DoseResponsePoint {
  dose: number;
  velocity: number; // mutations per Mb per year
  sbsContribution: number; // % attributable to primary COSMIC SBS signature
}

export interface ToxinEnzymeBinding {
  enzyme: string;
  role: string;
  bindingAffinityKd: string;
  inhibitionPct: number;
}

export interface EnvironmentalExposure {
  regionName: string;
  coordinates: string;
  primaryToxin: string;
  toxinClass: 'Airborne Particulate / PAH' | 'Heavy Metal (Groundwater)' | 'Perfluoroalkyl (PFAS)' | 'Petrochemical / Cr(VI)';
  concentrationValue: number;
  concentrationUnit: string;
  safeLimitValue: number;
  safeLimitStandard: string;
  aqiOrHazardIndex: number;
  cosmicSignature: string;
  cosmicSignatureDesc: string;
  indicatorSpecies: string;
  mutationVelocityPerYear: number; // mut/Mb/yr
  doseResponseCurve: DoseResponsePoint[];
  enzymeBindings: ToxinEnzymeBinding[];
}

export interface BioremediationStrategy {
  id: string;
  category: 'Phytoremediation' | 'Microbial Bioremediation' | 'Mycoremediation' | 'Chemoprevention';
  name: string;
  organismOrCompound: string;
  targetPathway: string;
  removalEfficiencyPct: number;
  timelineDays: number;
  ecologicalNote: string;
}

export interface SustainabilityMetrics {
  wetLabAssaysReplacedPerBatch: number;
  animalModelsSparedPer1kSamples: number;
  chemicalReagentSavedLitersPer1k: number;
  co2eSavedKgPer1kSamples: number;
  costSavedUsdPer1kSamples: number;
}

export interface PatientCase {
  id: string;
  tcgaBarcode: string;
  disease: DiseaseType;
  tumorSubtype: string;
  age: number;
  gender: 'Male' | 'Female' | 'Sentinel Cohort';
  karnofskyScore: number;
  primaryTherapy: string;
  mutations: SomaticMutation[];
  volumetric: VolumetricMetrics;
  clones: ClonalSubpopulation[];
  clinicalSummary: string;
  dnaSequenceSnippet: string;
  crossAttentionFocalZone: string;
  customDicom?: CustomDicomUpload;
  environmental: EnvironmentalExposure;
  bioremediation: BioremediationStrategy[];
  sustainability: SustainabilityMetrics;
}

export interface BenchmarkModel {
  name: string;
  type: string;
  modality: 'Imaging Only' | 'Genomic Only' | 'Late Fusion' | 'EcoMutate-X Novel';
  f1Score: number;
  aucRoc: number;
  mutationDriftMse: number;
  recurrenceLeadTimeMonths: number;
  gflops: number;
  parametersMillions: number;
  inferenceLatencyMs: number;
  isNovelArchitecture?: boolean;
}

export interface ArchitectureNode {
  id: string;
  title: string;
  branch: 'imaging' | 'genomic_graph' | 'sequence_transformer' | 'cross_attention' | 'loss_function' | 'output';
  tensorShape: string;
  description: string;
  mathEquation: string;
  novelAspect: string;
  parameters: string;
}
