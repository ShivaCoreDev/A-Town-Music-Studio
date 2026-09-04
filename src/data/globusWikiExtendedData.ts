import {
  SoftwareObjectModel,
  WikiDocType,
  SoftwareLifecycleStage,
  DependencyGraphNode,
  MasterRegistryComponent
} from '../types/wikiTypes';

export interface WikiDocTypeItem {
  type: WikiDocType;
  label: string;
  name: string;
  description: string;
  color: string;
  badgeBg: string;
  textColor: string;
  exampleId: string;
}

export const DOCUMENT_TYPES_CATALOG: WikiDocTypeItem[] = [
  {
    type: 'ARCH',
    label: 'Architektur',
    name: 'Architecture Document',
    description: 'System- und Schichtenarchitektur, High-Level-Designs und Blockschaltbilder.',
    color: 'border-blue-500/50',
    badgeBg: 'bg-blue-950/60',
    textColor: 'text-blue-400',
    exampleId: 'ARCH-GOS-001'
  },
  {
    type: 'COMP',
    label: 'Komponente',
    name: 'Component Specification',
    description: 'Spezifikation eines Software-Moduls, Dienstes, Treibers oder Kern-Libraries.',
    color: 'border-cyan-500/50',
    badgeBg: 'bg-cyan-950/60',
    textColor: 'text-cyan-400',
    exampleId: 'COMP-SHV-001'
  },
  {
    type: 'FUNC',
    label: 'Funktion',
    name: 'Functional Feature',
    description: 'Spezifische funktionale Fähigkeit (Audio-Engine, Smart Mix, Stem Separation).',
    color: 'border-emerald-500/50',
    badgeBg: 'bg-emerald-950/60',
    textColor: 'text-emerald-400',
    exampleId: 'FUNC-AUD-001'
  },
  {
    type: 'API',
    label: 'API',
    name: 'Application Programming Interface',
    description: 'Schnittstellenbeschreibung (Syscalls, IPC, REST, gRPC, C-FFI, Rust traits).',
    color: 'border-indigo-500/50',
    badgeBg: 'bg-indigo-950/60',
    textColor: 'text-indigo-400',
    exampleId: 'API-AI-001'
  },
  {
    type: 'SDK',
    label: 'SDK',
    name: 'Software Development Kit',
    description: 'Bibliotheken, Bindings und CLI-Tools für Entwickler (Rust, Python, TS).',
    color: 'border-purple-500/50',
    badgeBg: 'bg-purple-950/60',
    textColor: 'text-purple-400',
    exampleId: 'SDK-ATC-001'
  },
  {
    type: 'PIPE',
    label: 'Pipeline',
    name: 'Processing Pipeline',
    description: 'Automatisierte mehrstufige Verarbeitungsstrecken (10-Stufen Audio, Video-Gen).',
    color: 'border-amber-500/50',
    badgeBg: 'bg-amber-950/60',
    textColor: 'text-amber-400',
    exampleId: 'PIPE-MUS-001'
  },
  {
    type: 'LANG',
    label: 'Sprache',
    name: 'Programming Language Spec',
    description: 'Sprachstandards, Syntax und Compiler-Toolchains (ATCLang, Rust, WGSL).',
    color: 'border-orange-500/50',
    badgeBg: 'bg-orange-950/60',
    textColor: 'text-orange-400',
    exampleId: 'LANG-ATC-001'
  },
  {
    type: 'SEC',
    label: 'Security',
    name: 'Security & Enclave Policy',
    description: 'Berechtigungsmodelle, Sandbox-Enklaven, Signaturprüfungen und Audits.',
    color: 'border-rose-500/50',
    badgeBg: 'bg-rose-950/60',
    textColor: 'text-rose-400',
    exampleId: 'SEC-WAL-001'
  },
  {
    type: 'TEST',
    label: 'Test',
    name: 'Test Plan & Verification',
    description: 'Testpläne, Coverage-Ziele, Fuzzing-Suiten und Concurrency-Prüfungen.',
    color: 'border-teal-500/50',
    badgeBg: 'bg-teal-950/60',
    textColor: 'text-teal-400',
    exampleId: 'TEST-KRN-001'
  },
  {
    type: 'OPS',
    label: 'Betrieb',
    name: 'Operations & Monitoring',
    description: 'Deployment, Monitoring-Metriken, Telemetrie, Logging und Disaster Recovery.',
    color: 'border-lime-500/50',
    badgeBg: 'bg-lime-950/60',
    textColor: 'text-lime-400',
    exampleId: 'OPS-NOD-001'
  },
  {
    type: 'GUIDE',
    label: 'Bedienung',
    name: 'User & Developer Guide',
    description: 'Schritt-für-Schritt Anleitungen für Anwender, Producer und Administratoren.',
    color: 'border-sky-500/50',
    badgeBg: 'bg-sky-950/60',
    textColor: 'text-sky-400',
    exampleId: 'GUIDE-DAW-001'
  },
  {
    type: 'SPEC',
    label: 'Spezifikation',
    name: 'Technical Specification',
    description: 'Formale technische Norm (ATC-CIS Content Identity Standard, AST-Formate).',
    color: 'border-yellow-500/50',
    badgeBg: 'bg-yellow-950/60',
    textColor: 'text-yellow-400',
    exampleId: 'SPEC-ATC-001'
  },
  {
    type: 'RFC',
    label: 'Proposal',
    name: 'Request for Comments',
    description: 'Community- und Core-Vorschläge für neue Features und Spezifikationsänderungen.',
    color: 'border-violet-500/50',
    badgeBg: 'bg-violet-950/60',
    textColor: 'text-violet-400',
    exampleId: 'RFC-GOS-042'
  },
  {
    type: 'ADR',
    label: 'Entscheidung',
    name: 'Architecture Decision Record',
    description: 'Protokollierte fundamentale Architekturentscheidungen und deren Begründung.',
    color: 'border-fuchsia-500/50',
    badgeBg: 'bg-fuchsia-950/60',
    textColor: 'text-fuchsia-400',
    exampleId: 'ADR-GOS-001'
  },
  {
    type: 'TROUBLE',
    label: 'Troubleshooting',
    name: 'Troubleshoot Playbook',
    description: 'Strukturierte Fehleranalyse: Problem → Ursache → Diagnose → Lösung → Prävention.',
    color: 'border-red-500/50',
    badgeBg: 'bg-red-950/60',
    textColor: 'text-red-400',
    exampleId: 'TROUBLE-MEM-001'
  },
  {
    type: 'RELEASE',
    label: 'Release',
    name: 'Release Notes & Changelog',
    description: 'Versionsankündigungen, Migrationspfade, Breaking Changes und Patches.',
    color: 'border-emerald-500/50',
    badgeBg: 'bg-emerald-950/60',
    textColor: 'text-emerald-400',
    exampleId: 'RELEASE-v1.0'
  },
  {
    type: 'STANDARD',
    label: 'Standard',
    name: 'Governance & Norm',
    description: 'Codierrichtlinien, Nomenklaturregeln und Interoperabilitätsstandards.',
    color: 'border-slate-500/50',
    badgeBg: 'bg-slate-900',
    textColor: 'text-slate-300',
    exampleId: 'STANDARD-SEC-01'
  },
  {
    type: 'ASSET',
    label: 'Asset',
    name: 'Media & Provenance Asset',
    description: 'Klangkörper, Stem-Bibliotheken, 3D-Meshes und signierte Mediendateien.',
    color: 'border-pink-500/50',
    badgeBg: 'bg-pink-950/60',
    textColor: 'text-pink-400',
    exampleId: 'ASSET-STEM-001'
  },
  {
    type: 'MODEL',
    label: 'KI-Modell',
    name: 'Neural AI Model',
    description: 'Gewichte, Vokabulare, Kontextlängen und Inferenz-Pipelines für KI-Modelle.',
    color: 'border-cyan-500/50',
    badgeBg: 'bg-cyan-950/60',
    textColor: 'text-cyan-400',
    exampleId: 'MODEL-LLM-001'
  },
  {
    type: 'AGENT',
    label: 'KI-Agent',
    name: 'Autonomous AI Agent',
    description: 'Autonomer Agent mit Intent-Parser, Werkzeugauswahl und Speicherverwaltung.',
    color: 'border-purple-500/50',
    badgeBg: 'bg-purple-950/60',
    textColor: 'text-purple-400',
    exampleId: 'AGENT-SHV-001'
  }
];

