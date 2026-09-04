import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { MusicSpecificationObject, MusicGraph } from '../../types/toolchainTypes';

interface WorkflowStage {
  step: number;
  name: string;
  category: string;
  output: string;
  completed: boolean;
  active: boolean;
}

export const MusicAgentPlannerSection: React.FC = () => {
  const [userPrompt, setUserPrompt] = useState(
    'Erstelle einen düsteren Cyberpunk-Track für einen Shivamon-Bosskampf, 145 BPM, 3 Minuten, dynamische Intensität und einen orchestralen Übergang in der zweiten Hälfte.'
  );
  const [isDecomposing, setIsDecomposing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number>(15);

  // 15-Stage Workflow Definition
  const WORKFLOW_STAGES: WorkflowStage[] = [
    { step: 1, name: 'Intent Recognition', category: 'Agent', output: 'Identifiziert: Cyberpunk Shivamon Boss Soundtrack mit orchestralem Übergang', completed: completedSteps >= 1, active: completedSteps === 0 },
    { step: 2, name: 'Music Specification (MSO)', category: 'Spec', output: 'BPM: 145, Key: F# Minor, Energy: 0.92, Duration: 180s', completed: completedSteps >= 2, active: completedSteps === 1 },
    { step: 3, name: 'Genre Specification', category: 'Creative', output: 'Genre: Cyberpunk / Subgenre: Industrial Trap / Mood: dark, aggressive, futuristic', completed: completedSteps >= 3, active: completedSteps === 2 },
    { step: 4, name: 'Song Structure', category: 'Creative', output: 'Intro (8 Bars) → Verse (16) → Hook (16) → Orchestral Shift (8) → Boss Drop (16) → Outro (8)', completed: completedSteps >= 4, active: completedSteps === 3 },
    { step: 5, name: 'Composition', category: 'Creative', output: 'Melodielinien generiert in F# Phrygian / Chords: F#m - Dmaj7 - C#7 - Bm', completed: completedSteps >= 5, active: completedSteps === 4 },
    { step: 6, name: 'Instrumentation', category: 'Audio', output: 'Analog Synthesizer, 808 Sub, Industrial Drums, Cinematic Strings & Brass', completed: completedSteps >= 6, active: completedSteps === 5 },
    { step: 7, name: 'Beat & Drum Design', category: 'Audio', output: 'BeatDNA: 145 BPM Trap Pattern mit syncopierten Hi-Hat Rolls & Distortion Kick', completed: completedSteps >= 7, active: completedSteps === 6 },
    { step: 8, name: 'Arrangement', category: 'Production', output: 'Arrangement Timeline belegt: 4 Multitracks synchronisiert auf 72 Takte', completed: completedSteps >= 8, active: completedSteps === 7 },
    { step: 9, name: 'Generation (Engine)', category: 'Production', output: 'Neuronale Inferenz über ShivaCore Audio Engine abgeschlossen', completed: completedSteps >= 9, active: completedSteps === 8 },
    { step: 10, name: 'Vocals (Optional)', category: 'Creative', output: 'Vocals deaktiviert für Instrumental Bosskampf (Instrumental Mode aktiv)', completed: completedSteps >= 10, active: completedSteps === 9 },
    { step: 11, name: 'Stem Separation', category: 'Audio', output: 'Demucs 8-Kanal Stems generiert (Drums, Bass, Synth, Strings, FX)', completed: completedSteps >= 11, active: completedSteps === 10 },
    { step: 12, name: 'Mix AI', category: 'Production', output: 'Kick/Bass Frequenzkonflikte bei 60 Hz isoliert, Stereo-Width auf Strings gesetzt', completed: completedSteps >= 12, active: completedSteps === 11 },
    { step: 13, name: 'Master AI', category: 'Production', output: '-9.0 LUFS Club/Gaming Master mit True-Peak Limiter (-0.2 dBTP)', completed: completedSteps >= 13, active: completedSteps === 12 },
    { step: 14, name: 'Game Integration', category: 'Experience', output: 'Shivamon 7-Layer Adaptive Music State Machine verknüpft (State: BOSS_BATTLE)', completed: completedSteps >= 14, active: completedSteps === 13 },
    { step: 15, name: 'Asset Registration', category: 'Blockchain', output: 'ATC-MUSIC-1.0 Asset erstellt & SHA-256 Hash im Provenance Ledger versiegelt', completed: completedSteps >= 15, active: completedSteps === 14 }
  ];

  // Standardized Music Specification Object
  const [mso, setMso] = useState<MusicSpecificationObject>({
    genre: 'cyberpunk',
    subgenre: 'industrial_trap',
    bpm: 145,
    key: 'F#',
    scale: 'minor',
    duration: 180,
    energy: 0.92,
    mood: ['dark', 'aggressive', 'futuristic'],
    instruments: ['808', 'industrial_drums', 'analog_synth', 'strings'],
    vocals: false,
    game_context: 'boss_battle'
  });

  // Music Graph Representation
  const [musicGraph, setMusicGraph] = useState<MusicGraph>({
    songTitle: 'Cyberpunk Boss Battle (Phase 1)',
    sections: [
      { id: 'sec-1', name: 'Intro', startBar: 1, bars: 8, energyLevel: 0.4 },
      { id: 'sec-2', name: 'Verse', startBar: 9, bars: 16, energyLevel: 0.65 },
      { id: 'sec-3', name: 'Chorus', startBar: 25, bars: 16, energyLevel: 0.92 },
      { id: 'sec-4', name: 'Bridge', startBar: 41, bars: 8, energyLevel: 0.5 },
      { id: 'sec-5', name: 'Drop', startBar: 49, bars: 16, energyLevel: 0.98 },
      { id: 'sec-6', name: 'Outro', startBar: 65, bars: 8, energyLevel: 0.3 }
    ],
    tracks: [
      { trackName: 'Drums (808 + Trap)', role: 'Drums', midiNotesCount: 384, hasAudio: true, stemIsolated: true, automationActive: true },
      { trackName: 'Industrial Acid Bass', role: 'Bass', midiNotesCount: 192, hasAudio: true, stemIsolated: true, automationActive: true },
      { trackName: 'Cyber Synth Lead', role: 'Synth', midiNotesCount: 256, hasAudio: true, stemIsolated: true, automationActive: false },
      { trackName: 'Orchestral Strings & Brass', role: 'Strings', midiNotesCount: 144, hasAudio: true, stemIsolated: true, automationActive: true }
    ],
    midiTracksCount: 4,
    stemsCount: 8,
    automationsCount: 12
  });

  const handleDecomposePrompt = () => {
    setIsDecomposing(true);
    setCompletedSteps(0);

    let current = 0;
    const interval = setInterval(() => {
      current++;
      setCompletedSteps(current);
      if (current >= 15) {
        clearInterval(interval);
        setIsDecomposing(false);
      }
    }, 180);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 2
              </span>
              <span className="text-xs text-gray-400 font-mono">Intent → Specification → Graph</span>
            </div>
            <h3 className="text-xl font-black text-white">ShivaCore Music AI Agent (Autonomous Decomposition)</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Der Nutzer muss die einzelnen Engines nicht kennen. Der Agent nimmt natürliche Sprache entgegen, zerlegt sie in 15 automatisierte Produktionsschritte, erzeugt das MSO-Objekt und baut den interaktiven Music Graph.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDecomposePrompt}
              disabled={isDecomposing}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Icons.Sparkles className="w-4 h-4" />
              <span>{isDecomposing ? 'Zerlege Intent...' : 'Agenten ausführen'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Prompt Input Box */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-700 uppercase tracking-wide">
            Natürlicher Nutzer-Befehl (Freitext-Intent)
          </label>
          <span className="text-[10px] text-gray-400 font-mono">ShivaCore Natural Language Parsing</span>
        </div>

        <div className="relative">
          <textarea
            value={userPrompt}
            onChange={(e) => setUserPrompt(e.target.value)}
            rows={3}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-medium text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
            placeholder="Beschreibe deinen gewünschten Song in natürlicher Sprache..."
          />
        </div>

        {/* Quick Example Prompt Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <span className="text-[10px] font-bold text-gray-400 self-center">Beispiele:</span>
          {[
            'Cyberpunk-Bosskampf, 145 BPM, 3 Min, orchestraler Übergang',
            'Melodischer German Trap Beat, 140 BPM, tiefe 808, melancholische Rhodes',
            'Lo-Fi Anime Chillhop, 85 BPM, Kaminfeuer-Atmosphäre, Tape Hiss',
            'Dark Techno Festival Drop, 132 BPM, Industrial Kick, Riser'
          ].map((pill, idx) => (
            <button
              key={idx}
              onClick={() => setUserPrompt(pill)}
              className="text-[11px] px-3 py-1 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 border border-gray-200 rounded-xl transition-all cursor-pointer font-medium"
            >
              {pill}
            </button>
          ))}
        </div>
      </div>

      {/* 15-Stage Workflow Progress */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
              15-Stufen Autonome Pipeline ({completedSteps}/15 Abgeschlossen)
            </h4>
            <p className="text-xs text-gray-500">
              Vom Intent über Komposition und Stem-Separation bis zur A-TownChain
            </p>
          </div>
          <div className="w-32 bg-gray-100 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${(completedSteps / 15) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {WORKFLOW_STAGES.map((stage) => (
            <div
              key={stage.step}
              className={`p-3 rounded-2xl border transition-all text-xs space-y-1.5 ${
                stage.completed
                  ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
                  : stage.active
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-950 shadow-sm animate-pulse'
                  : 'bg-gray-50/60 border-gray-200 text-gray-400 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/70">
                  {stage.step}. {stage.category}
                </span>
                {stage.completed ? (
                  <span className="text-emerald-600 font-bold text-[10px] flex items-center gap-1">
                    <Icons.CheckCircle className="w-3.5 h-3.5" /> Erledigt
                  </span>
                ) : (
                  <span className="text-gray-400 text-[10px]">Warteschlange</span>
                )}
              </div>

              <div className="font-bold text-[11px] text-gray-900">{stage.name}</div>
              <div className="text-[10px] text-gray-600 leading-tight truncate">{stage.output}</div>
            </div>
          ))}
        </div>
      </div>

      {/* MSO & Music Graph Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 3: Music Specification Object (MSO) */}
        <div className="p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
              <h4 className="text-sm font-bold text-white">Music Specification Object (MSO)</h4>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-indigo-900/60 text-indigo-300 rounded-md border border-indigo-700">
              Standard JSON
            </span>
          </div>

          <p className="text-xs text-slate-400">
            ShivaCore trennt Prompt-Sprache und Produktionsparameter voneinander.
          </p>

          <pre className="p-4 bg-slate-900/90 rounded-2xl font-mono text-[11px] text-emerald-300 border border-slate-800 overflow-x-auto leading-relaxed">
            {JSON.stringify(mso, null, 2)}
          </pre>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-500 font-mono">BPM</div>
              <div className="text-sm font-bold text-white">{mso.bpm}</div>
            </div>
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-500 font-mono">KEY / SCALE</div>
              <div className="text-sm font-bold text-indigo-300">{mso.key} {mso.scale}</div>
            </div>
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-500 font-mono">ENERGY</div>
              <div className="text-sm font-bold text-amber-300">{Math.round(mso.energy * 100)}%</div>
            </div>
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-center">
              <div className="text-[10px] text-slate-500 font-mono">CONTEXT</div>
              <div className="text-xs font-bold text-pink-300 truncate">{mso.game_context}</div>
            </div>
          </div>
        </div>

        {/* Section 4: Music Graph */}
        <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h4 className="text-sm font-bold text-gray-900">Music Graph Model</h4>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md font-bold">
              Hierarchisches Modell
            </span>
          </div>

          <p className="text-xs text-gray-500">
            ShivaCore erzeugt nicht nur ein Audio-File, sondern ein vollständig editierbares Produktionsmodell.
          </p>

          {/* Sections Tree */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
              Sections Timeline (72 Bars):
            </div>
            <div className="flex gap-1 overflow-x-auto pb-1">
              {musicGraph.sections.map((sec) => (
                <div
                  key={sec.id}
                  className="p-2.5 rounded-xl border bg-gray-50 border-gray-200 min-w-[75px] text-center shrink-0"
                >
                  <div className="text-[11px] font-black text-gray-900">{sec.name}</div>
                  <div className="text-[9px] text-gray-500 font-mono">{sec.bars} Takte</div>
                  <div className="w-full bg-gray-200 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{ width: `${sec.energyLevel * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tracks Tree */}
          <div className="space-y-2 pt-2">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
              Tracks & Stems Graph:
            </div>
            <div className="space-y-1.5">
              {musicGraph.tracks.map((track, i) => (
                <div key={i} className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-gray-900">{track.trackName}</div>
                    <div className="text-[10px] text-gray-500 font-mono">
                      Role: {track.role} · {track.midiNotesCount} MIDI Events
                    </div>
                  </div>
                  <div className="flex gap-1.5 text-[9px] font-mono">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md font-bold">Audio Ready</span>
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md font-bold">Stem #0{i+1}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
