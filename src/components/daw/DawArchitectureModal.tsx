import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AuroraPanelConfig } from '../../types/dawTypes';

interface DawArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerDynamicLayout: (layoutPrompt: string) => void;
}

const REGISTERED_PANELS: AuroraPanelConfig[] = [
  { id: 'browser', name: 'BrowserPanel', category: 'LEFT_DOCK', dockPosition: 'left', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Filesystem'] },
  { id: 'instruments', name: 'InstrumentPanel', category: 'LEFT_DOCK', dockPosition: 'left', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['DSP', 'Audio Output'] },
  { id: 'samples', name: 'SamplePanel', category: 'LEFT_DOCK', dockPosition: 'left', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Audio Playback'] },
  { id: 'plugins', name: 'PluginPanel', category: 'LEFT_DOCK', dockPosition: 'left', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Sandboxed Runtime'] },
  { id: 'arrangement', name: 'ArrangementPanel', category: 'CENTER_WORKSPACE', dockPosition: 'center', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Multi-Track Timeline'] },
  { id: 'piano_roll', name: 'PianoRollPanel', category: 'CENTER_WORKSPACE', dockPosition: 'center', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['MIDI 2.0 Engine'] },
  { id: 'audio_editor', name: 'AudioEditorPanel', category: 'CENTER_WORKSPACE', dockPosition: 'center', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Direct Waveform Write'] },
  { id: 'inspector', name: 'InspectorPanel', category: 'RIGHT_DOCK', dockPosition: 'right', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Track Parameter Bus'] },
  { id: 'ai_assistant', name: 'AIChatPanel (ShivaCore)', category: 'RIGHT_DOCK', dockPosition: 'right', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['AI Models', 'DAW Layout Control'] },
  { id: 'mixer', name: 'MixerPanel', category: 'BOTTOM_DOCK', dockPosition: 'bottom', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['DSP Mix Faders'] },
  { id: 'master', name: 'MasterPanel', category: 'BOTTOM_DOCK', dockPosition: 'bottom', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['EBU R128 Metering'] },
  { id: 'diagnostics', name: 'DiagnosticsPanel', category: 'BOTTOM_DOCK', dockPosition: 'bottom', isPinned: true, isCollapsed: false, isFloating: false, isFullscreen: false, permissions: ['Globus OS Telemetry'] },
  { id: 'atc_asset', name: 'ATCAssetPanel', category: 'MODAL', dockPosition: 'floating', isPinned: false, isCollapsed: false, isFloating: true, isFullscreen: false, permissions: ['A-TownChain Wallet'] }
];

export const DawArchitectureModal: React.FC<DawArchitectureModalProps> = ({
  isOpen,
  onClose,
  onTriggerDynamicLayout
}) => {
  const [activeTab, setActiveTab] = useState<'os_diagram' | 'panel_registry' | 'dynamic_shiva'>('os_diagram');
  const [shivaInput, setShivaInput] = useState('Öffne den Stem-Editor und den Mixer nebeneinander.');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in select-none">
      <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-xs">
              OS
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Globus OS Architecture & Panel Registry
              </h2>
              <p className="text-[11px] text-slate-400">
                Verzahnung von Einstellungen, Panels und Plugins über ShivaCore
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg">
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-900/60 px-4 text-xs font-bold">
          <button
            onClick={() => setActiveTab('os_diagram')}
            className={`py-3 px-4 border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'os_diagram'
                ? 'border-emerald-500 text-white bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>21. Globus OS Integration Flow</span>
          </button>
          <button
            onClick={() => setActiveTab('panel_registry')}
            className={`py-3 px-4 border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'panel_registry'
                ? 'border-emerald-500 text-white bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>20. Panel Registry (19 Module)</span>
          </button>
          <button
            onClick={() => setActiveTab('dynamic_shiva')}
            className={`py-3 px-4 border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === 'dynamic_shiva'
                ? 'border-emerald-500 text-white bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>ShivaCore Dynamic Layout</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-5 text-xs text-slate-300 font-mono">
          {/* TAB 1: GLOBUS OS INTEGRATION FLOW (Section 21) */}
          {activeTab === 'os_diagram' && (
            <div className="space-y-4">
              <div className="p-5 bg-slate-900 rounded-2xl border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                  Hierarchie & Datenfluss im Musik-Betriebssystem:
                </div>
                <pre className="text-indigo-300 text-xs leading-relaxed overflow-x-auto p-4 bg-slate-950 rounded-xl border border-slate-800/80">
{`                  GLOBUS OS
                     │
                SHIVACORE (Orchestrierung)
                     │
              AURORA FRAMEWORK
                     │
       ┌─────────────┼──────────────┐
       ↓             ↓              ↓
     Panels       Plugins        AI Models
  (UI Modular)   (Sandboxed)   (APU / NF4)
       │             │              │
       └─────────────┼──────────────┘
                     ↓
             Aurora Music Studio
                     │
          ┌──────────┼──────────┐
          ↓          ↓          ↓
       Audio       Video       Game
      (Hi-Res)  (Beat-Sync)  (Shivamon)
          │          │          │
          └──────────┼──────────┘
                     ↓
                ATC Asset Layer
                     ↓
                A-TownChain (Provenance & Copyright)`}
                </pre>
              </div>

              {/* Kernprinzip Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { title: 'Panels', desc: 'Benutzeroberfläche (Dock, Float, Split, Tabs)' },
                  { title: 'Plugins', desc: 'Erweiterbarkeit (AURPLUGIN, VST3, CLAP)' },
                  { title: 'Engines', desc: 'Verarbeitung (Audio, MIDI, DSP, PDC)' },
                  { title: 'Models', desc: 'KI-Fähigkeiten (SoundGen, RVC, Demucs)' },
                  { title: 'ShivaCore', desc: 'Orchestrierung & Natürliche Sprache' },
                  { title: 'A-TownChain', desc: 'Asset- & Provenance-Layer (6-Hash)' },
                ].map((item, idx) => (
                  <div key={idx} className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <div className="text-white font-bold text-xs">{item.title}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PANEL REGISTRY (Section 20) */}
          {activeTab === 'panel_registry' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-white font-bold text-xs">Registrierte Aurora UI Module:</span>
                <span className="text-[10px] text-slate-500">{REGISTERED_PANELS.length} Panels aktiv</span>
              </div>

              <div className="space-y-1.5">
                {REGISTERED_PANELS.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-[11px]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-indigo-300 font-bold">{p.name}</span>
                      <span className="text-[9px] px-1.5 py-0.2 bg-slate-800 rounded text-slate-400">
                        {p.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400">Pos: {p.dockPosition}</span>
                      <span className="text-emerald-400">✓ Pinned</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SHIVACORE DYNAMIC LAYOUT (Section 20 demonstration) */}
          {activeTab === 'dynamic_shiva' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-indigo-400">
                  Dynamische UI-Rekonfiguration durch ShivaCore
                </div>
                <p className="text-[11px] text-slate-400">
                  Beispiel: „Öffne den Stem-Editor und den Mixer nebeneinander.“ → ShivaCore partitioniert das
                  Workspace-Layout automatisch in einen Split-Screen Modus mit Stem-Editor und Mixer Console.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shivaInput}
                    onChange={(e) => setShivaInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                  />
                  <button
                    onClick={() => {
                      onTriggerDynamicLayout(shivaInput);
                      onClose();
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black rounded-xl text-xs cursor-pointer"
                  >
                    Ausführen
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {[
                    'Öffne den Stem-Editor und den Mixer nebeneinander.',
                    'Fokussiere auf Piano Roll und Inspector.',
                    'Zeige Mastering-Loudness und Audio-Editor im Vollbild.',
                  ].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setShivaInput(preset)}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] text-slate-300 cursor-pointer"
                    >
                      „{preset}“
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black rounded-xl text-xs cursor-pointer"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
