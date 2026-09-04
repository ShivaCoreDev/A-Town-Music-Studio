import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '../../../constants';
import { GameMusicState, GameMusicLayer } from '../../types/toolchainTypes';

export const GameMusicEngineSection: React.FC = () => {
  const [gameState, setGameState] = useState<GameMusicState>('exploration');
  const [isPlayingAdaptive, setIsPlayingAdaptive] = useState(false);
  const [intensity, setIntensity] = useState(35); // 0-100

  // Audio Context Ref for interactive adaptive layers
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthLoopRef = useRef<any>(null);

  // 7 Interactive Audio Layers
  const [layers, setLayers] = useState<GameMusicLayer[]>([
    {
      id: 'l1',
      name: 'Layer 1: Ambient & Atmosphere',
      role: 'Ambient',
      activeInStates: ['exploration', 'enemy_detected', 'combat', 'boss', 'low_hp', 'victory'],
      volume: 0.85,
      isMuted: false,
      color: 'from-blue-500 to-teal-400'
    },
    {
      id: 'l2',
      name: 'Layer 2: Percussion & Grooves',
      role: 'Percussion',
      activeInStates: ['enemy_detected', 'combat', 'boss', 'low_hp'],
      volume: 0.9,
      isMuted: false,
      color: 'from-amber-500 to-yellow-400'
    },
    {
      id: 'l3',
      name: 'Layer 3: Bassline & Sub 808',
      role: 'Bass',
      activeInStates: ['combat', 'boss', 'low_hp', 'victory'],
      volume: 0.95,
      isMuted: false,
      color: 'from-purple-500 to-indigo-500'
    },
    {
      id: 'l4',
      name: 'Layer 4: Harmony & Pads',
      role: 'Harmony',
      activeInStates: ['exploration', 'combat', 'boss', 'victory'],
      volume: 0.8,
      isMuted: false,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      id: 'l5',
      name: 'Layer 5: Topline Lead / Motif',
      role: 'Melody',
      activeInStates: ['exploration', 'combat', 'boss', 'victory'],
      volume: 0.85,
      isMuted: false,
      color: 'from-cyan-400 to-blue-500'
    },
    {
      id: 'l6',
      name: 'Layer 6: Combat Distortion Stabs',
      role: 'Combat Intensity',
      activeInStates: ['enemy_detected', 'combat', 'boss', 'low_hp'],
      volume: 1.0,
      isMuted: false,
      color: 'from-orange-500 to-red-500'
    },
    {
      id: 'l7',
      name: 'Layer 7: Boss Theme Choir & Strings',
      role: 'Boss Tension',
      activeInStates: ['boss'],
      volume: 1.0,
      isMuted: false,
      color: 'from-red-600 to-rose-700'
    }
  ]);

  // Handle Game State Switch with automatic layer gating
  const triggerGameState = (state: GameMusicState) => {
    setGameState(state);

    if (state === 'exploration') setIntensity(20);
    else if (state === 'discovery') setIntensity(45);
    else if (state === 'enemy_detected') setIntensity(60);
    else if (state === 'combat') setIntensity(75);
    else if (state === 'boss') setIntensity(92);
    else if (state === 'boss_phase_2') setIntensity(100);
    else if (state === 'low_hp') setIntensity(85);
    else if (state === 'victory') setIntensity(35);

    // Audio cue
    playToneForState(state);
  };

  const playToneForState = (state: GameMusicState) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      const freqMap: Record<GameMusicState, number> = {
        exploration: 440,
        discovery: 523.25,
        enemy_detected: 330,
        combat: 220,
        boss: 165,
        boss_phase_2: 130.81,
        low_hp: 110,
        victory: 587
      };

      osc.type = state === 'boss' || state === 'boss_phase_2' || state === 'combat' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freqMap[state], ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    } catch (e) {
      console.warn('Audio tone could not play:', e);
    }
  };

  const toggleAdaptivePlay = () => {
    if (isPlayingAdaptive) {
      setIsPlayingAdaptive(false);
      if (synthLoopRef.current) {
        clearInterval(synthLoopRef.current);
        synthLoopRef.current = null;
      }
    } else {
      setIsPlayingAdaptive(true);
      playToneForState(gameState);
      synthLoopRef.current = setInterval(() => {
        playToneForState(gameState);
      }, 1800);
    }
  };

  useEffect(() => {
    return () => {
      if (synthLoopRef.current) clearInterval(synthLoopRef.current);
    };
  }, []);

  const isLayerActive = (layer: GameMusicLayer) => {
    return layer.activeInStates.includes(gameState) && !layer.isMuted;
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-emerald-500 via-teal-600 to-blue-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white">
            <Icons.Sliders className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight">Aurora Game Music AI</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Shivamon Adaptive Audio Engine
              </span>
            </div>
            <p className="text-xs text-slate-400">
              7-Layer interaktives Musiksystem: Dynamische Echtzeit-Anpassung an Game-Events
            </p>
          </div>
        </div>

        {/* Adaptive Playback Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleAdaptivePlay}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
              isPlayingAdaptive
                ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 animate-pulse'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
            }`}
          >
            {isPlayingAdaptive ? (
              <>
                <Icons.Pause className="w-4 h-4 fill-current" />
                <span>Adaptive Playback Stoppen</span>
              </>
            ) : (
              <>
                <Icons.Play className="w-4 h-4 fill-current" />
                <span>Echtzeit Game-Test Starten</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Game State Trigger Controls (Simulating Shivamon Engine) */}
      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 space-y-4">
        <div className="flex justify-between items-center text-xs font-bold text-slate-300">
          <span>Game State Event Triggers (Shivamon Game Engine):</span>
          <span className="font-mono text-emerald-400 text-[11px]">
            Spannungs-Level: {intensity}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { id: 'exploration', label: '🌲 Exploration', desc: 'Ambient Atmosphere' },
            { id: 'discovery', label: '✨ Discovery', desc: 'Secret & Mystery' },
            { id: 'enemy_detected', label: '⚠️ Enemy Near', desc: 'Combat Build-up' },
            { id: 'combat', label: '⚔️ Combat', desc: 'Full Rhythm & Bass' },
            { id: 'boss', label: '👹 Boss Fight', desc: 'Choir & Distortion' },
            { id: 'boss_phase_2', label: '🔥 Boss Phase 2', desc: 'Maximum Overdrive 100%' },
            { id: 'low_hp', label: '🩸 Danger / Low HP', desc: 'Sub-Puls & Heartbeat' },
            { id: 'victory', label: '🏆 Victory', desc: 'Triumphant Theme' }
          ].map(btn => (
            <button
              key={btn.id}
              onClick={() => triggerGameState(btn.id as any)}
              className={`p-3 rounded-xl text-left transition-all border cursor-pointer active:scale-95 ${
                gameState === btn.id
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-md shadow-emerald-500/20 ring-1 ring-emerald-500'
                  : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              <span className="text-xs font-black block">{btn.label}</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">{btn.desc}</span>
            </button>
          ))}
        </div>

        {/* Dynamic Energy Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>Audio Crossfade & Sidechain Modulation</span>
            <span className="text-emerald-400 font-bold">{gameState.toUpperCase()} AKTIV</span>
          </div>
          <div className="h-2 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div
              style={{ width: `${intensity}%` }}
              className="h-full rounded-full bg-linear-to-r from-emerald-500 via-amber-500 to-red-500 transition-all duration-300"
            />
          </div>
        </div>
      </div>

      {/* 7-Layer Matrix Display */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center text-xs font-bold text-slate-400 px-2">
          <span>7-Layer Interactive Matrix</span>
          <span>Status in aktuellem Game State</span>
        </div>

        <div className="space-y-2">
          {layers.map(layer => {
            const active = isLayerActive(layer);
            return (
              <div
                key={layer.id}
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between flex-wrap gap-2 ${
                  active
                    ? 'bg-slate-950 border-slate-700 shadow-md shadow-slate-950/60'
                    : 'bg-slate-950/40 border-slate-800/40 opacity-40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2.5 h-8 rounded-full ${
                      active ? `bg-linear-to-b ${layer.color}` : 'bg-slate-800'
                    }`}
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">{layer.name}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Rolle: {layer.role}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold uppercase ${
                      active
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-500'
                    }`}
                  >
                    {active ? '● LIVE STREAMING' : '○ GATED (MUTED)'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
