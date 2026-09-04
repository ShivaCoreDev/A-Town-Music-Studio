import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { SongSection, SongConcept } from '../../types/lyricsTypes';
import { estimateSyllables, generateFlowPattern } from '../../utils/lyricsEngineUtils';

interface LyricsEditorPanelProps {
  sections: SongSection[];
  concept: SongConcept;
  onUpdateSectionLines: (sectionId: string, newLines: string[]) => void;
  onUpdateSectionHookScore?: (sectionId: string, score: number) => void;
  onExecuteShivaCommand: (cmd: string) => void;
  isExecutingCommand: boolean;
  activeSubTab: 'RHYME' | 'FLOW' | 'SYLLABLES' | 'EMOTION' | 'STORY';
  onSelectSubTab: (tab: 'RHYME' | 'FLOW' | 'SYLLABLES' | 'EMOTION' | 'STORY') => void;
  onOpenQualityAnalyzer: () => void;
  qualityScore: number;
}

export const LyricsEditorPanel: React.FC<LyricsEditorPanelProps> = ({
  sections,
  concept,
  onUpdateSectionLines,
  onExecuteShivaCommand,
  isExecutingCommand,
  activeSubTab,
  onSelectSubTab,
  onOpenQualityAnalyzer,
  qualityScore
}) => {
  const [aiCommandInput, setAiCommandInput] = useState('');
  const [activeEditingSectionId, setActiveEditingSectionId] = useState<string | null>(null);

  const presetCommands = [
    'Mach die zweite Strophe aggressiver.',
    'Gib dem Hook mehr Ohrwurm-Potenzial.',
    'Halbiere die Silbenzahl.',
    'Mehr Binnenreime, aber verständlich bleiben.',
    'Schreib die Bridge emotionaler.'
  ];

  const handleLineChange = (sectionId: string, lineIndex: number, newValue: string) => {
    const sec = sections.find((s) => s.id === sectionId);
    if (!sec) return;
    const newLines = [...sec.lines];
    newLines[lineIndex] = newValue;
    onUpdateSectionLines(sectionId, newLines);
  };

  const handleAddLine = (sectionId: string) => {
    const sec = sections.find((s) => s.id === sectionId);
    if (!sec) return;
    const newLines = [...sec.lines, 'Neue Zeile hier eingeben...'];
    onUpdateSectionLines(sectionId, newLines);
  };

  const handleRemoveLine = (sectionId: string, lineIndex: number) => {
    const sec = sections.find((s) => s.id === sectionId);
    if (!sec) return;
    const newLines = sec.lines.filter((_, i) => i !== lineIndex);
    onUpdateSectionLines(sectionId, newLines);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden select-none">
      {/* 11. Header: AURORA SONG TEXT GENERATOR */}
      <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-black text-xs shadow-md">
            ♪
          </div>
          <div>
            <h2 className="font-black text-white text-sm tracking-wide flex items-center gap-2">
              <span>AURORA SONG TEXT GENERATOR</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                v1.0
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Metrisch optimiert für {concept.genre} ({concept.bpm} BPM) • Silbenziel: {concept.targetSyllablesPerLine} / Zeile
            </p>
          </div>
        </div>

        {/* Live Quality Analyzer Pill */}
        <button
          onClick={onOpenQualityAnalyzer}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
        >
          <span className="text-slate-400">LYRICS SCORE:</span>
          <span className="font-mono text-emerald-400 font-black">{qualityScore}/100</span>
          <Icons.ChevronRight className="w-3.5 h-3.5 text-slate-500" />
        </button>
      </div>

      {/* Main Lyrics Sections Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {sections.map((section, secIdx) => {
          const isHook = section.type.includes('HOOK');
          const isVerse = section.type.includes('VERSE');
          const isBridge = section.type.includes('BRIDGE');

          const borderColor = isHook
            ? 'border-purple-500/50 bg-purple-950/10'
            : isBridge
            ? 'border-amber-500/40 bg-amber-950/10'
            : isVerse
            ? 'border-cyan-500/30 bg-cyan-950/5'
            : 'border-slate-800 bg-slate-900/40';

          return (
            <div
              key={section.id}
              className={`rounded-2xl border ${borderColor} p-3.5 space-y-2.5 transition-all`}
            >
              {/* Section Header */}
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs text-white uppercase tracking-wider">
                    [{section.type}]
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ({section.bars} Bars • ~{section.bars * 4} Beats)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* ⭐ Hook Score Badge if Hook */}
                  {isHook && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-mono font-bold">
                      <span>⭐</span>
                      <span>{section.hookScore || 94}/100</span>
                    </div>
                  )}

                  {/* Emotion Intensity Badge */}
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {section.emotionIntensity}% Emotion
                  </span>

                  {/* Flow / Rhyme Tag */}
                  {section.rhymePattern && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                      {section.rhymePattern}
                    </span>
                  )}
                </div>
              </div>

              {/* Lines Editor */}
              <div className="space-y-1.5 font-mono text-xs">
                {section.lines.map((line, lIdx) => {
                  const syllables = estimateSyllables(line);
                  const flowNotation = generateFlowPattern(line, lIdx);
                  const isSyllableTargetMet = Math.abs(syllables - concept.targetSyllablesPerLine) <= 2;

                  return (
                    <div
                      key={lIdx}
                      className="flex items-center gap-2 group p-1 rounded-lg hover:bg-slate-900/80 transition-colors"
                    >
                      {/* Bar index */}
                      <span className="text-[10px] text-slate-600 w-5 text-right shrink-0">
                        {(lIdx + 1).toString().padStart(2, '0')}
                      </span>

                      {/* Line input */}
                      <input
                        type="text"
                        value={line}
                        onChange={(e) => handleLineChange(section.id, lIdx, e.target.value)}
                        className="flex-1 bg-transparent text-slate-100 font-sans text-xs focus:outline-none focus:bg-slate-900 focus:px-2 rounded py-0.5"
                      />

                      {/* Sub-tab interactive overlays */}
                      {activeSubTab === 'FLOW' && (
                        <span className="text-[10px] font-mono text-cyan-400/80 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-900/50 hidden md:inline shrink-0">
                          {flowNotation}
                        </span>
                      )}

                      {/* Syllable Counter Badge */}
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                          isSyllableTargetMet
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60'
                            : 'bg-amber-950/60 text-amber-400 border border-amber-800/60'
                        }`}
                        title={`${syllables} Silben (Ziel: ${concept.targetSyllablesPerLine})`}
                      >
                        {syllables} sil
                      </span>

                      {/* Delete Line Button */}
                      <button
                        onClick={() => handleRemoveLine(section.id, lIdx)}
                        className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1 cursor-pointer transition-opacity"
                        title="Zeile entfernen"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Add Line Action */}
              <div className="pt-1 flex justify-end">
                <button
                  onClick={() => handleAddLine(section.id)}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Icons.Plus className="w-3 h-3" />
                  <span>Zeile hinzufügen</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sub-Tabs: RHYME | FLOW | SYLLABLES | EMOTION | STORY */}
      <div className="grid grid-cols-5 border-t border-slate-800 bg-slate-900 text-[11px] font-bold text-center">
        {(['RHYME', 'FLOW', 'SYLLABLES', 'EMOTION', 'STORY'] as const).map((tab) => {
          const isActive = activeSubTab === tab;
          return (
            <button
              key={tab}
              onClick={() => onSelectSubTab(tab)}
              className={`py-2 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-indigo-500 text-white bg-slate-950'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-950/40'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* AI COMMAND Bar (Exact section 11 format) */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono font-bold text-indigo-400 uppercase shrink-0">
            AI COMMAND:
          </span>
          <input
            type="text"
            value={aiCommandInput}
            onChange={(e) => setAiCommandInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && aiCommandInput.trim()) {
                onExecuteShivaCommand(aiCommandInput);
                setAiCommandInput('');
              }
            }}
            placeholder="z. B. 'Mach die zweite Strophe aggressiver' oder 'Gib dem Hook mehr Ohrwurm-Potenzial'"
            className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => {
              if (aiCommandInput.trim()) {
                onExecuteShivaCommand(aiCommandInput);
                setAiCommandInput('');
              }
            }}
            disabled={isExecutingCommand}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            {isExecutingCommand ? 'Verarbeite...' : 'Ausführen'}
          </button>
        </div>

        {/* Preset ShivaCore Commands Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scrollbar text-[11px]">
          <span className="text-slate-500 text-[10px] shrink-0">ShivaCore Schnellbefehle:</span>
          {presetCommands.map((cmd) => (
            <button
              key={cmd}
              onClick={() => onExecuteShivaCommand(cmd)}
              disabled={isExecutingCommand}
              className="px-2.5 py-0.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-lg whitespace-nowrap cursor-pointer transition-colors text-[11px]"
            >
              „{cmd}“
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
