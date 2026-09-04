import React from 'react';
import { Icons } from '../../../constants';
import { SongConcept, StoryType, Perspective, SlangLevel, ExplicitRating } from '../../types/lyricsTypes';

interface SongConceptDrawerProps {
  concept: SongConcept;
  onUpdateConcept: (partial: Partial<SongConcept>) => void;
  onApplyPresetStructure: (preset: 'standard' | 'pop_hook_first' | 'rap_custom') => void;
  onGenerateFullSong: () => void;
  isGenerating: boolean;
}

export const SongConceptDrawer: React.FC<SongConceptDrawerProps> = ({
  concept,
  onUpdateConcept,
  onApplyPresetStructure,
  onGenerateFullSong,
  isGenerating
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 text-xs select-none">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-xs">
            2
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Song-Konzept & Parameter</h3>
            <p className="text-[11px] text-slate-400">Automatisch bestimmt oder manuell konfiguriert</p>
          </div>
        </div>
        <button
          onClick={onGenerateFullSong}
          disabled={isGenerating}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shadow-sm"
        >
          <Icons.Sparkles className="w-3.5 h-3.5" />
          <span>{isGenerating ? 'Generiere...' : 'Song Generieren'}</span>
        </button>
      </div>

      {/* Grid of Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Thema */}
        <div className="space-y-1">
          <label className="text-slate-400 font-semibold">Thema</label>
          <input
            type="text"
            value={concept.theme}
            onChange={(e) => onUpdateConcept({ theme: e.target.value })}
            placeholder="z.B. Zukunft, Cyberpunk, Freiheit"
            className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Genre & Subgenre */}
        <div className="space-y-1">
          <label className="text-slate-400 font-semibold">Genre / Subgenre</label>
          <div className="flex gap-1">
            <select
              value={concept.genre}
              onChange={(e) => onUpdateConcept({ genre: e.target.value })}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Rap">Rap / Hip-Hop</option>
              <option value="Pop">Pop</option>
              <option value="EDM">EDM / Techno</option>
              <option value="Rock">Rock</option>
              <option value="Metal">Metal</option>
            </select>
            <input
              type="text"
              value={concept.subgenre}
              onChange={(e) => onUpdateConcept({ subgenre: e.target.value })}
              placeholder="Trap, Drill, Synthwave"
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Story Type & Perspective */}
        <div className="space-y-1">
          <label className="text-slate-400 font-semibold">Story & Perspektive</label>
          <div className="flex gap-1">
            <select
              value={concept.storyType}
              onChange={(e) => onUpdateConcept({ storyType: e.target.value as StoryType })}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="linear">linear</option>
              <option value="episodisch">episodisch</option>
              <option value="abstrakt">abstrakt</option>
            </select>
            <select
              value={concept.perspective}
              onChange={(e) => onUpdateConcept({ perspective: e.target.value as Perspective })}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Ich">Ich</option>
              <option value="Du">Du</option>
              <option value="Er/Sie">Er/Sie</option>
              <option value="Wir">Wir</option>
            </select>
          </div>
        </div>

        {/* Sprache & Stimmung */}
        <div className="space-y-1">
          <label className="text-slate-400 font-semibold">Sprache & Stimmung</label>
          <div className="flex gap-1">
            <select
              value={concept.language}
              onChange={(e) => onUpdateConcept({ language: e.target.value })}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Deutsch">Deutsch</option>
              <option value="Englisch">Englisch</option>
              <option value="Französisch">Französisch</option>
              <option value="Spanisch">Spanisch</option>
            </select>
            <input
              type="text"
              value={concept.mood}
              onChange={(e) => onUpdateConcept({ mood: e.target.value })}
              placeholder="dunkel, euphorisch"
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Numerical Sliders & Advanced Toggles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
        {/* Energie (0-100) */}
        <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center text-slate-300">
            <span>Energie</span>
            <span className="font-mono text-indigo-400 font-bold">{concept.energy}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={concept.energy}
            onChange={(e) => onUpdateConcept({ energy: Number(e.target.value) })}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Härte (0-100) */}
        <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center text-slate-300">
            <span>Härte / Druck</span>
            <span className="font-mono text-purple-400 font-bold">{concept.hardness}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={concept.hardness}
            onChange={(e) => onUpdateConcept({ hardness: Number(e.target.value) })}
            className="w-full accent-purple-500 cursor-pointer"
          />
        </div>

        {/* Reimdichte & Wortniveau */}
        <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center text-slate-300 mb-1">
            <span>Reimdichte & Niveau</span>
          </div>
          <div className="flex gap-1">
            <select
              value={concept.rhymeDensity}
              onChange={(e) => onUpdateConcept({ rhymeDensity: e.target.value as any })}
              className="w-1/2 px-1.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white text-[11px]"
            >
              <option value="niedrig">niedrig</option>
              <option value="mittel">mittel</option>
              <option value="hoch">hoch</option>
              <option value="extrem">extrem</option>
            </select>
            <select
              value={concept.wordLevel}
              onChange={(e) => onUpdateConcept({ wordLevel: e.target.value as any })}
              className="w-1/2 px-1.5 py-1 bg-slate-900 border border-slate-700 rounded-lg text-white text-[11px]"
            >
              <option value="einfach">einfach</option>
              <option value="mittel">mittel</option>
              <option value="komplex">komplex</option>
            </select>
          </div>
        </div>

        {/* Slang, Explicit & Silbenziel */}
        <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
          <div className="flex justify-between items-center text-slate-300 mb-1">
            <span>BPM, Takt & Silben</span>
          </div>
          <div className="flex gap-1 items-center">
            <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-700">
              <span className="text-slate-400 text-[10px]">BPM</span>
              <input
                type="number"
                value={concept.bpm}
                onChange={(e) => onUpdateConcept({ bpm: Number(e.target.value) })}
                className="w-12 bg-transparent text-white font-mono font-bold text-center focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-lg border border-slate-700">
              <span className="text-slate-400 text-[10px]">Silben</span>
              <input
                type="number"
                value={concept.targetSyllablesPerLine}
                onChange={(e) => onUpdateConcept({ targetSyllablesPerLine: Number(e.target.value) })}
                className="w-8 bg-transparent text-cyan-300 font-mono font-bold text-center focus:outline-none"
              />
            </div>
            <button
              onClick={() => onUpdateConcept({ explicit: concept.explicit === 'clean' ? 'explicit' : 'clean' })}
              className={`px-2 py-1 rounded-lg font-black text-[10px] uppercase border cursor-pointer ${
                concept.explicit === 'explicit'
                  ? 'bg-red-500/20 text-red-300 border-red-500'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
              }`}
            >
              {concept.explicit}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Structure Engine Presets */}
      <div className="flex items-center justify-between flex-wrap gap-2 border-t border-slate-800 pt-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-400">3. Song Structure Engine:</span>
          <button
            onClick={() => onApplyPresetStructure('standard')}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium cursor-pointer"
          >
            Intro → Verse 1 → Pre-Hook → Hook → Bridge → Outro
          </button>
          <button
            onClick={() => onApplyPresetStructure('pop_hook_first')}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium cursor-pointer"
          >
            Intro → Hook → Verse → Hook → Outro
          </button>
          <button
            onClick={() => onApplyPresetStructure('rap_custom')}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium cursor-pointer"
          >
            [Bars-Grid: 4-16-8-16-8-16-4]
          </button>
        </div>
      </div>
    </div>
  );
};