export const LIFECYCLE_STAGES_LIST: {
  stage: SoftwareLifecycleStage;
  step: number;
  description: string;
  color: string;
}[] = [
  { stage: 'IDEA', step: 1, description: 'Konzeptioneller Einfall & Brainstorming', color: 'text-slate-400 bg-slate-800' },
  { stage: 'PROPOSAL', step: 2, description: 'Formalisierter RFC-Vorschlag im Review', color: 'text-indigo-400 bg-indigo-950' },
  { stage: 'DESIGN', step: 3, description: 'Technisches Interface & Schichtenmodell ausgearbeitet', color: 'text-blue-400 bg-blue-950' },
  { stage: 'PROTOTYPE', step: 4, description: 'Proof of Concept in Testumgebung funktionsfähig', color: 'text-cyan-400 bg-cyan-950' },
  { stage: 'ALPHA', step: 5, description: 'Interne Vorabversion für Kernentwickler', color: 'text-amber-400 bg-amber-950' },
  { stage: 'BETA', step: 6, description: 'Öffentlicher Testbetrieb mit Fehlererfassung', color: 'text-orange-400 bg-orange-950' },
  { stage: 'RELEASE CANDIDATE', step: 7, description: 'Feature-Freeze, abschließende Verifikation', color: 'text-purple-400 bg-purple-950' },
  { stage: 'STABLE', step: 8, description: 'Produktionsreifer, auditierter Einsatz', color: 'text-emerald-400 bg-emerald-950' },
  { stage: 'LTS', step: 9, description: 'Langzeitunterstützte, gehärtete Kernkomponente', color: 'text-teal-300 bg-teal-950' },
  { stage: 'DEPRECATED', step: 10, description: 'Ausmusterung angekündigt, Migrationspfad aktiv', color: 'text-rose-400 bg-rose-950' },
  { stage: 'ARCHIVED', step: 11, description: 'Historisches Archiv, nur Lesezugriff', color: 'text-slate-500 bg-slate-900' }
];

