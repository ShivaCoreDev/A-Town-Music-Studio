import React from 'react';
import { Icons } from '../../../constants';
import { DawWorkspaceId, PerformanceMode } from '../../types/dawTypes';

interface DawTopBarProps {
  songTitle: string;
  bpm: number;
  onBpmChange: (bpm: number) => void;
  musicalKey: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStop: () => void;
  currentBar: number;
  loopEnabled: boolean;
  onToggleLoop: () => void;
  masterPeak: number;
  activeWorkspace: DawWorkspaceId;
  onSelectWorkspace: (ws: DawWorkspaceId) => void;
  onOpenSettings: () => void;
  onOpenPlugins: () => void;
  onOpenAtc: () => void;
  onOpenArchitecture: () => void;
  onOpenWiki?: () => void;
  performanceMode: PerformanceMode;
  onToggleDiagnostics: () => void;
  isDiagnosticsOpen: boolean;
  isLeftDockOpen: boolean;
  onToggleLeftDock: () => void;
  isRightDockOpen: boolean;
  onToggleRightDock: () => void;
  isBottomDockOpen: boolean;
  onToggleBottomDock: () => void;
}

const WORKSPACES: { id: DawWorkspaceId; label: string; icon: any; badge?: string }[] = [
  { id: 'CREATE', label: 'CREATE', icon: Icons.Sparkles, badge: 'AI' },
  { id: 'EDIT', label: 'EDIT', icon: Icons.Sliders },
  { id: 'COMPOSE', label: 'COMPOSE', icon: Icons.Music },
  { id: 'VOCAL', label: 'VOCAL', icon: Icons.Mic, badge: 'RVC' },
  { id: 'MIDI', label: 'MIDI', icon: Icons.Folder },
  { id: 'MIX', label: 'MIX', icon: Icons.Sliders, badge: 'Faders' },
  { id: 'MASTER', label: 'MASTER', icon: Icons.CheckCircle, badge: 'LUFS' },
  { id: 'SOUND_DESIGN', label: 'SOUND', icon: Icons.Cpu },
  { id: 'VIDEO', label: 'VIDEO', icon: Icons.Video, badge: 'Sync' },
  { id: 'GAME_AUDIO', label: 'GAME', icon: Icons.Sliders, badge: '7-Layer' },
  { id: 'LIVE', label: 'LIVE', icon: Icons.Zap, badge: '<10ms' },
  { id: 'ATC', label: 'ATC', icon: Icons.Share2, badge: 'NFT' },
];

