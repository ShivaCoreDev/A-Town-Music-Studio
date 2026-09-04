import React, { useState } from 'react';
import { Icons } from '../../../constants';

interface DawLeftDockProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertInstrument: (name: string, type: 'synth' | 'sampler' | 'bass' | 'drums') => void;
  onInsertPlugin: (pluginName: string) => void;
  onOpenAiGenerator: (tool: string) => void;
}

type LeftDockTab = 'browser' | 'instruments' | 'samples' | 'plugins' | 'ai' | 'project';

export const DawLeftDock: React.FC<DawLeftDockProps> = ({
  isOpen,
  onClose,
  onInsertInstrument,
  onInsertPlugin,
  onOpenAiGenerator
}) => {
  const [activeTab, setActiveTab] = useState<LeftDockTab>('instruments');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPinned, setIsPinned] = useState(true);

  if (!isOpen) return null;

  return (
    <aside className="w-72 lg:w-80 bg-slate-950 border-r border-slate-800 text-slate-200 flex flex-col shrink-0 h-full z-20 select-none">
      {/* Header with Tabs & Pinning */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icons.Folder className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-black uppercase tracking-wider text-white">Left Dock</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsPinned(!isPinned)}
            className={`p-1.5 rounded hover:bg-slate-800 text-xs ${
              isPinned ? 'text-indigo-400' : 'text-slate-500'
            }`}
            title={isPinned ? 'Unpin Dock' : 'Pin Dock'}
          >
            📌
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white text-xs"
            title="Collapse Dock"
          >
            ✕
          </button>
        </div>
      </div>

      {/* 6 Tabs: Browser, Instruments, Samples, Plugins, AI, Project */}
      <div className="grid grid-cols-6 border-b border-slate-800 bg-slate-950 text-[10px] font-bold text-center">
        {(
          [
            { id: 'browser', label: 'Files', icon: Icons.Folder },
            { id: 'instruments', label: 'Instr', icon: Icons.Music },
            { id: 'samples', label: 'Smpls', icon: Icons.ListMusic || Icons.Music },
            { id: 'plugins', label: 'Plugs', icon: Icons.Layers },
            { id: 'ai', label: 'AI', icon: Icons.Sparkles },
            { id: 'project', label: 'Proj', icon: Icons.Sliders },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 flex flex-col items-center gap-0.5 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-indigo-500 text-white bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Filter / Search Bar */}
      <div className="p-2.5 border-b border-slate-800/80 bg-slate-900/40">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search in ${activeTab}...`}
            className="w-full pl-7 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <span className="absolute left-2.5 top-2 text-slate-500 text-xs">🔍</span>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-3 text-xs">
        {/* TAB 1: BROWSER */}
        {activeTab === 'browser' && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Project Filesystem</div>
            {[
              { name: '📁 /Audio Recordings', count: '14 Files' },
              { name: '📁 /MIDI Sequences', count: '8 Grooves' },
              { name: '📁 /Stems & Render Bounces', count: '6 WAV' },
              { name: '📁 /Presets (.aurpreset)', count: '22 Items' },
              { name: '📁 /Samples & Loops', count: '140 MB' },
            ].map((folder, idx) => (
              <div
                key={idx}
                className="p-2 rounded-lg bg-slate-900/80 hover:bg-slate-900 border border-slate-800/60 flex items-center justify-between cursor-pointer group"
              >
                <span className="text-slate-300 group-hover:text-white">{folder.name}</span>
                <span className="text-[10px] text-slate-500 font-mono">{folder.count}</span>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: INSTRUMENTS */}
        {activeTab === 'instruments' && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Virtual Instruments</div>
            {[
              { name: 'Aurora Analog 808 Synth', category: 'Sub & Bass', type: 'bass' as const, badge: 'Native DSP' },
              { name: 'Cyberpunk Rhodes Mk.IV', category: 'Keys / Electric', type: 'synth' as const, badge: 'Physical' },
              { name: 'Hyperdrive Acid Synth', category: 'Lead / Arp', type: 'synth' as const, badge: 'Wavetable' },
              { name: 'Vocaloid RVC AI Instrument', category: 'Vocal Synthesis', type: 'synth' as const, badge: 'AI Model' },
              { name: 'Orchestral Strings Pro', category: 'Acoustic Ensemble', type: 'sampler' as const, badge: 'Sample Engine' },
              { name: 'Titan Trap Drum Machine', category: 'Drum Synthesizer', type: 'drums' as const, badge: 'Multi-Out' },
            ]
              .filter((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((inst, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 flex items-center justify-between group transition-all"
                >
                  <div>
                    <div className="font-bold text-white group-hover:text-indigo-300">{inst.name}</div>
                    <div className="text-[10px] text-slate-400">{inst.category}</div>
                  </div>
                  <button
                    onClick={() => onInsertInstrument(inst.name, inst.type)}
                    className="px-2 py-1 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-md text-[10px] font-bold transition-all shrink-0 cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* TAB 3: SAMPLES */}
        {activeTab === 'samples' && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Sample Library & One-Shots</div>
            {[
              { name: 'A-Town Hard Kick 01.wav', bpm: '145 BPM', key: 'F#', duration: '0.8s' },
              { name: 'Distorted 808 Glide.wav', bpm: '145 BPM', key: 'F#', duration: '2.4s' },
              { name: 'Cyber Clap & Snare Layer.wav', bpm: '145 BPM', key: '-', duration: '0.5s' },
              { name: 'Dark Retro Arp 145BPM.wav', bpm: '145 BPM', key: 'F#m', duration: '4.0s' },
              { name: 'Vocal Hook Chop "Rise Up".wav', bpm: '145 BPM', key: 'F#m', duration: '3.2s' },
            ]
              .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((sample, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <div className="text-white font-semibold truncate">{sample.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {sample.bpm} • {sample.key} • {sample.duration}
                    </div>
                  </div>
                  <button className="p-1.5 bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white rounded-lg transition-colors cursor-pointer">
                    ▶
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* TAB 4: PLUGINS */}
        {activeTab === 'plugins' && (
          <div className="space-y-2">
            <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Plugins (AURPLUGIN / VST3)</div>
            {[
              { name: 'Aurora AI Master Suite', format: 'AURPLUGIN', cat: 'AI Mastering', isAi: true },
              { name: 'Dynamic Neural EQ 8-Band', format: 'AURPLUGIN', cat: 'AI Equalizer', isAi: true },
              { name: 'Sub-Bass Anti-Mud Comp', format: 'AURPLUGIN', cat: 'Compressor', isAi: true },
              { name: 'Galactic Reverb 3D', format: 'CLAP', cat: 'Spatial FX', isAi: false },
              { name: 'Tape Saturation & Heat', format: 'VST3', cat: 'Color & Drive', isAi: false },
              { name: 'True Peak Limiter Pro', format: 'AURPLUGIN', cat: 'Mastering', isAi: false },
            ]
              .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((plug, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>{plug.name}</span>
                      {plug.isAi && (
                        <span className="text-[9px] px-1 bg-purple-500/20 text-purple-400 rounded-xs font-bold">
                          AI
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {plug.cat} • <span className="font-mono text-indigo-300">{plug.format}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onInsertPlugin(plug.name)}
                    className="px-2 py-1 bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white rounded-md text-[10px] font-bold transition-all cursor-pointer"
                  >
                    Insert
                  </button>
                </div>
              ))}
          </div>
        )}

        {/* TAB 5: AI TOOLS */}
        {activeTab === 'ai' && (
          <div className="space-y-2.5">
            <div className="text-[10px] font-mono uppercase text-purple-400 font-bold flex items-center gap-1">
              <Icons.Sparkles className="w-3 h-3" />
              <span>ShivaCore Music AI Tools</span>
            </div>
            {[
              { id: 'melody_gen', title: 'Melody & Hook AI', desc: 'Erzeuge passende Melodiebögen im F#m-Modus' },
              { id: 'beat_groove', title: 'Smart Drum Groove', desc: 'Synthetisiere Punchy Trap & Retrowave Grooves' },
              { id: 'vocal_harmonies', title: '4-Part Vocal AI Harmonies', desc: 'Harmonisierung via RVC & Autotune' },
              { id: 'auto_mix', title: 'Auto-Balance & Unmasking', desc: 'Frequenzkollisionen in Echtzeit bereinigen' },
              { id: 'lyrics_flow', title: 'Lyrics & Tag Generator', desc: 'Songtexte mit [Verse], [Hook] und [Drop]' },
            ].map((tool) => (
              <div
                key={tool.id}
                onClick={() => onOpenAiGenerator(tool.id)}
                className="p-3 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/60 border border-indigo-800/60 cursor-pointer transition-all space-y-1"
              >
                <div className="font-bold text-indigo-200 text-xs">{tool.title}</div>
                <div className="text-[10px] text-slate-400">{tool.desc}</div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 6: PROJECT */}
        {activeTab === 'project' && (
          <div className="space-y-3 font-mono text-[11px]">
            <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Project Information</div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">File Format:</span>
                <span className="text-emerald-400 font-bold">.aurmusic (v1.0)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sample Rate:</span>
                <span className="text-white">48.0 kHz / 24-Bit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Active Tracks:</span>
                <span className="text-white">4 Multitracks</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Total Length:</span>
                <span className="text-cyan-400">32 Bars (00:53)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ATC Provenance:</span>
                <span className="text-amber-400 font-bold">Sha256 Ready</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
