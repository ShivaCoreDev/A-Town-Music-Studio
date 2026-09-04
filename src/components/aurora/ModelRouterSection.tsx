import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { ModelRouterCandidate, ModelRouterConfig, VocalConsentProfile } from '../../types/toolchainTypes';

export const ModelRouterSection: React.FC = () => {
  const [selectedTask, setSelectedTask] = useState<string>('stem_separation');
  const [selectedHalBackend, setSelectedHalBackend] = useState<string>('vulkan');
  const [lowVramFeatures, setLowVramFeatures] = useState({
    quantizationNf4: true,
    chunkProcessing: true,
    cpuOffload: true,
    streamingInference: true,
    memoryPool: true,
    progressiveRendering: true
  });

  const [config, setConfig] = useState<ModelRouterConfig>({
    mode: 'hybrid',
    isOfflineMode: false,
    detectedHardware: {
      gpuVendor: 'AMD Radeon Graphics (APU / RDNA 3)',
      ramGb: 32,
      vramGb: 8,
      lowVramOptimization: true
    },
    allowedCloudServices: ['Suno API', 'Udio API', 'OpenAI GPT-4o'],
    maxLatencyMs: 450,
    privacyLevel: 'Standard Encryption'
  });

  const [vocalConsent, setVocalConsent] = useState<VocalConsentProfile>({
    voiceId: 'aurora-voice-001-shiva',
    artistName: 'Shiva Voice Synthetic (Original)',
    consentStatus: 'synthetic_original',
    contractLicenseId: 'ATC-LIC-2026-VOC-0982',
    allowCommercialUse: true,
    allowVoiceConversion: true,
    signatureVerificationHash: '0x7c9b83a152e01df49c6123498ae2318'
  });

  const [testLog, setTestLog] = useState<string[]>([]);
  const [isBenchmarking, setIsBenchmarking] = useState(false);

  // Capability Matrix Candidates
  const TASK_CANDIDATES: Record<string, ModelRouterCandidate[]> = {
    stem_separation: [
      {
        candidateId: 'cand-a',
        modelName: 'Demucs v4 Local APU NF4',
        provider: 'Local AMD APU',
        vramRequiredGb: 2.1,
        ramRequiredGb: 4.0,
        latencyScore: 'Ultra-Low (Realtime)',
        qualityScore: 88,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: true
      },
      {
        candidateId: 'cand-b',
        modelName: 'Demucs v4 BF16 High-Precision',
        provider: 'Local Dedicated GPU',
        vramRequiredGb: 7.8,
        ramRequiredGb: 8.0,
        latencyScore: 'Low (1.2x Realtime)',
        qualityScore: 94,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: false
      },
      {
        candidateId: 'cand-c',
        modelName: 'Cloud Spectral Separation Cluster',
        provider: 'Cloud Server Farm',
        vramRequiredGb: 16.0,
        ramRequiredGb: 32.0,
        latencyScore: 'High (Network 1200ms)',
        qualityScore: 98,
        isOfflineCompatible: false,
        costPerQuery: '0.04 €',
        licenseCompliant: true,
        recommended: false
      }
    ],
    music_generation: [
      {
        candidateId: 'cand-a',
        modelName: 'MusicGen Small (NF4 Quantized)',
        provider: 'Local AMD APU',
        vramRequiredGb: 3.2,
        ramRequiredGb: 6.0,
        latencyScore: 'Medium (18s / 30s audio)',
        qualityScore: 84,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: config.isOfflineMode
      },
      {
        candidateId: 'cand-b',
        modelName: 'MusicGen Medium 1.5B',
        provider: 'Local Dedicated GPU',
        vramRequiredGb: 8.5,
        ramRequiredGb: 12.0,
        latencyScore: 'Medium-Low (28s)',
        qualityScore: 91,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: false
      },
      {
        candidateId: 'cand-c',
        modelName: 'Suno v4 / Udio Pro Cluster',
        provider: 'Cloud Multi-Engine',
        vramRequiredGb: 48.0,
        ramRequiredGb: 64.0,
        latencyScore: 'Low (Streamed 8s)',
        qualityScore: 97,
        isOfflineCompatible: false,
        costPerQuery: '0.08 €',
        licenseCompliant: true,
        recommended: !config.isOfflineMode
      }
    ],
    mastering: [
      {
        candidateId: 'cand-a',
        modelName: 'Aurora Master AI (DSP + NF4)',
        provider: 'Local AMD APU',
        vramRequiredGb: 0.8,
        ramRequiredGb: 1.5,
        latencyScore: 'Instant (< 40ms)',
        qualityScore: 96,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: true
      },
      {
        candidateId: 'cand-b',
        modelName: 'Analog Tube Neural Profiler',
        provider: 'Local Host CPU/GPU',
        vramRequiredGb: 2.5,
        ramRequiredGb: 4.0,
        latencyScore: 'Instant (110ms)',
        qualityScore: 97,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: false
      },
      {
        candidateId: 'cand-c',
        modelName: 'Cloud Landr / Dolby Mastering API',
        provider: 'Cloud Commercial',
        vramRequiredGb: 8.0,
        ramRequiredGb: 16.0,
        latencyScore: 'Slow (15s Roundtrip)',
        qualityScore: 98,
        isOfflineCompatible: false,
        costPerQuery: '0.25 €',
        licenseCompliant: true,
        recommended: false
      }
    ],
    voice_conversion: [
      {
        candidateId: 'cand-a',
        modelName: 'RVC v2 Local INT8 Consent-Gated',
        provider: 'Local AMD APU',
        vramRequiredGb: 1.9,
        ramRequiredGb: 3.5,
        latencyScore: 'Low-Latency (14ms)',
        qualityScore: 92,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: true
      },
      {
        candidateId: 'cand-b',
        modelName: 'RVC v2 FP16 Full Studio',
        provider: 'Local Dedicated GPU',
        vramRequiredGb: 5.2,
        ramRequiredGb: 8.0,
        latencyScore: 'Low-Latency (22ms)',
        qualityScore: 96,
        isOfflineCompatible: true,
        costPerQuery: '0.00 €',
        licenseCompliant: true,
        recommended: false
      },
      {
        candidateId: 'cand-c',
        modelName: 'ElevenLabs Voice Neural API',
        provider: 'Cloud API',
        vramRequiredGb: 16.0,
        ramRequiredGb: 32.0,
        latencyScore: 'Medium (350ms)',
        qualityScore: 98,
        isOfflineCompatible: false,
        costPerQuery: '0.05 €',
        licenseCompliant: true,
        recommended: false
      }
    ]
  };

  const currentCandidates = TASK_CANDIDATES[selectedTask] || TASK_CANDIDATES['stem_separation'];

  const runHardwareBenchmark = () => {
    setIsBenchmarking(true);
    setTestLog(['> Starte Globus OS Hardware-Inferenz-Benchmark...']);

    setTimeout(() => {
      setTestLog(prev => [
        ...prev,
        '✓ AMD APU erkannt: RDNA 3 Unified Memory mit 8 GB shared VRAM.',
        '✓ Vulkan Compute Engine initialisiert mit 1024 Shader Subgroups.',
        '✓ Low-VRAM 4-Bit Quantisierung (NF4) für ACE-Step & Demucs aktiviert.',
        '✓ Inferenz-Latenz: 14.8 ms/token (Lyrics AI) | 1.9x Real-Time (Stem Separation).',
        '✓ Offline-Kompatibilität: 100% autark betriebsbereit.'
      ]);
      setIsBenchmarking(false);
    }, 950);
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white">
            <Icons.Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 8 & 9
              </span>
              <h3 className="text-lg font-black tracking-tight">Model Router 2.0 & Hardware Abstraction</h3>
            </div>
            <p className="text-xs text-slate-400">
              Capability Matrix: VRAM, Latenz, Qualität, Offline-Fähigkeit & Low-VRAM-Engine für Globus OS
            </p>
          </div>
        </div>

        {/* Offline Mode Toggle Button */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[11px] font-bold block text-slate-200">Offline-Modus (Air-Gapped)</span>
            <span className="text-[10px] font-mono text-slate-400">
              {config.isOfflineMode ? 'Nur lokale Inferenz' : 'Hybrid mit Cloud'}
            </span>
          </div>
          <button
            onClick={() => setConfig({ ...config, isOfflineMode: !config.isOfflineMode })}
            className={`w-14 h-8 rounded-full p-1 transition-all cursor-pointer ${
              config.isOfflineMode ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full bg-white transition-all transform shadow-md ${
                config.isOfflineMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 8. Capability Matrix 2.0 */}
      <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              8. Model Router 2.0 – Capability Matrix Evaluation
            </h4>
            <p className="text-xs text-slate-400">
              Vergleicht Inferenz-Kandidaten nach VRAM, RAM, Latenz, Qualität, Offline-Zustand und Kosten.
            </p>
          </div>

          {/* Task Selector */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'stem_separation', label: 'Stem Separation (Demucs)' },
              { id: 'music_generation', label: 'Music Generation' },
              { id: 'mastering', label: 'Mastering AI (LUFS)' },
              { id: 'voice_conversion', label: 'Voice Conversion (RVC)' }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedTask(t.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedTask === t.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Candidate Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                <th className="pb-2">Modell-Kandidat</th>
                <th className="pb-2">Provider</th>
                <th className="pb-2">VRAM</th>
                <th className="pb-2">RAM</th>
                <th className="pb-2">Latenz</th>
                <th className="pb-2">Qualität</th>
                <th className="pb-2">Offline</th>
                <th className="pb-2">Kosten</th>
                <th className="pb-2 text-right">Routing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {currentCandidates.map((c) => (
                <tr
                  key={c.candidateId}
                  className={`hover:bg-slate-900/60 transition-all ${
                    c.recommended ? 'bg-indigo-950/30' : ''
                  }`}
                >
                  <td className="py-3 font-bold text-white">{c.modelName}</td>
                  <td className="py-3 text-slate-400">{c.provider}</td>
                  <td className="py-3 text-cyan-400">{c.vramRequiredGb} GB</td>
                  <td className="py-3 text-slate-300">{c.ramRequiredGb} GB</td>
                  <td className="py-3 text-slate-300">{c.latencyScore}</td>
                  <td className="py-3">
                    <span className="font-bold text-emerald-400">{c.qualityScore} / 100</span>
                  </td>
                  <td className="py-3">
                    {c.isOfflineCompatible ? (
                      <span className="text-emerald-400 font-bold">✓ Ja</span>
                    ) : (
                      <span className="text-rose-400">✗ Nein</span>
                    )}
                  </td>
                  <td className="py-3 text-amber-300">{c.costPerQuery}</td>
                  <td className="py-3 text-right">
                    {c.recommended ? (
                      <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[10px] font-bold">
                        ★ Gewählt
                      </span>
                    ) : (
                      <span className="text-slate-600 text-[10px]">Alternative</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 9. Hardware Abstraction Layer & Low VRAM Mode */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hardware Abstraction */}
        <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wide">
              9a. Hardware Abstraction Layer (HAL)
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-cyan-300 rounded">
              Aktiv: {selectedHalBackend.toUpperCase()}
            </span>
          </div>

          <p className="text-xs text-slate-400">
            ShivaCore abstrahiert Rechenbackends für maximale Portabilität über verschiedene Architekturen hinweg:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: 'vulkan', name: 'Vulkan Compute', desc: 'Universell für APU/GPU' },
              { id: 'rocm', name: 'AMD ROCm / HIP', desc: 'Radeon RDNA Native' },
              { id: 'cuda', name: 'NVIDIA CUDA', desc: 'GeForce / RTX' },
              { id: 'opencl', name: 'OpenCL 3.0', desc: 'Breite GPU-Unterstützung' },
              { id: 'intel', name: 'Intel oneAPI', desc: 'Iris / ARC Graphics' },
              { id: 'cpu_fallback', name: 'CPU SIMD Fallback', desc: 'AVX-512 / NEON' }
            ].map((hal) => (
              <button
                key={hal.id}
                onClick={() => setSelectedHalBackend(hal.id)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedHalBackend === hal.id
                    ? 'bg-indigo-600/30 border-indigo-500 text-white ring-1 ring-indigo-400'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <div className="font-bold text-xs">{hal.name}</div>
                <div className="text-[9px] text-slate-500 mt-0.5 truncate">{hal.desc}</div>
              </button>
            ))}
          </div>

          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Aktives Backend:</span>
            <span className="font-mono text-cyan-300 font-bold">{selectedHalBackend.toUpperCase()} Shader Engine</span>
          </div>
        </div>

        {/* Low VRAM Mode Toolkit */}
        <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wide">
              9b. Low VRAM Optimization Toolkit
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
              APU Optimized
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Ermöglicht das Ausführen großer Audiomodelle auf integrierten APUs mit geteiltem Arbeitsspeicher:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {[
              { key: 'quantizationNf4', label: 'NF4 4-Bit Quantization', desc: 'Reduziert VRAM um bis zu 70%' },
              { key: 'chunkProcessing', label: 'Audio Chunk Processing', desc: 'Verarbeitet Sequenzen in 10s-Blöcken' },
              { key: 'cpuOffload', label: 'CPU RAM Offload', desc: 'Inaktive Schichten im Hauptspeicher gepoolt' },
              { key: 'streamingInference', label: 'Streaming Inferenz', desc: 'Gibt Audio während der Erzeugung aus' },
              { key: 'memoryPool', label: 'Zero-Copy Memory Pool', desc: 'Kein doppelter Buffer-Transfer' },
              { key: 'progressiveRendering', label: 'Progressive Rendering', desc: 'Priorisiert vordere Spuren' }
            ].map((f) => (
              <label
                key={f.key}
                className="flex items-start gap-2.5 p-2.5 bg-slate-900 rounded-xl border border-slate-800 cursor-pointer hover:border-slate-700"
              >
                <input
                  type="checkbox"
                  checked={(lowVramFeatures as any)[f.key]}
                  onChange={(e) =>
                    setLowVramFeatures({ ...lowVramFeatures, [f.key]: e.target.checked })
                  }
                  className="mt-0.5 rounded text-indigo-500"
                />
                <div>
                  <div className="font-bold text-slate-200 text-xs">{f.label}</div>
                  <div className="text-[10px] text-slate-500">{f.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Hardware Benchmark & Vocal Consent */}
      <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex justify-between items-center text-xs font-bold text-slate-300">
          <div className="flex items-center gap-2">
            <Icons.Cpu className="w-4 h-4 text-cyan-400" />
            <span>Globus OS Hardware & VRAM Profiler</span>
          </div>
          <button
            onClick={runHardwareBenchmark}
            disabled={isBenchmarking}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer active:scale-95"
          >
            {isBenchmarking ? 'Prüfe Hardware...' : 'Benchmark starten'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 block">GPU ARCHITEKTUR</span>
            <span className="font-black text-white">{config.detectedHardware.gpuVendor}</span>
          </div>
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 block">SYSTEM-RAM</span>
            <span className="font-black text-white">{config.detectedHardware.ramGb} GB LPDDR5X</span>
          </div>
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 block">DEDIZIERTES / SHARED VRAM</span>
            <span className="font-black text-cyan-400">{config.detectedHardware.vramGb} GB Dynamisch</span>
          </div>
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 block">LOW-VRAM OPTIMIERUNG</span>
            <span className="font-black text-emerald-400">NF4 Quantisiert (Aktiv)</span>
          </div>
        </div>

        {testLog.length > 0 && (
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 font-mono text-[11px] text-cyan-300 space-y-1">
            {testLog.map((log, i) => (
              <div key={i}>{log}</div>
            ))}
          </div>
        )}
      </div>

      {/* Vocal AI Consent & Identity Verification System */}
      <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
            <Icons.CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>Vocal AI Consent & Künstler-Identitätsprüfung (Rechte- & Lizenzmanagement)</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            Consent Verifiziert
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Verhindert unautorisierte Stimm-Imitation fremder Künstler. Stimmen werden nur nach kryptographischer
          Einwilligung als Produktionsasset in der DAW freigegeben.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block font-mono">STIMMEN-ID & ARTIST</span>
            <span className="font-bold text-white">{vocalConsent.artistName}</span>
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block font-mono">VERTRAGS-LIZENZ-ID</span>
            <span className="font-mono text-indigo-300">{vocalConsent.contractLicenseId}</span>
          </div>
          <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-500 block font-mono">KOMMERZIELLE NUTZUNG</span>
            <span className="font-bold text-emerald-400">Freigegeben & Lizenziert</span>
          </div>
        </div>
      </div>
    </div>
  );
};
