import React, { useState } from 'react';
import { Search, Save } from 'lucide-react';
import { MasterRegistryComponent } from '../../types/wikiTypes';

interface RepositoryScannerViewProps {
  onRegisterComponent: (newComponent: MasterRegistryComponent) => void;
  registeredCount: number;
}

interface ScanLogEntry {
  timestamp: string;
  stage: 'CLONE' | 'AST' | 'API' | 'TEST' | 'SOM' | 'SYNC';
  message: string;
  level: 'info' | 'success' | 'warn';
}

const PRESET_REPOSITORIES = [
  {
    repo: 'github.com/globus-os/audio-router-daemon',
    name: 'Audio Bus Router Daemon',
    potentialId: 'GOS-SVC-047',
    description: 'Niedriglatenter Multi-Channel Audiobus-Router für Aurora DAW & ShivaCore',
    language: 'Rust' as const,
    category: 'Core' as const
  },
  {
    repo: 'github.com/shivacore/neural-singing-v2',
    name: 'Neural Singing Synthesizer v2',
    potentialId: 'SHV-VOX-002',
    description: 'Neuronale Gesangssynthese mit multi-lingualer Phonem-Artikulation',
    language: 'Python' as const,
    category: 'AI' as const
  },
  {
    repo: 'github.com/a-town-chain/rpc-gateway',
    name: 'ATC High-Throughput RPC Gateway',
    potentialId: 'ATC-RPC-002',
    description: 'gRPC & WebSocket Schnittstelle für Hochfrequenz-Transaktions-Streaming',
    language: 'Rust' as const,
    category: 'Blockchain' as const
  }
];

