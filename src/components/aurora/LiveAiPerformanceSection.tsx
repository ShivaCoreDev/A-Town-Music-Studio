import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../../../constants';

interface LiveTriggerPad {
  id: string;
  name: string;
  category: 'beat' | 'synth' | 'vocal' | 'fx';
  key: string;
  active: boolean;
  color: string;
}

export const LiveAiPerformanceSection: React.FC = () => {
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [tempo, setTempo] = useState(145);
  const [latencyMs, setLatencyMs] = useState(8.4);
  const [activeInput, setActiveInput] = useState<'mic' | 'midi' | 'keyboard' | 'game_state'>('midi');
  const [activeOutput, setActiveOutput] = useState<'music' | 'vocals' | 'fx' | 'loops' | 'visuals'>('music');
  
  // Real-time processor states
  const [vocalHarmonyMode, setVocalHarmonyMode] = useState<'off' | 'autotune' | 'vocoder' | 'choir'>('autotune');
  const [styleTransferStyle, setStyleTransferStyle] = useState('Cyberpunk Synthwave');
  const [recordingLive, setRecordingLive] = useState(false);
  const [recordedBars, setRecordedBars] = useState(0);

  // Interactive Live Performance Pads
  const [pads, setPads] = useState<LiveTriggerPad[]>([
    { id: 'p1', name: 'Kick + 808 Slam', category: 'beat', key: 'Q', active: false, color: 'from-red-600 to-rose-700' },
    { id: 'p2', name: 'Hi-Hat 1/32 Rolls', category: 'beat', key: 'W', active: false, color: 'from-amber-600 to-yellow-600' },
    { id: 'p3', name: 'Snare / Clap Stabs', category: 'beat', key: 'E', active: false, color: 'from-orange-600 to-red-600' },
    { id: 'p4', name: 'Acid Lead Riff', category: 'synth', key: 'A', active: false, color: 'from-purple-600 to-indigo-600' },
    { id: 'p5', name: 'Cyber Chords Pad', category: 'synth', key: 'S', active: false, color: 'from-blue-600 to-cyan-600' },
    { id: 'p6', name: 'Vocal Hook Loop', category: 'vocal', key: 'D', active: false, color: 'from-emerald-600 to-teal-600' },
    { id: 'p7', name: 'Glitch / Downer FX', category: 'fx', key: 'Z', active: false, color: 'from-fuchsia-600 to-pink-600' },
    { id: 'p8', name: 'Riser Drop Build', category: 'fx', key: 'X', active: false, color: 'from-indigo-600 to-violet-700' }
  ]);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const triggerAudioNote = (freq: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch {
      // AudioContext unavailable
    }
  };

  const handlePadPress = (padId: string) => {
    setPads(prev => prev.map(p => p.id === padId ? { ...p, active: true } : p));
    
    // Play synthetic feedback note
    const notes: Record<string, number> = {
      p1: 65, p2: 880, p3: 350, p4: 293.66, p5: 369.99, p6: 440, p7: 180, p8: 587.33
    };
    triggerAudioNote(notes[padId] || 440);

    setTimeout(() => {
      setPads(prev => prev.map(p => p.id === padId ? { ...p, active: false } : p));
    }, 180);
  };

  // Keyboard binding for pads
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const pad = pads.find(p => p.key.toLowerCase() === e.key.toLowerCase());
      if (pad) {
        handlePadPress(pad.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pads]);

  // Recording counter simulation
  useEffect(() => {
    let interval: any;
    if (recordingLive) {
      interval = setInterval(() => {
        setRecordedBars(prev => prev + 1);
      }, (60 / tempo) * 1000 * 4);
    } else {
      setRecordedBars(0);
    }
    return () => clearInterval(interval);
  }, [recordingLive, tempo]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-rose-500/20 border border-rose-500/30 rounded-full text-rose-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 16
              </span>
              <span className="text-xs text-gray-400 font-mono">Ultra-Low Latency (&lt;10ms)</span>
            </div>
            <h3 className="text-xl font-black text-white">Aurora Live AI & Real-Time Performance</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Echtzeit-Inferenz für Bühne, Jam-Sessions und interaktive Games: Eingangssignale (Mic, MIDI, Key, Game State) werden latenzfrei in Musik, Stimmverwandlung und visuelle Begleitung transformiert.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLiveActive(!isLiveActive)}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer ${
                isLiveActive
                  ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/30 ring-2 ring-rose-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Icons.Zap className={`w-4 h-4 ${isLiveActive ? 'animate-pulse text-amber-300' : ''}`} />
              <span>{isLiveActive ? 'LIVE ENGINE AKTIV' : 'Live-Engine Starten'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Hardware & Stream HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
          <div className="text-[10px] text-gray-400 font-mono uppercase">Inferenz-Latenz</div>
          <div className="text-xl font-black text-emerald-600 font-mono mt-1">{latencyMs} ms</div>
          <div className="text-[9px] text-emerald-700 font-medium">Ultra-Fast AMD APU Buffer</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
          <div className="text-[10px] text-gray-400 font-mono uppercase">Performance Tempo</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xl font-black text-gray-900 font-mono">{tempo} BPM</span>
            <button
              onClick={() => setTempo(t => (t >= 180 ? 80 : t + 5))}
              className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-bold hover:bg-gray-200"
            >
              TAP
            </button>
          </div>
          <div className="text-[9px] text-gray-500 font-medium">Sync mit ShivaCore Clock</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
          <div className="text-[10px] text-gray-400 font-mono uppercase">Live Harmonisierung</div>
          <select
            value={vocalHarmonyMode}
            onChange={(e) => setVocalHarmonyMode(e.target.value as any)}
            className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-lg p-1 text-xs font-bold text-gray-800"
          >
            <option value="off">Off (Direct Pass)</option>
            <option value="autotune">Real-time Pitch Snap</option>
            <option value="vocoder">Cyber Vocoder</option>
            <option value="choir">Multi-Voice 4-Part Choir</option>
          </select>
          <div className="text-[9px] text-gray-500 font-medium mt-1">Stimmverarbeitung</div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-gray-200 shadow-xs">
          <div className="text-[10px] text-gray-400 font-mono uppercase">Live Recording</div>
          <div className="flex items-center gap-2 mt-1">
            <button
              onClick={() => setRecordingLive(!recordingLive)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                recordingLive
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {recordingLive ? `REC (${recordedBars} Takte)` : 'Session Aufnehmen'}
            </button>
          </div>
          <div className="text-[9px] text-gray-500 font-medium mt-1">Stream to .aurmusic Timeline</div>
        </div>
      </div>

      {/* Input / Output Matrix Router */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Real-time Inputs */}
        <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">
              1. Live Eingabe-Quelle (Inputs)
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-rose-50 text-rose-700 font-bold rounded-md">
              Real-Time Buffer
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'midi', label: 'MIDI Controller / MPE', desc: 'USB Keyboard, Launchpad, Fader', icon: Icons.Cpu },
              { id: 'mic', label: 'Mikrofon / Vocals', desc: 'Analog In 1/2 mit Direct Monitoring', icon: Icons.Sliders },
              { id: 'keyboard', label: 'Computer Tastatur', desc: 'Keys [Q, W, E, A, S, D, Z, X]', icon: Icons.Code },
              { id: 'game_state', label: 'Shivamon Game State', desc: 'Dynamische HP/Combat Trigger', icon: Icons.Zap }
            ].map((inp) => (
              <button
                key={inp.id}
                onClick={() => setActiveInput(inp.id as any)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeInput === inp.id
                    ? 'bg-rose-50 border-rose-300 ring-1 ring-rose-400'
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="font-bold text-xs text-gray-900 flex items-center gap-1.5">
                  <inp.icon className="w-3.5 h-3.5 text-rose-600" />
                  <span>{inp.label}</span>
                </div>
                <div className="text-[10px] text-gray-500 mt-1">{inp.desc}</div>
              </button>
            ))}
          </div>

          {/* Style Transfer Selector */}
          <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5">
            <label className="text-[11px] font-bold text-gray-700 block">
              Neuronales Live-Style Transfer:
            </label>
            <div className="flex flex-wrap gap-2">
              {['Cyberpunk Synthwave', 'Dark Melodic Trap', 'Orchestral Hybrid', 'Shivamon Anime 8-Bit'].map((s) => (
                <button
                  key={s}
                  onClick={() => setStyleTransferStyle(s)}
                  className={`text-[10px] px-2.5 py-1 rounded-xl font-medium transition-all ${
                    styleTransferStyle === s
                      ? 'bg-slate-900 text-white font-bold'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time Outputs */}
        <div className="p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wide">
              2. Live Ausgabe-Ziele (Outputs)
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-emerald-400 font-bold rounded-md">
              0-Sample Drop
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { id: 'music', label: 'Real-Time Music Stream', desc: 'Audio Engine Master Bus (Stereo)' },
              { id: 'vocals', label: 'Real-Time Vocals Output', desc: 'Pitch-Corrected Voice + Auto-Doubler' },
              { id: 'fx', label: 'Dynamic Performance FX', desc: 'Tape-Stop, Stutter, Beat-Repeater' },
              { id: 'loops', label: 'Instant Loop Recorder', desc: 'Nahtlose 4/8-Takt Phrasen-Puffer' },
              { id: 'visuals', label: 'Visual Stage Synchronization', desc: 'DMX / Shader Pulse zum Kick-Impuls' }
            ].map((out) => (
              <button
                key={out.id}
                onClick={() => setActiveOutput(out.id as any)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeOutput === out.id
                    ? 'bg-indigo-950/80 border-indigo-500 text-white ring-1 ring-indigo-400'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900'
                }`}
              >
                <div className="font-bold text-xs text-slate-200">{out.label}</div>
                <div className="text-[10px] text-slate-500 mt-1">{out.desc}</div>
              </button>
            ))}
          </div>

          <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
            <span>Audio Treiber:</span>
            <span className="text-emerald-400 font-bold">Globus OS Low-Latency WASAPI / PipeWire</span>
          </div>
        </div>
      </div>

      {/* 8-Pad Interactive Performance Grid */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
              Live Performance Trigger Pads (Klickbar oder Tasten [Q, W, E, A, S, D, Z, X])
            </h4>
            <p className="text-xs text-gray-500">
              Drücke die Pads auf dem Bildschirm oder deiner Tastatur für unmittelbares Audiosignal
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-100 text-gray-700 font-bold rounded-md">
            Midi Velocity: 127
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {pads.map((pad) => (
            <button
              key={pad.id}
              onClick={() => handlePadPress(pad.id)}
              className={`p-5 rounded-2xl border transition-all text-left relative overflow-hidden cursor-pointer active:scale-95 select-none ${
                pad.active
                  ? `bg-linear-to-tr ${pad.color} text-white shadow-lg ring-4 ring-rose-400/50 scale-98`
                  : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-black/10">
                  [{pad.key}]
                </span>
                <span className="text-[9px] uppercase tracking-wider font-bold opacity-75">
                  {pad.category}
                </span>
              </div>
              <div className="font-black text-sm mt-3">{pad.name}</div>
              <div className="text-[10px] opacity-75 mt-0.5 font-mono">Trigger Ready</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
