import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { DawTrack } from '../../types/toolchainTypes';
import { PerformanceMode, AuroraDiagnosticsState } from '../../types/dawTypes';

interface DawBottomDockProps {
  isOpen: boolean;
  onClose: () => void;
  tracks: DawTrack[];
  masterVolume: number;
  onMasterVolumeChange: (vol: number) => void;
  onTrackVolumeChange: (trackId: string, vol: number) => void;
  onToggleMute: (trackId: string) => void;
  onToggleSolo: (trackId: string) => void;
  masterPeak: number;
  performanceMode: PerformanceMode;
  onSelectPerformanceMode: (mode: PerformanceMode) => void;
  diagnostics: AuroraDiagnosticsState;
  systemLogs: string[];
}

type BottomTab = 'mixer' | 'master' | 'console' | 'automation' | 'diagnostics';

export const DawBottomDock: React.FC<DawBottomDockProps> = ({
  isOpen,
  onClose,
  tracks,
  masterVolume,
  onMasterVolumeChange,
  onTrackVolumeChange,
  onToggleMute,
  onToggleSolo,
  masterPeak,
  performanceMode,
  onSelectPerformanceMode,
  diagnostics,
  systemLogs
}) => {
  const [activeTab, setActiveTab] = useState<BottomTab>('mixer');
  const [isMaximized, setIsMaximized] = useState(false);

  if (!isOpen) return null;

  return (
    <section
      className={`bg-slate-950 border-t border-slate-800 text-slate-200 flex flex-col shrink-0 select-none transition-all duration-200 ${
        isMaximized ? 'h-96' : 'h-64'
      }`}
    >
      {/* Header with Tabs */}
      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          {(
            [
              { id: 'mixer', label: 'Mixer Console', icon: Icons.Sliders },
              { id: 'master', label: 'Master (LUFS)', icon: Icons.Check },
              { id: 'automation', label: 'Automation', icon: Icons.Music },
              { id: 'console', label: 'Console Log', icon: Icons.Folder },
              { id: 'diagnostics', label: 'Aurora Diagnostics', icon: Icons.Cpu, badge: 'Live' },
            ] as { id: BottomTab; label: string; icon: any; badge?: string }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] px-1 bg-amber-500/20 text-amber-300 rounded-xs font-mono">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Maximize & Close buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMaximized(!isMaximized)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 text-xs"
            title={isMaximized ? 'Restore Height' : 'Maximize Height'}
          >
            {isMaximized ? '▼' : '▲'}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 text-xs cursor-pointer"
            title="Close Bottom Dock"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-3 overflow-y-auto custom-scrollbar">
        {/* TAB 1: MIXER CONSOLE */}
        {activeTab === 'mixer' && (
          <div className="flex gap-2 overflow-x-auto custom-scrollbar h-full pb-1">
            {tracks.map((track) => (
              <div
                key={track.id}
                className="w-28 sm:w-32 bg-slate-900 rounded-xl border border-slate-800 p-2 flex flex-col justify-between shrink-0"
              >
                {/* Channel Label */}
                <div className="text-center font-mono">
                  <div className="text-[10px] text-slate-500 truncate">{track.type.toUpperCase()}</div>
                  <div className="text-xs font-bold text-white truncate">{track.name}</div>
                </div>

                {/* Mute & Solo */}
                <div className="flex justify-center gap-1 my-1">
                  <button
                    onClick={() => onToggleMute(track.id)}
                    className={`w-6 h-5 rounded text-[10px] font-mono font-black ${
                      track.muted ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    M
                  </button>
                  <button
                    onClick={() => onToggleSolo(track.id)}
                    className={`w-6 h-5 rounded text-[10px] font-mono font-black ${
                      track.solo ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    S
                  </button>
                </div>

                {/* Vertical Fader & Meter */}
                <div className="flex-1 flex items-center justify-center gap-2 py-1">
                  {/* Fader */}
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={track.volume}
                    onChange={(e) => onTrackVolumeChange(track.id, Number(e.target.value))}
                    className="h-28 accent-indigo-500 [writing-mode:vertical-lr] [direction:rtl] cursor-pointer"
                  />
                  {/* LED VU Meter simulation */}
                  <div className="w-2 h-28 bg-slate-950 rounded-full overflow-hidden flex flex-col justify-end p-0.5">
                    <div
                      className="w-full bg-linear-to-t from-emerald-500 via-teal-400 to-amber-400 rounded-full transition-all duration-75"
                      style={{ height: `${Math.round(track.volume * 85)}%` }}
                    />
                  </div>
                </div>

                {/* Volume Readout */}
                <div className="text-center font-mono text-[10px] text-indigo-300 font-bold">
                  {Math.round(track.volume * 100)}%
                </div>
              </div>
            ))}

            {/* Master Strip */}
            <div className="w-32 bg-indigo-950/40 rounded-xl border border-indigo-700 p-2 flex flex-col justify-between shrink-0">
              <div className="text-center font-mono">
                <div className="text-[10px] text-indigo-400">BUS STRIP</div>
                <div className="text-xs font-black text-emerald-400">MASTER</div>
              </div>

              <div className="text-center text-[10px] font-mono text-slate-400 my-1">Stereo Out</div>

              <div className="flex-1 flex items-center justify-center gap-2 py-1">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={masterVolume}
                  onChange={(e) => onMasterVolumeChange(Number(e.target.value))}
                  className="h-28 accent-emerald-500 [writing-mode:vertical-lr] [direction:rtl] cursor-pointer"
                />
                <div className="w-2.5 h-28 bg-slate-950 rounded-full overflow-hidden flex flex-col justify-end p-0.5">
                  <div
                    className="w-full bg-linear-to-t from-emerald-500 via-yellow-400 to-rose-500 rounded-full transition-all duration-75"
                    style={{ height: `${Math.min(100, Math.max(15, (masterPeak + 24) * 4))}%` }}
                  />
                </div>
              </div>

              <div className="text-center font-mono text-[10px] text-emerald-300 font-bold">
                {masterPeak.toFixed(1)} dB
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MASTER / LUFS METERS */}
        {activeTab === 'master' && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 h-full items-center">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 font-mono">INTEGRATED LOUDNESS</div>
              <div className="text-2xl font-black text-emerald-400 font-mono mt-1">-9.2 LUFS</div>
              <div className="text-[10px] text-slate-500 mt-1">EBU R128 Compliant</div>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 font-mono">TRUE PEAK MAX</div>
              <div className="text-2xl font-black text-cyan-300 font-mono mt-1">-0.2 dBTP</div>
              <div className="text-[10px] text-slate-500 mt-1">Anti-Intersample Clip</div>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 font-mono">STEREO CORRELATION</div>
              <div className="text-2xl font-black text-indigo-300 font-mono mt-1">+0.88 r</div>
              <div className="text-[10px] text-slate-500 mt-1">100% Phase Safe</div>
            </div>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-400 font-mono">DYNAMIC RANGE</div>
              <div className="text-2xl font-black text-amber-300 font-mono mt-1">8.4 PLR</div>
              <div className="text-[10px] text-slate-500 mt-1">Streaming Optimized</div>
            </div>
          </div>
        )}

        {/* TAB 3: AUTOMATION */}
        {activeTab === 'automation' && (
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
            <div className="flex justify-between items-center">
              <span className="text-white font-bold">Automation Lanes: Master Volume & Lowpass Filter Cutoff</span>
              <span className="text-slate-500 text-[10px]">Bezier Curve Interpolation</span>
            </div>
            <div className="h-28 bg-slate-950 rounded-lg p-2 relative overflow-hidden flex items-center">
              <svg className="w-full h-full text-indigo-500" viewBox="0 0 400 100">
                <path
                  d="M 0 80 Q 100 20 200 40 T 400 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                />
              </svg>
              <div className="absolute top-2 left-4 text-[10px] text-indigo-300">Cutoff: 18.5 kHz → 2.4 kHz</div>
            </div>
          </div>
        )}

        {/* TAB 4: CONSOLE LOG */}
        {activeTab === 'console' && (
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1 h-full overflow-y-auto custom-scrollbar">
            {systemLogs.map((log, i) => (
              <div
                key={i}
                className={
                  log.includes('✓')
                    ? 'text-emerald-400'
                    : log.includes('!')
                    ? 'text-amber-400'
                    : 'text-slate-400'
                }
              >
                {log}
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: AURORA DIAGNOSTICS (Section 16 Specification) */}
        {activeTab === 'diagnostics' && (
          <div className="space-y-3">
            {/* Performance Mode Selector */}
            <div className="flex items-center justify-between flex-wrap gap-2 p-2.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-white">Hardware Profiling:</span>
                <span className="text-[10px] text-slate-400">Globus OS Power & Thermal Engine</span>
              </div>
              <div className="flex gap-1">
                {(
                  [
                    'Performance Mode',
                    'Balanced Mode',
                    'Quality Mode',
                    'Ultra Mode',
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onSelectPerformanceMode(mode)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      performanceMode === mode
                        ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode.replace(' Mode', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
              {[
                { label: 'CPU', val: `${diagnostics.cpuUsagePct}%`, color: 'text-emerald-400' },
                { label: 'GPU', val: `${diagnostics.gpuUsagePct}%`, color: 'text-cyan-400' },
                {
                  label: 'RAM',
                  val: `${diagnostics.ramUsedGb}/${diagnostics.ramTotalGb} GB`,
                  color: 'text-white',
                },
                {
                  label: 'VRAM',
                  val: `${diagnostics.vramUsedGb}/${diagnostics.vramTotalGb} GB`,
                  color: 'text-indigo-400',
                },
                { label: 'DSP LOAD', val: `${diagnostics.dspLoadPct}%`, color: 'text-emerald-400' },
                { label: 'AI LOAD', val: `${diagnostics.aiLoadPct}%`, color: 'text-purple-400' },
                { label: 'LATENCY', val: `${diagnostics.audioLatencyMs} ms`, color: 'text-teal-300' },
                { label: 'PLUGIN LOAD', val: `${diagnostics.pluginLoadPct}%`, color: 'text-amber-300' },
                { label: 'DROPPED', val: `${diagnostics.droppedSamplesCount}`, color: 'text-emerald-400' },
                { label: 'THERMAL', val: `${diagnostics.thermalTempC}°C`, color: 'text-rose-400' },
              ].map((item, idx) => (
                <div key={idx} className="p-2 bg-slate-900 rounded-lg border border-slate-800 text-center font-mono">
                  <div className="text-[9px] text-slate-500 uppercase">{item.label}</div>
                  <div className={`text-xs font-black mt-0.5 ${item.color}`}>{item.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
