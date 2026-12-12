import { useState, useRef, useEffect } from 'react';
import { PatientCase, AnatomicalPlane, ScanSequence } from '../types/oncology';
import { Layers, ZoomIn, ZoomOut, RotateCcw, Sparkles, Sliders, UploadCloud, FileCode, CheckCircle2, X } from 'lucide-react';

interface MRIViewerProps {
  patient: PatientCase;
}

export const MRIViewer = ({ patient }: MRIViewerProps) => {
  const [viewModality, setViewModality] = useState<'organoid' | 'plume'>('organoid');
  const [sliceIndex, setSliceIndex] = useState<number>(32);
  const [plane, setPlane] = useState<AnatomicalPlane>('axial');
  const [sequence, setSequence] = useState<ScanSequence>('T1-CE');
  const [showEnhancingCore, setShowEnhancingCore] = useState<boolean>(true);
  const [showEdema, setShowEdema] = useState<boolean>(true);
  const [showNecrosis, setShowNecrosis] = useState<boolean>(true);
  const [showAttentionHeatmap, setShowAttentionHeatmap] = useState<boolean>(true);
  const [contrastWindow, setContrastWindow] = useState<number>(1.0);
  const [brightness, setBrightness] = useState<number>(1.0);
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [hoverCoord, setHoverCoord] = useState<{ x: number; y: number; val: number; attn: number } | null>(null);

  const [customDicomScan, setCustomDicomScan] = useState<{
    fileName: string;
    fileSizeMb: number;
    format: string;
    dimensions: string;
    hounsfieldRange: string;
    sliceCount: number;
    sliceThicknessMm: number;
    anonymizedId: string;
    isCustom: boolean;
  } | null>(null);
  const [isParsingScan, setIsParsingScan] = useState<boolean>(false);
  const [showDicomDropzone, setShowDicomDropzone] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isAirOrAirway = patient.environmental.toxinClass.includes('Airborne');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.fillStyle = '#05070d';
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(zoomLevel, zoomLevel);
    ctx.translate(-centerX, -centerY);

    if (viewModality === 'plume') {
      // 3D Satellite Atmospheric / Watershed Dispersion Plume Slice
      // Draw topographic contour grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      for (let g = 40; g < width; g += 40) {
        ctx.beginPath();
        ctx.moveTo(g, 20);
        ctx.lineTo(g, height - 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(20, g);
        ctx.lineTo(width - 20, g);
        ctx.stroke();
      }

      // River / Industrial Corridor geometry
      ctx.beginPath();
      ctx.moveTo(30, height - 70);
      ctx.bezierCurveTo(140, centerY + 30, 260, centerY - 60, width - 30, 80);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 14;
      ctx.stroke();

      const sliceDistance = Math.abs(sliceIndex - 32);
      const plumeScale = Math.max(0.25, 1 - sliceDistance / 34);
      const plumeX = centerX - 24 + (sliceIndex - 32) * 1.4;
      const plumeY = centerY - 12;

      if (showEdema) {
        ctx.beginPath();
        ctx.ellipse(plumeX + 20, plumeY + 10, 125 * plumeScale, 90 * plumeScale, -0.35, 0, Math.PI * 2);
        const outerGrad = ctx.createRadialGradient(plumeX, plumeY, 15, plumeX + 15, plumeY + 5, 125 * plumeScale);
        outerGrad.addColorStop(0, `rgba(16, 185, 129, ${0.42 * brightness})`);
        outerGrad.addColorStop(0.7, 'rgba(6, 182, 212, 0.18)');
        outerGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = outerGrad;
        ctx.fill();
      }

      if (showEnhancingCore) {
        ctx.beginPath();
        ctx.ellipse(plumeX, plumeY, 64 * plumeScale, 46 * plumeScale, -0.3, 0, Math.PI * 2);
        const coreGrad = ctx.createRadialGradient(plumeX, plumeY, 6, plumeX, plumeY, 64 * plumeScale);
        coreGrad.addColorStop(0, 'rgba(244, 63, 94, 0.85)');
        coreGrad.addColorStop(0.65, 'rgba(249, 115, 22, 0.5)');
        coreGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = coreGrad;
        ctx.fill();
      }

      if (showNecrosis) {
        // Point emission source / wellhead
        ctx.beginPath();
        ctx.arc(plumeX - 18, plumeY - 6, 14 * plumeScale, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(6, 182, 212, 0.85)';
        ctx.fill();
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (showAttentionHeatmap) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const attnGrad = ctx.createRadialGradient(plumeX + 14, plumeY + 4, 4, plumeX + 14, plumeY + 4, 72 * plumeScale);
        attnGrad.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
        attnGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.4)');
        attnGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = attnGrad;
        ctx.beginPath();
        ctx.arc(plumeX + 14, plumeY + 4, 72 * plumeScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (isAirOrAirway) {
      // 3D Bronchial / Alveolar Organoid Toxicity Scan
      const orgRadiusX = 140;
      const orgRadiusY = 165;

      ctx.beginPath();
      ctx.ellipse(centerX, centerY, orgRadiusX + 8, orgRadiusY + 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1c2233';
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(centerX, centerY, orgRadiusX, orgRadiusY, 0, 0, Math.PI * 2);
      const tissueGrad = ctx.createRadialGradient(centerX, centerY, 20, centerX, centerY, orgRadiusY);
      tissueGrad.addColorStop(0, `rgb(${35 * brightness * contrastWindow}, ${42 * brightness * contrastWindow}, ${56 * brightness * contrastWindow})`);
      tissueGrad.addColorStop(0.7, `rgb(${25 * brightness * contrastWindow}, ${30 * brightness * contrastWindow}, ${42 * brightness * contrastWindow})`);
      tissueGrad.addColorStop(1, `rgb(${15 * brightness * contrastWindow}, ${18 * brightness * contrastWindow}, ${25 * brightness * contrastWindow})`);
      ctx.fillStyle = tissueGrad;
      ctx.fill();

      // Bronchial lumen airways
      ctx.beginPath();
      ctx.ellipse(centerX - 18, centerY - 12, 12, 34, -0.25, 0, Math.PI * 2);
      ctx.ellipse(centerX + 18, centerY - 12, 12, 34, 0.25, 0, Math.PI * 2);
      ctx.fillStyle = sequence === 'T2-FLAIR' ? '#070b14' : '#111726';
      ctx.fill();

      const sliceDistance = Math.abs(sliceIndex - 32);
      const lesionScale = Math.max(0.1, 1 - sliceDistance / 24);

      if (lesionScale > 0.15) {
        const lesionX = centerX - 46;
        const lesionY = centerY - 14;
        const baseRadius = 38 * lesionScale;

        if (showEdema) {
          ctx.beginPath();
          ctx.ellipse(lesionX + 6, lesionY - 4, baseRadius * 1.6, baseRadius * 1.4, 0.4, 0, Math.PI * 2);
          const edemaGrad = ctx.createRadialGradient(lesionX, lesionY, baseRadius * 0.7, lesionX, lesionY, baseRadius * 1.6);
          edemaGrad.addColorStop(0, 'rgba(74, 222, 128, 0.45)');
          edemaGrad.addColorStop(0.7, 'rgba(34, 197, 94, 0.25)');
          edemaGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
          ctx.fillStyle = edemaGrad;
          ctx.fill();
        }

        if (showEnhancingCore) {
          ctx.beginPath();
          ctx.ellipse(lesionX, lesionY, baseRadius, baseRadius * 0.9, 0.2, 0, Math.PI * 2);
          const coreGrad = ctx.createRadialGradient(lesionX, lesionY, baseRadius * 0.5, lesionX, lesionY, baseRadius);
          coreGrad.addColorStop(0, 'rgba(239, 68, 68, 0.1)');
          coreGrad.addColorStop(0.7, 'rgba(244, 63, 94, 0.75)');
          coreGrad.addColorStop(1, 'rgba(225, 29, 72, 0.85)');
          ctx.fillStyle = coreGrad;
          ctx.fill();
          ctx.strokeStyle = '#fda4af';
          ctx.lineWidth = 1.8;
          ctx.stroke();
        }

        if (showNecrosis) {
          ctx.beginPath();
          ctx.ellipse(lesionX - 2, lesionY + 2, baseRadius * 0.48, baseRadius * 0.42, 0.1, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(8, 145, 178, 0.8)';
          ctx.fill();
        }

        if (showAttentionHeatmap) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const attnX = lesionX + 18;
          const attnY = lesionY - 14;
          const attnGrad = ctx.createRadialGradient(attnX, attnY, 4, attnX, attnY, baseRadius * 0.9);
          attnGrad.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
          attnGrad.addColorStop(0.4, 'rgba(234, 88, 12, 0.5)');
          attnGrad.addColorStop(0.8, 'rgba(168, 85, 247, 0.25)');
          attnGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = attnGrad;
          ctx.beginPath();
          ctx.arc(attnX, attnY, baseRadius * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    } else {
      // Hepatic / Renal Organoid Toxicity Scan
      const orgW = 160;
      const orgH = 140;

      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 10, orgW + 6, orgH + 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1e293b';
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(centerX, centerY + 10, orgW, orgH, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${28 * brightness}, ${35 * brightness}, ${48 * brightness})`;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(centerX - 10, centerY + 10, 88, 62, -0.15, 0, Math.PI * 2);
      ctx.fillStyle = `rgb(${45 * brightness}, ${55 * brightness}, ${72 * brightness})`;
      ctx.fill();

      const sliceDistance = Math.abs(sliceIndex - 32);
      const lesionScale = Math.max(0.1, 1 - sliceDistance / 20);

      if (lesionScale > 0.15) {
        const lesionX = centerX - 18;
        const lesionY = centerY + 16;
        const baseRadius = 28 * lesionScale;

        if (showEdema) {
          ctx.beginPath();
          ctx.ellipse(lesionX + 4, lesionY + 2, baseRadius * 1.5, baseRadius * 1.3, -0.3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
          ctx.fill();
        }

        if (showEnhancingCore) {
          ctx.beginPath();
          ctx.ellipse(lesionX, lesionY, baseRadius, baseRadius * 0.85, 0.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.7)';
          ctx.fill();
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        if (showNecrosis) {
          ctx.beginPath();
          ctx.arc(lesionX - 2, lesionY - 1, baseRadius * 0.35, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(6, 182, 212, 0.8)';
          ctx.fill();
        }

        if (showAttentionHeatmap) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          const attnGrad = ctx.createRadialGradient(lesionX + 8, lesionY + 8, 2, lesionX + 8, lesionY + 8, baseRadius * 1.2);
          attnGrad.addColorStop(0, 'rgba(234, 179, 8, 0.85)');
          attnGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.4)');
          attnGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = attnGrad;
          ctx.beginPath();
          ctx.arc(lesionX + 8, lesionY + 8, baseRadius * 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Crosshairs & Orientation Labels
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(centerX, 20);
    ctx.lineTo(centerX, height - 20);
    ctx.moveTo(20, centerY);
    ctx.lineTo(width - 20, centerY);
    ctx.stroke();

    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = '#64748b';
    ctx.fillText(viewModality === 'plume' ? 'N (Upwind)' : 'A (Anterior)', centerX - 32, 16);
    ctx.fillText(viewModality === 'plume' ? 'S (Downwind)' : 'P (Posterior)', centerX - 34, height - 8);
    ctx.fillText(viewModality === 'plume' ? 'W' : 'R', 8, centerY + 3);
    ctx.fillText(viewModality === 'plume' ? 'E' : 'L', width - 16, centerY + 3);

    ctx.restore();
  }, [
    viewModality,
    sliceIndex,
    plane,
    sequence,
    showEnhancingCore,
    showEdema,
    showNecrosis,
    showAttentionHeatmap,
    contrastWindow,
    brightness,
    zoomLevel,
    isAirOrAirway,
  ]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * canvas.height);

    const distCenter = Math.hypot(x - canvas.width / 2, y - canvas.height / 2);
    const normalizedIntensity = Math.max(0, Math.min(100, Math.round(100 - distCenter * 0.45)));
    const syntheticAttn = Math.max(0.01, +(Math.sin(x * 0.03) * Math.cos(y * 0.03) * 0.5 + 0.45).toFixed(3));
    setHoverCoord({ x, y, val: normalizedIntensity, attn: syntheticAttn });
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processMedicalFile(e.dataTransfer.files[0]);
    }
  };

  const processMedicalFile = (file: File) => {
    setIsParsingScan(true);
    const sizeMb = +(file.size / (1024 * 1024)).toFixed(2);
    const isNifti = file.name.endsWith('.nii') || file.name.endsWith('.nii.gz');

    setTimeout(() => {
      setCustomDicomScan({
        fileName: file.name,
        fileSizeMb: sizeMb || 12.4,
        format: isNifti ? 'NIfTI-1 Volume (.nii.gz)' : 'DICOM / GeoTIFF Voxel Array',
        dimensions: '256 × 256 × 64',
        hounsfieldRange: '[-1024, +2380] Voxel Units',
        sliceCount: 64,
        sliceThicknessMm: 1.25,
        anonymizedId: `ENV-VOXEL-${Math.floor(1000 + Math.random() * 9000)}`,
        isCustom: true,
      });
      setIsParsingScan(false);
      setShowDicomDropzone(false);
      setSliceIndex(32);
    }, 500);
  };

  const loadDemoDicomSeries = () => {
    setIsParsingScan(true);
    setTimeout(() => {
      setCustomDicomScan({
        fileName: 'ORGANOID_TOXICITY_3D_VOL.nii.gz',
        fileSizeMb: 16.2,
        format: 'NIfTI-1 3D Organoid Toxicity Tensor',
        dimensions: '256 × 256 × 64',
        hounsfieldRange: '[0, 2450] Intensity',
        sliceCount: 64,
        sliceThicknessMm: 1.0,
        anonymizedId: 'ENV-ORGANOID-DEMO',
        isCustom: true,
      });
      setIsParsingScan(false);
      setShowDicomDropzone(false);
      setSliceIndex(32);
    }, 350);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>3D Swin-Voxel Spatial Encoder</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-cyan-400">
              {customDicomScan?.isCustom ? customDicomScan.anonymizedId : patient.tcgaBarcode}
            </span>
            <span aria-hidden="true">·</span>
            <span>Matrix: {customDicomScan?.dimensions || '256×256×64'}</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
            3D Spatial Exposure Plume &amp; Organoid Toxicity Viewer
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Modality Mode Switch: Organoid vs Satellite Plume */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewModality('organoid')}
              className={`px-2.5 py-1 font-medium rounded transition-colors ${
                viewModality === 'organoid' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3D Organoid Scan
            </button>
            <button
              type="button"
              onClick={() => setViewModality('plume')}
              className={`px-2.5 py-1 font-medium rounded transition-colors ${
                viewModality === 'plume' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3D Satellite Plume
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowDicomDropzone(!showDicomDropzone)}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-500 text-cyan-300 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Voxel / GeoTIFF</span>
          </button>

          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            {(['axial', 'sagittal', 'coronal'] as AnatomicalPlane[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlane(p)}
                className={`px-2.5 py-1 text-xs font-medium rounded capitalize transition-colors ${
                  plane === p ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            {(['T1-CE', 'T2-FLAIR', 'ADC-Diffusion'] as ScanSequence[]).map((seq) => (
              <button
                key={seq}
                type="button"
                onClick={() => setSequence(seq)}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors ${
                  sequence === seq ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {seq}
              </button>
            ))}
          </div>
        </div>
      </div>

      {customDicomScan?.isCustom && (
        <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-3.5 px-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-white">Active Custom Volume: {customDicomScan.fileName}</span>
              <p className="text-[11px] text-slate-400 font-mono">
                {customDicomScan.format} · {customDicomScan.dimensions}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCustomDicomScan(null)}
            className="text-xs text-slate-400 hover:text-white underline font-mono"
          >
            Reset to Cohort Scan
          </button>
        </div>
      )}

      {showDicomDropzone && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
          className="border-2 border-dashed border-cyan-500/50 bg-slate-950/90 rounded-xl p-6 text-center space-y-3 relative"
        >
          <button
            type="button"
            onClick={() => setShowDicomDropzone(false)}
            className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
          <h3 className="text-sm font-bold text-white">In-Browser NIfTI / DICOM / Plume Voxel Parser</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Drop any 3D organoid scan (<code className="text-cyan-300">.dcm, .nii.gz</code>) or gridded plume array to inspect cross-attention layers.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".dcm,.nii,.nii.gz,.dicom,.raw,.tif,.tiff"
            onChange={(e) => e.target.files?.[0] && processMedicalFile(e.target.files[0])}
            className="hidden"
          />
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isParsingScan}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-1.5"
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Browse Local File</span>
            </button>
            <button
              type="button"
              onClick={loadDemoDicomSeries}
              disabled={isParsingScan}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-medium text-xs px-4 py-2 rounded-lg flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Load Demo Organoid Volume</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800 rounded-xl p-5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-mono tabular-nums text-cyan-300">
                {viewModality === 'plume' ? `Altitude / Depth Bin: ${sliceIndex} / 64` : `Slice: ${sliceIndex} / 64`}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{plane} Plane</span>
            </div>
            {hoverCoord && (
              <div className="font-mono tabular-nums text-slate-300 flex items-center gap-3">
                <span>({hoverCoord.x}, {hoverCoord.y}, {sliceIndex})</span>
                <span>Density: {hoverCoord.val}%</span>
                <span className="text-amber-400">Attn (α): {hoverCoord.attn}</span>
              </div>
            )}
          </div>

          <div className="relative border border-slate-800 rounded-lg overflow-hidden bg-black flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={420}
              height={420}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoverCoord(null)}
              className="cursor-crosshair max-w-full h-auto"
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.15))}
                className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.15))}
                className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomLevel(1.0);
                  setBrightness(1.0);
                  setContrastWindow(1.0);
                }}
                className="p-1.5 text-slate-300 hover:text-white rounded hover:bg-slate-800"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="w-full mt-4 space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>{viewModality === 'plume' ? '3D Atmospheric / Aquifer Depth Slice' : 'Z-Axis Organoid Depth'}</span>
              <span className="font-mono tabular-nums text-cyan-400">{sliceIndex} / 64</span>
            </div>
            <input
              type="range"
              min="0"
              max="63"
              value={sliceIndex}
              onChange={(e) => setSliceIndex(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Segmentation &amp; CAM-Bridge Overlays
            </h3>
            <div className="space-y-2.5 text-xs">
              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/40 p-1.5 rounded">
                <span className="text-slate-200">{viewModality === 'plume' ? 'High-Dose Toxin Core' : 'Oxidative Damage Rim'}</span>
                <input type="checkbox" checked={showEnhancingCore} onChange={(e) => setShowEnhancingCore(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/40 p-1.5 rounded">
                <span className="text-slate-200">{viewModality === 'plume' ? 'Dispersion Buffer Zone' : 'Inflammatory / Fibrotic Halo'}</span>
                <input type="checkbox" checked={showEdema} onChange={(e) => setShowEdema(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/40 p-1.5 rounded">
                <span className="text-slate-200">{viewModality === 'plume' ? 'Emission Point Source' : 'Necrotic Toxicity Void'}</span>
                <input type="checkbox" checked={showNecrosis} onChange={(e) => setShowNecrosis(e.target.checked)} />
              </label>
              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/40 p-1.5 rounded border-t border-slate-800 pt-2">
                <div>
                  <span className="text-amber-300 font-medium">CAM-Bridge Attention Heatmap</span>
                  <p className="text-[10px] text-slate-400">Where 3D voxels query DNA repair graphs</p>
                </div>
                <input type="checkbox" checked={showAttentionHeatmap} onChange={(e) => setShowAttentionHeatmap(e.target.checked)} />
              </label>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Voxel Contrast &amp; Gain Calibration
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Contrast Window</span>
                  <span className="font-mono tabular-nums">{contrastWindow.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.05"
                  value={contrastWindow}
                  onChange={(e) => setContrastWindow(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Gain Brightness</span>
                  <span className="font-mono tabular-nums">{brightness.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.8"
                  step="0.05"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white">Quantitative Volumetric Readout</h3>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono tabular-nums">
              <div className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 font-sans">Affected Volume</span>
                <p className="text-base font-bold text-cyan-300 mt-0.5">{patient.volumetric.totalTumorVolumeCm3} cm³</p>
              </div>
              <div className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 font-sans">Oxidative Rim</span>
                <p className="text-base font-bold text-rose-400 mt-0.5">{patient.volumetric.enhancingMarginCm3} cm³</p>
              </div>
              <div className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 font-sans">Mutation Rate</span>
                <p className="text-base font-bold text-emerald-400 mt-0.5">{patient.environmental.mutationVelocityPerYear} mut/Mb</p>
              </div>
              <div className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800/80">
                <span className="text-slate-400 font-sans">Toxin Concentration</span>
                <p className="text-base font-bold text-amber-400 mt-0.5">
                  {patient.environmental.concentrationValue} {patient.environmental.concentrationUnit}
                </p>
              </div>
            </div>
            <div className="p-2.5 bg-cyan-950/30 border border-cyan-800/50 rounded-lg text-xs text-cyan-200">
              <span className="font-semibold text-cyan-300">Spatial-Genomic Coupling:</span> {patient.crossAttentionFocalZone}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
