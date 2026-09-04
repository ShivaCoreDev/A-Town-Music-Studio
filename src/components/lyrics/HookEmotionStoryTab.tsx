import React, { useState } from 'react';
import { Icons } from '../../../constants';
import {
  SongSection,
  SongConcept,
  HookScoreDetails,
  WordChain
} from '../../types/lyricsTypes';
import {
  calculateHookScore,
  generateEmotionCurve,
  PREDEFINED_WORD_CHAINS,
  getStoryArcForGenre
} from '../../utils/lyricsEngineUtils';

interface HookEmotionStoryTabProps {
  sections: SongSection[];
  concept: SongConcept;
  onInjectWord: (word: string) => void;
  onUpdateHookScore: (score: number) => void;
}

export const HookEmotionStoryTab: React.FC<HookEmotionStoryTabProps> = ({
  sections,
  concept,
  onInjectWord,
  onUpdateHookScore
}) => {
  const [activeTab, setActiveTab] = useState<'hook' | 'emotion' | 'words' | 'story'>('hook');

  // Hook Tuning Sliders
  const [hookTuning, setHookTuning] = useState({
    catchiness: 90,
    repetition: 80,
    simplicity: 70,
    emotion: 100,
    rhyme: 70
  });

  const hookScoreDetails: HookScoreDetails = calculateHookScore(hookTuning);
  const emotionCurve = generateEmotionCurve(sections);
  const wordChain: WordChain = PREDEFINED_WORD_CHAINS[concept.theme] || PREDEFINED_WORD_CHAINS['Zukunft'];
  const storyArc = getStoryArcForGenre(concept.genre, concept.theme);

  const handleHookSliderChange = (key: keyof typeof hookTuning, val: number) => {
    const updated = { ...hookTuning, [key]: val };
    setHookTuning(updated);
    const calculated = calculateHookScore(updated);
    onUpdateHookScore(calculated.totalScore);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 text-xs select-none">
      {/* 4 Tabs: Hook, Emotion, Words, Story */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
          {(
            [
              { id: 'hook', label: '6. Hook Generator', icon: Icons.Sparkles, badge: `⭐ ${hookScoreDetails.totalScore}/100` },
              { id: 'emotion', label: '7. Emotion Engine', icon: Icons.Sliders, badge: 'Dynamisch' },
              { id: 'words', label: '8. Word & Phrase Engine', icon: Icons.Folder, badge: `${wordChain.seedWords.length} Wörter` },
              { id: 'story', label: '9. Story Engine', icon: Icons.User, badge: 'Narrativer Bogen' },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[10px] px-1 py-0.2 rounded bg-black/30 font-mono">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. HOOK GENERATOR VIEW */}
      {activeTab === 'hook' && (
        <div className="space-y-4">
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">⭐</span>
                <h4 className="text-base font-black text-white">
                  HOOK SCORE: {hookScoreDetails.totalScore}/100
                </h4>
              </div>
              <p className="text-slate-400 text-xs mt-1">
                Catchiness + Repetition + Memorability + Rhythm + Simplicity + Emotional Impact + Phonetic Appeal
              </p>
            </div>

            <div className="flex gap-2">
              <div className="px-3 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase">Ohrwurm-Faktor</span>
                <p className="font-mono text-cyan-400 font-bold text-sm">{hookScoreDetails.memorability}%</p>
              </div>
              <div className="px-3 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase">Wiedererkennung</span>
                <p className="font-mono text-purple-400 font-bold text-sm">{hookScoreDetails.repetition}%</p>
              </div>
              <div className="px-3 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase">Wirkung</span>
                <p className="font-mono text-rose-400 font-bold text-sm">{hookScoreDetails.emotionalImpact}%</p>
              </div>
            </div>
          </div>

          {/* Hook Tuning Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { key: 'catchiness' as const, label: 'Catchiness', val: hookTuning.catchiness, color: 'accent-cyan-500' },
              { key: 'repetition' as const, label: 'Repetition', val: hookTuning.repetition, color: 'accent-purple-500' },
              { key: 'simplicity' as const, label: 'Simplicity (Einfachheit)', val: hookTuning.simplicity, color: 'accent-indigo-500' },
              { key: 'emotion' as const, label: 'Emotion & Druck', val: hookTuning.emotion, color: 'accent-rose-500' },
              { key: 'rhyme' as const, label: 'Rhyme Alignment', val: hookTuning.rhyme, color: 'accent-amber-500' },
            ].map((s) => (
              <div key={s.key} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <div className="flex justify-between items-center text-slate-300">
                  <span className="font-bold">{s.label}</span>
                  <span className="font-mono font-bold text-white">{s.val}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={s.val}
                  onChange={(e) => handleHookSliderChange(s.key, Number(e.target.value))}
                  className={`w-full ${s.color} cursor-pointer`}
                />
              </div>
            ))}
          </div>

          {/* Hook Style Variants */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <span className="font-bold text-slate-400">Hook Stil-Vorlagen:</span>
            <div className="flex gap-1.5 flex-wrap">
              {['Chant Hook (Stadion)', 'Melodic Sing-Along', 'Call & Response', 'Trap 808 Drop Hook', 'Anthem Vocal'].map((preset) => (
                <button
                  key={preset}
                  onClick={() => {
                    if (preset.includes('Chant')) setHookTuning({ catchiness: 95, repetition: 90, simplicity: 85, emotion: 90, rhyme: 80 });
                    if (preset.includes('Melodic')) setHookTuning({ catchiness: 92, repetition: 75, simplicity: 65, emotion: 100, rhyme: 85 });
                    if (preset.includes('Call')) setHookTuning({ catchiness: 88, repetition: 85, simplicity: 90, emotion: 80, rhyme: 70 });
                    if (preset.includes('Trap')) setHookTuning({ catchiness: 90, repetition: 80, simplicity: 30, emotion: 100, rhyme: 70 });
                  }}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. EMOTION ENGINE VIEW */}
      {activeTab === 'emotion' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white text-sm">Emotionale Kurve des Songs</h4>
            <span className="text-slate-400 text-xs">Aufbau: ruhig → aggressiv → euphorisch → emotional → explosiv</span>
          </div>

          {/* Visual Curve Bar Representation */}
          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800">
            <div className="flex items-end justify-between gap-2 h-40 pt-4">
              {emotionCurve.map((pt, idx) => {
                const heightPct = Math.max(15, pt.emotionPct);
                const color =
                  heightPct >= 90
                    ? 'from-rose-600 to-pink-500'
                    : heightPct >= 70
                    ? 'from-purple-600 to-indigo-500'
                    : heightPct >= 50
                    ? 'from-cyan-600 to-blue-500'
                    : 'from-emerald-600 to-teal-500';

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="font-mono text-[10px] text-white font-bold">{pt.emotionPct}%</span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg bg-gradient-to-t ${color} shadow-sm transition-all duration-300 relative group`}
                    >
                      <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                        {pt.moodLabel}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold truncate max-w-[65px] text-center">
                      {pt.sectionTitle.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-500 block">Intro</span>
              <span className="text-emerald-400 font-bold">20% (Atmosphärisch)</span>
            </div>
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-500 block">Pre-Hook</span>
              <span className="text-cyan-400 font-bold">65% (Spannung)</span>
            </div>
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-500 block">Hook</span>
              <span className="text-purple-400 font-bold">95% (Hochenergetisch)</span>
            </div>
            <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">
              <span className="text-slate-500 block">Final Hook</span>
              <span className="text-rose-400 font-bold">100% (Höhepunkt)</span>
            </div>
          </div>
        </div>
      )}

      {/* 8. WORD & PHRASE ENGINE VIEW */}
      {activeTab === 'words' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-white text-sm">Wortfelder & Semantische Beziehungen</h4>
              <p className="text-slate-400 text-xs">Thema: <span className="text-indigo-400 font-bold">{wordChain.theme}</span></p>
            </div>
            <span className="text-[11px] text-slate-400">Klicke ein Wort an, um es in die Zwischenablage / Lyrics einzufügen</span>
          </div>

          {/* Seed Words Badges */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Assoziierte Schlüsselwörter:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {wordChain.seedWords.map((word) => (
                <button
                  key={word}
                  onClick={() => onInjectWord(word)}
                  className="px-2.5 py-1 bg-slate-900 hover:bg-indigo-600 hover:text-white text-indigo-300 border border-slate-700 hover:border-indigo-500 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                >
                  + {word}
                </button>
              ))}
            </div>
          </div>

          {/* Semantic Relations & Chains */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Semantische Verkettungen (Zusammenhängende Story statt Zufallsreime):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {wordChain.semanticChains.map((chain, i) => (
                <div
                  key={i}
                  className="p-2 bg-slate-900/80 rounded-lg border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">{chain.from}</span>
                    <span className="text-purple-400 font-mono">→</span>
                    <span className="text-slate-300 font-mono text-xs">{chain.to}</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                    {chain.relation}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 9. STORY ENGINE VIEW */}
      {activeTab === 'story' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white text-sm">Narrative Song-Dramaturgie (Story Engine)</h4>
            <span className="text-slate-400 text-xs">Klassischer Helden- & Konflikt-Bogen</span>
          </div>

          {/* Narrative Arc Steps */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { step: 'CHARACTER', desc: storyArc.character, color: 'border-blue-500 text-blue-300' },
              { step: 'GOAL', desc: storyArc.goal, color: 'border-cyan-500 text-cyan-300' },
              { step: 'CONFLICT', desc: storyArc.conflict, color: 'border-purple-500 text-purple-300' },
              { step: 'TURNING POINT', desc: storyArc.turningPoint, color: 'border-amber-500 text-amber-300' },
              { step: 'CLIMAX', desc: storyArc.climax, color: 'border-rose-500 text-rose-300' },
              { step: 'RESOLUTION', desc: storyArc.resolution, color: 'border-emerald-500 text-emerald-300' },
            ].map((item) => (
              <div key={item.step} className={`p-2.5 bg-slate-950 rounded-xl border ${item.color} flex flex-col gap-1`}>
                <span className="text-[10px] font-mono font-bold uppercase">{item.step}</span>
                <p className="text-[11px] text-slate-300 leading-tight">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Strophic Mapping Table */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2">Sektion</th>
                  <th className="pb-2">Dramaturgische Funktion</th>
                  <th className="pb-2">Wirkungsziel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                <tr>
                  <td className="py-2 font-bold text-cyan-400">Verse 1</td>
                  <td>Welt & Setting vorstellen</td>
                  <td className="text-slate-400">Atmosphäre & Identifikation etablieren</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-cyan-400">Verse 2</td>
                  <td>Problem & Widerstand aufzeigen</td>
                  <td className="text-slate-400">Konflikt eskalieren lassen</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-purple-400">Pre-Hook</td>
                  <td>Spannungsaufbau & Countdown</td>
                  <td className="text-slate-400">Hörer auf Entladung vorbereiten</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-purple-400">Hook</td>
                  <td>Zentrale Botschaft & Mantra</td>
                  <td className="text-slate-400">Maximaler Ohrwurm & Wiedererkennung</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-amber-400">Bridge</td>
                  <td>Unerwarteter Wendepunkt</td>
                  <td className="text-slate-400">Blickwinkel ändern vor dem Finale</td>
                </tr>
                <tr>
                  <td className="py-2 font-bold text-rose-400">Final Hook</td>
                  <td>Triumphale Katharsis & Auflösung</td>
                  <td className="text-slate-400">Maximale emotionale Entladung</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
