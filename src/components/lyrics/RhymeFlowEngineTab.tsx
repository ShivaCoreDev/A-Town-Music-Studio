import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../../../constants';
import { SongSection, SongConcept } from '../../types/lyricsTypes';

interface RhymeFlowEngineTabProps {
  sections: SongSection[];
  concept: SongConcept;
}

export const RhymeFlowEngineTab: React.FC<RhymeFlowEngineTabProps> = ({
  sections,
  concept
}) => {
  const [activeEngineMode, setActiveEngineMode] = useState<'rhyme' | 'flow'>('flow');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(sections[1]?.id || sections[0]?.id);
  const [isMetronomePlaying, setIsMetronomePlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(1);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<any>(null);

  const selectedSection = sections.find((s) => s.id === selectedSectionId) || sections[0];

  const playClick = (freq: number) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch {
      // Audio fallback
    }
  };

  useEffect(() => {
    if (isMetronomePlaying) {
      const beatMs = (60 / concept.bpm) * 1000;
      timerRef.current = setInterval(() => {
        setActiveBeat((prev) => {
          const next = prev >= 4 ? 1 : prev + 1;
          playClick(next === 1 ? 880 : 440);
          return next;
        });
      }, beatMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isMetronomePlaying, concept.bpm]);

  const rhymeTypes = [
    { name: 'Endreim', desc: 'Reim am Ende zweier Verse (z.B. Nacht / Wacht)' },
    { name: 'Binnenreim', desc: 'Reim innerhalb derselben Textzeile' },
    { name: 'Mehrfachreim', desc: 'Mehrere reimende Wörter hintereinander' },
    { name: 'Multisilbenreim', desc: 'Drei oder mehr Silben reimen sich rhythmisch' },
    { name: 'Unreiner Reim', desc: 'Leichte Vokal- oder Konsonanten-Abweichung' },
    { name: 'Assonanz', desc: 'Gleichklang nur der Vokale (z.B. Sonne / Wolke)' },
    { name: 'Konsonanz', desc: 'Gleichklang der Konsonanten (z.B. Mut / Matt)' },
    { name: 'Kettenreim', desc: 'Reim zieht sich über 3+ aufeinanderfolgende Zeilen' },
    { name: 'Paarreim', desc: 'Klassisches A A B B Schema' },
    { name: 'Kreuzreim', desc: 'Abwechselndes A B A B Schema' },
    { name: 'Umarmender Reim', desc: 'Umschlossenes A B B A Schema' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 text-xs select-none">
      {/* Tab Switcher: 4. Rhyme vs 5. Flow */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveEngineMode('flow')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeEngineMode === 'flow'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Icons.Sliders className="w-3.5 h-3.5" />
            <span>5. Flow Engine (Syllables & Beat-Grid)</span>
          </button>
          <button
            onClick={() => setActiveEngineMode('rhyme')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeEngineMode === 'rhyme'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Icons.Music className="w-3.5 h-3.5" />
            <span>4. Rhyme Engine & Multi-Rhymes</span>
          </button>
        </div>

        {/* Metronome for Flow Testing */}
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
          <span className="font-mono text-cyan-400 font-bold">{concept.bpm} BPM</span>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((b) => (
              <div
                key={b}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  isMetronomePlaying && activeBeat === b
                    ? 'bg-cyan-400 scale-125 shadow-sm shadow-cyan-400/50'
                    : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => setIsMetronomePlaying(!isMetronomePlaying)}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
              isMetronomePlaying ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isMetronomePlaying ? 'Stop' : 'Metronom'}
          </button>
        </div>
      </div>

      {/* 5. FLOW ENGINE VIEW */}
      {activeEngineMode === 'flow' && (
        <div className="space-y-4">
          {/* Rap Pipeline Blueprint */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between overflow-x-auto gap-2 text-[11px] font-mono">
            <span className="px-2 py-1 bg-cyan-950/60 text-cyan-300 border border-cyan-800/60 rounded-lg whitespace-nowrap">
              {concept.bpm} BPM
            </span>
            <span className="text-slate-600">→</span>
            <span className="px-2 py-1 bg-slate-900 text-slate-300 border border-slate-700 rounded-lg whitespace-nowrap">
              {concept.timeSignature} Takt
            </span>
            <span className="text-slate-600">→</span>
            <span className="px-2 py-1 bg-slate-900 text-slate-300 border border-slate-700 rounded-lg whitespace-nowrap">
              {selectedSection.bars} Bars
            </span>
            <span className="text-slate-600">→</span>
            <span className="px-2 py-1 bg-slate-900 text-slate-300 border border-slate-700 rounded-lg whitespace-nowrap">
              {selectedSection.bars * 4} Beats
            </span>
            <span className="text-slate-600">→</span>
            <span className="px-2 py-1 bg-indigo-950 text-indigo-300 border border-indigo-700/60 rounded-lg whitespace-nowrap">
              Syllable Grid
            </span>
            <span className="text-slate-600">→</span>
            <span className="px-2 py-1 bg-purple-950 text-purple-300 border border-purple-700/60 rounded-lg whitespace-nowrap">
              Accent Detection
            </span>
            <span className="text-slate-600">→</span>
            <span className="px-2 py-1 bg-cyan-900 text-cyan-200 border border-cyan-600 rounded-lg font-bold whitespace-nowrap">
              Flow Pattern
            </span>
          </div>

          {/* Section Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSectionId(s.id)}
                className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  selectedSectionId === s.id
                    ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {s.type}
              </button>
            ))}
          </div>

          {/* Flow Grid with DA-da accent notation */}
          <div className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Takt-für-Takt Flow-Betonung & Silbenraster ({selectedSection.title})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {selectedSection.lines.map((line, idx) => {
                const barNum = idx + 1;
                // Generate accented pattern like DA-da-da DA-da-DA
                const isEven = idx % 2 === 0;
                const pattern = isEven
                  ? 'DA-da-da DA-da-DA'
                  : idx % 4 === 1
                  ? 'DA-da DA-da-da DA'
                  : idx % 4 === 2
                  ? 'DA-da-da-da DA-DA'
                  : 'DA —— DA-da-da';

                return (
                  <div
                    key={idx}
                    className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 flex flex-col gap-1 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-cyan-400 font-bold">Bar {barNum.toString().padStart(2, '0')}:</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                        {pattern}
                      </span>
                    </div>
                    <p className="text-slate-200 text-xs font-sans italic truncate">"{line}"</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. RHYME ENGINE VIEW */}
      {activeEngineMode === 'rhyme' && (
        <div className="space-y-4">
          {/* Rap Multi-Rhyme Pipeline */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Rap Multi-Rhyme Pipeline:</span>
            <div className="flex items-center justify-between overflow-x-auto gap-2 text-[11px] font-mono">
              <span className="px-2 py-1 bg-indigo-950 text-indigo-300 border border-indigo-700 rounded-lg whitespace-nowrap">
                MULTI-RHYME
              </span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-1 bg-slate-900 text-slate-300 border border-slate-700 rounded-lg whitespace-nowrap">
                SYLLABLE ALIGNMENT
              </span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-1 bg-slate-900 text-slate-300 border border-slate-700 rounded-lg whitespace-nowrap">
                STRESS PATTERN
              </span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-1 bg-purple-950 text-purple-300 border border-purple-700 rounded-lg whitespace-nowrap">
                INTERNAL RHYMES
              </span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-1 bg-cyan-950 text-cyan-300 border border-cyan-700 rounded-lg whitespace-nowrap font-bold">
                END RHYME
              </span>
            </div>
          </div>

          {/* Supported Rhyme Types Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {rhymeTypes.map((rt) => (
              <div
                key={rt.name}
                className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex flex-col gap-1 hover:border-indigo-700/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">{rt.name}</span>
                  <span className="text-[9px] px-1 bg-indigo-900/60 text-indigo-300 rounded font-mono">AKTIV</span>
                </div>
                <p className="text-slate-400 text-[11px] leading-relaxed">{rt.desc}</p>
              </div>
            ))}
          </div>

          {/* Rhyme Schema Example */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
            <span className="text-slate-400 font-sans">Unterstützte Reimschemata:</span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 bg-slate-900 text-indigo-300 border border-slate-700 rounded">A A B B (Paarreim)</span>
              <span className="px-2 py-0.5 bg-slate-900 text-purple-300 border border-slate-700 rounded">A B A B (Kreuzreim)</span>
              <span className="px-2 py-0.5 bg-slate-900 text-cyan-300 border border-slate-700 rounded">A B B A (Umarmend)</span>
              <span className="px-2 py-0.5 bg-slate-900 text-amber-300 border border-slate-700 rounded">A A A A (Monoreim)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