// 32. Hierarchical Dependency Graph matching the architecture blueprint
export const DEPENDENCY_GRAPH_DATA: {
  nodes: DependencyGraphNode[];
} = {
  nodes: [
    // Layer 0: Operating System Core & Hardware
    {
      id: 'GOS-ROOT',
      label: 'Globus Microkernel',
      group: 'os',
      layer: 0,
      status: 'stable',
      componentId: 'GOS-KRN-001',
      dependencies: ['GOS-HAL', 'AUR-CORE', 'SHV-CORE', 'ATC-CORE']
    },
    {
      id: 'GOS-HAL',
      label: 'Hardware Abstraction (HAL)',
      group: 'os',
      layer: 0,
      status: 'stable',
      componentId: 'GOS-HAL-001',
      dependencies: ['GOS-DRV']
    },
    {
      id: 'GOS-DRV',
      label: 'Unified Driver Framework',
      group: 'os',
      layer: 0,
      status: 'stable',
      componentId: 'GOS-DRV-001',
      dependencies: ['AUR-DSP', 'AUR-SHL']
    },

    // Layer 1: Core Systems & Orchestrators
    {
      id: 'AUR-CORE',
      label: 'Aurora Studio Suite',
      group: 'engine',
      layer: 1,
      status: 'stable',
      componentId: 'AUR-SHL-001',
      dependencies: ['AUR-DAW', 'AUR-LYR', 'AUR-MIX', 'AUR-DSP']
    },
    {
      id: 'SHV-CORE',
      label: 'ShivaCore Master Orchestrator',
      group: 'engine',
      layer: 1,
      status: 'stable',
      componentId: 'SHV-CORE-001',
      dependencies: ['SHV-ROUT', 'SHV-PLAN', 'SHV-ORCH', 'SHV-BOX']
    },
    {
      id: 'ATC-CORE',
      label: 'A-TownChain (ATC) Layer-1',
      group: 'blockchain',
      layer: 1,
      status: 'stable',
      componentId: 'ATC-NODE-001',
      dependencies: ['ATC-VM', 'ATC-CIS', 'ATC-WAL']
    },

    // Layer 2: Subsystems & Creative Modules
    {
      id: 'AUR-DAW',
      label: 'Multi-Track Studio DAW',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-DAW-001',
      dependencies: ['AUR-DSP', 'AUR-MIX', 'AUR-SEQ', 'AUR-PLG', 'AUR-ATC']
    },
    {
      id: 'AUR-MIX',
      label: 'Channel Strip & Smart Mix',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-MIX-001',
      dependencies: ['AUR-DSP', 'AUR-MST']
    },
    {
      id: 'AUR-SEQ',
      label: 'Piano Roll & Step Sequencer',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-SEQ-001',
      dependencies: ['AUR-DSP']
    },
    {
      id: 'AUR-LYR',
      label: 'Songtext Generator v1.0',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-LYR-GEN-001',
      dependencies: ['AUR-RHY', 'AUR-HOK', 'AUR-EDT', 'SHV-ROUT']
    },
    {
      id: 'AUR-RHY',
      label: 'RhymeFlow & Meter Engine',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-LYR-RHY-001',
      dependencies: ['AUR-EDT']
    },
    {
      id: 'AUR-HOK',
      label: 'Hook & Story Arc Booster',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-LYR-HOK-001',
      dependencies: ['AUR-EDT']
    },
    {
      id: 'AUR-EDT',
      label: 'Interactive Lyrics Studio',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-LYR-EDT-001',
      dependencies: ['AUR-DAW']
    },
    {
      id: 'AUR-STM',
      label: '6-Stem AI Demixing Engine',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-STM-001',
      dependencies: ['AUR-DSP', 'SHV-CORE']
    },
    {
      id: 'AUR-RST',
      label: 'Spectral Audio De-Noiser',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-RST-001',
      dependencies: ['AUR-DSP']
    },
    {
      id: 'AUR-MST',
      label: 'Mastering Profile Engine',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-MST-001',
      dependencies: ['AUR-EXP', 'ATC-WTR']
    },
    {
      id: 'AUR-VOX',
      label: 'Voice Reference & Formant Transfer',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-VOX-001',
      dependencies: ['AUR-DSP', 'SHV-CORE']
    },
    {
      id: 'AUR-GAM',
      label: 'Dynamic Game Music Engine',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'AUR-GAM-001',
      dependencies: ['AUR-DSP']
    },
    {
      id: 'SHV-ROUT',
      label: 'AI Model Router',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'SHV-ROUT-001',
      dependencies: ['SHV-BOX']
    },
    {
      id: 'SHV-PLAN',
      label: 'Music Agent Task Planner',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'SHV-PLAN-001',
      dependencies: ['SHV-ORCH', 'AUR-DAW']
    },
    {
      id: 'SHV-ORCH',
      label: 'Agent Swarm Coordinator',
      group: 'subsystem',
      layer: 2,
      status: 'stable',
      componentId: 'SHV-ORCH-001',
      dependencies: ['SHV-CORE']
    },

    // Layer 3: Runtime Environments & Synthesizers
    {
      id: 'AUR-DSP',
      label: 'WebAudio DSP & AudioWorklet',
      group: 'runtime',
      layer: 3,
      status: 'stable',
      componentId: 'AUR-DSP-001',
      dependencies: ['GOS-DRV']
    },
    {
      id: 'AUR-PLG',
      label: 'Virtual Instrument & Plugin Host',
      group: 'runtime',
      layer: 3,
      status: 'stable',
      componentId: 'AUR-PLG-001',
      dependencies: ['AUR-DSP']
    },
    {
      id: 'ATC-VM',
      label: 'ATC Wasm Virtual Machine',
      group: 'runtime',
      layer: 3,
      status: 'stable',
      componentId: 'ATC-VM-001',
      dependencies: ['ATC-LANG', 'GOS-ROOT']
    },
    {
      id: 'SHV-BOX',
      label: 'Model Sandbox & Quantization (INT4/FP16)',
      group: 'runtime',
      layer: 3,
      status: 'stable',
      componentId: 'SHV-BOX-001',
      dependencies: ['GOS-ROOT']
    },

    // Layer 4: Interconnect APIs & Developer Tooling
    {
      id: 'SHV-API',
      label: 'Music Agent Interconnect API',
      group: 'service',
      layer: 4,
      status: 'stable',
      componentId: 'SHV-API-001',
      dependencies: ['SHV-CORE']
    },
    {
      id: 'SHV-CLI',
      label: 'ShivaCore CLI & Developer Tools',
      group: 'service',
      layer: 4,
      status: 'stable',
      componentId: 'SHV-CLI-001',
      dependencies: ['ATC-LANG']
    },
    {
      id: 'ATC-LANG',
      label: 'ATCLang Compiler (atcc)',
      group: 'service',
      layer: 4,
      status: 'stable',
      componentId: 'ATC-LANG-001',
      dependencies: ['ATC-VM']
    },
    {
      id: 'AUR-EXP',
      label: 'Lossless Audio Exporter',
      group: 'service',
      layer: 4,
      status: 'stable',
      componentId: 'AUR-EXP-001',
      dependencies: ['ATC-CIS']
    },

    // Layer 5: Cryptography & Provenance
    {
      id: 'ATC-CIS',
      label: 'ATC-CIS Content Identity Hash',
      group: 'blockchain',
      layer: 5,
      status: 'stable',
      componentId: 'ATC-CIS-001',
      dependencies: ['ATC-MRK', 'ATC-WTR']
    },
    {
      id: 'ATC-MRK',
      label: 'Merkle Provenance Tree',
      group: 'blockchain',
      layer: 5,
      status: 'stable',
      componentId: 'ATC-MRK-001',
      dependencies: ['ATC-CRT']
    },
    {
      id: 'ATC-WTR',
      label: 'Psychoacoustic Watermarking (19.5-21 kHz)',
      group: 'blockchain',
      layer: 5,
      status: 'stable',
      componentId: 'ATC-WTR-001',
      dependencies: []
    },
    {
      id: 'ATC-ROY',
      label: 'Smart Contract Royalty Splitter',
      group: 'blockchain',
      layer: 5,
      status: 'stable',
      componentId: 'ATC-ROY-001',
      dependencies: ['ATC-VM', 'ATC-WAL']
    },

    // Layer 6: Distributed Clients & User Interfaces
    {
      id: 'AUR-ATC',
      label: 'DAW-to-ATC Minting Bridge',
      group: 'subsystem',
      layer: 6,
      status: 'stable',
      componentId: 'AUR-ATC-001',
      dependencies: ['ATC-CRT', 'ATC-WAL']
    },
    {
      id: 'ATC-WAL',
      label: 'ATC Secure Wallet Engine',
      group: 'blockchain',
      layer: 6,
      status: 'stable',
      componentId: 'ATC-WAL-001',
      dependencies: []
    },
    {
      id: 'ATC-CRT',
      label: 'Genesis Mint & Certificate Engine',
      group: 'blockchain',
      layer: 6,
      status: 'stable',
      componentId: 'ATC-CRT-001',
      dependencies: ['ATC-CORE']
    },
    {
      id: 'ATC-MIN',
      label: 'ATC Hybrid Miner & Worker',
      group: 'blockchain',
      layer: 6,
      status: 'stable',
      componentId: 'ATC-MIN-001',
      dependencies: ['ATC-CORE']
    },
    {
      id: 'AUR-KAR',
      label: 'Karaoke Synchronizer & Player',
      group: 'subsystem',
      layer: 6,
      status: 'stable',
      componentId: 'AUR-KAR-001',
      dependencies: ['AUR-DAW']
    }
  ]
};

