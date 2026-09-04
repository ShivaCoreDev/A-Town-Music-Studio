import React from 'react';
import { Icons } from '../../../constants';
import { LyricsQualityMetrics, SongSection } from '../../types/lyricsTypes';

interface LyricsQualityAnalyzerModalProps {
  isOpen: boolean;
  onClose: () => void;
  metrics: LyricsQualityMetrics;
  onApplyRewrite: (transformType: string) => void;
  isRewriting: boolean;
}

export const LyricsQualityAnalyzerModal: React.FC<LyricsQualityAnalyzerModalProps> = ({
  isOpen,
  onClose,
  metrics,
  onApplyRewrite,
  isRewriting
}) => {
  if (!isOpen) return null;

  const rewriteOptions = [
    { label: '→ härter', desc: 'Mehr Druck & aggressive Attitüde' },
    { label: '→ emotionaler', desc: 'Tiefere Gefühle & berührende Metaphern' },
    { label: '→ poetischer', desc: 'Anspruchsvolle Bildsprache & Wortmalerei' },
    { label: '→ moderner', desc: 'Zeitgenössischer Slang & urbane Ästhetik' },
    { label: '→ einfacher', desc: 'Maximale Verständlichkeit & Zugänglichkeit' },
    { label: '→ komplexer', desc: 'Dichtere Reimketten & gehobene Semantik' },
    { label: '→ mehr Reime', desc: 'Reimdichte auf Maximum erhöhen' },
    { label: '→ weniger Reime', desc: 'Natürlichere Prosa & Spoken-Word Fluss' },
    { label: '→ mehr Binnenreime', desc: 'Klangmalerei im Zeileninneren verdichten' },
    { label: '→ mehr Silben', desc: 'Doubletime & schnelle Silbenkaskaden' },
    { label: '→ weniger Silben', desc: 'Entspannter, minimalistischer Flow' },
    { label: '→ aggressiver Flow', desc: 'Staccato & harte Akzentsetzungen' },
    { label: '→ schneller Flow', desc: 'Höheres Tempo & Triolen-Kadenz' },
    { label: '→ melodischer', desc: 'Sing-Along Eignung & offene Vokale' },
    { label: '→ radiofreundlicher', desc: 'Clean, universell & extrem eingängig' },
  ];

  const scoreBarsCount = Math.round(metrics.totalLyricsScore / 10);
  const totalScoreBarString = '█'.repeat(scoreBarsCount) + '░'.repeat(10 - scoreBarsCount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm">
              12
            </div>
            <div>
              <h3 className="text-base font-black text-white">Lyrics Quality Analyzer & AI Rewrite</h3>
              <p className="text-xs text-slate-400">Automatische Qualitätsbewertung & semantische Transformationen</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-xs select-none">
          {/* 12. Top Overall Score Box */}
          <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-slate-400 uppercase tracking-widest font-mono text-[11px] block">
                Gesamtbewertung
              </span>
              <h2 className="text-2xl font-black text-white mt-0.5">
                LYRICS SCORE: <span className="text-emerald-400 font-mono">{metrics.totalLyricsScore}/100</span>
              </h2>
              <p className="font-mono text-indigo-400 text-sm mt-1 tracking-widest">
                {totalScoreBarString}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase">Reim-Präzision</span>
                <p className="font-mono text-purple-400 font-bold text-sm">{metrics.rhymeQuality}%</p>
              </div>
              <div className="px-4 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase">Metrik-Treue</span>
                <p className="font-mono text-cyan-400 font-bold text-sm">{metrics.syllableAccuracy}%</p>
              </div>
              <div className="px-4 py-2 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <span className="text-[10px] text-slate-500 uppercase">Hook Catchiness</span>
                <p className="font-mono text-rose-400 font-bold text-sm">{metrics.hookCatchiness}%</p>
              </div>
            </div>
          </div>

          {/* Sub-Metrics Detailed Breakdown (9 Metrics) */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider text-slate-400">
              Detail-Metriken (Aurora Analyzer Engine):
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { label: 'Rhyme Quality', val: metrics.rhymeQuality, color: 'bg-indigo-500' },
                { label: 'Flow Compatibility', val: metrics.flowCompatibility, color: 'bg-cyan-500' },
                { label: 'Syllable Accuracy', val: metrics.syllableAccuracy, color: 'bg-emerald-500' },
                { label: 'Story Coherence', val: metrics.storyCoherence, color: 'bg-blue-500' },
                { label: 'Vocabulary Diversity', val: metrics.vocabularyDiversity, color: 'bg-purple-500' },
                { label: 'Emotional Impact', val: metrics.emotionalImpact, color: 'bg-rose-500' },
                { label: 'Hook Catchiness', val: metrics.hookCatchiness, color: 'bg-amber-500' },
                { label: 'Repetition Balance', val: metrics.repetition, color: 'bg-teal-500' },
                { label: 'Originality & Spark', val: metrics.originality, color: 'bg-violet-500' },
              ].map((m) => (
                <div key={m.label} className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center text-slate-300">
                    <span className="font-semibold">{m.label}</span>
                    <span className="font-mono font-bold text-white">{m.val}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${m.val}%` }}
                      className={`h-full rounded-full ${m.color} transition-all duration-500`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 10. AI REWRITE SECTION */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-white text-sm">10. AI Rewrite Transformationen</h4>
                <p className="text-slate-400 text-xs">Transformiere deinen gesamten Songtext mit einem Klick</p>
              </div>
              {isRewriting && (
                <span className="text-xs font-mono text-indigo-400 animate-pulse">
                  Schreibe Text um...
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {rewriteOptions.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => onApplyRewrite(opt.label)}
                  disabled={isRewriting}
                  className="p-2.5 bg-slate-900 hover:bg-indigo-600/20 hover:border-indigo-500 text-left rounded-xl border border-slate-800 transition-all cursor-pointer group disabled:opacity-50"
                >
                  <span className="font-bold text-indigo-300 group-hover:text-white block">
                    {opt.label}
                  </span>
                  <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">
                    {opt.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold cursor-pointer transition-colors"
          >
            Fertig
          </button>
        </div>
      </div>
    </div>
  );
};
