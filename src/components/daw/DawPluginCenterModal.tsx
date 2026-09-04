import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AurPluginManifest, PluginFormat, PluginType } from '../../types/dawTypes';

interface DawPluginCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadPluginToTrack: (pluginName: string) => void;
}

type PluginViewTab = 'center' | 'container' | 'security' | 'presets' | 'store' | 'updates';

const SAMPLE_PLUGINS: (AurPluginManifest & { isInstalled: boolean; rating: string; size: string })[] = [
  {
    id: 'aurora.ai.master',
    name: 'Aurora AI Master',
    version: '1.0.0',
    type: 'ai',
    format: 'AURPLUGIN',
    offline: true,
    gpu: true,
    author: 'A-Town Music & Globus OS',
    category: 'AI Master',
    description: 'Neuronales Mastering nach EBU-R128 mit KI-gestütztem Multiband-Limiter und Transient Shaper.',
    permissionsRequired: ['Audio Input', 'Audio Output', 'GPU', 'AI Models'],
    isInstalled: true,
    rating: '4.9 ★',
    size: '85 MB'
  },
  {
    id: 'aurora.ai.eq',
    name: 'Aurora AI Dynamic EQ',
    version: '2.2.0',
    type: 'ai',
    format: 'AURPLUGIN',
    offline: true,
    gpu: true,
    author: 'Globus DSP Labs',
    category: 'AI EQ',
    description: 'Echtzeit-Frequenzentmaskierung mit Resonanzunterdrückung und Sidechain-Tracking.',
    permissionsRequired: ['Audio Input', 'Audio Output', 'GPU'],
    isInstalled: true,
    rating: '4.8 ★',
    size: '42 MB'
  },
  {
    id: 'aurora.synth.sub808',
    name: 'Analog Sub 808 Synth',
    version: '1.5.1',
    type: 'instrument',
    format: 'AURPLUGIN',
    offline: true,
    gpu: false,
    author: 'A-Town Sound',
    category: 'Bass / Synth',
    description: 'Warmer analoger Sub-Bass Synthesizer mit Glide, Sättigung und Wavefolding.',
    permissionsRequired: ['Audio Output', 'MIDI'],
    isInstalled: true,
    rating: '4.9 ★',
    size: '18 MB'
  },
  {
    id: 'aurora.fx.galacticreverb',
    name: 'Galactic Reverb 3D',
    version: '3.0.0',
    type: 'effect',
    format: 'CLAP',
    offline: true,
    gpu: true,
    author: 'Starlight Audio',
    category: 'Reverb / Space',
    description: 'Immersiver Faltungsnachhall mit spatialem Ambisonics-Panner.',
    permissionsRequired: ['Audio Input', 'Audio Output'],
    isInstalled: true,
    rating: '4.7 ★',
    size: '120 MB'
  },
  {
    id: 'aurora.ai.vocal',
    name: 'Aurora Neural Vocal AI',
    version: '2.0.4',
    type: 'ai',
    format: 'AURPLUGIN',
    offline: true,
    gpu: true,
    author: 'DeepMind / Globus',
    category: 'AI Vocal',
    description: 'Stimmklonung, RVC-Modellierung, automatische Mehrstimmigkeit und Formant-Glättung.',
    permissionsRequired: ['Audio Input', 'Audio Output', 'GPU', 'AI Models', 'Microphone'],
    isInstalled: false,
    rating: '5.0 ★',
    size: '340 MB'
  },
  {
    id: 'aurora.ai.stem',
    name: 'Real-Time Stem Demucs 8X',
    version: '1.2.0',
    type: 'ai',
    format: 'AURPLUGIN',
    offline: true,
    gpu: true,
    author: 'Meta AI / Aurora Port',
    category: 'AI Stem',
    description: 'Zero-Latency 8-Kanal Stem Trennung während der Wiedergabe.',
    permissionsRequired: ['Audio Input', 'Audio Output', 'GPU', 'AI Models'],
    isInstalled: false,
    rating: '4.9 ★',
    size: '512 MB'
  }
];

