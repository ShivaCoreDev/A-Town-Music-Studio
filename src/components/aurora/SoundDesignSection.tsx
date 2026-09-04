import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { SoundDesignPreset, SoundDesignCategory, SampleLoopItem, BeatDnaData } from '../../types/toolchainTypes';

export const SoundDesignSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'sound_design' | 'samples_loops' | 'beat_dna'>('sound_design');

  // Sound Design State
  const [selectedCategory, setSelectedCategory] = useState<SoundDesignCategory>('game_sounds');
  const [soundDesignPrompt, setSoundDesignPrompt] = useState('Epischer Level-Up Sound & Schild-Aktivierung für Shivamon Game Engine');
  const [isGeneratingFx, setIsGeneratingFx] = useState(false);

  const [presets, setPresets] = useState<SoundDesignPreset[]>([
    {
      id: 'fx-1',
      name: 'Shivamon Mega Evolution Impact',
      category: 'game_sounds',
      description: 'Massiver Sub-Impact mit resonanter Laser-Aufladung und Glitch-Nachhall',
      durationSec: 2.8,
      sampleRate: '48.0 kHz / 24-bit',
      tags: ['Shivamon', 'Evolution', 'Impact', 'Laser'],
      gameTarget: 'Shivamon Game Engine'
    },
    {
      id: 'fx-2',
      name: 'Cyberpunk Sub-Zero 808 Glide',
      category: 'sub808s',
      description: 'Tief gestimmter F# 808 Bass mit 120ms Glissando und Röhrensättigung',
      durationSec: 3.5,
      sampleRate: '48.0 kHz / 24-bit',
      tags: ['808', 'Trap', 'Sub', 'Distorted']
    },
    {
      id: 'fx-3',
      name: 'Hyperdrive Whoosh & Riser 4-Bar',
      category: 'risers',
      description: 'Stufenloser weißer Rausch-Pitch-Up mit Flanger und Stereo-Panner',
      durationSec: 4.0,
      sampleRate: '44.1 kHz stereo',
      tags: ['Build-up', 'EDM', 'Transition', 'Cyber']
    },
    {
      id: 'fx-4',
      name: 'Holographic Inventory UI Click',
      category: 'ui_sounds',
      description: 'Präziser metallischer 12-Bit Klick für Globus OS Menü-Navigation',
      durationSec: 0.25,
      sampleRate: '48.0 kHz',
      tags: ['UI', 'Menu', 'Globus OS', 'Click'],
      gameTarget: 'Shivamon Game Engine'
    }
  ]);

  // Sample & Loop AI State
  const [sampleBpm, setSampleBpm] = useState(140);
  const [sampleKey, setSampleKey] = useState('F# Minor');
  const [sampleMood, setSampleMood] = useState('Dark & Futuristic');
  const [samples, setSamples] = useState<SampleLoopItem[]>([
    {
      id: 'spl-1',
      title: 'Dark Neon Synthwave Arp Loop',
      type: 'loop',
      category: 'synth',
      bpm: 140,
      key: 'F# Minor',
      bars: 4,
      mood: 'Futuristic Cyberpunk',
      energy: 88
    },
    {
      id: 'spl-2',
      title: 'Shivamon Battle Percussion Loop',
      type: 'loop',
      category: 'drum',
      bpm: 140,
      key: 'D Minor',
      bars: 8,
      mood: 'Combat Adrenaline',
      energy: 94
    },
    {
      id: 'spl-3',
      title: 'Resonant Acoustic Guitar Riff',
      type: 'loop',
      category: 'guitar',
      bpm: 120,
      key: 'A Minor',
      bars: 4,
      mood: 'Melancholic Twilight',
      energy: 65
    }
  ]);

  // BeatDNA State
  const [beatDna, setBeatDna] = useState<BeatDnaData>({
    bpm: 140,
    timeSignature: '4/4',
    genre: 'Cyberpunk Industrial Trap',
    swingPercent: 12,
    grooveType: 'Trap Triplet Push',
    kickPatternString: 'x...x...x..x....',
    snarePatternString: '....x.......x...',
    hatPatternString: 'xxxxxxxxxxxxxxxx (1/32 rolls at 8, 16)',
    bassPatternString: 'X.......X...X...',
    energyScore: 92,
    complexityScore: 84,
    dnaHash: '0xATC_BEAT_DNA_79f4a13c909e'
  });

  // Simple Synthesizer Audio Preview
  const playSynthesizedFx = (type: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type.includes('808')) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.8);
        gain.gain.setValueAtTime(0.7, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
      } else if (type.includes('Impact') || type.includes('Shivamon')) {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.7);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.9);
      } else if (type.includes('UI') || type.includes('Click')) {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 1.2);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.3);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.4);
    } catch (e) {
      console.warn('Web Audio preview not supported or blocked:', e);
    }
  };

  const handleGenerateFx = () => {
    setIsGeneratingFx(true);
    setTimeout(() => {
      setIsGeneratingFx(false);
      const newPreset: SoundDesignPreset = {
        id: `fx-${Date.now()}`,
        name: `Custom FX: ${soundDesignPrompt.slice(0, 24)}...`,
        category: selectedCategory,
        description: soundDesignPrompt,
        durationSec: 3.2,
        sampleRate: '48.0 kHz / 24-bit',
        tags: [selectedCategory, 'Aurora AI', 'Neural Sound'],
        gameTarget: selectedCategory === 'game_sounds' ? 'Shivamon Game Engine' : undefined
      };
      setPresets([newPreset, ...presets]);
      playSynthesizedFx(newPreset.name);
    }, 900);
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header & Sub-Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-white">
            <Icons.Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight">Aurora Sound Design & Sample AI</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Shivamon & Game Audio
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Synthesizer, 808s, Risers, Game/UI FX, Sample Packs und maschinenlesbare BeatDNA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          {[
            { id: 'sound_design', label: 'Sound Designer' },
            { id: 'samples_loops', label: 'Sample & Loop AI' },
            { id: 'beat_dna', label: 'BeatDNA Inspector' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === t.id
                  ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Sound Designer */}
      {activeTab === 'sound_design' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Category Chips */}
          <div className="flex gap-2 flex-wrap text-xs">
            {[
              { id: 'game_sounds', label: 'Game FX (Shivamon)' },
              { id: 'sub808s', label: '808 Bass Sub' },
              { id: 'synthesizers', label: 'Synthesizer Sounds' },
              { id: 'impacts', label: 'Heavy Impacts' },
              { id: 'risers', label: 'Risers & Sweeps' },
              { id: 'ui_sounds', label: 'UI Sounds' },
              { id: 'sci_fi_fx', label: 'Cyberpunk & Sci-Fi' },
              { id: 'ambient_textures', label: 'Ambient Drones' }
            ].map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id as any)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all border ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Generator Input */}
          <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold text-slate-300">
              <span>Sound Design Prompt</span>
              <span className="text-amber-400 font-mono text-[11px]">48kHz / 24-Bit FLAC / Direct Synthesizer Preview</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={soundDesignPrompt}
                onChange={e => setSoundDesignPrompt(e.target.value)}
                placeholder="z.B. Epischer Level-Up Sound mit metallischer Resonanz für Shivamon"
                className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white focus:border-amber-500 transition-all"
              />
              <button
                onClick={handleGenerateFx}
                disabled={isGeneratingFx}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-black shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {isGeneratingFx ? 'Synthetisiere...' : 'FX Generieren →'}
              </button>
            </div>
          </div>

          {/* Sound Library Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {presets.map(item => (
              <div
                key={item.id}
                className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-white">{item.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-amber-300">
                    {item.durationSec}s • {item.sampleRate}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{item.description}</p>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex gap-1 flex-wrap">
                    {item.tags.map(t => (
                      <span key={t} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => playSynthesizedFx(item.name)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Icons.Play className="w-3 h-3 fill-current" />
                    <span>Testton</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Tab 2: Sample & Loop AI */}
      {activeTab === 'samples_loops' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-mono">TEMPO (BPM)</span>
              <input
                type="number"
                value={sampleBpm}
                onChange={e => setSampleBpm(Number(e.target.value))}
                className="bg-transparent text-sm font-black text-amber-400 w-full focus:outline-none"
              />
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-mono">TONART / KEY</span>
              <input
                type="text"
                value={sampleKey}
                onChange={e => setSampleKey(e.target.value)}
                className="bg-transparent text-sm font-black text-amber-400 w-full focus:outline-none"
              />
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block font-mono">MOOD</span>
              <input
                type="text"
                value={sampleMood}
                onChange={e => setSampleMood(e.target.value)}
                className="bg-transparent text-sm font-black text-amber-400 w-full focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            {samples.map(spl => (
              <div
                key={spl.id}
                className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between flex-wrap gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white">{spl.title}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                      {spl.bars} Takte • {spl.category.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Key: {spl.key} • {spl.bpm} BPM • Mood: {spl.mood}
                  </span>
                </div>
                <button
                  onClick={() => playSynthesizedFx(spl.category)}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Icons.Play className="w-3 h-3 fill-current" />
                  <span>Loop Anhören</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: BeatDNA Inspector */}
      {activeTab === 'beat_dna' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-bold text-amber-300">Maschinenlesbare BeatDNA Spezifikation:</span>
              <span className="text-[11px] text-slate-500">{beatDna.dnaHash}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <span className="text-slate-500 block text-[10px]">BPM & TIME</span>
                <span className="text-white font-bold">{beatDna.bpm} BPM ({beatDna.timeSignature})</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">SWING & GROOVE</span>
                <span className="text-white font-bold">{beatDna.swingPercent}% ({beatDna.grooveType})</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">ENERGY / KOMPLEXITÄT</span>
                <span className="text-amber-400 font-bold">{beatDna.energyScore}% / {beatDna.complexityScore}%</span>
              </div>
            </div>

            <div className="space-y-1.5 pt-2 text-[11px]">
              <div className="flex justify-between bg-slate-900 p-2 rounded-lg">
                <span className="text-slate-400">KickPattern:</span>
                <span className="text-emerald-400">{beatDna.kickPatternString}</span>
              </div>
              <div className="flex justify-between bg-slate-900 p-2 rounded-lg">
                <span className="text-slate-400">SnarePattern:</span>
                <span className="text-cyan-400">{beatDna.snarePatternString}</span>
              </div>
              <div className="flex justify-between bg-slate-900 p-2 rounded-lg">
                <span className="text-slate-400">HatPattern:</span>
                <span className="text-amber-300">{beatDna.hatPatternString}</span>
              </div>
              <div className="flex justify-between bg-slate-900 p-2 rounded-lg">
                <span className="text-slate-400">BassPattern:</span>
                <span className="text-purple-400">{beatDna.bassPatternString}</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
