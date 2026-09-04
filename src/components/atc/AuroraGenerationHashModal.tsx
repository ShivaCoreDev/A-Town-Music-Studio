import React, { useState, useEffect } from 'react';
import { Icons } from '../../../constants';
import {
  GenerationRecord,
  ExportManifest,
  AtcOnChainRecord,
  ProvenanceNode,
  VerificationResult,
  GenerationCertificate
} from '../../types/generationHashTypes';
import {
  AuroraGenerationHashService,
  canonicalizeJson
} from '../../utils/generationHashService';
import { AuroraGenerationCertificateModal } from './AuroraGenerationCertificateModal';

interface AuroraGenerationHashModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeSongTitle?: string;
}

export const AuroraGenerationHashModal: React.FC<AuroraGenerationHashModalProps> = ({
  isOpen,
  onClose,
  activeSongTitle = 'Cyberpunk Skyline'
}) => {
  const [activeTab, setActiveTab] = useState<
    'generation' | 'manifest' | 'provenance' | 'blockchain' | 'verifier' | 'watermark'
  >('generation');

  // State
  const [generations, setGenerations] = useState<GenerationRecord[]>([]);
  const [selectedGeneration, setSelectedGeneration] = useState<GenerationRecord | null>(null);
  const [exportManifest, setExportManifest] = useState<ExportManifest | null>(null);
  const [onChainRecord, setOnChainRecord] = useState<AtcOnChainRecord | null>(null);
  const [provenanceNodes, setProvenanceNodes] = useState<ProvenanceNode[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Verifier State
  const [verifierInput, setVerifierInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Certificate Modal State
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [certificateData, setCertificateData] = useState<GenerationCertificate | null>(null);

  // Status message
  const [notification, setNotification] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    if (isOpen) {
      const allGens = AuroraGenerationHashService.getAllGenerations();
      setGenerations(allGens);
      const latest = allGens[0];
      setSelectedGeneration(latest);
      const nodes = AuroraGenerationHashService.buildProvenanceTree();
      setProvenanceNodes(nodes);
      setSelectedNodeId(latest?.generationId || null);

      // Preload manifest for latest
      if (latest) {
        AuroraGenerationHashService.createExportManifest(latest, latest.creatorWallet).then((m) => {
          setExportManifest(m);
        });
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentGen = selectedGeneration || generations[0];

  // Handle Export Manifest signing
  const handleGenerateExportManifest = async () => {
    if (!currentGen) return;
    const manifest = await AuroraGenerationHashService.createExportManifest(
      currentGen,
      currentGen.creatorWallet
    );
    setExportManifest(manifest);
    setNotification('✓ Export-Manifest mit Wallet-Signatur (ATC-SIG) erzeugt.');
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle On-Chain Registration
  const handleAnchorOnBlockchain = async () => {
    if (!exportManifest) {
      if (currentGen) {
        const m = await AuroraGenerationHashService.createExportManifest(currentGen, currentGen.creatorWallet);
        setExportManifest(m);
        const record = await AuroraGenerationHashService.registerOnAtcBlockchain(m);
        setOnChainRecord(record);
      }
    } else {
      const record = await AuroraGenerationHashService.registerOnAtcBlockchain(exportManifest);
      setOnChainRecord(record);
    }
    setNotification('✓ Generation Hash & Provenance im A-TownChain Block verankert.');
    setTimeout(() => setNotification(null), 4000);
  };

  // Handle Verification Execution
  const handleRunVerification = async (targetPayload?: string) => {
    const payload = targetPayload !== undefined ? targetPayload : verifierInput;
    setIsVerifying(true);
    await new Promise((r) => setTimeout(r, 450));
    const result = await AuroraGenerationHashService.verifyAsset({
      hashOrTextOrPayload: payload || currentGen.generationHash
    });
    setVerificationResult(result);
    setIsVerifying(false);
  };

  // Download .aurmeta file
  const handleDownloadAurmeta = () => {
    if (!exportManifest) return;
    const json = JSON.stringify(exportManifest, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportManifest.asset_id.toLowerCase()}.aurmeta`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Open Certificate Modal
  const handleOpenCertificate = () => {
    if (!exportManifest) return;
    const cert = AuroraGenerationHashService.createCertificate(exportManifest);
    setCertificateData(cert);
    setIsCertModalOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Modal Top Bar */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md">
              🔐
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <span>Aurora Generation Hash</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  v1.0 (ATC-CIS)
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Generation-bound Content Hash System • Kryptografische Identität & Provenance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {exportManifest && (
              <button
                onClick={handleOpenCertificate}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>📜</span>
                <span>Zertifikat</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Global Pipeline Visualizer (Exact Section Specification) */}
        <div className="px-6 py-2.5 bg-slate-925 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto text-[10px] font-mono custom-scrollbar">
          <span className="text-slate-500 uppercase font-bold shrink-0">Pipeline:</span>
          {[
            'PROMPT / INPUT',
            'AI GENERATION',
            'Generation ID',
            'Canonical Content',
            'SHA3-256',
            'Generation Hash',
            'Generation Manifest',
            'Wallet Signature',
            'EXPORT',
            'Protected Asset'
          ].map((step, idx, arr) => (
            <React.Fragment key={step}>
              <span
                className={`px-2 py-0.5 rounded-md whitespace-nowrap ${
                  idx === 4 || idx === 5
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-700/60 font-bold'
                    : idx === 7
                    ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-bold'
                    : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                {step}
              </span>
              {idx < arr.length - 1 && <span className="text-slate-600">→</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Navigation Tabs (All 6 core modules) */}
        <div className="px-6 border-b border-slate-800 bg-slate-950 flex items-center gap-2 overflow-x-auto custom-scrollbar text-xs font-bold">
          {[
            { id: 'generation', label: '1. Generation Hash', icon: Icons.Cpu },
            { id: 'manifest', label: '2. Wallet-Signatur & Export', icon: Icons.Sliders },
            { id: 'provenance', label: '3. Provenance Tree (Kette)', icon: Icons.Folder },
            { id: 'blockchain', label: '5. A-TownChain Registry', icon: Icons.Sparkles },
            { id: 'verifier', label: '6. Content Verifier', icon: Icons.Check },
            { id: 'watermark', label: '7. Audio Watermark', icon: Icons.Volume },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-3 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-cyan-500 text-white bg-slate-900/50'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar text-xs select-none">
          {notification && (
            <div className="mb-4 p-3 bg-cyan-950/80 border border-cyan-800 text-cyan-300 rounded-xl font-mono text-xs animate-in fade-in flex items-center justify-between">
              <span>{notification}</span>
            </div>
          )}

          {/* TAB 1: GENERATION & CANONICAL CONTENT */}
          {activeTab === 'generation' && (
            <div className="space-y-5">
              {/* Generation Info Card (Section 1 Example) */}
              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🧬</span>
                    <div>
                      <h3 className="text-sm font-black text-white">
                        Generation #{currentGen.generationNumber.toString().padStart(7, '0')}
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Kryptografische Identität bei Entstehung erzeugt
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-bold">
                    CANONICAL HASH GENERATED
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-500 uppercase text-[10px] block">Generation ID:</span>
                    <span className="font-bold text-white text-xs">{currentGen.generationId}</span>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-500 uppercase text-[10px] block">Model:</span>
                    <span className="font-bold text-purple-300 text-xs">
                      {currentGen.model} (v{currentGen.modelVersion})
                    </span>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 md:col-span-2">
                    <span className="text-slate-500 uppercase text-[10px] block mb-1">
                      Content Hash (SHA3-256):
                    </span>
                    <div className="p-2 bg-slate-950 rounded-lg border border-slate-800 text-cyan-400 font-mono text-[11px] break-all">
                      {currentGen.generationHash}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-500 uppercase text-[10px] block">Creator Wallet:</span>
                    <span className="text-slate-300 text-[11px] truncate block">{currentGen.creatorWallet}</span>
                  </div>

                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <span className="text-slate-500 uppercase text-[10px] block">Parent Generation:</span>
                    <span className="text-amber-400 text-[11px] font-bold">
                      {currentGen.parentGenerationId || 'ROOT (Genesis Creation)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Canonical Payload Blueprint Explanation */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400">
                    Kanonische Repräsentation der Generation
                  </h4>
                  <span className="text-[10px] font-mono text-slate-500">
                    Prompt + Params + Model + Output + Parent + Meta → SHA3-256
                  </span>
                </div>

                <pre className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto custom-scrollbar">
                  {canonicalizeJson({
                    prompt: currentGen.prompt,
                    parameters: currentGen.parameters,
                    model_id: currentGen.model,
                    model_version: currentGen.modelVersion,
                    output: currentGen.outputSnippet,
                    parent_id: currentGen.parentGenerationId,
                    metadata: currentGen.metadata,
                    creator_wallet: currentGen.creatorWallet
                  })}
                </pre>
                <p className="text-slate-400 text-[11px]">
                  💡 <strong>Keine Zufallshashes:</strong> Der Content-Hash wird deterministisch aus den sortierten Attributen des Modells, der Parameter und der Ausgaben berechnet. Jede Veränderung führt zu einem veränderten Hash.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: WALLET-SIGNATUR & EXPORT MANIFEST */}
          {activeTab === 'manifest' && (
            <div className="space-y-5">
              {/* Manifest Overview */}
              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white">
                      2. & 4. Export Manifest & Wallet-Signatur (3 Ebenen)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Die Wallet signiert den Export-Nachweis ohne Herausgabe des privaten Schlüssels
                    </p>
                  </div>
                  <button
                    onClick={handleGenerateExportManifest}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs cursor-pointer transition-colors shadow-sm"
                  >
                    Manifest neu signieren
                  </button>
                </div>

                {/* The 3 Ebenen Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs">
                  {/* Ebene 1: Datei */}
                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-cyan-400 font-bold uppercase text-[11px] block">
                      1. Datei-Ebene
                    </span>
                    <div className="space-y-1 text-[10px] text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Audio:</span>
                        <span className="text-slate-400 truncate max-w-[140px]">
                          {exportManifest?.file_hashes.audioHash.substring(0, 16)}...
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Lyrics:</span>
                        <span className="text-slate-400 truncate max-w-[140px]">
                          {exportManifest?.file_hashes.lyricsHash.substring(0, 16)}...
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">MIDI:</span>
                        <span className="text-slate-400 truncate max-w-[140px]">
                          {exportManifest?.file_hashes.midiHash.substring(0, 16)}...
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Project:</span>
                        <span className="text-slate-400 truncate max-w-[140px]">
                          {exportManifest?.file_hashes.projectHash.substring(0, 16)}...
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ebene 2: Manifest */}
                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-purple-400 font-bold uppercase text-[11px] block">
                      2. Manifest-Ebene
                    </span>
                    <div className="space-y-1 text-[10px] text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Asset ID:</span>
                        <span className="text-amber-400 font-bold">{exportManifest?.asset_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Gen ID:</span>
                        <span className="text-slate-300">{exportManifest?.generation_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Version:</span>
                        <span className="text-slate-300">v{exportManifest?.version}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">License:</span>
                        <span className="text-emerald-400">ATC-Commercial</span>
                      </div>
                    </div>
                  </div>

                  {/* Ebene 3: Signatur */}
                  <div className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-emerald-400 font-bold uppercase text-[11px] block">
                      3. Signatur-Ebene
                    </span>
                    <div className="space-y-1 text-[10px] text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Enclave:</span>
                        <span className="text-emerald-400 font-bold">Ed25519 Active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Signature:</span>
                        <span className="text-cyan-300 font-bold">VALID ✓</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Key Protection:</span>
                        <span className="text-slate-400">Zero-Exposure</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Complete JSON Export Manifest (Exact Format) */}
                {exportManifest && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Kanonisches Export-Manifest (JSON)
                      </span>
                      <button
                        onClick={handleDownloadAurmeta}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Icons.Download className="w-3.5 h-3.5" />
                        <span>Als .aurmeta Datei herunterladen</span>
                      </button>
                    </div>
                    <pre className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-300 overflow-x-auto custom-scrollbar">
                      {JSON.stringify(exportManifest, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PROVENANCE TREE & HASH-KETTE */}
          {activeTab === 'provenance' && (
            <div className="space-y-5">
              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white">3. Provenance Tree & Hash-Kette</h3>
                    <p className="text-xs text-slate-400">
                      Vollständige Stammbaum-Historie: Original → Remix A / Remix B / Radio Edit
                    </p>
                  </div>
                  <span className="text-xs font-mono text-indigo-400 bg-indigo-950 px-2.5 py-1 rounded-lg border border-indigo-800">
                    {provenanceNodes.length} Generations verknüpft
                  </span>
                </div>

                {/* Tree Visual Flow */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
                  {provenanceNodes.map((node, idx) => {
                    const isSelected = node.id === (selectedNodeId || currentGen.generationId);
                    const isRoot = !node.parent;

                    return (
                      <div
                        key={node.id}
                        onClick={() => {
                          setSelectedNodeId(node.id);
                          const g = generations.find((gen) => gen.generationId === node.id);
                          if (g) setSelectedGeneration(g);
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'bg-indigo-950/40 border-cyan-500 shadow-md shadow-cyan-500/10'
                            : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                isRoot
                                  ? 'bg-blue-500/20 text-blue-300'
                                  : 'bg-purple-500/20 text-purple-300'
                              }`}
                            >
                              {isRoot ? 'GENESIS' : 'DERIVATIVE'}
                            </span>
                            {node.isExported && (
                              <span className="text-[9px] font-mono text-emerald-400">✓ Exported</span>
                            )}
                          </div>
                          <h4 className="font-bold text-white text-xs mt-1">{node.label}</h4>
                          <span className="font-mono text-[10px] text-slate-400 block truncate">
                            {node.id}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-800/80 space-y-1 font-mono text-[10px]">
                          <div className="text-slate-500">Hash:</div>
                          <div className="text-cyan-400 truncate">{node.generationHash}</div>
                          {node.parent && (
                            <div className="text-slate-400 text-[9px] truncate">
                              Parent: {node.parent}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Lineage Info Box */}
                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
                  <span className="text-slate-400">Aktuelle Stammbaum-Tiefe:</span>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-950 text-blue-300 rounded border border-slate-800">
                      GEN-1840 (Original)
                    </span>
                    <span className="text-slate-600">→</span>
                    <span className="px-2 py-0.5 bg-slate-950 text-purple-300 rounded border border-slate-800">
                      GEN-1841 (Arrangement)
                    </span>
                    <span className="text-slate-600">→</span>
                    <span className="px-2 py-0.5 bg-slate-950 text-cyan-300 rounded border border-slate-800 font-bold">
                      GEN-1842 (Remix A) / GEN-1843 (Radio Edit)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: A-TOWNCHAIN REGISTRY */}
          {activeTab === 'blockchain' && (
            <div className="space-y-5">
              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white">5. A-TownChain On-Chain Ledger</h3>
                    <p className="text-xs text-slate-400">
                      Unveränderlicher Nachweis & Provenance im Blockchain-Register
                    </p>
                  </div>
                  <button
                    onClick={handleAnchorOnBlockchain}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs cursor-pointer transition-colors shadow-sm flex items-center gap-1.5"
                  >
                    <Icons.Check className="w-3.5 h-3.5" />
                    <span>Auf A-TownChain verankern</span>
                  </button>
                </div>

                {/* On-Chain Payload Display (Exact Format) */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    On-Chain Register-Eintrag:
                  </span>
                  <pre className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto custom-scrollbar">
                    {JSON.stringify(
                      onChainRecord || {
                        asset: exportManifest?.asset_id || 'ATC-MUSIC-8392',
                        generation: currentGen.generationId,
                        hash: currentGen.generationHash,
                        wallet: currentGen.creatorWallet,
                        parent: currentGen.parentGenerationId || 'GENESIS_ROOT',
                        timestamp: 1788523200,
                        signature: exportManifest?.signature || 'ATC-SIG-ED25519-7C4A8D0...',
                        blockHeight: 1842901,
                        txHash: '0x8f72a91ce342bf509a27c4d115e8b0932c6fae81b4d30928f621a73950b1c204'
                      },
                      null,
                      2
                    )}
                  </pre>
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Network: A-TownChain Mainnet</span>
                  <span>Validator Node: ShivaCore Genesis Node</span>
                  <span>Gas: 0.00042 ATC</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: UNABHÄNGIGER ATC VERIFIER */}
          {activeTab === 'verifier' && (
            <div className="space-y-5">
              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h3 className="text-sm font-black text-white">6. Unabhängiger ATC Content Verifier</h3>
                  <p className="text-xs text-slate-400">
                    Berechnet den kryptografischen Content-Hash und prüft Wallet-Signatur & ATC-Registry
                  </p>
                </div>

                {/* Input Controls & Quick Test Buttons */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={verifierInput}
                      onChange={(e) => setVerifierInput(e.target.value)}
                      placeholder="Datei-Inhalt, Content-Hash (sha3-256:...) oder Asset-ID eingeben..."
                      className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                    />
                    <button
                      onClick={() => handleRunVerification()}
                      disabled={isVerifying}
                      className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors shadow-sm disabled:opacity-50"
                    >
                      {isVerifying ? 'Prüfe...' : 'Verifizieren'}
                    </button>
                  </div>

                  {/* Preset Test Buttons */}
                  <div className="flex items-center gap-2 pt-1 flex-wrap">
                    <span className="text-[10px] text-slate-500">Schnelltests:</span>
                    <button
                      onClick={() => {
                        setVerifierInput(currentGen.generationHash);
                        handleRunVerification(currentGen.generationHash);
                      }}
                      className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                      ✓ Authentische Datei testen (Match)
                    </button>

                    <button
                      onClick={() => {
                        const fakeHash = 'sha3-256:ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff';
                        setVerifierInput(fakeHash);
                        handleRunVerification(fakeHash);
                      }}
                      className="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                      ❌ Manipulierte Datei testen (Mismatch)
                    </button>
                  </div>
                </div>

                {/* Exact Verified Result Card (As specified in Section 6) */}
                {verificationResult && (
                  <div className="pt-2 animate-in fade-in">
                    {verificationResult.isVerified ? (
                      <div className="p-5 bg-slate-900 rounded-2xl border-2 border-emerald-500/60 font-mono text-xs space-y-3 shadow-lg shadow-emerald-500/10">
                        <div className="text-center pb-2 border-b border-emerald-500/30">
                          <h4 className="text-emerald-400 font-black text-sm tracking-wider">
                            ┌──────────────────────────────────┐
                            <br />
                            │&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ATC CONTENT VERIFIED&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│
                            <br />
                            ├──────────────────────────────────┤
                          </h4>
                        </div>

                        <div className="space-y-1.5 max-w-md mx-auto text-[11px]">
                          <div className="flex justify-between py-0.5 border-b border-slate-800">
                            <span className="text-slate-400">Asset</span>
                            <span className="font-bold text-white">{verificationResult.assetId}</span>
                          </div>
                          <div className="flex justify-between py-0.5 border-b border-slate-800">
                            <span className="text-slate-400">Generation</span>
                            <span className="font-bold text-white">{verificationResult.generationId}</span>
                          </div>
                          <div className="flex justify-between py-0.5 border-b border-slate-800">
                            <span className="text-slate-400">Hash</span>
                            <span className="font-bold text-emerald-400">✓ MATCH</span>
                          </div>
                          <div className="flex justify-between py-0.5 border-b border-slate-800">
                            <span className="text-slate-400">Wallet</span>
                            <span className="font-bold text-emerald-400">✓ VERIFIED</span>
                          </div>
                          <div className="flex justify-between py-0.5 border-b border-slate-800">
                            <span className="text-slate-400">Signature</span>
                            <span className="font-bold text-emerald-400">✓ VALID</span>
                          </div>
                          <div className="flex justify-between py-0.5 border-b border-slate-800">
                            <span className="text-slate-400">Timestamp</span>
                            <span className="font-bold text-emerald-400">✓ VERIFIED</span>
                          </div>
                          <div className="flex justify-between py-0.5">
                            <span className="text-slate-400">Provenance</span>
                            <span className="font-bold text-emerald-400">✓ VERIFIED</span>
                          </div>
                        </div>

                        <div className="text-center pt-2 border-t border-emerald-500/30 text-emerald-400 font-bold text-xs">
                          └──────────────────────────────────┘
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 bg-rose-950/40 rounded-2xl border-2 border-rose-500/60 font-mono text-xs space-y-2 text-center">
                        <div className="text-rose-400 font-black text-sm">
                          HASH ❌ MISMATCH / UNVERIFIED
                        </div>
                        <p className="text-slate-300 text-xs">
                          {verificationResult.message}
                        </p>
                        <span className="text-[10px] text-slate-500 block">
                          Die Datei wurde nachträglich manipuliert oder stammt nicht aus einer zertifizierten Aurora-Generation.
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: AUDIO WATERMARK */}
          {activeTab === 'watermark' && (
            <div className="space-y-5">
              <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                <div>
                  <h3 className="text-sm font-black text-white">7. Inaudible Export Watermark</h3>
                  <p className="text-xs text-slate-400">
                    Nicht hörbares psychoakustisches Content Watermark für WAV, FLAC und MP3
                  </p>
                </div>

                {/* Flow Diagram */}
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between overflow-x-auto text-[11px] font-mono gap-2">
                  <span className="px-2 py-1 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">
                    Generation Hash
                  </span>
                  <span className="text-slate-600">+</span>
                  <span className="px-2 py-1 bg-purple-950 text-purple-300 rounded border border-purple-800">
                    Asset ID
                  </span>
                  <span className="text-slate-600">+</span>
                  <span className="px-2 py-1 bg-indigo-950 text-indigo-300 rounded border border-indigo-800">
                    Export ID
                  </span>
                  <span className="text-slate-600">↓</span>
                  <span className="px-2 py-1 bg-emerald-950 text-emerald-300 rounded border border-emerald-800 font-bold">
                    Audio Watermark
                  </span>
                  <span className="text-slate-600">↓</span>
                  <span className="px-2 py-1 bg-slate-800 text-white rounded">WAV / FLAC / MP3</span>
                </div>

                {/* Watermark Specs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-slate-500 uppercase text-[10px]">Frequenzband:</span>
                    <p className="font-bold text-cyan-400">19.5 kHz – 21.0 kHz (Psychoakustisch unhörbar)</p>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-slate-500 uppercase text-[10px]">Robustheit:</span>
                    <p className="font-bold text-emerald-400">Resistent gegen Re-Encoding & MP3-Kompression</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                  <span className="text-slate-400 text-xs font-bold uppercase">
                    Aktives Wasserzeichen-Payload im Audio-Stream:
                  </span>
                  <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 font-mono text-[11px] text-cyan-300 break-all">
                    {exportManifest?.watermark.watermark_hash || 'ATC-WMv1::GEN:8F72A91C::ASSET:ATC-MUSIC-8F92::EXP:AUR-EXP-01J991'}
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    🛡️ <strong>Schutz vor Metadaten-Verlust:</strong> Selbst wenn Streaming-Dienste ID3-Tags oder Dateinamen löschen, kann der ATC Verifier das eingebettete Wasserzeichen aus dem Audiosignal dekodieren und den Song eindeutig seiner Generation und Creator-Wallet zuordnen.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono">ATC-CIS v1.0 • Ready for Music, Video, 3D & AI Assets</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenCertificate}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs cursor-pointer transition-colors"
            >
              Zertifikat ansehen
            </button>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs cursor-pointer transition-colors shadow-sm"
            >
              Fertig
            </button>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {certificateData && (
        <AuroraGenerationCertificateModal
          isOpen={isCertModalOpen}
          onClose={() => setIsCertModalOpen(false)}
          certificate={certificateData}
          manifest={exportManifest || undefined}
        />
      )}
    </div>
  );
};
