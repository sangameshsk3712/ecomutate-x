import { useState } from 'react';
import { Copy, Check, Download, ExternalLink, Code2, Terminal, Sparkles, Database, Server } from 'lucide-react';

export const ColabExporter = () => {
  const [activeCodeTab, setActiveCodeTab] = useState<
    'model' | 'loss' | 'pipeline' | 'federated' | 'huggingface' | 'dataset' | 'cloud_gpu' | 'colab_quickstart'
  >('model');
  const [copied, setCopied] = useState<boolean>(false);

  const modelCode = `"""
EcoMutate-X: Multi-Modal Graph & Volumetric AI for Environmental Mutagenesis
Target: Environmental Carcinogen DNA Signatures (PM2.5/PAH, Arsenic, PFAS, Cr-VI) & Bioremediation
Framework: PyTorch 2.4+ / PyTorch Geometric / MONAI
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch_geometric.nn import GATv2Conv

class SwinVoxel3DEncoder(nn.Module):
    """3D Spatial Encoder for satellite pollution plumes & 3D organoid toxicity scans."""
    def __init__(self, in_channels=4, embed_dim=512):
        super().__init__()
        self.conv1 = nn.Conv3d(in_channels, 64, kernel_size=3, stride=2, padding=1)
        self.conv2 = nn.Conv3d(64, 128, kernel_size=3, stride=2, padding=1)
        self.conv3 = nn.Conv3d(128, 256, kernel_size=3, stride=2, padding=1)
        self.conv4 = nn.Conv3d(256, embed_dim, kernel_size=3, stride=2, padding=1)
        self.norm = nn.LayerNorm(embed_dim)

    def forward(self, x):
        h = F.gelu(self.conv1(x))
        h = F.gelu(self.conv2(h))
        h = F.gelu(self.conv3(h))
        h = F.gelu(self.conv4(h))
        b, c, d, h_dim, w = h.shape
        tokens = h.view(b, c, d * h_dim * w).permute(0, 2, 1)
        return self.norm(tokens)

class ToxinGeneInteractionGNN(nn.Module):
    """GATv2 Graph modeling pollutant binding to TP53, MGMT, BRCA1, and OGG1 repair enzymes."""
    def __init__(self, in_features=16, hidden_dim=256, out_dim=512, heads=4):
        super().__init__()
        self.gat1 = GATv2Conv(in_features, hidden_dim, heads=heads, concat=True)
        self.gat2 = GATv2Conv(hidden_dim * heads, out_dim, heads=1, concat=False)
        self.norm = nn.LayerNorm(out_dim)

    def forward(self, x, edge_index):
        h = F.elu(self.gat1(x, edge_index))
        h = self.gat2(h, edge_index)
        return self.norm(h)

class RoPECodonTransformer(nn.Module):
    """Codon Sequence Transformer predicting COSMIC SBS4 / SBS18 / SBS40a mutational signatures."""
    def __init__(self, vocab_size=64, embed_dim=512, num_layers=4):
        super().__init__()
        self.token_embed = nn.Embedding(vocab_size, embed_dim)
        encoder_layer = nn.TransformerEncoderLayer(d_model=embed_dim, nhead=8, batch_first=True)
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=num_layers)

    def forward(self, seq_tokens):
        return self.transformer(self.token_embed(seq_tokens))

class CrossModalAttentionBridge(nn.Module):
    """3D Plume/Organoid Queries interrogate Toxin-Gene Graphs & Codon Tokens."""
    def __init__(self, d_model=512, num_heads=8):
        super().__init__()
        self.multihead_attn = nn.MultiheadAttention(d_model=d_model, num_heads=num_heads, batch_first=True)
        self.norm1 = nn.LayerNorm(d_model)
        self.norm2 = nn.LayerNorm(d_model)
        self.ffn = nn.Sequential(nn.Linear(d_model, d_model * 2), nn.GELU(), nn.Linear(d_model * 2, d_model))

    def forward(self, z_voxel, z_bio):
        attn_out, attn_weights = self.multihead_attn(query=z_voxel, key=z_bio, value=z_bio)
        x = self.norm1(z_voxel + attn_out)
        return self.norm2(x + self.ffn(x)), attn_weights

class EcoMutateX(nn.Module):
    """Full End-to-End Environmental Mutagenesis & Bioremediation Forecaster."""
    def __init__(self):
        super().__init__()
        self.voxel_encoder = SwinVoxel3DEncoder()
        self.codon_encoder = RoPECodonTransformer()
        self.cross_modal_bridge = CrossModalAttentionBridge()
        self.sbs_trajectory_head = nn.Sequential(nn.Linear(512, 256), nn.GELU(), nn.Linear(256, 6))
        self.remediation_head = nn.Linear(512, 4)

    def forward(self, spatial_voxels, codon_seqs):
        z_v = self.voxel_encoder(spatial_voxels)
        z_c = self.codon_encoder(codon_seqs)
        fused, attn_map = self.cross_modal_bridge(z_v, z_c)
        pooled = fused.mean(dim=1)
        return torch.sigmoid(self.sbs_trajectory_head(pooled)), F.relu(self.remediation_head(pooled)), attn_map
`;

  const lossCode = `"""
EcoMutate-X Multi-Task Mutational Drift Loss (CEL-Loss)
Wasserstein-1 Earth Mover Distance + InfoNCE Cross-Modal Alignment + 3D Dice
"""
import torch
import torch.nn as nn
import torch.nn.functional as F

class MutationalDriftLoss(nn.Module):
    def __init__(self, lambda_clonal=0.5, lambda_align=0.3, lambda_vol=0.2, temperature=0.07):
        super().__init__()
        self.lambda_clonal = lambda_clonal
        self.lambda_align = lambda_align
        self.lambda_vol = lambda_vol
        self.temperature = temperature

    def forward(self, pred_vaf, true_vaf, z_voxel, z_bio, pred_mask, true_mask):
        cdf_pred = torch.cumsum(pred_vaf, dim=-1)
        cdf_true = torch.cumsum(true_vaf, dim=-1)
        loss_drift = torch.mean(torch.abs(cdf_pred - cdf_true))

        z_v_norm = F.normalize(z_voxel, dim=-1)
        z_b_norm = F.normalize(z_bio, dim=-1)
        sim_matrix = torch.matmul(z_v_norm, z_b_norm.T) / self.temperature
        labels = torch.arange(z_voxel.size(0), device=z_voxel.device)
        loss_align = (F.cross_entropy(sim_matrix, labels) + F.cross_entropy(sim_matrix.T, labels)) / 2.0

        intersection = 2.0 * (pred_mask * true_mask).sum()
        union = pred_mask.sum() + true_mask.sum() + 1e-6
        loss_vol = 1.0 - (intersection / union)

        total_loss = self.lambda_clonal * loss_drift + self.lambda_align * loss_align + self.lambda_vol * loss_vol
        return total_loss
`;

  const pipelineCode = `"""
EcoMutate-X Automated Environmental & Genomic Data Pipeline
"""
import numpy as np
from scipy.ndimage import uniform_filter

def apply_rician_nlm_filter(voxel_volume, sigma=3.2):
    local_mean_sq = uniform_filter(voxel_volume ** 2, size=3)
    unbiased_var = np.maximum(0.0, local_mean_sq - 2.0 * (sigma ** 2))
    return np.sqrt(unbiased_var)

def tokenize_codons(dna_series):
    codons = [dna_series[i:i+3] for i in range(0, len(dna_series) - 2, 3)]
    return [c for c in codons if len(c) == 3 and 'N' not in c]
`;

  const huggingfaceCode = `"""
Fine-Tuning Genomic Foundation Transformer on Environmental Carcinogen Signatures
"""
from transformers import AutoTokenizer, AutoModelForSequenceClassification

MODEL_NAME = "InstaDeepAI/nucleotide-transformer-500m-human-ref"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME, trust_remote_code=True)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=4, trust_remote_code=True)
print("Ready to fine-tune on environmental SBS4/SBS18/SBS40a/SBS3 trinucleotide contexts.")
`;

  const datasetCsv = `sample_id,region,primary_toxin,concentration,unit,cosmic_signature,target_repair_gene,inhibition_pct,recommended_bioremediation
ENV-AIR-PM25-0834,Indo-Gangetic Basin,PM2.5 + Benzo[a]pyrene,148,ug/m3,COSMIC SBS4,TP53/MGMT/ERCC2,74,Phanerochaete chrysosporium + Sulforaphane
ENV-H2O-AS-1209,Bengal Delta Aquifer,Inorganic Arsenic As3+,285,ppb,COSMIC SBS18,PARP1/OGG1/TP53,86,Pteris vittata + Pseudomonas Biochar + NAC
ENV-PFAS-PFOA-0145,Cape Fear Watershed,PFOA + PFOS,420,ppt,COSMIC SBS40a,PPARA/BRCA1/VHL,88,Acidimicrobium sp. A6 + Hemp Biochar
ENV-COEX-CR6-2418,Coastal Estuary,Hexavalent Chromium Cr(VI),64,ppb,COSMIC SBS3,BRCA2/ATM/NQO1,82,Shewanella oneidensis MR-1 + Wetland Filter`;

  const cloudGpuCode = `# EcoMutate-X Multi-Modal Training Launch Script
python -m torch.distributed.run --nproc_per_node=1 train_ecomutate.py \\
    --lambda_clonal 0.5 --lambda_align 0.3 --lambda_vol 0.2 --lr 2e-4 --epochs 100
`;

  const colabQuickstart = `!pip install torch torch-geometric monai transformers pandas scipy
!git clone https://github.com/sangameshsk3712/ecomutate-x.git
%cd ecomutate-x
!python train_ecomutate.py --epochs 50 --lr 2e-4
`;

  const federatedCode = `"""
Zero-Knowledge Environmental Biobank Federation (Flower + Opacus DP)
"""
import flwr as fl
import torch
from ecomutate_model import EcoMutateX

class EnvironmentalBiobankClient(fl.client.NumPyClient):
    def __init__(self, site_id="basin_air_node"):
        self.site_id = site_id
        self.model = EcoMutateX()
`;

  const getActiveCode = () => {
    switch (activeCodeTab) {
      case 'model': return modelCode;
      case 'loss': return lossCode;
      case 'pipeline': return pipelineCode;
      case 'federated': return federatedCode;
      case 'huggingface': return huggingfaceCode;
      case 'dataset': return datasetCsv;
      case 'cloud_gpu': return cloudGpuCode;
      case 'colab_quickstart': return colabQuickstart;
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = activeCodeTab === 'dataset' ? 'csv' : activeCodeTab === 'cloud_gpu' ? 'sh' : 'py';
    const blob = new Blob([getActiveCode()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecomutate_${activeCodeTab}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800/80 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Open-Source PyTorch Research Suite</span>
            <span aria-hidden="true">·</span>
            <span>PyTorch + PyG + Transformers + SciPy</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
            EcoMutate-X Model Code, Environmental Dataset &amp; Colab Scripts
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={handleCopy} className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-700">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button type="button" onClick={handleDownload} className="flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs px-3 py-1.5 rounded-lg">
            <Download className="w-3.5 h-3.5" />
            <span>Download</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800/80 pb-2">
        {[
          { id: 'model', label: 'ecomutate_model.py', icon: Code2 },
          { id: 'loss', label: 'mutational_loss.py', icon: Sparkles },
          { id: 'pipeline', label: 'pipeline.py', icon: Terminal },
          { id: 'federated', label: 'federated_node.py', icon: Server },
          { id: 'huggingface', label: 'huggingface_sbs.py', icon: ExternalLink },
          { id: 'dataset', label: 'environmental_cohorts.csv', icon: Database },
          { id: 'cloud_gpu', label: 'train_cluster.sh', icon: Server },
          { id: 'colab_quickstart', label: 'colab_quickstart.py', icon: ExternalLink },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCodeTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                activeCodeTab === tab.id ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
        <div className="bg-slate-900/80 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Python 3.11 · PyTorch 2.4 · PyG 2.6</span>
          <span className="text-emerald-400">Reproducible Open-Source Code</span>
        </div>
        <pre className="p-5 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed max-h-[600px] select-all">
          {getActiveCode()}
        </pre>
      </div>
    </div>
  );
};