// 36. Hardware & People Registries for Single Source of Truth
export interface HardwareComponentItem {
  id: string;
  name: string;
  type: 'CPU' | 'GPU' | 'Audio DSP' | 'NPU' | 'Storage' | 'Bus';
  spec: string;
  driverId: string;
  supportedArchitectures: string[];
  status: 'Certified' | 'Standard' | 'Experimental';
}

export const HARDWARE_REGISTRY_COMPONENTS: HardwareComponentItem[] = [
  {
    id: 'GOS-HW-CPU-01',
    name: 'Unified CPU Microarchitecture HAL',
    type: 'CPU',
    spec: 'x86_64 (AVX-512, SSE4.2) / ARM64 (NEON, SVE2), Risc-V 64GC',
    driverId: 'GOS-HAL-001',
    supportedArchitectures: ['AMD Zen 3/4/5', 'Intel Core 12-14th Gen', 'Apple M-Series', 'Ampere Altra'],
    status: 'Certified'
  },
  {
    id: 'GOS-HW-GPU-01',
    name: 'Vulkan / SPIR-V Raytracing GPU Array',
    type: 'GPU',
    spec: 'Vulkan 1.3+, WebGPU Native, NVENC / AMF Hardware Video Pipeline',
    driverId: 'GOS-DRV-001',
    supportedArchitectures: ['NVIDIA RTX 30/40/50', 'AMD RDNA 2/3', 'Apple Metal 3', 'Intel Arc'],
    status: 'Certified'
  },
  {
    id: 'GOS-HW-DSP-01',
    name: 'Dedicated Low-Latency Audio DSP',
    type: 'Audio DSP',
    spec: '32-Bit Float 192kHz, <1.2ms ASIO/CoreAudio Buffer, Hardware Ring Buffer',
    driverId: 'AUR-ENG-001',
    supportedArchitectures: ['Direct Hardware Ring DMA', 'USB Audio Class 3.0', 'PCIe Audio Enclave'],
    status: 'Certified'
  },
  {
    id: 'GOS-HW-NPU-01',
    name: 'Neural Processing Unit Accelerator',
    type: 'NPU',
    spec: 'FP16 / INT8 Matrix Tensor Multiplication Engine (45+ TOPS)',
    driverId: 'SHV-CORE-001',
    supportedArchitectures: ['Qualcomm Hexagon', 'Intel NPU', 'Apple Neural Engine', 'AMD XDNA'],
    status: 'Certified'
  },
  {
    id: 'GOS-HW-NVM-01',
    name: 'DirectStorage NVMe Controller',
    type: 'Storage',
    spec: 'PCIe 4.0/5.0 x4 NVMe, Zero-Copy Direct DMA to VRAM',
    driverId: 'GOS-HAL-001',
    supportedArchitectures: ['NVMe 1.4/2.0b', 'UFS 4.0'],
    status: 'Certified'
  }
];