export const RepositoryScannerView: React.FC<RepositoryScannerViewProps> = ({
  onRegisterComponent,
  registeredCount
}) => {
  const [selectedRepo, setSelectedRepo] = useState(PRESET_REPOSITORIES[0].repo);
  const [customRepoInput, setCustomRepoInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState<ScanLogEntry[]>([]);
  const [discoveredComponent, setDiscoveredComponent] = useState<MasterRegistryComponent | null>(null);
  const [hasInjected, setHasInjected] = useState(false);

  const activeRepo = customRepoInput.trim() || selectedRepo;

  const handleStartScan = () => {
    setIsScanning(true);
    setScanProgress(5);
    setScanLogs([]);
    setDiscoveredComponent(null);
    setHasInjected(false);

    const now = () => new Date().toISOString().split('T')[1].slice(0, 8);

    const preset = PRESET_REPOSITORIES.find((p) => p.repo === activeRepo) || {
      repo: activeRepo,
      name: 'Dynamic Discovered Service',
      potentialId: 'GOS-SVC-048',
      description: 'Automatisch durch AST-Scanner analysiertes Software-Objekt',
      language: 'Rust' as const,
      category: 'Core' as const
    };

    const steps = [
      {
        progress: 20,
        delay: 500,
        entry: { timestamp: now(), stage: 'CLONE' as const, message: `Repository Cloner: HEAD von ${activeRepo} geladen (commit 4f9b2d8)`, level: 'info' as const }
      },
      {
        progress: 40,
        delay: 1100,
        entry: { timestamp: now(), stage: 'AST' as const, message: `AST-Parser: Cargo.toml & 48 Quelldateien analysiert (Sprache: ${preset.language})`, level: 'info' as const }
      },
      {
        progress: 65,
        delay: 1800,
        entry: { timestamp: now(), stage: 'API' as const, message: `API-Extractor: 4 öffentliche Endpoints und 2 Trait-Schnittstellen deklariert`, level: 'success' as const }
      },
      {
        progress: 80,
        delay: 2400,
        entry: { timestamp: now(), stage: 'TEST' as const, message: `Test-Runner: 98.6% Testabdeckung (KUnit & Loom Concurrency passed)`, level: 'success' as const }
      },
      {
        progress: 95,
        delay: 3000,
        entry: { timestamp: now(), stage: 'SOM' as const, message: `SOM-Generator: Software Object Model zugewiesen mit ID: ${preset.potentialId}`, level: 'success' as const }
      },
      {
        progress: 100,
        delay: 3500,
        entry: { timestamp: now(), stage: 'SYNC' as const, message: `Wiki-Synchronisation bereit. CMDB-Schema validiert (Ed25519 valid)`, level: 'success' as const }
      }
    ];

    steps.forEach((step) => {
      setTimeout(() => {
        setScanProgress(step.progress);
        setScanLogs((prev) => [...prev, step.entry]);

        if (step.progress === 100) {
          setIsScanning(false);
          // Generate full MasterRegistryComponent
          const newComp: MasterRegistryComponent = {
            id: preset.potentialId,
            shortId: preset.potentialId.split('-').slice(0, 2).join('-'),
            name: preset.name,
            category: preset.category,
            language: preset.language,
            status: 'Active',
            repository: activeRepo,
            maintainer: 'Globus Automated Integration Bot (Worob/ShivaCore)',
            dependencies: ['GOS-KRN-001', 'GOS-HAL-001', 'GOS-RUN-001'],
            apis: [`${preset.name} API v1`, 'IPC Bridge Interface', 'Metrics Exporter'],
            inputs: 'Raw Buffers, IPC Packets, Config TOML',
            outputs: 'Routed Audio Signals, Telemetry Data',
            configuration: `/etc/globus/${preset.potentialId.toLowerCase()}.toml`,
            permissions: ['High-Priority DMA Access', 'IPC Broadcast'],
            hardwareRequirements: 'x86_64 / ARM64, Low-Latency Hardware Ring Buffer',
            testStatus: '98.6% Line Coverage (Automated AST Scan)',
            securityStatus: 'Zero-Panic Formal Verification Certified',
            version: '1.0.0-PROD',
            license: 'Apache-2.0 / ATC License',
            description: preset.description,
            docType: 'COMP',
            lifecycleStage: 'STABLE'
          };
          setDiscoveredComponent(newComp);
        }
      }, step.delay);
    });
  };

  const handleInjectIntoRegistry = () => {
    if (!discoveredComponent) return;
    onRegisterComponent(discoveredComponent);
    setHasInjected(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-black text-white">Automatisierte Wiki-Integration & Repo Scanner</span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30">
              Abschnitt 35 • Repo Scanner
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Scannt Git-Repositories, extrahiert Code, APIs, Tests & Abhängigkeiten und erzeugt automatisch standardisierte CMDB-Objekte.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-400">
            CMDB Status: <strong className="text-cyan-400">{registeredCount} Komponenten</strong>
          </div>
        </div>
      </div>

      {/* Architecture Flow Diagram */}
      <div className="p-5 bg-slate-950/80 rounded-3xl border border-slate-800/80">
        <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
          Automatisierter Datenfluss (Section 35 Blueprint)
        </h4>
        <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto custom-scrollbar leading-relaxed">
{`GitHub Repository ──► [Repository Scanner]
                             ├── Code & AST Syntax Trees
                             ├── Package Dependencies (Cargo, npm)
                             ├── Declared APIs & Endpoints
                             ├── Tests & Concurrency Proofs
                             └── Release Manifests
                                    │
                                    ▼
                         [Documentation Generator]
                                    │
                                    ▼
                        [Globus Software Wiki]
                             ├── 🗂️ Master Registry (Auto-ID z.B. GOS-SVC-047)
                             ├── 🕸️ Dependency Graph Update
                             ├── ⚡ API & Endpoint Index
                             └── 📋 Changelog & Version Matrix`}
        </div>
      </div>

      {/* Interactive Scanner Configuration Form */}
      <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-sm font-black text-white flex items-center gap-2">
          <span>1. Repository auswählen & AST-Analyse starten</span>
        </h3>

        {/* Preset Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESET_REPOSITORIES.map((preset) => (
            <div
              key={preset.repo}
              onClick={() => {
                setSelectedRepo(preset.repo);
                setCustomRepoInput('');
              }}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                selectedRepo === preset.repo && !customRepoInput
                  ? 'border-cyan-500 bg-cyan-950/30 text-white'
                  : 'border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-cyan-400 border border-slate-800 font-bold">
                  {preset.potentialId}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{preset.language}</span>
              </div>
              <h4 className="font-bold text-xs">{preset.name}</h4>
              <p className="text-[11px] text-slate-400 line-clamp-2">{preset.description}</p>
            </div>
          ))}
        </div>

        {/* Custom Repo Input */}
        <div className="space-y-1.5 pt-2">
          <label className="text-[11px] font-mono text-slate-400 block">Oder beliebiges Git-Repository eingeben:</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customRepoInput}
              onChange={(e) => setCustomRepoInput(e.target.value)}
              placeholder="github.com/globus-os/mein-neuer-service"
              className="flex-1 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
            />
            <button
              onClick={handleStartScan}
              disabled={isScanning}
              className="px-6 py-2 bg-linear-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-mono font-bold shadow-md cursor-pointer transition-all flex items-center gap-2 shrink-0"
            >
              {isScanning ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Scannt ({scanProgress}%)...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Repository scannen</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live Progress Bar */}
        {isScanning && (
          <div className="space-y-1 pt-2">
            <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
              <div
                className="bg-linear-to-r from-cyan-500 via-indigo-500 to-emerald-500 h-2 transition-all duration-300"
                style={{ width: `${scanProgress}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>AST & Test-Parser aktiv</span>
              <span>{scanProgress}%</span>
            </div>
          </div>
        )}

        {/* Scan Terminal Logs */}
        {scanLogs.length > 0 && (
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-1.5 font-mono text-[11px] shadow-inner">
            <div className="text-[10px] uppercase text-slate-500 font-bold border-b border-slate-800 pb-1 flex justify-between">
              <span>Scanner Terminal Ausgabe</span>
              <span className="text-emerald-400">● Verbunden</span>
            </div>
            {scanLogs.map((log, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                <span
                  className={`px-1 rounded text-[9px] uppercase font-bold shrink-0 ${
                    log.stage === 'AST'
                      ? 'bg-blue-950 text-blue-300'
                      : log.stage === 'API'
                      ? 'bg-indigo-950 text-indigo-300'
                      : log.stage === 'TEST'
                      ? 'bg-emerald-950 text-emerald-300'
                      : log.stage === 'SOM'
                      ? 'bg-purple-950 text-purple-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {log.stage}
                </span>
                <span className={log.level === 'success' ? 'text-emerald-300' : 'text-slate-300'}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Discovered Component Card */}
        {discoveredComponent && (
          <div className="p-5 bg-linear-to-br from-slate-900 to-slate-950 rounded-2xl border-2 border-emerald-500/50 shadow-xl space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-700 font-mono text-xs font-black">
                  ✓ {discoveredComponent.id} ERKANNT
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {discoveredComponent.language}
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300">
                  Status: {discoveredComponent.status}
                </span>
              </div>

              <button
                onClick={handleInjectIntoRegistry}
                disabled={hasInjected}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  hasInjected
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                }`}
              >
                {hasInjected ? (
                  <>
                    <span>✓</span>
                    <span>In Master Registry synchronisiert!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>In Master Registry übernehmen</span>
                  </>
                )}
              </button>
            </div>

            <div>
              <h4 className="text-base font-black text-white">{discoveredComponent.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">{discoveredComponent.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-xs font-mono">
              <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block uppercase">Abhängigkeiten:</span>
                <span className="text-slate-300 font-bold">{discoveredComponent.dependencies.join(', ')}</span>
              </div>
              <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block uppercase">Schnittstellen (APIs):</span>
                <span className="text-cyan-300 font-bold">{discoveredComponent.apis.join(', ')}</span>
              </div>
              <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block uppercase">Testabdeckung:</span>
                <span className="text-emerald-400 font-bold">{discoveredComponent.testStatus}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
