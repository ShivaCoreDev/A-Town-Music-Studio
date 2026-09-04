import React, { useState } from 'react';
import { Icons } from '../../../constants';
import {
  SongConcept,
  SongSection,
  PipelineStage,
  LyricsQualityMetrics
} from '../../types/lyricsTypes';
import {
  getDefaultSongSections,
  analyzeLyricsQuality,
  PREDEFINED_WORD_CHAINS
} from '../../utils/lyricsEngineUtils';
import { SongConceptDrawer } from './SongConceptDrawer';
import { LyricsEditorPanel } from './LyricsEditorPanel';
import { RhymeFlowEngineTab } from './RhymeFlowEngineTab';
import { HookEmotionStoryTab } from './HookEmotionStoryTab';
import { LyricsQualityAnalyzerModal } from './LyricsQualityAnalyzerModal';
import { LyricsExportModal } from './LyricsExportModal';

interface AuroraSongTextGeneratorProps {
  onApplyLyricsToStudio?: (lyricsText: string) => void;
  onSendToDaw?: (lyricsText: string) => void;
  onSendToVocalAi?: (lyricsText: string) => void;
  onRegisterAtc?: () => void;
}

export const AuroraSongTextGenerator: React.FC<AuroraSongTextGeneratorProps> = ({
  onApplyLyricsToStudio,
  onSendToDaw,
  onSendToVocalAi,
  onRegisterAtc
}) => {
  // 2. Song-Konzept State
  const [concept, setConcept] = useState<SongConcept>({
    theme: 'Zukunft',
    storyType: 'linear',
    genre: 'Rap',
    subgenre: 'Trap',
    language: 'Deutsch',
    perspective: 'Ich',
    mood: 'dunkel & energetisch',
    energy: 85,
    hardness: 80,
    wordLevel: 'komplex',
    rhymeDensity: 'extrem',
    slang: 'leicht',
    explicit: 'clean',
    bpm: 145,
    timeSignature: '4/4',
    targetSyllablesPerLine: 11
  });

  // Sections State
  const [sections, setSections] = useState<SongSection[]>(getDefaultSongSections());

  // Pipeline Execution State (1. Song-Text-Pipeline)
  const [activePipelineStage, setActivePipelineStage] = useState<PipelineStage>('final_text');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExecutingCommand, setIsExecutingCommand] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);

  // Sub-Tab State: 'RHYME' | 'FLOW' | 'SYLLABLES' | 'EMOTION' | 'STORY'
  const [activeSubTab, setActiveSubTab] = useState<'RHYME' | 'FLOW' | 'SYLLABLES' | 'EMOTION' | 'STORY'>('FLOW');

  // Modals
  const [isConceptDrawerOpen, setIsConceptDrawerOpen] = useState(true);
  const [isQualityModalOpen, setIsQualityModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Analyze quality metrics
  const qualityMetrics: LyricsQualityMetrics = analyzeLyricsQuality(sections, concept);

  // 1. Pipeline Stages Definition
  const pipelineStages: { id: PipelineStage; label: string }[] = [
    { id: 'prompt', label: 'User Prompt' },
    { id: 'shivacore_parser', label: 'ShivaCore Parser' },
    { id: 'concept_engine', label: 'Concept Engine' },
    { id: 'story_engine', label: 'Theme & Story' },
    { id: 'structure_engine', label: 'Structure Engine' },
    { id: 'verse_gen', label: 'Verse Gen' },
    { id: 'hook_gen', label: 'Hook Gen' },
    { id: 'rhyme_flow', label: 'Rhyme & Flow' },
    { id: 'meter_analysis', label: 'Meter Analysis' },
    { id: 'emotion_opt', label: 'Emotion Opt' },
    { id: 'validator', label: 'Validator' },
    { id: 'final_text', label: 'Final Text' },
  ];

  // 3. Preset Structure switcher
  const handleApplyPresetStructure = (preset: 'standard' | 'pop_hook_first' | 'rap_custom') => {
    if (preset === 'pop_hook_first') {
      const hookSec = sections.find((s) => s.type === 'HOOK');
      const introSec = sections.find((s) => s.type === 'INTRO');
      const verseSec = sections.find((s) => s.type === 'VERSE 1');
      const outroSec = sections.find((s) => s.type === 'OUTRO');
      if (hookSec && introSec && verseSec && outroSec) {
        setSections([introSec, hookSec, verseSec, hookSec, outroSec]);
      }
    } else if (preset === 'rap_custom') {
      setSections(getDefaultSongSections().map((s) => ({
        ...s,
        title: `[${s.type} ${s.bars} Bars]`
      })));
    } else {
      setSections(getDefaultSongSections());
    }
  };

  // Full Song Generation Flow
  const handleGenerateFullSong = async () => {
    setIsGenerating(true);
    const stagesToSimulate: PipelineStage[] = [
      'shivacore_parser',
      'concept_engine',
      'story_engine',
      'verse_gen',
      'hook_gen',
      'rhyme_flow',
      'meter_analysis',
      'validator',
      'final_text'
    ];

    for (const st of stagesToSimulate) {
      setActivePipelineStage(st);
      await new Promise((r) => setTimeout(r, 120));
    }

    setSections(getDefaultSongSections());
    setIsGenerating(false);
  };

  // 10. AI Rewrite Execution
  const handleApplyRewrite = async (transformType: string) => {
    setIsRewriting(true);
    await new Promise((r) => setTimeout(r, 400));

    if (transformType.includes('härter') || transformType.includes('aggressiver')) {
      setSections((prev) =>
        prev.map((sec) =>
          sec.type === 'VERSE 2' || sec.type === 'VERSE 1'
            ? {
                ...sec,
                emotionIntensity: 90,
                lines: sec.lines.map((l) => `${l.replace(/[.!?]/g, '')} – keine Gnade, purer Druck!`)
              }
            : sec
        )
      );
    } else if (transformType.includes('emotionaler') || transformType.includes('Bridge')) {
      setSections((prev) =>
        prev.map((sec) =>
          sec.type === 'BRIDGE'
            ? {
                ...sec,
                emotionIntensity: 95,
                lines: [
                  'Tränen fallen leise auf das kalte Metall,',
                  'Jeder Herzschlag ein verhallter Aufprall.',
                  'Doch in der tiefsten Finsternis der Nacht,',
                  'Wird eine neue Hoffnung entfacht.'
                ]
              }
            : sec
        )
      );
    } else if (transformType.includes('Ohrwurm') || transformType.includes('Hook')) {
      setSections((prev) =>
        prev.map((sec) =>
          sec.type.includes('HOOK')
            ? {
                ...sec,
                hookScore: 99,
                lines: [
                  'Neon Horizons – wir fallen nie!',
                  'Das ist unsere digitale Symphonie!',
                  'Neon Horizons – für alle Zeit!',
                  'Weil dieser Klang uns heute befreit!'
                ]
              }
            : sec
        )
      );
    } else if (transformType.includes('Silbenzahl') || transformType.includes('weniger Silben')) {
      setConcept((prev) => ({ ...prev, targetSyllablesPerLine: Math.max(6, Math.floor(prev.targetSyllablesPerLine / 2)) }));
    } else if (transformType.includes('Binnenreime')) {
      setSections((prev) =>
        prev.map((sec) => ({
          ...sec,
          rhymePattern: 'MULTI-RHYME / INTERNAL',
          lines: sec.lines.map((l) => l.includes(' ') ? l.replace(' ', ' Schlag auf Schlag ') : l)
        }))
      );
    }

    setIsRewriting(false);
  };

  // 11. ShivaCore Command Execution
  const handleExecuteShivaCommand = async (cmd: string) => {
    setIsExecutingCommand(true);
    await new Promise((r) => setTimeout(r, 450));

    const p = cmd.toLowerCase();
    if (p.includes('zweite strophe') || p.includes('aggressiver')) {
      await handleApplyRewrite('→ härter');
    } else if (p.includes('hook') || p.includes('ohrwurm')) {
      await handleApplyRewrite('→ melodischer');
    } else if (p.includes('silbenzahl') || p.includes('halbiere')) {
      await handleApplyRewrite('→ weniger Silben');
    } else if (p.includes('binnenreime') || p.includes('reime')) {
      await handleApplyRewrite('→ mehr Binnenreime');
    } else if (p.includes('bridge') || p.includes('emotionaler')) {
      await handleApplyRewrite('→ emotionaler');
    } else {
      await handleApplyRewrite('→ moderner');
    }

    setIsExecutingCommand(false);
  };

  // Inject semantic word into active section
  const handleInjectWord = (word: string) => {
    setSections((prev) => {
      const copy = [...prev];
      const targetSec = copy[1] || copy[0];
      if (targetSec) {
        targetSec.lines = [...targetSec.lines, `[Keyword: ${word}] Neuer Vers mit ${word}...`];
      }
      return copy;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] min-h-[720px] bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden animate-in fade-in duration-300 select-none">
      {/* 1. TOP PIPELINE VISUALIZER (Exact section 1 flow) */}
      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3 overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="w-5 h-5 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-mono text-[10px] font-bold">
            1
          </div>
          <span className="font-mono text-xs text-white font-bold whitespace-nowrap">
            Song-Text-Pipeline:
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto text-[10px] font-mono shrink-0">
          {pipelineStages.map((stage, idx) => {
            const isActive = activePipelineStage === stage.id;
            return (
              <React.Fragment key={stage.id}>
                <span
                  className={`px-2 py-0.5 rounded-lg whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold shadow-xs'
                      : 'bg-slate-950 text-slate-400 border border-slate-800'
                  }`}
                >
                  {stage.label}
                </span>
                {idx < pipelineStages.length - 1 && (
                  <span className="text-slate-600 text-[10px]">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsConceptDrawerOpen(!isConceptDrawerOpen)}
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
              isConceptDrawerOpen
                ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            <Icons.Sliders className="w-3.5 h-3.5" />
            <span>2. Konzept</span>
          </button>

          <button
            onClick={() => setIsQualityModalOpen(true)}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5"
          >
            <Icons.Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>12. Analyzer</span>
          </button>

          <button
            onClick={() => setIsExportModalOpen(true)}
            className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Icons.Download className="w-3.5 h-3.5" />
            <span>13. Export</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE: CONCEPT DRAWER (TOP/COLLAPSIBLE) & SPLIT PANE */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Collapsible 2. Song-Konzept & 3. Structure Drawer */}
        {isConceptDrawerOpen && (
          <div className="p-3 bg-slate-950 border-b border-slate-800 overflow-y-auto max-h-56 custom-scrollbar shrink-0">
            <SongConceptDrawer
              concept={concept}
              onUpdateConcept={(partial) => setConcept((prev) => ({ ...prev, ...partial }))}
              onApplyPresetStructure={handleApplyPresetStructure}
              onGenerateFullSong={handleGenerateFullSong}
              isGenerating={isGenerating}
            />
          </div>
        )}

        {/* Center & Sub-Engine Viewports */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Left: 11. Lyrics Editor Panel */}
          <div className="flex-1 flex min-w-0 p-3 overflow-hidden">
            <LyricsEditorPanel
              sections={sections}
              concept={concept}
              onUpdateSectionLines={(secId, newLines) => {
                setSections((prev) =>
                  prev.map((s) => (s.id === secId ? { ...s, lines: newLines } : s))
                );
              }}
              onExecuteShivaCommand={handleExecuteShivaCommand}
              isExecutingCommand={isExecutingCommand}
              activeSubTab={activeSubTab}
              onSelectSubTab={setActiveSubTab}
              onOpenQualityAnalyzer={() => setIsQualityModalOpen(true)}
              qualityScore={qualityMetrics.totalLyricsScore}
            />
          </div>

          {/* Right: Dedicated Sub-Engines based on activeSubTab */}
          <div className="w-96 border-l border-slate-800 p-3 flex flex-col gap-3 overflow-y-auto custom-scrollbar bg-slate-950/60 shrink-0 hidden lg:flex">
            {activeSubTab === 'FLOW' || activeSubTab === 'RHYME' ? (
              <RhymeFlowEngineTab sections={sections} concept={concept} />
            ) : (
              <HookEmotionStoryTab
                sections={sections}
                concept={concept}
                onInjectWord={handleInjectWord}
                onUpdateHookScore={(score) => {
                  setSections((prev) =>
                    prev.map((s) => (s.type.includes('HOOK') ? { ...s, hookScore: score } : s))
                  );
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* MODALS */}
      <LyricsQualityAnalyzerModal
        isOpen={isQualityModalOpen}
        onClose={() => setIsQualityModalOpen(false)}
        metrics={qualityMetrics}
        onApplyRewrite={handleApplyRewrite}
        isRewriting={isRewriting}
      />

      <LyricsExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        sections={sections}
        concept={concept}
        onSendToDaw={onSendToDaw}
        onSendToVocalAi={onSendToVocalAi}
        onRegisterAtc={onRegisterAtc}
      />
    </div>
  );
};
