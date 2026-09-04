import { WikiChapter, MasterRegistryComponent, WikiGlossaryTerm } from '../types/wikiTypes';
import { ALL_SOFTWARE_INVENTORY_COMPONENTS } from './softwareInventoryData';

// Master Component Registry spanning all 48 software modules across Globus OS, Aurora DAW, ShivaCore & A-TownChain
export const MASTER_REGISTRY_COMPONENTS: MasterRegistryComponent[] = ALL_SOFTWARE_INVENTORY_COMPONENTS;

const LEGACY_INLINE_COMPONENTS: MasterRegistryComponent[] = [
  {
    id: 'GOS-KRN-001',
    shortId: 'GOS-KRN',
    name: 'Globus Microkernel',
    category: 'Core',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/globus-os/kernel',
    maintainer: 'Globus Core Team (Worob/ShivaCore)',
    dependencies: ['LLVM Compiler', 'Bare-Metal HAL'],
    apis: ['Syscall API v1', 'IPC Enclave API', 'Process Scheduler'],
    inputs: 'Hardware Interrupts, Syscalls, Page Faults',
    outputs: 'Thread Execution, Memory Mapping, Hardware IO',
    configuration: '/etc/globus/kernel.toml',
    permissions: ['Ring-0 / Supervisor', 'Hardware Access'],
    hardwareRequirements: 'x86_64 or ARM64 with VT-x/AMD-V, 2GB RAM min.',
    testStatus: '99.4% Line Coverage (KUnit / Loom Concurrency)',
    securityStatus: 'Zero-Panic Formal Verification Verified',
    version: '1.0.4-LTS',
    license: 'GPL-3.0-or-later with ATC Runtime Exception',
    description: 'Mikrokernel der nächsten Generation in reinem Rust. Garantiert Speichersicherheit, Zero-Cost IPC und strikte Prozess-Isolation.'
  },
  {
    id: 'GOS-HAL-001',
    shortId: 'GOS-HAL',
    name: 'Hardware Abstraction Layer',
    category: 'Core',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/globus-os/hal',
    maintainer: 'Globus Systems Engineering',
    dependencies: ['GOS-KRN'],
    apis: ['HAL Bus API', 'ACPI/UEFI Provider', 'PCIe Device Router'],
    inputs: 'ACPI Tables, Device Descriptors, PCIe Enumerate',
    outputs: 'Normalized Device Tree, DMA Buffers',
    configuration: '/etc/globus/hal.conf',
    permissions: ['Kernel Space DMA Access'],
    hardwareRequirements: 'PCIe 3.0+ Root Complex',
    testStatus: 'Passing on AMD Zen 4, Intel 14th Gen, Apple M-Series',
    securityStatus: 'IOMMU Guard Active',
    version: '1.0.2',
    license: 'Apache-2.0',
    description: 'Abstrahiert CPU-, Chipsatz-, Timer- und Bus-Strukturen für plattformunabhängige Treiber.'
  },
  {
    id: 'GOS-DRV-001',
    shortId: 'GOS-DRV',
    name: 'Unified Driver Framework',
    category: 'Hardware',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/globus-os/drivers',
    maintainer: 'Globus Hardware Ecosystem',
    dependencies: ['GOS-HAL'],
    apis: ['Driver Binding API', 'Vulkan/DRM Interface', 'ALSA/Aurora Audio Core'],
    inputs: 'Raw I/O Ports, MMIO Registers',
    outputs: 'Userspace Character/Block Devices',
    configuration: '/etc/globus/drivers.json',
    permissions: ['Userspace Isolated Driver Permissions'],
    hardwareRequirements: 'GPU with Vulkan 1.3 / Audio DAC',
    testStatus: 'Automated Hardware Lab Testbed',
    securityStatus: 'Userspace Sandbox Isolation',
    version: '1.1.0',
    license: 'MIT / Apache-2.0 Dual',
    description: 'Treiberarchitektur, die Grafik-, Audio- und Netzwerk-Treiber im geschützten Userspace ausführt.'
  },
  {
    id: 'AUR-SHL-001',
    shortId: 'AUR-SHL',
    name: 'Aurora Desktop Shell',
    category: 'UI',
    language: 'TypeScript',
    status: 'Active',
    repository: 'github.com/globus-os/aurora-shell',
    maintainer: 'Aurora Design & Frontend Guild',
    dependencies: ['GOS-DRV', 'WebGPU / Chromium Compositor'],
    apis: ['Aurora IPC UI Bridge', 'Window Manager API', 'Theme Provider'],
    inputs: 'Pointer Events, Touch Gestures, Keyboard, Shiva Intents',
    outputs: 'Composited 60-144 FPS Framerate, Audio Feedback',
    configuration: '~/.aurora/shell.json',
    permissions: ['Display Server, Audio Output, Input Handling'],
    hardwareRequirements: 'OpenGL 4.5+ or WebGPU Capable Display',
    testStatus: '100% Playwright Visual Regression Passed',
    securityStatus: 'CSP Level 3 + Strict Sandbox',
    version: '1.4.0',
    license: 'Proprietary Core / MIT Open Client',
    description: 'Moderne, dynamische Benutzeroberfläche mit Neon-Akzenten, Docking-System, Split-Views und nahtloser ShivaCore-Integration.'
  },
  {
    id: 'SHV-CORE-001',
    shortId: 'SHV-CORE',
    name: 'ShivaCore Master AI Orchestrator',
    category: 'AI',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/globus-os/shivacore',
    maintainer: 'ShivaCore AI Labs (Worob)',
    dependencies: ['GOS-KRN', 'CUDA / ROCm / Vulkan Kompute'],
    apis: ['ShivaCore Intent API', 'Agent Orchestration Protocol', 'Toolchain API'],
    inputs: 'Prompts, Audio Stems, MIDI, System Metrics, Code Context',
    outputs: 'Workflows, Tool Executions, Inferences, Content Hashes',
    configuration: '/etc/shivacore/orchestrator.yaml',
    permissions: ['AI Execution Enclave, IPC Broadcast, Tool Calling'],
    hardwareRequirements: 'Min 6GB VRAM (Low-VRAM Engine) or 16GB System RAM',
    testStatus: 'Benchmarked across 500+ Multi-Modal Evaluation Tests',
    securityStatus: 'DefenderGPT & BridgeSentinelGPT Audited',
    version: '2.0.0-PRO',
    license: 'ATC Ecosystem License',
    description: 'Zentrale Intelligenz- und Agentenplattform des Globus OS Ökosystems. Koordiniert lokale LLMs, Generatoren und Toolchains.'
  },
  {
    id: 'ATC-NODE-001',
    shortId: 'ATC-NODE',
    name: 'A-TownChain Validator Node',
    category: 'Blockchain',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/atownchain/core-node',
    maintainer: 'A-TownChain Foundation',
    dependencies: ['BLAKE3', 'Ed25519 Enclave', 'RocksDB'],
    apis: ['JSON-RPC 2.0', 'P2P GossipSub', 'ATC Asset Registry API'],
    inputs: 'Transactions, Block Proposals, Provenance Manifests',
    outputs: 'Signed Blocks, State Commitments, Receipts',
    configuration: '/etc/atownchain/node.toml',
    permissions: ['Network Port 9832 (P2P), 8545 (RPC)'],
    hardwareRequirements: '4 Cores, 8GB RAM, NVMe SSD (500GB)',
    testStatus: 'Stress Tested to 4,500 TPS in Devnet',
    securityStatus: 'Formal Proof of Consensus Safety',
    version: '1.2.8',
    license: 'GPL-3.0',
    description: 'Robuster Validierungsknoten für das A-TownChain Netzwerk mit Proof-of-History und PoS-Finalität.'
  },
  {
    id: 'ATC-WAL-001',
    shortId: 'ATC-WAL',
    name: 'ATC Secure Wallet Engine',
    category: 'Blockchain',
    language: 'TypeScript',
    status: 'Active',
    repository: 'github.com/atownchain/wallet-core',
    maintainer: 'ATC Security & Cryptography Team',
    dependencies: ['WebCrypto / BIP-39', 'Ed25519', 'Post-Quantum Dilithium'],
    apis: ['Signer API', 'Balance Query API', 'Asset Provenance Registry'],
    inputs: 'User PIN, Passphrase, Signing Request',
    outputs: 'Cryptographic Signatures, Export Manifest Bindings',
    configuration: 'Encrypted Vault Storage (PBKDF2/AES-256-GCM)',
    permissions: ['Secure Enclave Signing Isolation'],
    hardwareRequirements: 'Secure Element / TPM 2.0 optional',
    testStatus: 'Passed Third-Party Pen-Tests',
    securityStatus: 'Zero-Key-Leakage Enclave Protected',
    version: '1.1.5',
    license: 'Apache-2.0',
    description: 'Sichere Creator- und Benutzer-Wallet zur Verwaltung von Token, Musik-NFTs und Urheber-Signaturen.'
  },
  {
    id: 'ATC-MIN-001',
    shortId: 'ATC-MIN',
    name: 'ATC Hybrid Miner & Compute Worker',
    category: 'Mining',
    language: 'C/C++',
    status: 'Active',
    repository: 'github.com/atownchain/miner',
    maintainer: 'A-TownChain Mining Guild',
    dependencies: ['OpenCL 2.0+', 'CUDA 12.0+'],
    apis: ['Stratum V2 Protocol', 'Miner Telemetry API'],
    inputs: 'Block Header Hash, Target Difficulty, AI Compute Jobs',
    outputs: 'Valid Proof-of-Useful-Work (PoUW) Nonce',
    configuration: '~/.atownchain/miner.conf',
    permissions: ['Direct GPU Compute Access'],
    hardwareRequirements: 'Dedicated GPU (NVIDIA RTX / AMD Radeon)',
    testStatus: 'Efficiency Optimized (99.8% Shares Accepted)',
    securityStatus: 'MinerWatcherGPT Anti-Bot Protected',
    version: '1.0.9',
    license: 'GPL-3.0',
    description: 'Hochoptimierter Miner, der kryptographische Hash-Berechnungen mit nützlicher KI-Inferenz (Proof of Useful Work) verbindet.'
  },
  {
    id: 'ATC-VM-001',
    shortId: 'ATC-VM',
    name: 'ATC WebAssembly Virtual Machine',
    category: 'Runtime',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/atownchain/atc-vm',
    maintainer: 'ATC Virtual Machine Working Group',
    dependencies: ['Wasmtime', 'GOS-KRN'],
    apis: ['Contract Execution API', 'Gas Metering API', 'State Read/Write'],
    inputs: 'Compiled Wasm Bytecode, Contract Call Arguments',
    outputs: 'Execution State Diff, Return Values, Gas Consumed',
    configuration: 'Built-in Node Configuration',
    permissions: ['Sandboxed Deterministic Memory Execution'],
    hardwareRequirements: 'Standard CPU',
    testStatus: 'Deterministic Across 1,000,000 Fuzz Test Cases',
    securityStatus: 'Reentrancy Protected & Stack Limited',
    version: '1.0.0',
    license: 'Apache-2.0',
    description: 'Deterministische Wasm-Ausführungsumgebung für Smart Contracts in ATCLang und Rust.'
  },
  {
    id: 'ATC-LANG-001',
    shortId: 'ATC-LANG',
    name: 'ATCLang Compiler & Toolchain',
    category: 'Language',
    language: 'Rust',
    status: 'Active',
    repository: 'github.com/atownchain/atclang',
    maintainer: 'ATCLang Language Committee',
    dependencies: ['LLVM Backend', 'Wasm-Opt'],
    apis: ['Compiler CLI (`atcc`)', 'Language Server Protocol (LSP)'],
    inputs: '.atc Source Code Files',
    outputs: 'Optimized Wasm Bytecode + ABI Definition JSON',
    configuration: 'atc.toml project manifest',
    permissions: ['Developer Tooling (User Space)'],
    hardwareRequirements: 'Standard Developer Machine',
    testStatus: '100% Spec Compliant Test Suite',
    securityStatus: 'Static Type Checking + Overflow Trapping',
    version: '0.9.4',
    license: 'Apache-2.0',
    description: 'Typensichere, ressourcenorientierte Programmiersprache für A-TownChain Smart Contracts und Assets.'
  },
  {
    id: 'AUR-IMG-001',
    shortId: 'AUR-IMG',
    name: 'Aurora Image AI Suite',
    category: 'AI',
    language: 'Python',
    status: 'Active',
    repository: 'github.com/globus-os/aurora-image-ai',
    maintainer: 'Aurora Visual Media Team',
    dependencies: ['Torch / TensorRT', 'Diffusers Engine'],
    apis: ['Image Generation API', 'Inpainting/Outpainting API', 'Upscale Core'],
    inputs: 'Text Prompts, Source Images, ControlNet Pose/Edge Maps',
    outputs: 'High-Res PNG/WebP (Up to 8K), Latent Embeddings',
    configuration: '/etc/aurora/image_engine.toml',
    permissions: ['VRAM Compute Allocation, Local Storage Write'],
    hardwareRequirements: 'NVIDIA GPU (min 6GB VRAM) or Apple Silicon M2+',
    testStatus: 'Passed Photorealism Quality Gates',
    securityStatus: 'C2PA & ATC Cryptographic Watermarking Embedded',
    version: '2.1.0',
    license: 'Commercial / Studio Pro',
    description: 'Hochpräzise Bildgenerierungs- und Retusche-Engine für Album-Cover, Concept Art und UI-Texturen.'
  },
  {
    id: 'AUR-MUS-001',
    shortId: 'AUR-MUS',
    name: 'Aurora Music AI & DAW Engine',
    category: 'AI',
    language: 'Python',
    status: 'Active',
    repository: 'github.com/globus-os/aurora-music-ai',
    maintainer: 'Aurora Audio Engineering (Worob)',
    dependencies: ['WebAudio Core', 'ONNX Runtime', 'Soundfile'],
    apis: ['Music Generation API', 'Stem Separation API', 'Mastering DSP API'],
    inputs: 'Style Tags, BPM, Musical Key, Custom Lyrics, Voice Reference',
    outputs: '32-Bit Float Audio Stems, MIDI Sequences, Mixed Master WAV',
    configuration: '~/.aurora/music_studio.json',
    permissions: ['Low-Latency Audio Server (JACK/ALSA), VFS File Cache'],
    hardwareRequirements: '4-Core CPU, 8GB RAM, Dedicated GPU Recommended',
    testStatus: 'Tested with 2,500 Studio Production Tracks',
    securityStatus: 'ATC-CIS Generation Hash & Psychoacoustic Watermark Attached',
    version: '1.4.2',
    license: 'A-Town Music Studio Enterprise',
    description: 'Vollwertige KI-Musikproduktions-Suite mit Multi-Track DAW, Songtext-Generator v1.0, Stem-Splitting und Master-Profilen.'
  },
  {
    id: 'AUR-VID-001',
    shortId: 'AUR-VID',
    name: 'Aurora Video AI Generator',
    category: 'AI',
    language: 'Python',
    status: 'Planned',
    repository: 'github.com/globus-os/aurora-video-ai',
    maintainer: 'Aurora Cinematic Group',
    dependencies: ['PyTorch 2.3', 'FFmpeg Native Hardware NVENC'],
    apis: ['Video Interpolation API', 'Music-Sync Visualizer API'],
    inputs: 'Audio Tracks, Lyric Timestamps, Moodboards, Camera Scripts',
    outputs: '4K ProRes / MP4 H.265 Visualizer & Music Videos',
    configuration: '/etc/aurora/video.yaml',
    permissions: ['Hardware Video Encoder Access'],
    hardwareRequirements: '16GB+ VRAM GPU',
    testStatus: 'Architecture Specification Stage',
    securityStatus: 'Signed Provenance Video Container',
    version: '0.5.0-Alpha',
    license: 'A-Town Studio Pro',
    description: 'Geplante Videogenerierungs-Pipeline für KI-Musikvideos, synchronisierte Visualizer und 3D-Cinematics.'
  }
];

