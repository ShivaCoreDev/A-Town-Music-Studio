import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AudioRestoreOptions, AudioRestoreAnalysis } from '../../types/toolchainTypes';

export const AudioRestoreSection: React.FC = () => {
  const [options, setOptions] = useState<AudioRestoreOptions>({
    noiseReductionDb: -18,
    humRemovalHz: 50,
    clickCrackleRemoval: true,
    deReverbAmount: 45,
    deClipLevel: 75,
    spectralRepair: true,
    voiceEnhancement: 'broadcast',
    upsampling: '96kHz/24-bit'
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [hasRestored, setHasRestored] = useState(false);
  const [audioSource, setAudioSource] = useState<'demo' | 'uploaded'>('demo');

  const [analysis, setAnalysis] = useState<AudioRestoreAnalysis>({
    snrDb: 18.4,
    detectedHumHz: 50,
    clippedPeaksCount: 142,
    reverbTailSec: 1.8,
    spectralDamageScore: 68,
    restoredClarityIndex: 42
  });

  const handleRunRestoration = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setHasRestored(true);
      setAnalysis({
        snrDb: 34.2,
        detectedHumHz: null,
        clippedPeaksCount: 0,
        reverbTailSec: 0.4,
        spectralDamageScore: 8,
        restoredClarityIndex: 96
      });
    }, 1200);
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-cyan-600 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white">
            <Icons.Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight">Aurora Audio Restore AI</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Spektral-Reparatur
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Noise Reduction, Hum/De-Clip, Reverb-Dämpfung und KI-Stimmen-Veredelung
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAudioSource('demo')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              audioSource === 'demo' ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Demo-Aufnahme (Rauschen)
          </button>
          <label className="cursor-pointer px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all flex items-center gap-1.5">
            <Icons.Upload className="w-3.5 h-3.5 text-cyan-400" />
            <span>Eigenes Audio</span>
            <input type="file" accept="audio/*" className="hidden" onChange={() => setAudioSource('uploaded')} />
          </label>
        </div>
      </div>

      {/* Spectral Visualization Mock */}
      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-slate-400 flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${hasRestored ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
            Spektral-Analyse & Wellenform ({hasRestored ? 'Restauriert & Entrauscht' : 'Rohdaten mit Artefakten'})
          </span>
          <span className="font-mono text-[11px] text-cyan-400">
            {options.upsampling !== 'none' ? `Upsampled: ${options.upsampling}` : 'Native Resolution'}
          </span>
        </div>

        {/* Visual Spectral Bars */}
        <div className="h-28 flex items-end justify-between gap-1 px-2 py-1 bg-slate-900/60 rounded-xl overflow-hidden relative">
          {Array.from({ length: 48 }).map((_, idx) => {
            const freq = idx * 400;
            // simulate noise spikes before restore
            const noiseFloor = !hasRestored && idx < 6 ? 60 : 0;
            const height = hasRestored
              ? Math.max(15, Math.sin(idx * 0.35) * 60 + 25)
              : Math.max(25, Math.sin(idx * 0.35) * 45 + 30 + noiseFloor + (idx % 5 === 0 ? 30 : 0));
            
            return (
              <div
                key={idx}
                style={{ height: `${Math.min(100, height)}%` }}
                className={`flex-1 rounded-t-sm transition-all duration-500 ${
                  hasRestored
                    ? 'bg-linear-to-t from-cyan-600 via-teal-400 to-emerald-300 shadow-xs'
                    : 'bg-linear-to-t from-red-600/80 via-amber-500/80 to-slate-500'
                }`}
                title={`${freq} Hz`}
              />
            );
          })}

          {!hasRestored && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-2xs">
              <span className="text-[11px] font-mono text-amber-300 bg-slate-900/90 px-3 py-1 rounded-full border border-amber-500/30">
                50 Hz Netzbrummen & Clipping erkannt
              </span>
            </div>
          )}
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Rauschabstand (SNR)</span>
            <span className="text-base font-black text-cyan-400">{analysis.snrDb.toFixed(1)} dB</span>
          </div>
          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Netzbrummen</span>
            <span className="text-base font-black text-amber-400">
              {analysis.detectedHumHz ? `${analysis.detectedHumHz} Hz aktiv` : '0 Hz (Gefiltert)'}
            </span>
          </div>
          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Clipped Peaks</span>
            <span className="text-base font-black text-red-400">{analysis.clippedPeaksCount} Peaks</span>
          </div>
          <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Klarheits-Index</span>
            <span className="text-base font-black text-emerald-400">{analysis.restoredClarityIndex} / 100</span>
          </div>
        </div>
      </div>

      {/* Control Sliders & Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        
        {/* Noise Reduction */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-200">Noise Reduction (De-Noise)</span>
            <span className="font-mono text-cyan-400 font-bold">{options.noiseReductionDb} dB</span>
          </div>
          <input
            type="range"
            min="-40"
            max="0"
            value={options.noiseReductionDb}
            onChange={e => setOptions({ ...options, noiseReductionDb: Number(e.target.value) })}
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
          <p className="text-[10px] text-slate-400">Filtert Hintergrund-Rauschen & Lüftergeräusche ohne Artefakte.</p>
        </div>

        {/* Hum Removal */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-slate-200 block">Netzbrumm-Entfernung (Hum)</span>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: '50 Hz (EU)', val: 50 },
              { label: '60 Hz (US)', val: 60 },
              { label: 'Aus', val: 'off' }
            ].map(item => (
              <button
                key={item.label}
                onClick={() => setOptions({ ...options, humRemovalHz: item.val as any })}
                className={`py-2 rounded-xl font-bold transition-all text-center ${
                  options.humRemovalHz === item.val
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400">Entfernt elektromagnetisches 50/60 Hz Erdschleifen-Brummen.</p>
        </div>

        {/* De-Reverb */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-200">De-Reverb (Raumhall)</span>
            <span className="font-mono text-cyan-400 font-bold">{options.deReverbAmount}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={options.deReverbAmount}
            onChange={e => setOptions({ ...options, deReverbAmount: Number(e.target.value) })}
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
          <p className="text-[10px] text-slate-400">Trocknet hallige Smartphone- oder Wohnzimmeraufnahmen ab.</p>
        </div>

        {/* De-Clip & Click */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-slate-200">De-Clip Level (Übersteuerungen)</span>
            <span className="font-mono text-cyan-400 font-bold">{options.deClipLevel}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={options.deClipLevel}
            onChange={e => setOptions({ ...options, deClipLevel: Number(e.target.value) })}
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={options.clickCrackleRemoval}
              onChange={e => setOptions({ ...options, clickCrackleRemoval: e.target.checked })}
              className="accent-cyan-400 rounded"
            />
            <span className="text-[11px] text-slate-300">Click- & Crackle-Filter (Schallplatten-Knacksen)</span>
          </label>
        </div>

        {/* Voice Enhancement */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-slate-200 block">Vocal Enhancement Profile</span>
          <select
            value={options.voiceEnhancement}
            onChange={e => setOptions({ ...options, voiceEnhancement: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 font-semibold"
          >
            <option value="broadcast">Radio / Broadcast Pro (Warm & Präsent)</option>
            <option value="air_clarity">Air Clarity (High-End Glanz)</option>
            <option value="warm_tube">Warm Tube 1970 (Röhrenwärme)</option>
            <option value="natural">Natural Pristine (Transparente Wiedergabe)</option>
          </select>
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={options.spectralRepair}
              onChange={e => setOptions({ ...options, spectralRepair: e.target.checked })}
              className="accent-cyan-400 rounded"
            />
            <span className="text-[11px] text-slate-300">KI Spektral-Interpolation</span>
          </label>
        </div>

        {/* Upsampling */}
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
          <span className="font-bold text-slate-200 block">AI Neural Upsampling</span>
          <select
            value={options.upsampling}
            onChange={e => setOptions({ ...options, upsampling: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-200 font-semibold"
          >
            <option value="none">Originalauflösung beibehalten</option>
            <option value="96kHz/24-bit">96 kHz / 24-bit Studio Master</option>
            <option value="192kHz/32-bit float">192 kHz / 32-bit Floating Point High-Res</option>
          </select>
          <p className="text-[10px] text-slate-400">Rekonstruiert verlorene Oberwellen über 16 kHz neuronal.</p>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-slate-400 font-mono">
          Engine: Aurora Audio Restore Pro (Low-Latency C++ Engine)
        </span>
        <button
          onClick={handleRunRestoration}
          disabled={isProcessing}
          className="px-6 py-3 rounded-2xl bg-linear-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black text-xs shadow-lg shadow-cyan-600/30 transition-all active:scale-95 cursor-pointer disabled:opacity-50 flex items-center gap-2"
        >
          {isProcessing ? (
            <>
              <Icons.Sparkles className="w-4 h-4 animate-spin text-cyan-200" />
              <span>Spektral-Reparatur läuft...</span>
            </>
          ) : (
            <>
              <Icons.Sliders className="w-4 h-4 text-cyan-300" />
              <span>Restaurierung & De-Noise anwenden →</span>
            </>
          )}
        </button>
      </div>

    </div>
  );
};
