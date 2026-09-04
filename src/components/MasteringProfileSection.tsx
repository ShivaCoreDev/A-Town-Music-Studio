import React, { useState } from 'react';
import { MasteringPresetId, MasteringProfileBlend } from '../../types';
import { MASTERING_PRESETS, MASTERING_PRESETS_LIST, calculateBlendedEQ } from '../utils/masteringEngine';

interface MasteringProfileSectionProps {
  selectedPreset: MasteringPresetId;
  onSelectPreset: (preset: MasteringPresetId) => void;
  blend: MasteringProfileBlend;
  onChangeBlend: (blend: MasteringProfileBlend) => void;
  isBlendMode: boolean;
  onToggleBlendMode: (enabled: boolean) => void;
}

export const MasteringProfileSection: React.FC<MasteringProfileSectionProps> = ({
  selectedPreset,
  onSelectPreset,
  blend,
  onChangeBlend,
  isBlendMode,
  onToggleBlendMode
}) => {
  const blendedEQ = calculateBlendedEQ(blend);

  return (
    <div className="space-y-4 pt-4 border-t border-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
              Mastering-Profil & Klangcharakter
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/50">
              Studio DSP
            </span>
          </div>
          <p className="text-[11px] text-gray-500 mt-0.5">
            Wähle ein analoges Mastering-Preset oder mische zwei Profile stufenlos
          </p>
        </div>

        {/* Toggle Blend Mode */}
        <button
          type="button"
          onClick={() => onToggleBlendMode(!isBlendMode)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            isBlendMode
              ? 'bg-linear-to-r from-purple-600 to-indigo-600 text-white shadow-xs'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <span>🎚️ {isBlendMode ? 'Hybrid-Blend Aktiv' : 'Profile Mischen (Blend)'}</span>
        </button>
      </div>

      {!isBlendMode ? (
        /* Single Preset Selection Cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {MASTERING_PRESETS_LIST.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`p-3 text-left rounded-2xl border transition-all text-xs flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-50/80 border-blue-500 shadow-xs ring-1 ring-blue-500/20 text-blue-950 font-bold'
                    : 'bg-gray-50/60 border-gray-200/80 hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-sm">{preset.name}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/5 text-gray-600 font-mono">
                      {preset.lowGain > 0 ? `+${preset.lowGain}` : preset.lowGain}dB
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">
                    {preset.description}
                  </p>
                </div>
                <div className="mt-2.5 pt-2 border-t border-black/5 flex items-center justify-between text-[10px] text-gray-400">
                  <span>{preset.badge}</span>
                  <span className="font-mono font-bold text-gray-600">{preset.compressorRatio}:1</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Dual Profile Blend Slider UI */
        <div className="bg-linear-to-r from-purple-50/50 via-indigo-50/50 to-blue-50/50 p-4 sm:p-5 rounded-3xl border border-indigo-100 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-black text-indigo-950 uppercase tracking-wider">
              Hybrid EQ-Signatur: {blendedEQ.label}
            </span>
            <span className="text-xs font-mono font-bold text-indigo-700 bg-white px-2.5 py-1 rounded-xl shadow-2xs border border-indigo-200">
              Low: +{blendedEQ.lowGain}dB | High: +{blendedEQ.highGain}dB | Comp: {blendedEQ.compressorRatio}:1
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 block mb-1">
                Profil A (Primär)
              </label>
              <select
                value={blend.profileA}
                onChange={(e) => onChangeBlend({ ...blend, profileA: e.target.value as MasteringPresetId })}
                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-bold text-gray-800"
              >
                {MASTERING_PRESETS_LIST.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.badge})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-500 block mb-1">
                Profil B (Sekundär)
              </label>
              <select
                value={blend.profileB}
                onChange={(e) => onChangeBlend({ ...blend, profileB: e.target.value as MasteringPresetId })}
                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs font-bold text-gray-800"
              >
                {MASTERING_PRESETS_LIST.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.badge})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Blend Slider */}
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between items-center text-xs font-bold text-indigo-900">
              <span>100% {MASTERING_PRESETS[blend.profileA]?.name}</span>
              <span className="bg-indigo-600 text-white px-2 py-0.5 rounded-md text-[11px] font-mono">
                {100 - blend.ratio}% / {blend.ratio}%
              </span>
              <span>100% {MASTERING_PRESETS[blend.profileB]?.name}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={blend.ratio}
              onChange={(e) => onChangeBlend({ ...blend, ratio: Number(e.target.value) })}
              className="w-full accent-indigo-600 h-2.5 bg-indigo-200 rounded-lg cursor-pointer"
            />
          </div>

          {/* Interactive Visual EQ Spectrum Bars */}
          <div className="bg-white/80 backdrop-blur rounded-2xl p-3 border border-indigo-100 flex items-center justify-around gap-2 text-center">
            <div className="space-y-1 flex-1">
              <div className="text-[10px] text-gray-400 font-bold uppercase">Sub & Bass (60Hz)</div>
              <div className="h-10 bg-gray-100 rounded-lg flex items-end justify-center p-1">
                <div 
                  className="w-full bg-blue-500 rounded-sm transition-all duration-200" 
                  style={{ height: `${Math.min(100, Math.max(15, (blendedEQ.lowGain + 2) * 12))}%` }} 
                />
              </div>
              <span className="text-[10px] font-mono font-bold text-blue-700">+{blendedEQ.lowGain}dB</span>
            </div>

            <div className="space-y-1 flex-1">
              <div className="text-[10px] text-gray-400 font-bold uppercase">Low-Mids (350Hz)</div>
              <div className="h-10 bg-gray-100 rounded-lg flex items-end justify-center p-1">
                <div 
                  className="w-full bg-indigo-500 rounded-sm transition-all duration-200" 
                  style={{ height: `${Math.min(100, Math.max(15, (blendedEQ.midLowGain + 2) * 15))}%` }} 
                />
              </div>
              <span className="text-[10px] font-mono font-bold text-indigo-700">{blendedEQ.midLowGain >= 0 ? `+${blendedEQ.midLowGain}` : blendedEQ.midLowGain}dB</span>
            </div>

            <div className="space-y-1 flex-1">
              <div className="text-[10px] text-gray-400 font-bold uppercase">Clarity (3.2kHz)</div>
              <div className="h-10 bg-gray-100 rounded-lg flex items-end justify-center p-1">
                <div 
                  className="w-full bg-purple-500 rounded-sm transition-all duration-200" 
                  style={{ height: `${Math.min(100, Math.max(15, (blendedEQ.midHighGain + 2) * 14))}%` }} 
                />
              </div>
              <span className="text-[10px] font-mono font-bold text-purple-700">+{blendedEQ.midHighGain}dB</span>
            </div>

            <div className="space-y-1 flex-1">
              <div className="text-[10px] text-gray-400 font-bold uppercase">Air & Shine (10kHz)</div>
              <div className="h-10 bg-gray-100 rounded-lg flex items-end justify-center p-1">
                <div 
                  className="w-full bg-pink-500 rounded-sm transition-all duration-200" 
                  style={{ height: `${Math.min(100, Math.max(15, (blendedEQ.highGain + 3) * 12))}%` }} 
                />
              </div>
              <span className="text-[10px] font-mono font-bold text-pink-700">{blendedEQ.highGain >= 0 ? `+${blendedEQ.highGain}` : blendedEQ.highGain}dB</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
