import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AurPluginManifest } from '../../types/toolchainTypes';

export const PluginArchitectureSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'host' | 'aurplugin' | 'registry'>('host');
  const [selectedPluginId, setSelectedPluginId] = useState<string>('plug-1');

  // Sample Installed Plugins
  const [plugins, setPlugins] = useState<AurPluginManifest[]>([
    {
      pluginId: 'plug-1',
      name: 'Aurora Neural Synthesizer',
      version: '1.4.2',
      category: 'Synth',
      author: 'ShivaCore Labs',
      format: 'Aurora Native',
      isLocalApuOptimized: true,
      fileStructure: { manifestJson: true, binaryDir: true, uiDir: true, presetsDir: true, modelsDir: true, assetsDir: true }
    },
    {
      pluginId: 'plug-2',
      name: 'Demucs v4 Stem Separator (CLAP)',
      version: '4.0.1',
      category: 'AI Processor',
      author: 'Meta AI / Aurora Port',
      format: 'CLAP',
      isLocalApuOptimized: true,
      fileStructure: { manifestJson: true, binaryDir: true, uiDir: false, presetsDir: false, modelsDir: true, assetsDir: false }
    },
    {
      pluginId: 'plug-3',
      name: 'Analog Tube Master Bus (LV2)',
      version: '2.1.0',
      category: 'Mastering',
      author: 'Globus DSP Audio',
      format: 'LV2',
      isLocalApuOptimized: false,
      fileStructure: { manifestJson: true, binaryDir: true, uiDir: true, presetsDir: true, modelsDir: false, assetsDir: false }
    },
    {
      pluginId: 'plug-4',
      name: 'Shivamon 7-Layer Dynamic Spatializer',
      version: '1.0.0',
      category: 'Effect',
      author: 'A-Town Games',
      format: 'Native Globus Plugin',
      isLocalApuOptimized: true,
      fileStructure: { manifestJson: true, binaryDir: true, uiDir: true, presetsDir: true, modelsDir: false, assetsDir: true }
    },
    {
      pluginId: 'plug-5',
      name: 'FabFilter Pro-Q 3 Clone (VST3)',
      version: '3.2.4',
      category: 'Dynamics',
      author: 'Studio Standard',
      format: 'VST3',
      isLocalApuOptimized: false,
      fileStructure: { manifestJson: true, binaryDir: true, uiDir: true, presetsDir: true, modelsDir: false, assetsDir: false }
    }
  ]);

  const selectedPlugin = plugins.find((p) => p.pluginId === selectedPluginId) || plugins[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 6 & 7
              </span>
              <span className="text-xs text-gray-400 font-mono">Aurora Plugin Host & .aurplugin Format</span>
            </div>
            <h3 className="text-xl font-black text-white">Aurora Plugin Host & AI Registry</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Offenes Ökosystem: Die DAW unterstützt Aurora Native Plugins, VST3, CLAP, LV2 sowie das modulare Globus OS Format <strong>.aurplugin</strong> und dynamische AI-Engine Registrierungen.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 bg-slate-800 rounded-xl border border-slate-700 font-mono text-xs text-amber-300 font-bold">
              {plugins.length} Plugins Aktiv
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'host', label: 'Plugin Host (VST3 / CLAP / LV2 / Native)' },
          { id: 'aurplugin', label: '.aurplugin Bundle Format' },
          { id: 'registry', label: 'AI Engine Registry' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'host' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Plugin List */}
          <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-3">
            <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">
              Installierte Plugins im Host
            </h4>
            <div className="space-y-2">
              {plugins.map((plug) => (
                <button
                  key={plug.pluginId}
                  onClick={() => setSelectedPluginId(plug.pluginId)}
                  className={`w-full p-3 rounded-2xl border transition-all text-left cursor-pointer ${
                    selectedPluginId === plug.pluginId
                      ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-400'
                      : 'bg-gray-50/70 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-gray-900 truncate">{plug.name}</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white font-bold text-gray-600 border border-gray-200">
                      {plug.format}
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-500 mt-1 flex items-center justify-between">
                    <span>{plug.category} · v{plug.version}</span>
                    {plug.isLocalApuOptimized && (
                      <span className="text-emerald-600 font-bold">AMD APU Ready</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Plugin Details */}
          <div className="lg:col-span-2 p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-base font-bold text-white">{selectedPlugin.name}</h4>
                <div className="text-xs text-amber-400 font-mono">Entwickler: {selectedPlugin.author}</div>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/40 text-amber-300 rounded-full font-mono text-xs">
                Format: {selectedPlugin.format}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Kategorie</div>
                <div className="font-bold text-slate-200 mt-0.5">{selectedPlugin.category}</div>
              </div>
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Version</div>
                <div className="font-bold text-slate-200 mt-0.5">v{selectedPlugin.version}</div>
              </div>
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Local APU NF4</div>
                <div className={`font-bold mt-0.5 ${selectedPlugin.isLocalApuOptimized ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {selectedPlugin.isLocalApuOptimized ? 'Aktiviert' : 'Standard CPU'}
                </div>
              </div>
              <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800">
                <div className="text-[10px] text-slate-500 uppercase">Host Status</div>
                <div className="font-bold text-emerald-400 mt-0.5">Geladen (OK)</div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-300">Bundle Dateistruktur (.aurplugin):</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Icons.CheckCircle className="w-3.5 h-3.5" /> manifest.json
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Icons.CheckCircle className="w-3.5 h-3.5" /> binary/ (Shared Lib)
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Icons.CheckCircle className="w-3.5 h-3.5" /> ui/ (Canvas/Webview)
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Icons.CheckCircle className="w-3.5 h-3.5" /> presets/ (DSP Configs)
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Icons.CheckCircle className="w-3.5 h-3.5" /> models/ (ONNX/GGUF)
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <Icons.CheckCircle className="w-3.5 h-3.5" /> assets/ (Icons & Samples)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'aurplugin' && (
        <div className="p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-4">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">
            6. Globus OS Plugin Spezifikation (.aurplugin)
          </h4>
          <p className="text-xs text-slate-400">
            Ein in sich geschlossenes Plugin-Paket für Globus OS. Kann ohne externe Abhängigkeiten auf jedem ShivaCore-System betrieben werden.
          </p>

          <pre className="p-4 bg-slate-900 rounded-2xl font-mono text-xs text-amber-300 border border-slate-800 leading-relaxed overflow-x-auto">
{`plugin.aurplugin/
├── manifest.json       # Metadaten, API-Version, Ein-/Ausgänge, UI-Größe
├── binary/             # Kompilierte C++/Rust/Wasm Engine für Globus OS / x86_64
├── ui/                 # Native Web-Oberfläche (HTML5, Tailwind, WebGL)
├── presets/            # Studio-Soundbänke und Parametereinstellungen
├── models/             # Lokale KI-Modellgewichte (z.B. NF4 quantisiert für AMD APU)
└── assets/             # Grafiken, Impulsantworten (IR) und Waveforms`}
          </pre>
        </div>
      )}

      {activeTab === 'registry' && (
        <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
            7. Dynamische AI Registry
          </h4>
          <p className="text-xs text-gray-500">
            Jede KI-Funktion wird modular registriert. Neue Modelle können hinzugefügt werden, ohne die DAW neu kompilieren zu müssen.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {[
              { name: 'Composer Engine', status: 'Active (v2.4)', provider: 'ShivaCore MusicGen' },
              { name: 'Lyrics AI', status: 'Active (v1.9)', provider: 'Gemini / Offline LLM' },
              { name: 'Vocal AI', status: 'Active (v3.0)', provider: 'RVC + Consent Layer' },
              { name: 'Beat AI', status: 'Active (v2.1)', provider: 'BeatDNA Engine' },
              { name: 'MIDI AI', status: 'Active (v1.5)', provider: 'PianoRoll Matrix' },
              { name: 'Stem AI', status: 'Active (v4.0)', provider: 'Demucs 8-Channel' },
              { name: 'Restore AI', status: 'Active (v1.2)', provider: 'Spectral De-Noise' },
              { name: 'Mix AI', status: 'Active (v2.0)', provider: 'Dynamic Sidechain EQ' },
              { name: 'Master AI', status: 'Active (v3.2)', provider: 'True-Peak LUFS Engine' },
              { name: 'SoundDesign AI', status: 'Active (v1.1)', provider: 'Shivamon FX Generator' },
              { name: 'Video AI', status: 'Active (v1.0)', provider: 'Beat-Sync Storyboard' }
            ].map((reg, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-1">
                <div className="font-bold text-xs text-gray-900">{reg.name}</div>
                <div className="text-[10px] text-indigo-600 font-mono font-bold">{reg.status}</div>
                <div className="text-[10px] text-gray-400">{reg.provider}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
