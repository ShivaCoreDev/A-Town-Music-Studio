import React, { useState } from 'react';
import { Icons } from '../../../constants';
import {
  GeneralSettings,
  AudioSettings,
  MidiSettings,
  AiSettings,
  AuroraModelRecord,
  AiProviderMode
} from '../../types/dawTypes';

interface DawSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  generalSettings: GeneralSettings;
  onUpdateGeneral: (settings: Partial<GeneralSettings>) => void;
  audioSettings: AudioSettings;
  onUpdateAudio: (settings: Partial<AudioSettings>) => void;
  midiSettings: MidiSettings;
  onUpdateMidi: (settings: Partial<MidiSettings>) => void;
  aiSettings: AiSettings;
  onUpdateAi: (settings: Partial<AiSettings>) => void;
}

type SettingsTab = 'general' | 'audio' | 'midi' | 'ai' | 'models';

const SAMPLE_MODELS: AuroraModelRecord[] = [
  {
    id: 'm-music-1',
    name: 'Aurora SoundGen 3.2 Pro',
    category: 'Music',
    version: '3.2.0',
    sizeMb: 2450,
    vramRequiredGb: 4.8,
    ramRequiredGb: 8.0,
    backend: 'Vulkan / ROCm',
    license: 'Apache 2.0 (Commercial OK)',
    capabilities: ['Full Arrangements', 'Hi-Fi Stereo', 'Stem Multi-Out'],
    offlineSupport: true,
    performanceScore: '98/100',
    isInstalled: true,
    isLoaded: true
  },
  {
    id: 'm-vocal-1',
    name: 'RVC Vocaloid Studio HD',
    category: 'Vocal',
    version: '2.1.4',
    sizeMb: 850,
    vramRequiredGb: 2.2,
    ramRequiredGb: 4.0,
    backend: 'CUDA / oneAPI',
    license: 'MIT',
    capabilities: ['Zero-Jitter Pitch Correction', 'Polyphonic Choir', 'Formant Shift'],
    offlineSupport: true,
    performanceScore: '96/100',
    isInstalled: true,
    isLoaded: true
  },
  {
    id: 'm-master-1',
    name: 'Neural EBU-R128 Master Engine',
    category: 'Mastering',
    version: '1.4.0',
    sizeMb: 420,
    vramRequiredGb: 1.2,
    ramRequiredGb: 2.0,
    backend: 'Direct DSP / C++',
    license: 'Proprietary Globus OS',
    capabilities: ['Dynamic EQ', 'True-Peak Limiter', 'Stereo Unmasking'],
    offlineSupport: true,
    performanceScore: '99/100',
    isInstalled: true,
    isLoaded: true
  },
  {
    id: 'm-stem-1',
    name: 'Demucs 8-Stem Isolated Separator',
    category: 'Stem',
    version: '4.0.1',
    sizeMb: 1980,
    vramRequiredGb: 3.5,
    ramRequiredGb: 6.0,
    backend: 'PyTorch C++ LibTorch',
    license: 'MIT',
    capabilities: ['8-Channel Stems', 'Zero Artifacts', 'Phase Invertible'],
    offlineSupport: true,
    performanceScore: '95/100',
    isInstalled: true,
    isLoaded: false
  },
  {
    id: 'm-lyrics-1',
    name: 'ShivaCore Lyricist Pro (LLM)',
    category: 'Lyrics',
    version: '2.4.0',
    sizeMb: 3200,
    vramRequiredGb: 4.0,
    ramRequiredGb: 8.0,
    backend: 'NF4 APU Quantized',
    license: 'Apache 2.0',
    capabilities: ['Rhyme Scheme Analysis', 'Structural Tags [Intro][Drop]', 'Multi-Language'],
    offlineSupport: true,
    performanceScore: '97/100',
    isInstalled: true,
    isLoaded: true
  }
];

