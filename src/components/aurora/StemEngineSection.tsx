import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { StemTrackItem, StemType } from '../../types/toolchainTypes';

export const StemEngineSection: React.FC = () => {
  const [stems, setStems] = useState<StemTrackItem[]>([
    {
      id: 'stem-1-voc',
      type: 'vocals',
      name: 'Vocals (Lead & Backings)',
      volume: 0.95,
      pan: 0,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [20, 60, 85, 40, 95, 75, 90, 30, 80, 70, 95, 45, 70, 85, 90, 40],
      color: 'from-purple-500 to-pink-500'
    },
    {
      id: 'stem-2-drums',
      type: 'drums',
      name: 'Drums (Kick, Snare, Hats, 808)',
      volume: 1.0,
      pan: 0,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [95, 30, 80, 95, 20, 75, 95, 40, 95, 30, 80, 95, 20, 75, 95, 40],
      color: 'from-amber-500 to-red-500'
    },
    {
      id: 'stem-3-bass',
      type: 'bass',
      name: 'Bass (Sub 808 & Bassline)',
      volume: 0.9,
      pan: 0,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [60, 80, 70, 90, 65, 85, 75, 90, 60, 80, 70, 90, 65, 85, 75, 90],
      color: 'from-blue-500 to-indigo-500'
    },
    {
      id: 'stem-4-piano',
      type: 'piano',
      name: 'Piano (Akkorde & Toplines)',
      volume: 0.8,
      pan: -0.2,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [30, 50, 45, 60, 40, 55, 50, 65, 35, 50, 45, 60, 40, 55, 50, 65],
      color: 'from-emerald-500 to-teal-500'
    },
    {
      id: 'stem-5-guitar',
      type: 'guitar',
      name: 'Guitar (Acoustic & Electric Strum)',
      volume: 0.75,
      pan: 0.3,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [40, 55, 60, 45, 70, 65, 50, 60, 45, 55, 60, 45, 70, 65, 50, 60],
      color: 'from-yellow-500 to-orange-500'
    },
    {
      id: 'stem-6-synth',
      type: 'synth',
      name: 'Synth (Arpeggio & Leads)',
      volume: 0.85,
      pan: 0.15,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [50, 70, 60, 85, 70, 80, 65, 75, 55, 70, 60, 85, 70, 80, 65, 75],
      color: 'from-cyan-500 to-blue-500'
    },
    {
      id: 'stem-7-strings',
      type: 'strings',
      name: 'Strings (Cinematic Cello & Violins)',
      volume: 0.7,
      pan: -0.25,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [35, 45, 55, 65, 75, 80, 70, 60, 40, 45, 55, 65, 75, 80, 70, 60],
      color: 'from-violet-500 to-purple-600'
    },
    {
      id: 'stem-8-fx',
      type: 'fx',
      name: 'FX (Risers, Impacts, Sweeps)',
      volume: 0.8,
      pan: 0,
      isMuted: false,
      isSolo: false,
      status: 'original',
      waveformPattern: [10, 20, 30, 50, 70, 95, 40, 15, 10, 20, 30, 50, 70, 95, 40, 15],
      color: 'from-rose-500 to-pink-600'
    }
  ]);

  // Stem AI Action Command State
  const [stemCommand, setStemCommand] = useState('Entferne den Bass und generiere einen aggressiveren Bass.');
  const [isProcessingCommand, setIsProcessingCommand] = useState(false);
  const [commandFeedback, setCommandFeedback] = useState<string | null>(null);

  const handleExecuteStemAction = () => {
    if (!stemCommand.trim()) return;
    setIsProcessingCommand(true);
    setCommandFeedback(null);

    setTimeout(() => {
      setIsProcessingCommand(false);
      const cmd = stemCommand.toLowerCase();

      if (cmd.includes('bass')) {
        setStems(prev =>
          prev.map(s =>
            s.type === 'bass'
              ? {
                  ...s,
                  name: 'Bass (Heavy Aggressive Industrial 808)',
                  status: 'replaced',
                  waveformPattern: [90, 95, 85, 100, 90, 95, 85, 100, 90, 95, 85, 100, 90, 95, 85, 100],
                  volume: 1.0
                }
              : s
          )
        );
        setCommandFeedback('✓ Stem AI: Alter Bass entfernt. Neuer aggressiver Industrial 808 Bass mit Distortion & Sättigung generiert.');
      } else if (cmd.includes('drum') || cmd.includes('beat')) {
        setStems(prev =>
          prev.map(s =>
            s.type === 'drums'
              ? {
                  ...s,
                  name: 'Drums (Enhanced Drill / Fast Hi-Hats)',
                  status: 'enhanced',
                  waveformPattern: [100, 50, 90, 100, 40, 85, 100, 60, 100, 50, 90, 100, 40, 85, 100, 60]
                }
              : s
          )
        );
        setCommandFeedback('✓ Stem AI: Drums mit transientem Punch und 1/32 Rolls veredelt.');
      } else if (cmd.includes('vocal') || cmd.includes('stimme')) {
        setStems(prev =>
          prev.map(s =>
            s.type === 'vocals'
              ? {
                  ...s,
                  name: 'Vocals (Tuned & Harmonized Lead)',
                  status: 'regenerated',
                  waveformPattern: [40, 80, 95, 60, 100, 85, 95, 50, 90, 80, 100, 65, 80, 95, 100, 50]
                }
              : s
          )
        );
        setCommandFeedback('✓ Stem AI: Vocals regeneriert mit 3-stimmigen Backing-Harmonien.');
      } else {
        setCommandFeedback(`✓ Stem AI ausgeführt: Parameter für ${stems.length} Spuren synchronisiert.`);
      }
    }, 1000);
  };

  const handleToggleMute = (id: string) => {
    setStems(prev => prev.map(s => s.id === id ? { ...s, isMuted: !s.isMuted } : s));
  };

  const handleToggleSolo = (id: string) => {
    setStems(prev => prev.map(s => s.id === id ? { ...s, isSolo: !s.isSolo } : s));
  };

  const handleVolumeChange = (id: string, vol: number) => {
    setStems(prev => prev.map(s => s.id === id ? { ...s, volume: vol } : s));
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-purple-600 via-pink-600 to-rose-500 flex items-center justify-center shadow-lg shadow-purple-500/20 text-white">
            <Icons.Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight">Aurora Stem Engine (8-Kanal)</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Separation & Remix AI
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Vocals, Drums, Bass, Guitar, Piano, Synth, Strings & FX isolieren, ersetzen und neu generieren
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-slate-950 font-mono text-emerald-400 border border-slate-800">
            Demucs v4 High-Precision • 8 Stems
          </span>
        </div>
      </div>

      {/* Natural Language Stem Action Command Bar */}
      <div className="bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Icons.Bot className="w-4 h-4 text-purple-400" />
            <span>Stem Replacement & Regeneration Agent</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            Prompt-gesteuertes Stem-Replacing
          </span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={stemCommand}
            onChange={e => setStemCommand(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleExecuteStemAction();
            }}
            placeholder="z.B. „Entferne den Bass und generiere einen aggressiveren Bass.“"
            className="flex-1 px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs font-semibold text-white focus:border-purple-500 transition-all placeholder:text-slate-500"
          />
          <button
            onClick={handleExecuteStemAction}
            disabled={isProcessingCommand || !stemCommand.trim()}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer whitespace-nowrap flex items-center gap-2"
          >
            {isProcessingCommand ? (
              <>
                <Icons.Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Generiere Stem...</span>
              </>
            ) : (
              <>
                <Icons.Sliders className="w-3.5 h-3.5" />
                <span>Stem Ersetzen →</span>
              </>
            )}
          </button>
        </div>

        {/* Suggestion Chips */}
        <div className="flex gap-2 flex-wrap text-[11px] items-center">
          <span className="text-slate-500 font-mono">Befehle:</span>
          {[
            'Entferne den Bass und generiere einen aggressiveren Bass.',
            'Ersetze die Drums durch schnellen UK-Drill Beat mit 808-Glides.',
            'Isoliere Vocals und erstelle 3-stimmige Terz-Harmonien.',
            'Entferne die Gitarre und ersetze sie durch Synthwave-Arpeggios.'
          ].map(sug => (
            <button
              key={sug}
              onClick={() => setStemCommand(sug)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 rounded-lg text-slate-300 text-[11px] transition-all border border-slate-800"
            >
              {sug}
            </button>
          ))}
        </div>

        {commandFeedback && (
          <div className="p-3 bg-purple-950/40 border border-purple-800/60 rounded-xl text-xs font-mono text-purple-300">
            {commandFeedback}
          </div>
        )}
      </div>

      {/* 8-Channel Stem Mixer & Waveform Grid */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs font-bold text-slate-400 px-2">
          <span>Stems (8 Spuren)</span>
          <div className="flex gap-4">
            <span>Lautstärke & Pan</span>
            <span>Mute / Solo</span>
            <span>Status</span>
          </div>
        </div>

        <div className="space-y-2">
          {stems.map(stem => (
            <div
              key={stem.id}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between flex-wrap gap-3 ${
                stem.isMuted
                  ? 'bg-slate-950/40 border-slate-800/40 opacity-50'
                  : stem.status === 'replaced'
                  ? 'bg-purple-950/30 border-purple-500/50 shadow-md shadow-purple-950/50'
                  : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Stem Info & Waveform */}
              <div className="flex items-center gap-3 min-w-[240px]">
                <div className={`w-3 h-10 rounded-full bg-linear-to-b ${stem.color}`} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white">{stem.name}</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                      {stem.type}
                    </span>
                  </div>
                  {/* Micro Waveform */}
                  <div className="flex items-end gap-0.5 h-4 w-36 mt-1">
                    {stem.waveformPattern.map((v, i) => (
                      <div
                        key={i}
                        style={{ height: `${v}%` }}
                        className={`flex-1 rounded-xs bg-linear-to-t ${stem.color}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Volume & Pan Slider */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400">VOL:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={stem.volume}
                    onChange={e => handleVolumeChange(stem.id, Number(e.target.value))}
                    className="w-20 accent-purple-400 h-1.5 bg-slate-800 rounded cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-slate-300 w-8 text-right">
                    {Math.round(stem.volume * 100)}%
                  </span>
                </div>
              </div>

              {/* Mute / Solo Buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleToggleMute(stem.id)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    stem.isMuted
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                  title="Mute"
                >
                  M
                </button>
                <button
                  onClick={() => handleToggleSolo(stem.id)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    stem.isSolo
                      ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                  title="Solo"
                >
                  S
                </button>
              </div>

              {/* Status Badge */}
              <div className="min-w-[100px] text-right">
                <span
                  className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold uppercase ${
                    stem.status === 'replaced'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : stem.status === 'enhanced'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : stem.status === 'regenerated'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  ● {stem.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