export const DawPluginCenterModal: React.FC<DawPluginCenterModalProps> = ({
  isOpen,
  onClose,
  onLoadPluginToTrack
}) => {
  const [activeTab, setActiveTab] = useState<PluginViewTab>('center');
  const [selectedPlugin, setSelectedPlugin] = useState<AurPluginManifest>(SAMPLE_PLUGINS[0]);
  const [formatFilter, setFormatFilter] = useState<string>('ALL');

  // Interactive Container State (Section 12 specification)
  const [eqAmount, setEqAmount] = useState(72);
  const [dynamicsAmount, setDynamicsAmount] = useState(55);
  const [widthAmount, setWidthAmount] = useState(64);
  const [selectedPreset, setSelectedPreset] = useState('Streaming Master (-14 LUFS)');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setTimeout(() => {
      setIsAnalyzing(false);
      setAnalysisResult('Analyse abgeschlossen: Frequenzgang glatt, Headroom +0.8 dBTP, Stereo-Breite optimiert.');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in select-none">
      <div className="w-full max-w-5xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white font-black text-xs">
              PL
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Aurora Plugin Framework & Store v1.0
              </h2>
              <p className="text-[11px] text-slate-400">Native AURPLUGIN Standard, Sandboxing & VST3 / CLAP Manager</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-900/60 px-4 text-xs font-bold overflow-x-auto custom-scrollbar">
          {(
            [
              { id: 'center', label: '8. Plugin Center', icon: Icons.Layers },
              { id: 'container', label: '12. Plugin Container UI', icon: Icons.Sliders, badge: 'Native' },
              { id: 'security', label: '11. Sandboxing & Security', icon: Icons.Check },
              { id: 'presets', label: '13. Presets & Metadata', icon: Icons.Music },
              { id: 'store', label: '18. Plugin Marketplace', icon: Icons.Folder },
              { id: 'updates', label: '19. Update Manager', icon: Icons.Cpu },
            ] as { id: PluginViewTab; label: string; icon: any; badge?: string }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-4 border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-purple-500 text-white bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] px-1 py-0.2 bg-purple-500/20 text-purple-300 rounded font-mono">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6 text-xs text-slate-300">
          {/* TAB 1: PLUGIN CENTER (Specification Section 8 & 9) */}
          {activeTab === 'center' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex gap-1.5 font-mono text-[10px]">
                  {['ALL', 'AURPLUGIN', 'VST3', 'CLAP', 'LV2'].map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setFormatFilter(fmt)}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        formatFilter === fmt
                          ? 'bg-purple-600 text-white font-bold shadow-xs'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {SAMPLE_PLUGINS.length} Plugins registriert • Globus OS Sandbox Aktiv
                </span>
              </div>

              {/* Plugin List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SAMPLE_PLUGINS.filter((p) => formatFilter === 'ALL' || p.format === formatFilter).map((plugin) => (
                  <div
                    key={plugin.id}
                    onClick={() => setSelectedPlugin(plugin)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      selectedPlugin.id === plugin.id
                        ? 'bg-purple-950/40 border-purple-500 shadow-md'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-sm">{plugin.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-purple-300">
                          {plugin.format}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{plugin.description}</p>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <span>v{plugin.version}</span>
                        <span>•</span>
                        <span>{plugin.category}</span>
                        <span>•</span>
                        <span className="text-amber-400">{plugin.rating}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 mt-3">
                      <span className="text-[10px] font-mono text-slate-500">Autor: {plugin.author}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onLoadPluginToTrack(plugin.name);
                        }}
                        className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
                      >
                        In Track laden
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PLUGIN CONTAINER UI (Exact layout from Section 12) */}
          {activeTab === 'container' && (
            <div className="space-y-4 flex flex-col items-center">
              <div className="text-center max-w-md">
                <h3 className="text-sm font-bold text-white">Einheitlicher Plugin-Container Standard (Section 12)</h3>
                <p className="text-[11px] text-slate-400">
                  Standardisierter Rahmen mit I/O Indikatoren, Echtzeit-Parametern und Spektralanalyse
                </p>
              </div>

              {/* Exact Box from Specification:
                  ┌──────────────────────────────────────┐
                  │ Aurora AI Master              ⚙ ✕   │
                  ├──────────────────────────────────────┤
                  │                                      │
                  │          INPUT        OUTPUT         │
                  │            ●────────────●            │
                  │                                      │
                  │ EQ       ████████████                │
                  │ DYNAMICS ████████                    │
                  │ WIDTH    █████████                   │
                  │                                      │
                  │ PRESET: Streaming Master             │
                  │                                      │
                  │          [ ANALYZE ]                 │
                  └──────────────────────────────────────┘
              */}
              <div className="w-full max-w-md bg-slate-900 border-2 border-indigo-500/80 rounded-2xl shadow-2xl overflow-hidden font-mono">
                {/* Header */}
                <div className="px-4 py-2.5 bg-slate-950 border-b border-indigo-500/50 flex items-center justify-between">
                  <span className="text-xs font-black text-white tracking-wide">Aurora AI Master</span>
                  <div className="flex items-center gap-2 text-slate-400">
                    <button className="hover:text-white cursor-pointer" title="Settings">
                      ⚙
                    </button>
                    <button className="hover:text-rose-400 cursor-pointer" title="Close">
                      ✕
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5 text-center">
                  {/* INPUT / OUTPUT Signal LEDs */}
                  <div className="space-y-1">
                    <div className="flex justify-between px-10 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <span>INPUT</span>
                      <span>OUTPUT</span>
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
                      <div className="w-36 h-[2px] bg-linear-to-r from-emerald-500 via-teal-400 to-indigo-500" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
                    </div>
                  </div>

                  {/* Sliders (EQ, Dynamics, Width) */}
                  <div className="space-y-3 text-left">
                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                        <span>EQ (Spectral Shape)</span>
                        <span className="text-indigo-400">{eqAmount}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={eqAmount}
                        onChange={(e) => setEqAmount(Number(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                        <span>DYNAMICS (Multiband Comp)</span>
                        <span className="text-indigo-400">{dynamicsAmount}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={dynamicsAmount}
                        onChange={(e) => setDynamicsAmount(Number(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1">
                        <span>WIDTH (Stereo Field Imager)</span>
                        <span className="text-indigo-400">{widthAmount}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={widthAmount}
                        onChange={(e) => setWidthAmount(Number(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Preset Selector */}
                  <div className="text-left space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">PRESET:</span>
                    <select
                      value={selectedPreset}
                      onChange={(e) => setSelectedPreset(e.target.value)}
                      className="w-full p-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white font-mono"
                    >
                      <option>Streaming Master (-14 LUFS)</option>
                      <option>Club & Festival Bang (-9 LUFS)</option>
                      <option>Vinyl Warmth & Analog Tape</option>
                      <option>Hi-Res Audiophile Dynamic</option>
                    </select>
                  </div>

                  {/* Action Button: [ ANALYZE ] */}
                  <div className="pt-2">
                    <button
                      onClick={handleRunAnalysis}
                      disabled={isAnalyzing}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-xl text-xs tracking-wider transition-all shadow-md cursor-pointer uppercase disabled:opacity-50"
                    >
                      {isAnalyzing ? 'Analyzing Spectral Data...' : '[ ANALYZE ]'}
                    </button>
                  </div>

                  {analysisResult && (
                    <div className="p-2.5 bg-emerald-950/40 rounded-lg border border-emerald-800 text-[10px] text-emerald-300">
                      ✓ {analysisResult}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SANDBOXING & PERMISSIONS (Section 11 Specification) */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Plugin Sandboxing & Security Pipeline</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                    Zero Trust Runtime
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Architektur: Plugin → Permission Manager → Sandbox → Aurora Runtime
                </p>
              </div>

              {/* Manifest JSON Inspector */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 font-mono text-xs space-y-2">
                <div className="text-slate-400 font-bold">Native Manifest (aurplugin.json):</div>
                <pre className="text-emerald-400 text-[11px] overflow-x-auto p-3 bg-slate-900 rounded-xl">
                  {JSON.stringify(
                    {
                      id: selectedPlugin.id,
                      name: selectedPlugin.name,
                      version: selectedPlugin.version,
                      type: selectedPlugin.type,
                      format: selectedPlugin.format.toLowerCase(),
                      offline: selectedPlugin.offline,
                      gpu: selectedPlugin.gpu,
                      permissions: selectedPlugin.permissionsRequired
                    },
                    null,
                    2
                  )}
                </pre>
              </div>

              {/* Berechtigungen Übersicht */}
              <div className="space-y-2">
                <div className="font-bold text-white text-xs">Aktive Sicherheitsberechtigungen:</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    'Audio Input',
                    'Audio Output',
                    'Filesystem',
                    'Network',
                    'GPU',
                    'MIDI',
                    'AI Models',
                    'Blockchain',
                    'Microphone',
                    'Camera',
                  ].map((perm) => {
                    const isGranted = selectedPlugin.permissionsRequired.includes(perm as any);
                    return (
                      <div
                        key={perm}
                        className={`p-2.5 rounded-xl border flex items-center justify-between font-mono text-[11px] ${
                          isGranted
                            ? 'bg-indigo-950/30 border-indigo-700 text-indigo-200'
                            : 'bg-slate-900 border-slate-800 text-slate-500 opacity-60'
                        }`}
                      >
                        <span>{perm}</span>
                        <span>{isGranted ? '✓ Erlaubt' : '✕ Blockiert'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PRESETS (Section 13) */}
          {activeTab === 'presets' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Plugin Preset System</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { name: 'EDM Bigroom Drop', author: 'A-Town Factory', tags: ['Club', '140 BPM', 'Aggressive'] },
                  { name: 'Warm Lo-Fi Tape Rhodes', author: 'Cyber Sound', tags: ['Lo-Fi', 'Warmth', 'Chill'] },
                  { name: 'Vocal Air Sparkle', author: 'AI Generated', tags: ['Vocal', 'High Shelf', '12kHz'] },
                  { name: 'Sub Heavy 808 Distort', author: 'Michael Worob', tags: ['Trap', 'Saturation', 'Bass'] },
                  { name: 'Cinematic Hall Ambient', author: 'Aurora Orchestra', tags: ['Reverb', 'Space', 'Wide'] },
                ].map((pr, i) => (
                  <div key={i} className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1.5">
                    <div className="font-bold text-white text-xs">{pr.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">Von: {pr.author}</div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {pr.tags.map((t) => (
                        <span key={t} className="px-1.5 py-0.2 bg-slate-800 rounded text-[9px] text-slate-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: MARKETPLACE (Section 18) */}
          {activeTab === 'store' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-white">Aurora Plugin Store & Marketplace</h3>
                  <p className="text-[11px] text-slate-400">
                    Ablauf: Store → Download → Security Scan → Permission Review → Sandbox → Aurora Runtime
                  </p>
                </div>
                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 font-mono text-[10px] rounded-lg border border-amber-500/30">
                  ATC Provenance Verified
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { title: 'Neural Tape Saturation', price: 'Free', tier: 'Open Source', stars: '4.8 ★' },
                  { title: 'Shivamon Game Adaptive Audio Kit', price: 'Free / Globus', tier: 'Game Engine', stars: '5.0 ★' },
                  { title: 'Ultra Pitch Shifter & Vocoder', price: 'Community', tier: 'AURPLUGIN', stars: '4.9 ★' },
                ].map((item, i) => (
                  <div key={i} className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                    <div className="font-bold text-white text-xs">{item.title}</div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-400">
                      <span>{item.tier}</span>
                      <span className="text-amber-400">{item.stars}</span>
                    </div>
                    <button className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs cursor-pointer">
                      Installieren ({item.price})
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: UPDATE MANAGER (Section 19) */}
          {activeTab === 'updates' && (
            <div className="space-y-4 font-mono text-xs">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Aurora Update Manager</h3>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Studio Core Engine:</span>
                  <span className="text-emerald-400 font-bold">v1.0.4 (Up to Date)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">AURPLUGIN API Standard:</span>
                  <span className="text-white">v1.0.0 (LTS)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Version Pinning:</span>
                  <span className="text-purple-300">Enabled (Deterministic Builds)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Signature Verification:</span>
                  <span className="text-emerald-400">ATC Cryptographic Key Valid</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center">
          <span className="text-[11px] font-mono text-slate-500">
            AURPLUGIN SDK v1.0 • Globus OS Sandboxed Environment
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