export const DawTopBar: React.FC<DawTopBarProps> = ({
  songTitle,
  bpm,
  onBpmChange,
  musicalKey,
  isPlaying,
  onTogglePlay,
  onStop,
  currentBar,
  loopEnabled,
  onToggleLoop,
  masterPeak,
  activeWorkspace,
  onSelectWorkspace,
  onOpenSettings,
  onOpenPlugins,
  onOpenAtc,
  onOpenArchitecture,
  onOpenWiki,
  performanceMode,
  onToggleDiagnostics,
  isDiagnosticsOpen,
  isLeftDockOpen,
  onToggleLeftDock,
  isRightDockOpen,
  onToggleRightDock,
  isBottomDockOpen,
  onToggleBottomDock
}) => {
  const formatTimecode = (bar: number, tempo: number) => {
    const totalSeconds = ((bar - 1) * 4 * 60) / tempo;
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    const ms = Math.floor((totalSeconds % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-950 border-b border-slate-800 text-slate-100 select-none">
      {/* 1. Primary Top Menu Bar */}
      <div className="px-4 py-2 flex items-center justify-between gap-3 border-b border-slate-800/80 text-xs">
        <div className="flex items-center gap-3">
          {/* Brand & OS Integration Indicator */}
          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <div className="w-6 h-6 rounded-lg bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center font-black text-white text-[11px] shadow-sm">
              AU
            </div>
            <div>
              <span className="font-bold tracking-tight text-white">AURORA STUDIO</span>
              <span className="ml-1.5 text-[9px] font-mono font-bold px-1.5 py-0.2 bg-indigo-500/20 text-indigo-400 rounded-xs border border-indigo-500/30">
                v1.0 Globus OS
              </span>
            </div>
          </div>

          {/* Top Level Menu Dropdown triggers */}
          <nav className="hidden md:flex items-center gap-1 text-[11px] font-medium text-slate-300">
            <button className="px-2 py-1 rounded hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">
              File
            </button>
            <button className="px-2 py-1 rounded hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">
              Edit
            </button>
            <button className="px-2 py-1 rounded hover:bg-slate-800 hover:text-white transition-colors cursor-pointer">
              View
            </button>
            <button
              onClick={onOpenPlugins}
              className="px-2 py-1 rounded hover:bg-slate-800 hover:text-indigo-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>Plugins</span>
              <span className="text-[8px] bg-slate-800 px-1 py-0.2 rounded text-slate-400">AURPLUGIN</span>
            </button>
            <button
              onClick={onOpenSettings}
              className="px-2 py-1 rounded hover:bg-slate-800 hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Icons.Sliders className="w-3 h-3 text-slate-400" />
              <span>Settings</span>
            </button>
            <button
              onClick={onOpenAtc}
              className="px-2 py-1 rounded hover:bg-slate-800 hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer"
              title="Aurora Generation Hash v1.0 (ATC-CIS)"
            >
              <span>🔐</span>
              <span>Generation Hash (ATC)</span>
            </button>
            <button
              onClick={onOpenArchitecture}
              className="px-2 py-1 rounded hover:bg-slate-800 hover:text-emerald-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Icons.Cpu className="w-3 h-3 text-emerald-400" />
              <span>Globus OS Framework</span>
            </button>
            {onOpenWiki && (
              <button
                onClick={onOpenWiki}
                className="px-2 py-1 rounded hover:bg-slate-800 hover:text-cyan-300 transition-colors flex items-center gap-1 cursor-pointer"
                title="Globus Software Wiki (31 Kapitel & CMDB)"
              >
                <span>📚</span>
                <span>Software Wiki</span>
              </button>
            )}
          </nav>
        </div>

        {/* Project Title & Status */}
        <div className="flex items-center gap-2">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-lg border border-slate-800">
            <span className="text-[11px] text-slate-400">Project:</span>
            <span className="text-xs font-bold text-white max-w-[180px] truncate">{songTitle}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Autosave aktiv" />
          </div>

          {/* Quick Dock Visibility Toggles */}
          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 gap-0.5 text-[10px]">
            <button
              onClick={onToggleLeftDock}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                isLeftDockOpen ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Left Dock (Browser/Instruments/Plugins/AI)"
            >
              <Icons.Folder className="w-3 h-3" />
              <span className="hidden sm:inline">Left</span>
            </button>
            <button
              onClick={onToggleBottomDock}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                isBottomDockOpen ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Bottom Dock (Mixer/Master/Diagnostics)"
            >
              <Icons.Sliders className="w-3 h-3" />
              <span className="hidden sm:inline">Bottom</span>
            </button>
            <button
              onClick={onToggleRightDock}
              className={`px-2 py-1 rounded flex items-center gap-1 transition-colors ${
                isRightDockOpen ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Right Dock (Inspector/AI Assistant)"
            >
              <Icons.Sparkles className="w-3 h-3" />
              <span className="hidden sm:inline">Right</span>
            </button>
          </div>

          {/* Diagnostics badge & trigger */}
          <button
            onClick={onToggleDiagnostics}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1.5 transition-colors border ${
              isDiagnosticsOpen
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>{performanceMode.replace(' Mode', '')}</span>
          </button>
        </div>
      </div>

      {/* 2. Transport & Real-Time Production HUD */}
      <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 bg-slate-900/90">
        {/* Left: Playback Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold transition-all shadow-md cursor-pointer ${
              isPlaying
                ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 ring-2 ring-emerald-400/40'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
            title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
          >
            {isPlaying ? <Icons.Pause className="w-4 h-4" /> : <Icons.Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            onClick={onStop}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
            title="Stop & Reset to Bar 1"
          >
            <div className="w-3 h-3 bg-rose-400 rounded-xs" />
          </button>

          <button
            onClick={onToggleLoop}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border ${
              loopEnabled
                ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/50'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
            title="Cycle Loop 1-32 Bars"
          >
            ⟳ Loop
          </button>

          {/* Timecode & Bar Display */}
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-950 rounded-xl border border-slate-800 font-mono">
            <div className="text-right">
              <div className="text-[9px] text-slate-500 uppercase">Bar / Beat</div>
              <div className="text-xs font-black text-emerald-400">
                {String(currentBar).padStart(2, '0')}.1.00
              </div>
            </div>
            <div className="w-[1px] h-6 bg-slate-800" />
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Timecode</div>
              <div className="text-xs font-black text-cyan-400">
                {formatTimecode(currentBar, bpm)}
              </div>
            </div>
          </div>
        </div>

        {/* Center: BPM & Musical Key Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400">BPM</span>
            <input
              type="number"
              min="60"
              max="220"
              value={bpm}
              onChange={(e) => onBpmChange(Number(e.target.value))}
              className="w-14 bg-transparent text-sm font-black font-mono text-white text-center focus:outline-none"
            />
            <div className="flex flex-col gap-0.5">
              <button
                onClick={() => onBpmChange(Math.min(220, bpm + 1))}
                className="text-[9px] text-slate-400 hover:text-white px-1 leading-none"
              >
                ▲
              </button>
              <button
                onClick={() => onBpmChange(Math.max(60, bpm - 1))}
                className="text-[9px] text-slate-400 hover:text-white px-1 leading-none"
              >
                ▼
              </button>
            </div>
          </div>

          <div className="px-3 py-1 bg-slate-950 rounded-xl border border-slate-800 flex items-center gap-2">
            <span className="text-[10px] font-mono text-slate-400">KEY</span>
            <span className="text-xs font-black font-mono text-purple-300">{musicalKey}</span>
          </div>

          {/* Master Output Meter Indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400">MASTER</span>
            <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-linear-to-r from-emerald-500 via-teal-400 to-rose-500 transition-all duration-75"
                style={{ width: `${Math.min(100, Math.max(10, (masterPeak + 24) * 4))}%` }}
              />
            </div>
            <span className="text-[11px] font-mono font-bold text-amber-300">{masterPeak.toFixed(1)} dB</span>
          </div>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenAtc}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-xl text-xs font-bold border border-cyan-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Aurora Generation Hash & Content Identity (ATC-CIS)"
          >
            <span>🔐</span>
            <span>Gen Hash</span>
          </button>
          <button
            onClick={onOpenPlugins}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Icons.Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Plugin Center</span>
          </button>
          <button
            onClick={onOpenSettings}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl border border-slate-700 transition-colors cursor-pointer"
            title="Global Aurora Settings"
          >
            <Icons.Sliders className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. The 12 Standard Workspaces Bar */}
      <div className="px-4 py-1.5 flex items-center gap-1 overflow-x-auto custom-scrollbar bg-slate-950 border-t border-slate-800/80">
        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mr-2 shrink-0">
          Workspaces:
        </span>
        {WORKSPACES.map((ws) => {
          const Icon = ws.icon;
          const isActive = activeWorkspace === ws.id;
          return (
            <button
              key={ws.id}
              onClick={() => onSelectWorkspace(ws.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
              <span>{ws.label}</span>
              {ws.badge && (
                <span
                  className={`text-[9px] font-black px-1 rounded-xs ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {ws.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