export interface PeopleRegistryItem {
  id: string;
  name: string;
  role: string;
  team: string;
  gpgKeyFingerprint: string;
  authorizedComponents: string[];
  securityClearance: 'Level 5 (Root)' | 'Level 4 (Core)' | 'Level 3 (Developer)' | 'Level 2 (Auditor)';
}

export const PEOPLE_REGISTRY_ROLES: PeopleRegistryItem[] = [
  {
    id: 'PEOPLE-001',
    name: 'Michael Worob',
    role: 'Chief Architect & Project Lead',
    team: 'Globus OS Architecture Board',
    gpgKeyFingerprint: '9E4A 28B1 F509 38D2 C451 90A4 B5C2 71E0 4D88 19A2',
    authorizedComponents: ['GOS-KRN-001', 'SHV-CORE-001', 'AUR-SHL-001', 'ATC-NODE-001'],
    securityClearance: 'Level 5 (Root)'
  },
  {
    id: 'PEOPLE-002',
    name: 'ShivaCore Core Systems Team',
    role: 'Autonomous AI & LLM Systems',
    team: 'ShivaCore AI Engineering',
    gpgKeyFingerprint: '41D0 892C 7E14 B9F2 30A1 C529 11F8 4E92 7B10 D482',
    authorizedComponents: ['SHV-CORE-001', 'SHV-LLM-001', 'SHV-AGT-001', 'AUR-VOX-001'],
    securityClearance: 'Level 4 (Core)'
  },
  {
    id: 'PEOPLE-003',
    name: 'Aurora Audio & DSP Lab',
    role: 'DAW Engine & Multi-Track Synthesis',
    team: 'Creative Audio Systems',
    gpgKeyFingerprint: '77B3 A109 25F4 C091 D382 4E71 9092 1A44 68E1 2C90',
    authorizedComponents: ['AUR-ENG-001', 'AUR-MUS-001', 'GOS-SVC-047'],
    securityClearance: 'Level 4 (Core)'
  },
  {
    id: 'PEOPLE-004',
    name: 'A-TownChain Protocol Guild',
    role: 'Consensus & Crypto Enclave Security',
    team: 'A-TownChain Foundation',
    gpgKeyFingerprint: 'A0B1 C2D3 E4F5 6789 0123 4567 89AB CDEF 0123 4567',
    authorizedComponents: ['ATC-NODE-001', 'ATC-WAL-001', 'ATC-MIN-001', 'GOS-ATC-VM'],
    securityClearance: 'Level 4 (Core)'
  },
  {
    id: 'PEOPLE-005',
    name: 'DefenderGPT & BridgeSentinelGPT',
    role: 'Automated Formal Verification & Static Security Auditor',
    team: 'Autonomous Security Auditing AI',
    gpgKeyFingerprint: 'ED25 5190 C0DE 4E54 11CA 8899 BB22 4477 AA11 9900',
    authorizedComponents: ['ALL (Static & Dynamic Bytecode Audit)'],
    securityClearance: 'Level 2 (Auditor)'
  }
];