export const DawSettingsModal: React.FC<DawSettingsModalProps> = ({
  isOpen,
  onClose,
  generalSettings,
  onUpdateGeneral,
  audioSettings,
  onUpdateAudio,
  midiSettings,
  onUpdateMidi,
  aiSettings,
  onUpdateAi
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('audio');
  const [modelFilter, setModelFilter] = useState<string>('ALL');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in select-none">
      <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Top Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <Icons.Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Aurora Music Studio – Preferences & System Setup
              </h2>
              <p className="text-[11px] text-slate-400">Globus OS Modular Hardware & Audio Engine Configuration</p>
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
        <div className="flex border-b border-slate-800 bg-slate-900/60 px-4 text-xs font-bold">
          {(
            [
              { id: 'general', label: '3. General', icon: Icons.Sliders },
              { id: 'audio', label: '4. Audio & Engine', icon: Icons.Music },
              { id: 'midi', label: '5. MIDI Settings', icon: Icons.Folder },
              { id: 'ai', label: '6. AI Settings', icon: Icons.Sparkles },
              { id: 'models', label: '7. Model Manager', icon: Icons.Cpu },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-4 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-indigo-500 text-white bg-slate-900'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6 text-xs text-slate-300">
          {/* TAB 1: GENERAL SETTINGS */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Allgemeine Einstellungen</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Sprache / Language</label>
                  <select
                    value={generalSettings.language}
                    onChange={(e) => onUpdateGeneral({ language: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium"
                  >
                    <option value="de">Deutsch (Globus OS Standard)</option>
                    <option value="en">English (US / UK)</option>
                    <option value="fr">Français</option>
                    <option value="es">Español</option>
                    <option value="ja">日本語</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Theme & Erscheinungsbild</label>
                  <select
                    value={generalSettings.theme}
                    onChange={(e) => onUpdateGeneral({ theme: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium"
                  >
                    <option value="globus-dark">Globus OS Dark (OLED Black)</option>
                    <option value="cyber-neon">Cyberpunk Neon Violet</option>
                    <option value="studio-slate">Studio Slate Hardware</option>
                    <option value="high-contrast">High Contrast (Accessibility)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">UI-Skalierung: {generalSettings.uiScale}%</label>
                  <input
                    type="range"
                    min="80"
                    max="150"
                    step="5"
                    value={generalSettings.uiScale}
                    onChange={(e) => onUpdateGeneral({ uiScale: Number(e.target.value) })}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Start-Projekt</label>
                  <select
                    value={generalSettings.startupProject}
                    onChange={(e) => onUpdateGeneral({ startupProject: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white font-medium"
                  >
                    <option value="last_active">Zuletzt geöffnetes Projekt wiederherstellen</option>
                    <option value="trap_demo">A-Town Trap Demo Project</option>
                    <option value="cyberpunk_demo">Cyberpunk 2026 Template</option>
                    <option value="blank_template">Leeres Projekt (Blank Canvas)</option>
                  </select>
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {[
                  { key: 'autosave', label: 'Autosave (.aurmusic alle 60s)' },
                  { key: 'animation', label: 'Smooth Hardware Animations' },
                  { key: 'notifications', label: 'System Benachrichtigungen' },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center gap-2 p-3 bg-slate-900 rounded-xl border border-slate-800 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={(generalSettings as any)[item.key]}
                      onChange={(e) => onUpdateGeneral({ [item.key]: e.target.checked })}
                      className="accent-indigo-500 rounded cursor-pointer"
                    />
                    <span className="font-semibold text-slate-200">{item.label}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: AUDIO SETTINGS & ENGINE */}
          {activeTab === 'audio' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">Audio Hardware & Puffer</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Audio-Treiber</label>
                    <select
                      value={audioSettings.driver}
                      onChange={(e) => onUpdateAudio({ driver: e.target.value as any })}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                    >
                      <option value="WebAudio Engine">WebAudio 2.0 (High Precision)</option>
                      <option value="ASIO low-jitter">ASIO Low-Jitter Driver</option>
                      <option value="CoreAudio Pro">CoreAudio Hardware Pro</option>
                      <option value="ALSA Realtime">ALSA Realtime Linux / Globus</option>
                      <option value="WASAPI Exclusive">WASAPI Exclusive Mode</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Sample Rate</label>
                    <select
                      value={audioSettings.sampleRate}
                      onChange={(e) => onUpdateAudio({ sampleRate: Number(e.target.value) as any })}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono"
                    >
                      <option value={44100}>44.1 kHz (CD Audio)</option>
                      <option value={48000}>48.0 kHz (Studio Standard)</option>
                      <option value={96000}>96.0 kHz (Hi-Res Master)</option>
                      <option value={192000}>192.0 kHz (Ultra Hi-Fi)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-bold mb-1">
                      Buffer Size: {audioSettings.bufferSize} Samples ({audioSettings.latencyMs} ms)
                    </label>
                    <select
                      value={audioSettings.bufferSize}
                      onChange={(e) => {
                        const buf = Number(e.target.value) as any;
                        const lat = Number(((buf / audioSettings.sampleRate) * 1000 * 2).toFixed(1));
                        onUpdateAudio({ bufferSize: buf, latencyMs: lat });
                      }}
                      className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono"
                    >
                      <option value={64}>64 Samples (1.3 ms - Ultra Live)</option>
                      <option value={128}>128 Samples (2.7 ms - Live Performance)</option>
                      <option value={256}>256 Samples (5.3 ms - Balanced Mixing)</option>
                      <option value={512}>512 Samples (10.6 ms - Heavy Plugins)</option>
                      <option value={1024}>1024 Samples (21.3 ms - Mastering)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Audio Engine Sub-Section (Specification Ebene 4) */}
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider font-mono">
                    Aurora Audio Engine Subsystem
                  </h4>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">RT-Priority: Active</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      checked={audioSettings.multiCoreProcessing}
                      onChange={(e) => onUpdateAudio({ multiCoreProcessing: e.target.checked })}
                      className="accent-indigo-500 rounded"
                    />
                    <div>
                      <div className="font-bold text-white">Multi-Core DSP Processing</div>
                      <div className="text-[10px] text-slate-500">Parallele Spur-Berechnung auf allen CPU-Kernen</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      checked={audioSettings.gpuProcessing}
                      onChange={(e) => onUpdateAudio({ gpuProcessing: e.target.checked })}
                      className="accent-indigo-500 rounded"
                    />
                    <div>
                      <div className="font-bold text-white">GPU Processing (Vulkan Compute)</div>
                      <div className="text-[10px] text-slate-500">Reverb & FIR Faltungen auf GPU auslagern</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      checked={audioSettings.pluginDelayCompensation}
                      onChange={(e) => onUpdateAudio({ pluginDelayCompensation: e.target.checked })}
                      className="accent-indigo-500 rounded"
                    />
                    <div>
                      <div className="font-bold text-white">Plugin Delay Compensation (PDC)</div>
                      <div className="text-[10px] text-slate-500">Exakter Phasenabgleich über alle Spuren</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <input
                      type="checkbox"
                      checked={audioSettings.cpuFallback}
                      onChange={(e) => onUpdateAudio({ cpuFallback: e.target.checked })}
                      className="accent-indigo-500 rounded"
                    />
                    <div>
                      <div className="font-bold text-white">Automatischer CPU-Fallback</div>
                      <div className="text-[10px] text-slate-500">Unterbrechungsfreier Sound bei VRAM-Spitzen</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MIDI SETTINGS */}
          {activeTab === 'midi' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-2">MIDI & Controller Setup</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">MIDI Input Device</label>
                  <select
                    value={midiSettings.midiInput}
                    onChange={(e) => onUpdateMidi({ midiInput: e.target.value })}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                  >
                    <option>Alle aktiven MIDI Controller (Omni)</option>
                    <option>USB MIDI Keyboard (49 Tasten)</option>
                    <option>Launchpad Pro MIDI Grid</option>
                    <option>Virtuelles Keyboard (QWERTY)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Velocity Curve</label>
                  <select
                    value={midiSettings.velocityCurve}
                    onChange={(e) => onUpdateMidi({ velocityCurve: e.target.value as any })}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white"
                  >
                    <option value="Linear">Linear (Standard Dynamik)</option>
                    <option value="Soft 1">Soft 1 (Empfindlicher für Pianissimo)</option>
                    <option value="Hard 1">Hard 1 (Höherer Druck für Forte)</option>
                    <option value="Exponential">Exponential (Akzentuiert)</option>
                    <option value="Custom S-Curve">Custom S-Curve (Studio Pro)</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-purple-300">MPE (MIDI Polyphonic Expression)</div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={midiSettings.mpeEnabled}
                    onChange={(e) => onUpdateMidi({ mpeEnabled: e.target.checked })}
                    className="accent-purple-500 rounded"
                  />
                  <span>MPE 5D Touch Support (Pitch Bend pro Note, Slide, Pressure & Release)</span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 4: AI SETTINGS (Section 6 Specification) */}
          {activeTab === 'ai' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-sm font-bold text-white">AI Provider & Hardware Routing</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                  Model Router 2.0
                </span>
              </div>

              {/* AI Provider selector */}
              <div>
                <label className="block text-slate-400 font-bold mb-1.5">AI Provider Modus</label>
                <div className="grid grid-cols-5 gap-2">
                  {(['LOCAL', 'CLOUD', 'HYBRID', 'OFFLINE', 'AUTO'] as AiProviderMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => onUpdateAi({ provider: mode })}
                      className={`py-2 px-2 rounded-xl text-xs font-bold font-mono transition-all cursor-pointer ${
                        aiSettings.provider === mode
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">GPU Backend</label>
                  <select
                    value={aiSettings.gpuBackend}
                    onChange={(e) => onUpdateAi({ gpuBackend: e.target.value as any })}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono"
                  >
                    <option value="Vulkan Compute">Vulkan Compute (AMD APU / Cross-Platform)</option>
                    <option value="AMD ROCm 6.2">AMD ROCm 6.2 Native</option>
                    <option value="NVIDIA CUDA 12.4">NVIDIA CUDA 12.4 (Tensor Cores)</option>
                    <option value="Intel oneAPI">Intel oneAPI Deep Learning</option>
                    <option value="CPU Float32">CPU AVX-512 Fallback</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Quantisierung (Memory Tuning)</label>
                  <select
                    value={aiSettings.quantization}
                    onChange={(e) => onUpdateAi({ quantization: e.target.value as any })}
                    className="w-full p-2 bg-slate-900 border border-slate-800 rounded-xl text-white font-mono"
                  >
                    <option value="NF4 4-Bit NormalFloat">NF4 4-Bit (Spart 65% VRAM - Empfohlen)</option>
                    <option value="INT8 Quantized">INT8 Quantized (Hohe Geschwindigkeit)</option>
                    <option value="FP16 Half Precision">FP16 Half Precision (Full Dynamic Range)</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Kreativität / Temperature: {aiSettings.creativity}</span>
                  <span className="text-[10px] text-slate-500 font-mono">0.0 (Präzise) bis 1.0 (Wild)</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={aiSettings.creativity}
                  onChange={(e) => onUpdateAi({ creativity: Number(e.target.value) })}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* TAB 5: MODEL MANAGER (Section 7 Specification) */}
          {activeTab === 'models' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Model Manager (Lokale & Cloud Modelle)</h3>
                  <p className="text-[11px] text-slate-400">Verwaltung von Gewichten, VRAM-Bedarf und Lizenzen</p>
                </div>
                <div className="flex gap-1 text-[10px] font-mono">
                  {['ALL', 'Music', 'Vocal', 'Mastering', 'Stem', 'Lyrics'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setModelFilter(cat)}
                      className={`px-2 py-1 rounded-md transition-colors ${
                        modelFilter === cat ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {SAMPLE_MODELS.filter((m) => modelFilter === 'ALL' || m.category === modelFilter).map((model) => (
                  <div
                    key={model.id}
                    className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-xs">{model.name}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                          v{model.version}
                        </span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-400">
                          {model.category}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Größe: {model.sizeMb} MB • VRAM: {model.vramRequiredGb} GB • Backend: {model.backend} • Score:{' '}
                        {model.performanceScore}
                      </div>
                      <div className="text-[10px] text-slate-500">Lizenz: {model.license}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {model.isLoaded ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                          ● Im RAM aktiv
                        </span>
                      ) : (
                        <button className="px-3 py-1 bg-slate-800 hover:bg-indigo-600 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer">
                          In VRAM laden
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center">
          <span className="text-[11px] font-mono text-slate-500">Konfiguration in Globus OS Registry gesichert</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            Übernehmen & Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