export const WIKI_GLOSSARY: WikiGlossaryTerm[] = [
  {
    term: 'Globus OS',
    category: 'Operating System',
    definition: 'Modulares, sicherheitszentriertes Betriebssystem mit Rust-Mikrokernel, hardwarebeschleunigter Aurora Shell und nativer ShivaCore-KI-Integration.',
    referenceId: 'GOS-KRN-001'
  },
  {
    term: 'ShivaCore',
    category: 'AI Platform',
    definition: 'Zentraler KI-Master-Orchestrator, der Aufgaben plant, Modelle auswählt, Toolchains ausführt und Workflows im gesamten System automatisiert.',
    referenceId: 'SHV-CORE-001'
  },
  {
    term: 'Aurora',
    category: 'Design & Application Suite',
    definition: 'Das Oberflächen-, Shell- und Studio-Framework von Globus OS, einschließlich Aurora DAW, Music AI, Image AI und 3D AI.',
    referenceId: 'AUR-SHL-001'
  },
  {
    term: 'A-TownChain (ATC)',
    category: 'Blockchain',
    definition: 'Hochperformante Layer-1 Blockchain mit Proof-of-History und PoS-Finalität für manipulationssichere Urheber- und Asset-Registrierungen.',
    referenceId: 'ATC-NODE-001'
  },
  {
    term: 'ATC-CIS (Content Identity Standard)',
    category: 'Cryptographic Standard',
    definition: 'Kryptografischer Standard zur Erzeugung von kanonischen Generation-Hashes und Wallet-Signaturen bei jeder AI-Erzeugung.',
    referenceId: 'ATC-WAL-001'
  },
  {
    term: 'ATCLang',
    category: 'Programming Language',
    definition: 'Ressourcenorientierte Sprache zur Entwicklung von Smart Contracts und dezentralen Logiken auf der A-TownChain Virtual Machine (ATC-VM).',
    referenceId: 'ATC-LANG-001'
  },
  {
    term: 'Wallet',
    category: 'Security / Web3',
    definition: 'Kryptographischer Schlüsselspeicher zur Verwaltung von Benutzeridentitäten, Tokenbeständen und unwiderruflichen Eigentumsnachweisen.',
    referenceId: 'ATC-WAL-001'
  },
  {
    term: 'PoUW (Proof of Useful Work)',
    category: 'Consensus / Mining',
    definition: 'Konsens- und Mining-Mechanismus von A-TownChain, bei dem Berechnungen gleichzeitig zur Ausführung von KI-Inferenz-Jobs genutzt werden.',
    referenceId: 'ATC-MIN-001'
  },
  {
    term: 'Microkernel',
    category: 'OS Architecture',
    definition: 'Minimalistischer Kernel, der nur Scheduling, Adressräume und IPC bereitstellt. Alle Treiber und Dienste laufen isoliert im Userspace.',
    referenceId: 'GOS-KRN-001'
  },
  {
    term: 'Zero Trust',
    category: 'Security Model',
    definition: 'Sicherheitsarchitektur, bei der jedem Zugriff, jeder IPC-Nachricht und jedem Plugin standardmäßig misstraut wird, bis eine Verifikation vorliegt.',
    referenceId: 'GOS-SEC-001'
  },
  {
    term: 'Psychoakustisches Watermark',
    category: 'Audio Cryptography',
    definition: 'In das Audiosignal (19.5 - 21.0 kHz) unaudibel eingeprägter kryptografischer Token, der auch bei MP3-Kompression und ID3-Löschung lesbar bleibt.',
    referenceId: 'AUR-MUS-001'
  },
  {
    term: 'Provenance Tree',
    category: 'Asset Lineage',
    definition: 'Kryptografische Baumstruktur, die die Historie eines digitalen Inhalts von der Genesis (Prompt) über Arrangements bis zu Remixen dokumentiert.',
    referenceId: 'ATC-NODE-001'
  }
];

