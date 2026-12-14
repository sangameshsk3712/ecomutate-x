# EcoMutate-X: Environmental Toxicology & Bioremediation Simulator

**Environmental health and computational toxicology prototype**

[![Python](https://img.shields.io/badge/Python-3.11-3776AB.svg?logo=python)](https://python.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.4-EE4C2C.svg?logo=pytorch)](https://pytorch.org)
[![PyTorch Geometric](https://img.shields.io/badge/PyTorch--Geometric-2.6-3C2179.svg)](https://pyg.org)
[![Flower](https://img.shields.io/badge/Federated%20Learning-Flower%20fl.dev-008080.svg)](https://flower.ai)

> **Evidence and limitations:** Environmental exposure, mutational-signature, bioremediation, and carbon-accounting outputs are scenario simulations. The benchmark figures below are illustrative demo values, not results from empirical environmental cohorts, measured laboratory experiments, or independently validated model evaluations. They should not be cited as measured effectiveness or real-world carbon savings.

## Overview

EcoMutate-X is a multi-modal concept for exploring pollutant exposure, mutational signatures, ecosystem toxicity, and remediation scenarios. It combines environmental-health themes with graph, sequence, and imaging-model visualizations. It is a simulator, not a validated toxicology or public-health decision tool.

## Prototype modules

- **Exposure and geospatial views:** Explore example exposure inputs such as PM2.5, arsenic, PFAS, and chromium alongside modeled dose-response concepts.
- **Bioremediation scenarios:** Compare illustrative phytoremediation, microbial, and mycoremediation scenarios.
- **Sustainability estimates:** Explore modeled carbon, solvent, and laboratory-resource estimates. These are not measurements of avoided emissions, chemicals, or animal studies.

## Demonstration benchmark values

The following values are retained as illustrative UI/demo content only. They are **not empirical results** and do not establish model accuracy, clinical or environmental impact, or comparative performance.

| Model Architecture | Modality | F1-Score | AUC-ROC | Drift MSE | Lead Time | GFLOPs | Latency |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Standard 2D ResNet-50 | Imaging Only | 71.4% | 0.742 | 0.418 | +0.8 mo | 4.1 | 18 ms |
| 3D Swin-UNETR | 3D Plume / Organoid | 78.9% | 0.812 | 0.324 | +1.9 mo | 18.4 | 65 ms |
| DNABERT-2 Foundation | Genomic Only | 76.2% | 0.788 | 0.289 | +2.1 mo | 24.6 | 82 ms |
| Late-Fusion Concatenation | Multi-Modal | 82.5% | 0.846 | 0.215 | +2.8 mo | 43.0 | 114 ms |
| EcoMutate-X demo | Multi-Modal | 94.6% | 0.962 | 0.068 | +4.6 mo | 16.8 | 38 ms |

## Quick start

```bash
npm install
npm run dev
npm test
```

Open `http://localhost:3000` in your browser.

## Responsible use

Use appropriate, documented data sources and treat all outputs as exploratory scenarios. This prototype does not replace toxicology testing, environmental monitoring, or public-health assessment.