// Helper to normalize any MasterRegistryComponent into complete SoftwareObjectModel
export function toSoftwareObjectModel(comp: MasterRegistryComponent): SoftwareObjectModel {
  return {
    identity: comp.identity || {
      id: comp.id,
      docId: comp.docType ? `${comp.docType}-${comp.shortId}-001` : `COMP-${comp.shortId}-001`,
      name: comp.name,
      type: (comp.category === 'AI' ? 'AI Core' : comp.category === 'Core' ? 'Kernel' : comp.category === 'Blockchain' ? 'Blockchain Node' : 'Service') as any,
      version: comp.version
    },
    ownership: comp.ownership || {
      project: comp.id.startsWith('ATC') ? 'A-TownChain' : comp.id.startsWith('SHV') ? 'ShivaCore' : comp.id.startsWith('AUR') ? 'Aurora' : 'Globus OS',
      repository: comp.repository,
      maintainer: comp.maintainer,
      license: comp.license
    },
    architecture: comp.architecture || {
      parent: comp.id === 'GOS-KRN-001' ? undefined : 'GOS-KRN-001',
      components: [comp.name, `${comp.shortId}-Submodule`, `${comp.shortId}-API-Handler`],
      dependencies: comp.dependencies,
      interfaces: comp.apis
    },
    runtime: comp.runtime || {
      os: 'Globus OS (Posix / Bare-Metal)',
      cpu: comp.hardwareRequirements || 'x86_64 / ARM64',
      gpu: comp.category === 'AI' || comp.category === 'UI' ? 'Vulkan 1.3+' : undefined,
      ram: '2GB - 8GB',
      storage: 'NVMe SSD'
    },
    api: comp.api || {
      input: [comp.inputs],
      output: [comp.outputs],
      endpoints: comp.apis,
      events: [`${comp.shortId}_INITIALIZED`, `${comp.shortId}_HEARTBEAT`, `${comp.shortId}_ERROR`]
    },
    security: comp.security || {
      permissions: comp.permissions,
      trustLevel: comp.permissions.some(p => p.toLowerCase().includes('ring-0') || p.toLowerCase().includes('kernel')) ? 'Kernel Ring 0' : 'System High',
      signing: 'Ed25519-Signed & ATC-Verified',
      auditStatus: 'Certified'
    },
    testing: comp.testing || {
      unit: comp.testStatus,
      integration: 'Passed in Multi-Node CI/CD',
      e2e: 'Full Sandbox Simulation Passed',
      security: comp.securityStatus,
      coveragePercent: comp.testStatus.includes('99') ? 99.4 : comp.testStatus.includes('100') ? 100 : 94.8
    },
    operations: comp.operations || {
      installation: `gos-pkg install ${comp.shortId.toLowerCase()}`,
      configuration: comp.configuration,
      monitoring: `gos-top --service ${comp.shortId.toLowerCase()}`,
      backup: 'Automated Snapshot via ATC State Enclave',
      recovery: 'Instant Rollback with Atomic Dual-Partition Boot'
    },
    lifecycle: comp.lifecycle || {
      stage: comp.lifecycleStage || (comp.status === 'Active' ? 'STABLE' : comp.status === 'Planned' ? 'DESIGN' : 'BETA'),
      stabilityRating: comp.status === 'Active' ? 'Production-Ready' : 'Experimental',
      lastUpdated: '2026-09-04'
    },
    description: comp.description,
    tags: [comp.category, comp.language, comp.status, comp.docType || 'COMP']
  };
}