export const GLOBUS_WIKI_CHAPTERS: WikiChapter[] = [
  {
    id: '00',
    number: '00',
    title: 'Wiki Core',
    subtitle: 'Startseite, Dokumentationsstandards & System-Glossar',
    icon: 'Compass',
    category: 'Core',
    subsections: [
      {
        id: '00.1',
        title: 'Startseite & Systemstatus',
        summary: 'Projektübersicht, aktuelle Systemversion v1.0.4-LTS, Betriebsstatus und Quicklinks.',
        tags: ['Overview', 'Status', 'Quickstart'],
        content: [
          {
            type: 'callout',
            calloutType: 'info',
            title: 'Globus OS / A-TownChain / ShivaCore Ökosystem Status: ALL SYSTEMS OPERATIONAL',
            content: 'Globus OS v1.0.4-LTS läuft stabil. A-TownChain Blockhöhe: #1,842,904. ShivaCore Master KI: Online (Latenz: 14ms). Aurora Music Studio DAW: Bereit.'
          },
          {
            type: 'text',
            title: 'Zweck dieses Software-Wikis',
            content: 'Dieses Wiki ist das offizielle technische Engineering-Handbook, Architektur-Kompendium und die zentrale CMDB (Component Management Database) für das gesamte Globus OS, ShivaCore, Aurora Studio und A-TownChain Ökosystem. Jede Komponente besitzt eine eindeutige ID nach dem Standard `GOS-<CATEGORY>-<NUMBER>`.'
          },
          {
            type: 'table',
            title: 'Rollen-basierte Quicklinks',
            headers: ['Rolle', 'Schwerpunkte', 'Empfohlener Einstieg'],
            rows: [
              ['Entwickler (Dev)', 'APIs, SDKs, ATCLang, Git Workflow, Build-Pipelines', '08. APIs & SDKs / 14. Developer Handbook'],
              ['System-Administrator', 'Kernel-Parameter, Deployment, ISO-Installation, Monitoring', '16. Monitoring / 17. Installation & Deployment'],
              ['KI- & Audio-Producer', 'Aurora DAW, Song Text Generator v1.0, Prompting, Stem-Engine', '05. Bedienungshinweise / 06. Pipelines (Music)'],
              ['Blockchain-Validator / Miner', 'ATC-Node einrichten, Proof-of-Useful-Work, Staking & Wallets', '13. Blockchain Documentation / 03. Komponenten-Liste']
            ]
          }
        ]
      },
      {
        id: '00.2',
        title: 'Dokumentationsstandards & RFC-System',
        summary: 'Strukturrichtlinien, SemVer 2.0, Deprecation Policy und Proposal-System.',
        tags: ['Standards', 'RFC', 'SemVer'],
        content: [
          {
            type: 'text',
            title: 'RFC / Proposal Lifecycle',
            content: 'Jede Architektur- oder API-Änderung durchläuft folgende Phasen: Draft → Under Review → Approved → Implemented → Deprecated → Superseded.'
          },
          {
            type: 'code',
            codeLang: 'markdown',
            title: 'RFC Vorlage (atc-rfc-template.md)',
            content: `# RFC-0042: Generation-bound Content Hash Standard (ATC-CIS)\n**Author:** Michael Worob\n**Status:** Final\n**Target:** Aurora Music Studio / A-TownChain\n\n## Abstract\nJede AI-Generation erhält direkt bei Entstehung eine unveränderliche kryptographische Identität via SHA3-256 und Wallet-Signatur.`
          }
        ]
      },
      {
        id: '00.3',
        title: 'Glossar der Kernbegriffe',
        summary: 'Verbindliche Definitionen für Globus OS, ShivaCore, Aurora, A-TownChain und ATC.',
        tags: ['Glossary', 'Definitions'],
        content: [
          {
            type: 'table',
            title: 'Technisches Glossar',
            headers: ['Begriff', 'Kategorie', 'Definition'],
            rows: WIKI_GLOSSARY.map((g) => [g.term, g.category, g.definition])
          }
        ]
      }
    ]
  },
  {
    id: '01',
    number: '01',
    title: 'Systemübersicht',
    subtitle: 'Globus OS, ShivaCore, Aurora & A-TownChain',
    icon: 'Layers',
    category: 'Core',
    subsections: [
      {
        id: '01.1',
        title: 'Globus OS Vision & Systemgrenzen',
        summary: 'Das mikrokernel-basierte Universal-Betriebssystem für sichere KI- und Kreativanwendungen.',
        tags: ['Globus OS', 'Microkernel', 'Boot'],
        content: [
          {
            type: 'text',
            content: 'Globus OS trennt Kernel-Privilegien strikt von Treibern, Benutzeroberflächen und KI-Runtimes. Abstürzende Grafik- oder Audio-Treiber führen nicht zum Kernel-Panic, sondern werden in unter 2 Millisekunden transparent neu gestartet.'
          }
        ]
      },
      {
        id: '01.2',
        title: 'ShivaCore Master KI Orchestrator',
        summary: 'Die übergeordnete Intelligenzschicht: Intent Parsing, Memory, Tool-Calling und Permissions.',
        tags: ['ShivaCore', 'Master KI', 'Orchestration'],
        content: [
          {
            type: 'text',
            content: 'ShivaCore fungiert als systemweites Gehirn. Es liest Benutzerabsichten über natürliche Sprache, überwacht Systemressourcen und steuert spezialisierte Sub-Agenten für Musikproduktion, Bildgenerierung und Smart Contracts.'
          }
        ]
      },
      {
        id: '01.3',
        title: 'Aurora Studio & Shell',
        summary: 'Die Benutzeroberfläche und die spezialisierten Kreativ-Engines (Music, Image, Video, 3D).',
        tags: ['Aurora', 'UI', 'DAW'],
        content: [
          {
            type: 'text',
            content: 'Aurora vereint Multi-Track Audio Editing, AI-Songtext-Generierung mit Metrik-Analyse und Echtzeit-Effektketten in einem modularen Docking-Layout.'
          }
        ]
      },
      {
        id: '01.4',
        title: 'A-TownChain (ATC) Blockchain Core',
        summary: 'Dezentrales Asset-Register, Smart Contract Virtual Machine und Urheber-Kette.',
        tags: ['Blockchain', 'ATC', 'Ledger'],
        content: [
          {
            type: 'text',
            content: 'A-TownChain garantiert den unveränderbaren Nachweis von digitalen Assets, Audio-Stems und Urheberrechten ohne zentralen Mittelsmann.'
          }
        ]
      }
    ]
  },
  {
    id: '02',
    number: '02',
    title: 'Architektur',
    subtitle: 'Gesamtarchitektur, Prinzipien & Systemdiagramme',
    icon: 'Cpu',
    category: 'Architecture',
    subsections: [
      {
        id: '02.1',
        title: 'Gesamtarchitektur (Schichtenmodell)',
        summary: 'Vollständiges 8-Schichten-Modell von der Hardware bis zu Globus OS.',
        tags: ['Layers', 'Architecture', 'Overview'],
        content: [
          {
            type: 'ascii-diagram',
            title: '02.1 Gesamtarchitektur Schichtenmodell',
            content: `┌──────────────────────────────────────┐\n│              Globus OS               │\n├──────────────────────────────────────┤\n│              Aurora UI               │\n├──────────────────────────────────────┤\n│             ShivaCore AI             │\n├──────────────────────────────────────┤\n│ Applications / Studios / Tools       │\n├──────────────────────────────────────┤\n│ Runtime / APIs / SDKs / ATCLang      │\n├──────────────────────────────────────┤\n│ Blockchain / Network / Services      │\n├──────────────────────────────────────┤\n│ Kernel / HAL / Drivers               │\n├──────────────────────────────────────┤\n│ Hardware                             │\n└──────────────────────────────────────┘`
          },
          {
            type: 'text',
            content: 'Jede Schichte kommuniziert ausschließlich über formal verifizierte IPC-Schnittstellen mit den angrenzenden Ebenen.'
          }
        ]
      },
      {
        id: '02.2',
        title: 'Architekturprinzipien',
        summary: 'Modularität, Microkernel, Zero Trust, Offline First, Local AI & Reproduzierbare Builds.',
        tags: ['Principles', 'Zero Trust', 'Offline First'],
        content: [
          {
            type: 'table',
            title: 'Die 10 Kernprinzipien',
            headers: ['Prinzip', 'Bedeutung', 'Implementierung'],
            rows: [
              ['Modularität', 'Komponenten austauschbar ohne Rekompilierung des Gesamtsystems', 'Plugin-Manager & Wasm-Container'],
              ['Microkernel', 'Minimale Codebasis im Ring-0 für maximale Stabilität', 'Rust SeL4-inspirierter Kernel'],
              ['Zero Trust', 'Jede Anfrage wird kryptografisch authentifiziert', 'Ed25519 Token & Capabilities'],
              ['Offline First', 'Kreativ- und DAW-Tools funktionieren ohne Internetverbindung', 'Lokale Modelle & VFS Cache'],
              ['Local AI', 'Sensible Daten verlassen den Rechner nicht', 'Low-VRAM Engine (6GB VRAM optimiert)'],
              ['Blockchain-Assets', 'Jedes Werk besitzt einen kryptografischen Herkunftsnachweis', 'ATC-CIS Standard (Generation Hash)']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '03',
    number: '03',
    title: 'Komponenten-Liste',
    subtitle: 'Zentrale Component Registry & Master CMDB',
    icon: 'Server',
    category: 'Architecture',
    subsections: [
      {
        id: '03.1',
        title: 'Zentrale Component Registry',
        summary: 'Alle Systemkomponenten mit IDs, Kategorien, Programmiersprachen und Status.',
        tags: ['Components', 'CMDB', 'Registry'],
        content: [
          {
            type: 'table',
            title: 'Globus OS Systemkomponenten',
            headers: ['ID', 'Komponente', 'Kategorie', 'Sprache', 'Status'],
            rows: MASTER_REGISTRY_COMPONENTS.map((c) => [c.shortId, c.name, c.category, c.language, c.status])
          },
          {
            type: 'callout',
            calloutType: 'tip',
            title: 'Interaktive CMDB-Abfrage',
            content: 'Klicken Sie auf eine Komponente in der Master Registry (Kapitel 30), um Repository, Maintainer, Permissions, APIs und Hardware-Anforderungen im Detail einzusehen.'
          }
        ]
      }
    ]
  },
  {
    id: '04',
    number: '04',
    title: 'Funktionen',
    subtitle: 'Standardisierte Spezifikationen aller Systemfunktionen',
    icon: 'Terminal',
    category: 'System',
    subsections: [
      {
        id: '04.1',
        title: 'Standardstruktur einer Funktionsseite',
        summary: 'Aufbau: Zweck, Voraussetzungen, Ein-/Ausgaben, APIs, Security, Tests.',
        tags: ['Functions', 'Specification'],
        content: [
          {
            type: 'ascii-diagram',
            title: 'Standard-Funktions-Dokumentationsbaum',
            content: `Funktion\n├── Zweck\n├── Beschreibung\n├── Voraussetzungen\n├── Eingaben\n├── Verarbeitung\n├── Ausgaben\n├── APIs\n├── Konfiguration\n├── Berechtigungen\n├── Fehlerfälle\n├── Performance\n├── Security\n├── Beispiele\n└── Tests`
          },
          {
            type: 'text',
            content: 'Dieser Standard garantiert, dass sämtliche 200+ Systemfunktionen in Globus OS einheitlich und auditierbar beschrieben sind.'
          }
        ]
      }
    ]
  },
  {
    id: '05',
    number: '05',
    title: 'Bedienungshinweise',
    subtitle: 'Handbücher für Benutzer, KI, Blockchain & Entwickler',
    icon: 'BookOpen',
    category: 'Operations',
    subsections: [
      {
        id: '05.1',
        title: '05.1 Benutzerhandbuch',
        summary: 'Installation, Ersteinrichtung, Desktop, Startmenü, Taskbar, Dateimanager & Audio-Setup.',
        tags: ['User Guide', 'Desktop', 'Setup'],
        content: [
          {
            type: 'text',
            content: 'Schritt-für-Schritt-Anleitung zur Ersteinrichtung von Globus OS nach dem Booten von USB oder Bare Metal.'
          }
        ]
      },
      {
        id: '05.2',
        title: '05.2 KI-Bedienung (ShivaCore)',
        summary: 'ShivaCore öffnen, Prompting, Agenten, Workflows, lokale Modelle & GPU-Auswahl.',
        tags: ['AI Guide', 'ShivaCore', 'Prompting'],
        content: [
          {
            type: 'text',
            content: 'Steuerung der ShivaCore Master KI über die Tastenkombination `Globus + Space` oder das Aurora Studio Panel.'
          }
        ]
      },
      {
        id: '05.3',
        title: '05.3 Blockchain-Bedienung (ATC)',
        summary: 'Wallet erstellen/importieren, Transaktionen, Staking, Mining & NFT-Minting.',
        tags: ['Blockchain Guide', 'Wallet', 'Mining'],
        content: [
          {
            type: 'text',
            content: 'Anleitung zur Verwaltung der ATC-Wallet, dem Senden von Transaktionen und der Verifikation von Asset-Hashes.'
          }
        ]
      },
      {
        id: '05.4',
        title: '05.4 Developer Bedienung',
        summary: 'SDK installieren, Projekt erstellen, Build, Test, Debug, Package & Plugin entwickeln.',
        tags: ['Developer Guide', 'SDK', 'Build'],
        content: [
          {
            type: 'code',
            codeLang: 'bash',
            title: 'Developer Quickstart CLI',
            content: `# Globus Toolchain installieren\ncurl -sSf https://get.globus-os.org | sh\n\n# Neues Projekt initialisieren\nglobus new audio-plugin my_reverb --template=rust-aurora\n\n# Im lokalen Simulator testen\nglobus dev --watch`
          }
        ]
      }
    ]
  },
  {
    id: '06',
    number: '06',
    title: 'Pipelines',
    subtitle: 'Build, CI/CD, KI, Music, Image, Video & Game Pipelines',
    icon: 'GitPullRequest',
    category: 'Engineering',
    subsections: [
      {
        id: '06.1',
        title: '06.1 OS Build Pipeline & 06.3 AI Pipeline',
        summary: 'Deterministische Build-Kette des Betriebssystems und Ablauf einer KI-Inferenz.',
        tags: ['Build', 'AI Pipeline', 'CI/CD'],
        content: [
          {
            type: 'ascii-diagram',
            title: '06.3 AI Pipeline Flussdiagramm',
            content: `Prompt\n  ↓\nIntent Detection\n  ↓\nTask Planning\n  ↓\nModel Selection\n  ↓\nInference\n  ↓\nPost Processing\n  ↓\nValidation\n  ↓\nAsset Registration\n  ↓\nHash (SHA3-256)\n  ↓\nWallet / Provenance\n  ↓\nExport`
          }
        ]
      },
      {
        id: '06.4',
        title: '06.4 Music Production Pipeline',
        summary: 'Vom Konzept über Lyrics, Komposition, Stem-Separation bis zum Master und Wallet Binding.',
        tags: ['Music', 'Pipeline', 'DAW'],
        content: [
          {
            type: 'ascii-diagram',
            title: '06.4 Aurora Music Pipeline',
            content: `Idea\n  ↓\nLyrics (Song Text Generator v1.0)\n  ↓\nComposition\n  ↓\nArrangement\n  ↓\nGeneration\n  ↓\nStem Separation\n  ↓\nMix\n  ↓\nMaster (Club Punch / Vintage Vinyl)\n  ↓\nMetadata\n  ↓\nHash (ATC-CIS)\n  ↓\nWallet Binding\n  ↓\nExport (.WAV + .aurmeta)`
          }
        ]
      }
    ]
  },
  {
    id: '07',
    number: '07',
    title: 'Programmiersprachen',
    subtitle: 'System-Level, Application, Graphics, Smart Contracts & Infrastructure',
    icon: 'Code',
    category: 'Engineering',
    subsections: [
      {
        id: '07.1',
        title: 'Technologiestack nach Ebenen',
        summary: 'Rust, C/C++, TypeScript, Python, C#, ATCLang, WGSL und YAML/TOML.',
        tags: ['Languages', 'Rust', 'TypeScript', 'ATCLang'],
        content: [
          {
            type: 'table',
            title: 'Sprachverteilung im Ökosystem',
            headers: ['Ebene', 'Sprachen', 'Hauptanwendung'],
            rows: [
              ['System-Level', 'Rust, C/C++', 'Kernel, HAL, Treiber, Blockchain-Node, Miner, Runtime'],
              ['Application & UI', 'TypeScript, Python', 'Aurora UI Shell, Web-Tools, KI-Training, Prototyping'],
              ['Graphics & Game', 'C#, C++, GLSL, WGSL', 'Aurora Game Engine, Shaders, WebGPU Rendering'],
              ['Smart Contracts', 'ATCLang, Wasm/Rust', 'Dezentrale Logiken, Asset Provenance Contracts'],
              ['Infrastruktur', 'YAML, TOML, Docker, Bash', 'CI/CD, Kubernetes Deployments, Konfigurationen']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '08',
    number: '08',
    title: 'APIs & SDKs',
    subtitle: 'System APIs, AI APIs, Blockchain APIs & Globus SDK Suite',
    icon: 'Share2',
    category: 'Engineering',
    subsections: [
      {
        id: '08.1',
        title: 'API & SDK Struktur',
        summary: 'System SDK, AI SDK, Blockchain SDK, Wallet SDK, Music SDK, Plugin SDK.',
        tags: ['APIs', 'SDK', 'Developer'],
        content: [
          {
            type: 'ascii-diagram',
            title: 'Globus SDK Baum',
            content: `Globus SDK\n├── System SDK\n├── AI SDK\n├── Blockchain SDK\n├── Wallet SDK\n├── Game SDK\n├── Music SDK\n├── Video SDK\n├── Graphics SDK\n└── Plugin SDK`
          }
        ]
      }
    ]
  },
  {
    id: '09',
    number: '09',
    title: 'Plugin-System',
    subtitle: 'Architektur, Sandboxing, Lifecycle & Marktplatz',
    icon: 'Box',
    category: 'Architecture',
    subsections: [
      {
        id: '09.1',
        title: 'Sichere Plugin-Architektur',
        summary: 'Application → Plugin Manager → Plugin API → Sandbox → Plugin.',
        tags: ['Plugins', 'Sandbox', 'Security'],
        content: [
          {
            type: 'ascii-diagram',
            title: 'Plugin-Sandbox Ablauf',
            content: `Application\n     ↓\nPlugin Manager\n     ↓\nPlugin API\n     ↓\nSandbox (Wasm / Process Isolation)\n     ↓\nPlugin`
          }
        ]
      }
    ]
  },
  {
    id: '10',
    number: '10',
    title: 'KI-Plattform',
    subtitle: 'Modell-, Agenten- & Tool-Registries sowie die 23 KI-Module',
    icon: 'Sparkles',
    category: 'AI',
    subsections: [
      {
        id: '10.1',
        title: 'Die 23 spezialisierten KI-Module',
        summary: 'Von ShivaCore AI über Story AI, Music AI, 3D Mesh AI bis hin zu Blockchain Security AI.',
        tags: ['AI Modules', 'Registries', 'ShivaCore'],
        content: [
          {
            type: 'table',
            title: 'KI-Modul Katalog',
            headers: ['Modul-Kategorie', 'Spezifische Module', 'Zweck'],
            rows: [
              ['Narrative & World', 'Story AI, Dialogue AI, Quest AI, World AI', 'Erzeugung von Lore, Dialogen und lebendigen Spielwelten'],
              ['Visual & Rendering', 'Image AI, Video AI, Rendering AI, Lighting AI, VFX AI', 'Echtzeit-Texturgenerierung, Beleuchtungs-Optimierung'],
              ['3D & Physical', '3D Model AI, Mesh AI, Texture AI, Material AI, Physics AI', 'Generierung von GLTF/USD-Assets und physikalischen Simulationen'],
              ['Audio & Music', 'Music AI, Stem Separation AI, Vocal Doubler, Metrik-Analyzer', 'Vollwertige Song-Erzeugung, Rhythmus- und Reim-Optimierung'],
              ['System & Security', 'Localization AI, Security AI, Blockchain Security AI', 'Automatische Mehrsprachigkeit, Smart-Contract-Auditing']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '11',
    number: '11',
    title: 'Security',
    subtitle: 'Zero-Trust, Secure Boot, DefenderGPT & LogChain',
    icon: 'Shield',
    category: 'Operations',
    subsections: [
      {
        id: '11.1',
        title: 'Globus Security Center & Autonomous AI Guardians',
        summary: 'DefenderGPT, BridgeSentinelGPT, MinerWatcherGPT, AuditTrail & LogChain.',
        tags: ['Security', 'Zero Trust', 'DefenderGPT'],
        content: [
          {
            type: 'table',
            title: 'Autonome Sicherheits-Wächter',
            headers: ['Tool', 'Fokus', 'Aktion'],
            rows: [
              ['DefenderGPT', 'Kernel- & Host-Integrität', 'Erkennt Memory-Corruption und blockiert verdächtige Syscalls'],
              ['BridgeSentinelGPT', 'Cross-Chain Bridges', 'Überwacht Liquiditätsströme auf A-TownChain und stoppt Exploit-Muster'],
              ['MinerWatcherGPT', 'Mining-Netzwerk', 'Verhindert 51%-Angriffe und erkennt schadhafte Hash-Übertragungen'],
              ['LogChain', 'Audit-Logs', 'Schreibt alle sicherheitsrelevanten Kernel-Events in einen unveränderbaren Hash-Baum']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '12',
    number: '12',
    title: 'Daten & Storage',
    subtitle: 'Virtual File System, Object Storage & Blockchain Persistence',
    icon: 'HardDrive',
    category: 'System',
    subsections: [
      {
        id: '12.1',
        title: 'Virtual File System (VFS)',
        summary: 'Verschlüsseltes lokales Dateisystem mit integriertem Snapshotting und Cloud-Backup.',
        tags: ['Storage', 'VFS', 'Encryption'],
        content: [
          {
            type: 'text',
            content: 'Globus OS nutzt ein Copy-on-Write fähiges VFS mit nativer ZSTD-Kompression und AES-256-XTS Hardwareverschlüsselung.'
          }
        ]
      }
    ]
  },
  {
    id: '13',
    number: '13',
    title: 'Blockchain Documentation',
    subtitle: 'A-TownChain Architektur, Konsens, Tokenomics & Post-Quantum (ATC-PQ)',
    icon: 'Link',
    category: 'Architecture',
    subsections: [
      {
        id: '13.1',
        title: 'A-TownChain Technische Spezifikation',
        summary: 'PoW/PoS/PoH Hybrid-Konsens, 4,500 TPS, 400ms Blockzeit und ATC-PQ Kryptographie.',
        tags: ['A-TownChain', 'Consensus', 'Post-Quantum'],
        content: [
          {
            type: 'table',
            title: 'Kryptographie-Standards auf A-TownChain',
            headers: ['Zweck', 'Algorithmus', 'Status'],
            rows: [
              ['Block & Transaction Hashing', 'BLAKE3 & SHA3-256', 'Aktiv (Hardwarebeschleunigt)'],
              ['Wallet Adressen & Signatur', 'Ed25519 & Schnorr Signatures', 'Aktiv'],
              ['Post-Quantum Transition (ATC-PQ)', 'CRYSTALS-Dilithium & Kyber-1024', 'Aktiv (Zukunftssicher)']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '14',
    number: '14',
    title: 'Developer Handbook',
    subtitle: 'Git Workflow, Coding Standards, Profiling & Release-Prozess',
    icon: 'FileText',
    category: 'Engineering',
    subsections: [
      {
        id: '14.1',
        title: 'Entwicklungsstandards & Code Review',
        summary: 'Rust- und TypeScript-Regeln, Branch-Strategie `main / dev / feature/*`.',
        tags: ['Handbook', 'Git', 'Standards'],
        content: [
          {
            type: 'text',
            content: 'Alle Pull Requests erfordern mindestens ein Review und 100% bestandene CI-Tests inklusive Linting und Sicherheits-Audit.'
          }
        ]
      }
    ]
  },
  {
    id: '15',
    number: '15',
    title: 'Testing',
    subtitle: 'Testpyramide, Hardware-/GPU-Tests, Fuzzing & Regression',
    icon: 'CheckCircle',
    category: 'Engineering',
    subsections: [
      {
        id: '15.1',
        title: 'Testpyramide & Verifikation',
        summary: 'Unit Tests → Component Tests → Integration Tests → E2E Tests.',
        tags: ['Testing', 'Pyramid', 'Fuzzing'],
        content: [
          {
            type: 'ascii-diagram',
            title: 'Testpyramide',
            content: `          E2E\n         /   \\\n    Integration\n      /       \\\n   Component\n    /         \\\n   Unit Tests`
          }
        ]
      }
    ]
  },
  {
    id: '16',
    number: '16',
    title: 'Monitoring & Operations',
    subtitle: 'CPU/GPU/RAM-Telemetrie, Tracing & Incident Management',
    icon: 'Activity',
    category: 'Operations',
    subsections: [
      {
        id: '16.1',
        title: 'Echtzeit-Metriken & Tracing',
        summary: 'OpenTelemetry-kompatible Metrik-Erfassung für Kernel, GPU-Shaders und Blockchain-Knoten.',
        tags: ['Monitoring', 'Metrics', 'Logs'],
        content: [
          {
            type: 'text',
            content: 'Echtzeitüberwachung aller Systemressourcen inklusive thermischer Drosselung und VRAM-Auslastung.'
          }
        ]
      }
    ]
  },
  {
    id: '17',
    number: '17',
    title: 'Installation & Deployment',
    subtitle: 'ISO, Bare-Metal, VM, Container & Deployment-Pipeline',
    icon: 'Download',
    category: 'Operations',
    subsections: [
      {
        id: '17.1',
        title: 'Installationsmedien & Deployment-Kette',
        summary: 'Entwicklung → CI → Testing → Security → Staging → Release Candidate → Production.',
        tags: ['Deployment', 'ISO', 'Installer'],
        content: [
          {
            type: 'ascii-diagram',
            title: 'Deployment Pipeline',
            content: `Development\n ↓\nCI\n ↓\nTesting\n ↓\nSecurity\n ↓\nStaging\n ↓\nRelease Candidate\n ↓\nProduction\n ↓\nMonitoring\n ↓\nRollback`
          }
        ]
      }
    ]
  },
  {
    id: '18',
    number: '18',
    title: 'Performance Center',
    subtitle: 'Low-VRAM Engine, GPU-Tuning, Thermals & Power Management',
    icon: 'Zap',
    category: 'Operations',
    subsections: [
      {
        id: '18.1',
        title: 'Low-VRAM Engine für AI & Gaming',
        summary: 'Ermöglicht anspruchsvolle KI-Generierungen auf Standard-Hardware (ab 4-6 GB VRAM).',
        tags: ['Performance', 'Low-VRAM', 'GPU'],
        content: [
          {
            type: 'text',
            content: 'Durch dynamisches Layer-Offloading und FP8/INT4 Quantisierung können LLMs und Diffusionsmodelle ohne Leistungsabfall betrieben werden.'
          }
        ]
      }
    ]
  },
  {
    id: '19',
    number: '19',
    title: 'Compatibility',
    subtitle: 'Hardware- & Software-Matrix (AMD, Intel, NVIDIA, ARM, Windows, Linux)',
    icon: 'CheckSquare',
    category: 'System',
    subsections: [
      {
        id: '19.1',
        title: 'Hardware & OS Kompatibilitätsmatrix',
        summary: 'Verifizierte Prozessoren, Grafikkarten und Subsysteme.',
        tags: ['Compatibility', 'Hardware Matrix', 'x86_64', 'ARM'],
        content: [
          {
            type: 'table',
            title: 'Hardware-Unterstützung',
            headers: ['Architektur / Anbieter', 'Status', 'Features'],
            rows: [
              ['AMD x86_64 (Zen 3/4/5)', 'Tier 1 (Vollständig)', 'AVX-512, ROCm 6.0, IOMMU Isolation'],
              ['Intel x86_64 (12th-15th Gen)', 'Tier 1 (Vollständig)', 'Intel OneAPI, QuickSync, Thread Director'],
              ['NVIDIA RTX (3000/4000/5000)', 'Tier 1 (Vollständig)', 'CUDA 12, Tensor Cores, NVENC 4K60'],
              ['Apple Silicon ARM (M1-M4)', 'Tier 1 (Vollständig)', 'Metal 3, CoreML Accelerators, Unified Memory'],
              ['ARM64 Generic (Ampere/Snapdragon)', 'Tier 2 (Stabil)', 'NEON Vector Engine, Server Deployment']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '20',
    number: '20',
    title: 'Assets & Content',
    subtitle: '2D/3D Assets, Meshes, Texturen, Audio, Hashes & Provenance',
    icon: 'Folder',
    category: 'System',
    subsections: [
      {
        id: '20.1',
        title: 'Asset Management & Lizenzierung',
        summary: 'Kryptografische Absicherung von kreativem geistigem Eigentum mit ATC-CIS.',
        tags: ['Assets', 'Provenance', 'Licensing'],
        content: [
          {
            type: 'text',
            content: 'Jedes Asset (Audio, 3D Mesh, Textur, Text) erhält automatisch ein `.aurmeta` Manifest mit SHA3-256 Hash und Lizenzierungsrechten.'
          }
        ]
      }
    ]
  },
  {
    id: '21',
    number: '21',
    title: 'Game Development',
    subtitle: 'Aurora Game Engine, Physics, AI, VFX & GameFi Integration',
    icon: 'Play',
    category: 'Engineering',
    subsections: [
      {
        id: '21.1',
        title: 'Aurora Game Engine Architektur',
        summary: 'Vulkan/WebGPU-fähige Engine mit prozeduraler Welterzeugung durch ShivaCore.',
        tags: ['Game Engine', 'Physics', 'VFX'],
        content: [
          {
            type: 'text',
            content: 'Voll integrierte Entwicklungsumgebung für interaktive 3D-Welten mit nativer A-TownChain Token- und Item-Bindung.'
          }
        ]
      }
    ]
  },
  {
    id: '22',
    number: '22',
    title: 'Design System',
    subtitle: 'Aurora Design System, Farben, Typografie, Neon-Effekte & Accessibility',
    icon: 'Eye',
    category: 'Architecture',
    subsections: [
      {
        id: '22.1',
        title: 'Aurora Design Tokens & UI Spezifikation',
        summary: 'Dark Slate Basis (#020617), Neon Cyan/Indigo Akzente, mathematische Typo-Skalierung.',
        tags: ['Design System', 'UI', 'Typography'],
        content: [
          {
            type: 'table',
            title: 'Design-Tokens',
            headers: ['Token', 'Wert', 'Verwendung'],
            rows: [
              ['Surface Canvas', '#030712 / Slate-950', 'Globale Applikations-Hintergründe'],
              ['Surface Raised', '#0f172a / Slate-900', 'Panels, Docks, modale Fenster'],
              ['Primary Accent', '#06b6d4 / Cyan-500', 'Interaktive Knöpfe, Status, Hash-Anzeigen'],
              ['Secondary Accent', '#6366f1 / Indigo-500', 'Navigation, AI-Status, Highlights'],
              ['Font Family (Mono)', 'JetBrains Mono, Fira Code', 'Code-Blöcke, Hashes, Adressen, BPM'],
              ['Font Family (Sans)', 'Inter, Plus Jakarta Sans', 'Headings, UI Labels, Dokumentation']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '23',
    number: '23',
    title: 'Governance & Standards',
    subtitle: 'ATC Standards, Software-Standards, API-Richtlinien & AI-Ethik',
    icon: 'Award',
    category: 'Operations',
    subsections: [
      {
        id: '23.1',
        title: 'ATC Standardisierungsausschuss',
        summary: 'Verbindliche Regeln zur Gewährleistung interoperabler Software auf Globus OS.',
        tags: ['Governance', 'Standards', 'Compliance'],
        content: [
          {
            type: 'text',
            content: 'Richtlinien für saubere APIs, rückwärtskompatible Smart Contracts und faire Urheberrechts-Vergütung.'
          }
        ]
      }
    ]
  },
  {
    id: '24',
    number: '24',
    title: 'Troubleshooting',
    subtitle: 'Diagnose & Fehlerbehebung nach dem 5-Schritte-Standardformat',
    icon: 'AlertTriangle',
    category: 'Operations',
    subsections: [
      {
        id: '24.1',
        title: 'Standardisierte Fehlerbehebung',
        summary: 'Format: Problem → Ursache → Diagnose → Lösung → Prävention.',
        tags: ['Troubleshooting', 'Diagnostics', 'Fixes'],
        content: [
          {
            type: 'troubleshoot-box',
            troubleshoot: {
              problem: 'Audio-Knackser oder Latenz-Spikes im Aurora DAW Multi-Track Arrangement',
              cause: 'Zu kleiner Audio-Puffer (Buffer Underrun) oder konkurrierende Hintergrund-Prozesse auf der CPU.',
              diagnosis: 'Überprüfe CPU-Auslastung und DSP-Load im unteren Aurora Dock unter "Diagnostics".',
              solution: '1. Öffne Einstellungen → Audio.\n2. Erhöhe Buffer Size von 128 Samples auf 256 oder 512 Samples.\n3. Aktiviere "Low-Latency Direct Sound Driver".',
              prevention: 'Hintergrund-Downloads während intensiver Mastering-Sessions pausieren.'
            }
          },
          {
            type: 'troubleshoot-box',
            troubleshoot: {
              problem: 'ATC-CIS Content Verifier meldet "HASH MISMATCH"',
              cause: 'Die Audiodatei oder das Export-Manifest wurde nach dem Signieren verändert oder re-enkodiert.',
              diagnosis: 'Führe `sha3-256` auf die rohe Datei aus und vergleiche das Ergebnis mit dem Eintrag im `.aurmeta` Container.',
              solution: 'Exportiere das Asset neu aus dem Aurora Music Studio mit aktivierter Wallet-Signatur.',
              prevention: 'Niemals manuelle ID3-Tag-Editoren von Drittanbietern über signierte Master-WAVs laufen lassen.'
            }
          }
        ]
      }
    ]
  },
  {
    id: '25',
    number: '25',
    title: 'Release Management',
    subtitle: 'Versionshistorie, LTS-Zyklen & Migrationsleitfäden',
    icon: 'RefreshCw',
    category: 'Operations',
    subsections: [
      {
        id: '25.1',
        title: 'Aktuelle Release Notes (v1.0.4-LTS)',
        summary: 'Stabilitäts-Verbesserungen, ATC-CIS Generation Hash Integration und DAW V1.0.',
        tags: ['Release', 'LTS', 'Changelog'],
        content: [
          {
            type: 'text',
            content: 'Globus OS v1.0.4 führt die offizielle Unterstützung für den ATC Content Identity Standard (ATC-CIS), den Song Text Generator v1.0 und die modulare Docking-DAW ein.'
          }
        ]
      }
    ]
  },
  {
    id: '26',
    number: '26',
    title: 'Repository Index',
    subtitle: 'Index aller Repositories, Maintainer, Build- & Test-Status',
    icon: 'GitBranch',
    category: 'Engineering',
    subsections: [
      {
        id: '26.1',
        title: 'Zentraler Code-Katalog',
        summary: 'Vollständige Liste der Git-Repositories mit Verantwortlichen und Build-Status.',
        tags: ['Repositories', 'Maintainers', 'Build'],
        content: [
          {
            type: 'table',
            title: 'Repository Verzeichnis',
            headers: ['Repository', 'Zweck', 'Maintainer', 'Build Status'],
            rows: [
              ['globus-os/kernel', 'Microkernel Core', 'Globus Core Team', 'Passing (99.4%)'],
              ['globus-os/aurora-shell', 'Desktop UI & Docks', 'Aurora Frontend Guild', 'Passing'],
              ['globus-os/shivacore', 'Master AI Orchestrator', 'ShivaCore AI Labs', 'Passing'],
              ['atownchain/core-node', 'A-TownChain Validator', 'A-TownChain Foundation', 'Passing'],
              ['atownchain/wallet-core', 'ATC Secure Wallet', 'ATC Security Team', 'Passing'],
              ['globus-os/aurora-music-ai', 'DAW & Music Suite', 'Michael Worob', 'Passing']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '27',
    number: '27',
    title: 'Projektmanagement',
    subtitle: 'Roadmap, Meilensteine, Architecture Decision Records (ADRs)',
    icon: 'Calendar',
    category: 'Operations',
    subsections: [
      {
        id: '27.1',
        title: 'Ökosystem-Roadmap 2026-2027',
        summary: 'Q1: Aurora Studio DAW v1.0 → Q2: ATC Mainnet Launch → Q3: Globus OS Bare-Metal ISO.',
        tags: ['Roadmap', 'Milestones', 'ADR'],
        content: [
          {
            type: 'table',
            title: 'Meilensteine',
            headers: ['Quartal', 'Meilenstein', 'Status'],
            rows: [
              ['Q1 2026', 'Aurora Music Studio DAW & Song Text Generator v1.0', 'Completed ✓'],
              ['Q2 2026', 'Generation Hash v1.0 (ATC-CIS) & Provenance Tree', 'Completed ✓'],
              ['Q3 2026', 'A-TownChain Mainnet Validator Deployment', 'In Progress (Devnet Live)'],
              ['Q4 2026', 'Aurora Video AI & 3D Cinematic Engine Alpha', 'Planned'],
              ['Q1 2027', 'Globus OS v2.0 Bare-Metal Consumer ISO Release', 'Planned']
            ]
          }
        ]
      }
    ]
  },
  {
    id: '28',
    number: '28',
    title: 'Compliance & Legal',
    subtitle: 'Open Source Lizenzen, Copyright, AI-Provenance & Datenschutz',
    icon: 'Check',
    category: 'Operations',
    subsections: [
      {
        id: '28.1',
        title: 'Rechtlicher Rahmen & KI-Urheberrecht',
        summary: 'Transparente Lizenzierungsmodelle, EU AI Act Konformität und Schutz von Künstlerdaten.',
        tags: ['Legal', 'Copyright', 'EU AI Act'],
        content: [
          {
            type: 'text',
            content: 'Globus OS und Aurora respektieren Urheberrechte. KI-Modelle werden transparent deklariert und Trainingsdaten-Provenances werden über A-TownChain revisionssicher nachgewiesen.'
          }
        ]
      }
    ]
  },
  {
    id: '29',
    number: '29',
    title: 'Research & Future Technology',
    subtitle: 'Quantum Computing, Neuromorphische Systeme & Zero-Knowledge Proofs',
    icon: 'HelpCircle',
    category: 'AI',
    subsections: [
      {
        id: '29.1',
        title: 'Zukunftstechnologien im Fokus',
        summary: 'Post-Quantum-Kryptographie (CRYSTALS), dezentrale Identität und autonome Agenten-Schwärme.',
        tags: ['Research', 'Post-Quantum', 'Neuromorphic'],
        content: [
          {
            type: 'text',
            content: 'Forschung an neuromorpher KI-Hardwarebeschleunigung für ultra-niedrigen Stromverbrauch bei Audio- und Musikgenerierungen in Echtzeit.'
          }
        ]
      }
    ]
  },
  {
    id: '30',
    number: '30',
    title: 'Master Registry',
    subtitle: 'Zentrale technische CMDB mit eindeutigen IDs (GOS-<CATEGORY>-<NUMBER>)',
    icon: 'Database',
    category: 'Registry',
    subsections: [
      {
        id: '30.1',
        title: 'Globus Master Registry & CMDB',
        summary: 'Vollständiges Verzeichnis aller Komponenten, APIs, SDKs, Plugins, Modelle und Standards.',
        tags: ['Master Registry', 'CMDB', 'Object IDs'],
        content: [
          {
            type: 'ascii-diagram',
            title: 'Globus Master Registry Struktur',
            content: `GLOBUS MASTER REGISTRY\n│\n├── Components   (GOS-KRN-001, GOS-HAL-001, AUR-SHL-001...)\n├── Applications (AUR-MUS-001, AUR-IMG-001, AUR-VID-001...)\n├── Services     (GOS-SVC-001, ATC-RPC-001...)\n├── APIs         (GOS-API-001, ATC-API-001...)\n├── SDKs         (GOS-SDK-001...)\n├── Plugins      (GOS-PLG-001...)\n├── AI Models    (SHV-LLM-001, AUR-VOX-001...)\n├── AI Agents    (SHV-AGT-001...)\n├── Pipelines    (GOS-PIP-001...)\n├── Libraries    (GOS-LIB-001...)\n├── Repositories (GOS-REP-001...)\n├── Hardware     (GOS-HW-001...)\n├── Protocols    (ATC-P2P-001...)\n├── Standards    (ATC-CIS-001...)\n└── Documentation (GOS-DOC-001...)`
          },
          {
            type: 'callout',
            calloutType: 'security',
            title: 'Verbindliche Nomenklatur',
            content: 'Jedes neue technische Modul, Plugin oder API-Endpunkt MUSS eine registrierte ID im Format `GOS-<CATEGORY>-<NUMBER>` erhalten. Dies ermöglicht die automatisierte Generierung von Abhängigkeitsgraphen und Build-Matrizen.'
          }
        ]
      }
    ]
  }
];
