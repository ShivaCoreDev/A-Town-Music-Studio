import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { DawTrack } from '../../types/toolchainTypes';
import { DawWorkspaceId } from '../../types/dawTypes';
import { AuroraSongTextGenerator } from '../lyrics/AuroraSongTextGenerator';

interface DawCenterWorkspaceProps {
  activeWorkspace: DawWorkspaceId;
  tracks: DawTrack[];
  currentBar: number;
  isPlaying: boolean;
  bpm: number;
  musicalKey: string;
  selectedTrackId: string;
  onSelectTrack: (trackId: string) => void;
  onToggleMute: (trackId: string) => void;
  onToggleSolo: (trackId: string) => void;
  isSplitView: boolean;
  onToggleSplitView: () => void;
}

type CenterTab = 'arrangement' | 'piano_roll' | 'audio_editor' | 'score' | 'sampler' | 'ai_workspace';

export const DawCenterWorkspace: React.FC<DawCenterWorkspaceProps> = ({
  activeWorkspace,
  tracks,
  currentBar,
  isPlaying,
  bpm,
  musicalKey,
  selectedTrackId,
  onSelectTrack,
  onToggleMute,
  onToggleSolo,
  isSplitView,
  onToggleSplitView
}) => {
  const [activeTab, setActiveTab] = useState<CenterTab>(() => {
    if (activeWorkspace === 'MIDI') return 'piano_roll';
    if (activeWorkspace === 'CREATE') return 'ai_workspace';
    return 'arrangement';
  });

  // Piano roll simulated notes (F#m scale)
  const [midiNotes, setMidiNotes] = useState<{ id: string; note: string; bar: number; duration: number }[]>([
    { id: 'm1', note: 'F#4', bar: 1, duration: 2 },
    { id: 'm2', note: 'A4', bar: 3, duration: 1 },
    { id: 'm3', note: 'C#5', bar: 4, duration: 2 },
    { id: 'm4', note: 'E5', bar: 6, duration: 2 },
    { id: 'm5', note: 'F#4', bar: 9, duration: 4 },
  ]);

  // Audio Editor states
  const [audioGain, setAudioGain] = useState(0);
  const [isReversed, setIsReversed] = useState(false);
  const [isNormalized, setIsNormalized] = useState(false);

  // Sampler states
  const [samplerAttack, setSamplerAttack] = useState(12);
  const [samplerDecay, setSamplerDecay] = useState(120);
  const [samplerSustain, setSamplerSustain] = useState(85);
  const [samplerRelease, setSamplerRelease] = useState(250);

  const selectedTrack = tracks.find((t) => t.id === selectedTrackId) || tracks[0];

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-slate-950 overflow-hidden select-none">
      {/* Center Sub-Navigation Tabs */}
      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar">
          {(
            [
              { id: 'arrangement', label: 'Arrangement', icon: Icons.Sliders },
              { id: 'piano_roll', label: 'Piano Roll', icon: Icons.Music },
              { id: 'audio_editor', label: 'Audio Editor', icon: Icons.Music },
              { id: 'score', label: 'Score / Noten', icon: Icons.Folder },
              { id: 'sampler', label: 'Sampler', icon: Icons.Cpu },
              { id: 'ai_workspace', label: 'AI Workspace', icon: Icons.Sparkles, badge: 'Smart' },
            ] as { id: CenterTab; label: string; icon: any; badge?: string }[]
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-xs border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] font-black px-1 rounded-xs bg-purple-500/20 text-purple-300">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Split View Toggle & Zoom */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSplitView}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${
              isSplitView
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Split-Screen View (Arrangement + Piano Roll)"
          >
            <span>◫ Split View</span>
          </button>
          <div className="hidden sm:flex items-center gap-1 bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800 text-slate-400 text-xs font-mono">
            <span>Zoom: 100%</span>
          </div>
        </div>
      </div>

      {/* Main Workspace Area (supports regular or split view) */}
      <div className={`flex-1 overflow-hidden flex ${isSplitView ? 'flex-col md:flex-row' : 'flex-col'}`}>
        {/* Primary View (Arrangement or active tab) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar p-4 space-y-4">
          {/* TAB: ARRANGEMENT */}
          {activeTab === 'arrangement' && (
            <div className="space-y-4">
              {/* Timeline Header Ruler (Bars 1 to 32) */}
              <div className="flex items-center bg-slate-900 rounded-xl p-2 border border-slate-800 font-mono text-[10px] text-slate-400">
                <div className="w-48 shrink-0 font-bold uppercase tracking-wider text-slate-500 pl-2">
                  TRACK HEADERS
                </div>
                <div className="flex-1 relative flex justify-between px-2 overflow-hidden">
                  {[1, 5, 9, 13, 17, 21, 25, 29, 32].map((bar) => (
                    <div key={bar} className="flex flex-col items-center">
                      <span className="font-bold text-slate-300">Bar {bar}</span>
                      <span className="text-[9px] text-slate-600">|</span>
                    </div>
                  ))}
                  {/* Playhead position */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10 transition-all duration-75"
                    style={{ left: `${((currentBar - 1) / 32) * 100}%` }}
                  >
                    <div className="w-2 h-2 -ml-[3px] bg-rose-500 rotate-45" />
                  </div>
                </div>
              </div>

              {/* Multitrack List */}
              <div className="space-y-2">
                {tracks.map((track) => {
                  const isSelected = track.id === selectedTrackId;
                  return (
                    <div
                      key={track.id}
                      onClick={() => onSelectTrack(track.id)}
                      className={`flex flex-col sm:flex-row items-stretch rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900/90 border-indigo-500/80 shadow-lg shadow-indigo-950/40'
                          : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Left: Track Control Header */}
                      <div className="w-full sm:w-48 p-3 bg-slate-900 rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none border-b sm:border-b-0 sm:border-r border-slate-800 flex flex-col justify-between shrink-0">
                        <div className="flex items-center justify-between gap-1">
                          <div className="font-mono text-xs font-black text-white truncate">{track.name}</div>
                          <span className="text-[9px] font-mono px-1 py-0.2 bg-slate-800 text-slate-400 rounded-xs uppercase">
                            {track.type}
                          </span>
                        </div>

                        {/* Mute, Solo & Volume slider */}
                        <div className="flex items-center justify-between gap-2 mt-2">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleMute(track.id);
                              }}
                              className={`w-6 h-6 rounded-md font-mono text-[10px] font-black transition-colors ${
                                track.muted ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                              title="Mute Track"
                            >
                              M
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleSolo(track.id);
                              }}
                              className={`w-6 h-6 rounded-md font-mono text-[10px] font-black transition-colors ${
                                track.solo ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400 hover:text-white'
                              }`}
                              title="Solo Track"
                            >
                              S
                            </button>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 font-bold">
                            {Math.round(track.volume * 100)}%
                          </span>
                        </div>
                      </div>

                      {/* Right: Timeline Clips Canvas */}
                      <div className="flex-1 relative min-h-[64px] bg-slate-950/60 p-2 overflow-hidden flex items-center">
                        {/* Bar Grid Lines */}
                        <div className="absolute inset-0 flex justify-between pointer-events-none opacity-20">
                          {[1, 5, 9, 13, 17, 21, 25, 29, 32].map((b) => (
                            <div key={b} className="w-[1px] h-full bg-slate-700" />
                          ))}
                        </div>

                        {/* Clips */}
                        {track.clips.map((clip) => {
                          const leftPct = ((clip.startBar - 1) / 32) * 100;
                          const widthPct = (clip.durationBars / 32) * 100;

                          return (
                            <div
                              key={clip.id}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              className={`absolute top-2 bottom-2 bg-linear-to-r ${track.color} rounded-xl p-2 text-white shadow-md flex flex-col justify-between overflow-hidden border border-white/20`}
                            >
                              <div className="text-[10px] font-black truncate">{clip.label}</div>
                              <div className="flex items-end gap-0.5 h-6 opacity-70">
                                {track.waveformPattern.map((h, idx) => (
                                  <div
                                    key={idx}
                                    style={{ height: `${h}%` }}
                                    className="flex-1 bg-white rounded-xs"
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })}

                        {/* Playhead position */}
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10 pointer-events-none transition-all duration-75"
                          style={{ left: `${((currentBar - 1) / 32) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: PIANO ROLL */}
          {activeTab === 'piano_roll' && (
            <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Icons.Music className="w-4 h-4 text-purple-400" />
                    <span>Piano Roll – {selectedTrack.name}</span>
                  </h4>
                  <p className="text-xs text-slate-400">Scale Snap: {musicalKey} • Quantize: 1/16 Beat</p>
                </div>
                <button
                  onClick={() =>
                    setMidiNotes((prev) => [
                      ...prev,
                      { id: `m${Date.now()}`, note: 'A4', bar: currentBar, duration: 2 },
                    ])
                  }
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  + Add MIDI Note
                </button>
              </div>

              {/* Piano Keyboard + Grid */}
              <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950 flex">
                {/* Vertical Keys */}
                <div className="w-16 bg-slate-900 border-r border-slate-800 font-mono text-[10px] font-bold text-slate-400 flex flex-col justify-between py-2 shrink-0">
                  {['F#5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'G#4', 'F#4'].map((note) => (
                    <div
                      key={note}
                      className={`px-2 py-1 flex items-center justify-between ${
                        note.includes('#') ? 'bg-slate-950 text-purple-300' : 'text-slate-300'
                      }`}
                    >
                      <span>{note}</span>
                      <span className="w-2 h-1 bg-slate-700 rounded-xs" />
                    </div>
                  ))}
                </div>

                {/* MIDI Grid */}
                <div className="flex-1 relative min-h-[220px] p-2">
                  <div className="absolute inset-0 grid grid-cols-16 grid-rows-8 divide-x divide-y divide-slate-800/40 pointer-events-none" />
                  {midiNotes.map((note) => (
                    <div
                      key={note.id}
                      style={{
                        left: `${((note.bar - 1) / 16) * 100}%`,
                        width: `${(note.duration / 16) * 100}%`,
                      }}
                      className="absolute h-6 bg-linear-to-r from-purple-500 to-indigo-500 rounded-md border border-purple-300/40 shadow-sm p-1 text-[9px] font-black text-white flex items-center justify-between"
                    >
                      <span>{note.note}</span>
                      <span className="opacity-60 text-[8px]">v:100</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: AUDIO EDITOR */}
          {activeTab === 'audio_editor' && (
            <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Icons.Sliders className="w-4 h-4 text-cyan-400" />
                    <span>Waveform Audio Editor – {selectedTrack.name}</span>
                  </h4>
                  <p className="text-xs text-slate-400">Sample-accurate non-destructive editing</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsNormalized(!isNormalized)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      isNormalized
                        ? 'bg-cyan-600 text-white border-cyan-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    Normalize (-0.1 dB)
                  </button>
                  <button
                    onClick={() => setIsReversed(!isReversed)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      isReversed
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    Reverse Audio
                  </button>
                </div>
              </div>

              {/* High Res Waveform Display */}
              <div className="h-44 bg-slate-950 rounded-xl border border-slate-800 p-4 flex items-center justify-center relative overflow-hidden">
                <div className="w-full flex items-center justify-between gap-1 h-32">
                  {Array.from({ length: 64 }).map((_, i) => {
                    const height = Math.abs(Math.sin(i * 0.3)) * 80 + Math.random() * 20;
                    return (
                      <div
                        key={i}
                        style={{ height: `${height}%` }}
                        className="flex-1 bg-linear-to-t from-cyan-500 to-indigo-400 rounded-xs opacity-80"
                      />
                    );
                  })}
                </div>
                <div className="absolute inset-x-0 h-[1px] bg-cyan-400/40" />
              </div>
            </div>
          )}

          {/* TAB: SCORE */}
          {activeTab === 'score' && (
            <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Icons.Folder className="w-4 h-4 text-emerald-400" />
                <span>Score & MusicXML Notation Engine</span>
              </h4>
              <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 font-mono text-center space-y-2">
                <div className="text-2xl text-emerald-400">𝄞 𝄢 𝅘𝅥𝅯 𝅘𝅥𝅯 𝅘𝅥 𝅘𝅥</div>
                <div className="text-xs text-slate-300 font-bold">Standard 5-Line Stave Notation ({musicalKey})</div>
                <p className="text-[11px] text-slate-500">
                  Automatischer Export als MusicXML 4.0, PDF-Partitur und MIDI-Notentext für Orchester und Band.
                </p>
              </div>
            </div>
          )}

          {/* TAB: SAMPLER */}
          {activeTab === 'sampler' && (
            <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Icons.Cpu className="w-4 h-4 text-amber-400" />
                <span>Aurora Sampler & Granular Slicer</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Attack', val: samplerAttack, set: setSamplerAttack, unit: 'ms' },
                  { label: 'Decay', val: samplerDecay, set: setSamplerDecay, unit: 'ms' },
                  { label: 'Sustain', val: samplerSustain, set: setSamplerSustain, unit: '%' },
                  { label: 'Release', val: samplerRelease, set: setSamplerRelease, unit: 'ms' },
                ].map((p, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-center">
                    <div className="text-[10px] text-slate-400 font-mono uppercase">{p.label}</div>
                    <div className="text-lg font-black text-amber-300 font-mono my-1">
                      {p.val} {p.unit}
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={p.label === 'Sustain' ? 100 : 500}
                      value={p.val}
                      onChange={(e) => p.set(Number(e.target.value))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: AI WORKSPACE */}
          {activeTab === 'ai_workspace' && (
            <div className="space-y-4">
              <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800 flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Icons.Sparkles className="w-4 h-4 text-purple-400" />
                    <span>AI Workspace – Aurora Song Text Generator v1.0 & Sound Synthesis</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    ShivaCore Orchestration • Neuronale Text- & Vocal-Pipeline • APU Acceleration: NF4 Active
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    DAW Bridge: Verbunden
                  </span>
                </div>
              </div>

              {/* Aurora Song Text Generator embedded right in the DAW Center Workspace */}
              <AuroraSongTextGenerator
                onSendToDaw={() => {
                  setActiveTab('arrangement');
                }}
              />
            </div>
          )}
        </div>

        {/* Optional Secondary Split Pane */}
        {isSplitView && (
          <div className="w-full md:w-1/2 border-t md:border-t-0 md:border-l border-slate-800 p-4 bg-slate-925 flex flex-col overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                Split View Pane (Stem Editor / Realtime Piano Roll)
              </span>
              <button
                onClick={onToggleSplitView}
                className="text-xs text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800"
              >
                Close Split
              </button>
            </div>
            <div className="flex-1 bg-slate-950 rounded-xl p-4 border border-slate-800 space-y-3 font-mono text-xs">
              <div className="text-emerald-400 font-bold">✓ Dual-Workspace synchronisiert</div>
              <p className="text-slate-400 text-[11px]">
                Änderungen im Arrangement spiegeln sich simultan im geteilten Editor wider.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500">SELECTED TRACK</div>
                  <div className="text-white font-bold mt-1">{selectedTrack.name}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-center">
                  <div className="text-[10px] text-slate-500">SAMPLE ACCURACY</div>
                  <div className="text-cyan-400 font-bold mt-1">±0.0 ms Jitter</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
