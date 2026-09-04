import React, { useState } from 'react';
import { Icons } from '../../../constants';
import {
  MusicEngineProfile,
  PipelineStep,
  PipelineStepId,
  BeatPatternData,
  VocalAiSettings,
  AtcAssetPackage
} from '../../types/toolchainTypes';
import { generateEpicIntroMidi, downloadMidiFile } from '../../utils/midiUtils';
import { createAtcMusicPackage, downloadAtcAssetManifest } from '../../utils/atcBlockchainUtils';

import { AudioRestoreSection } from '../aurora/AudioRestoreSection';
import { StemEngineSection } from '../aurora/StemEngineSection';
import { SoundDesignSection } from '../aurora/SoundDesignSection';
import { GameMusicEngineSection } from '../aurora/GameMusicEngineSection';
import { MusicVideoAiSection } from '../aurora/MusicVideoAiSection';
import { ModelRouterSection } from '../aurora/ModelRouterSection';
import { AurMusicProjectSection } from '../aurora/AurMusicProjectSection';
import { MusicAgentApiSection } from '../aurora/MusicAgentApiSection';
import { AuroraMasterArchitectureView } from '../aurora/AuroraMasterArchitectureView';
import { MusicAgentPlannerSection } from '../aurora/MusicAgentPlannerSection';
import { RightsAndProvenanceSection } from '../aurora/RightsAndProvenanceSection';
import { PluginArchitectureSection } from '../aurora/PluginArchitectureSection';
import { ExportEngineSection } from '../aurora/ExportEngineSection';
import { LiveAiPerformanceSection } from '../aurora/LiveAiPerformanceSection';
import { AuroraModuleMapSection } from '../aurora/AuroraModuleMapSection';

const ENGINES_CATALOG: MusicEngineProfile[] = [
  {
    id: 'suno',
    name: 'Suno AI',
    provider: 'Suno Inc.',
    architecture: 'Diffusion + Autoregressive Transformer',
    sampleRate: '44.1 kHz / 24-bit',
    maxLength: '4 min (Extendable)',
    strengths: 'Volle Songstruktur, eingängige Pop/Rock/Rap Hooks, natürliche Vocals',
    latency: 'Studio HQ',
    isLocalAvailable: false,
    status: 'online'
  },
  {
    id: 'udio',
    name: 'Udio Music',
    provider: 'Udio Systems',
    architecture: 'High-Fidelity Audio Inpainting Diffusion',
    sampleRate: '48.0 kHz / 24-bit',
    maxLength: '5 min (Sections)',
    strengths: 'Komplexe Harmonien, Jazz/Soul Vibe, ultra-klare Vokal-Dynamik',
    latency: 'Deep Compute',
    isLocalAvailable: false,
    status: 'online'
  },
  {
    id: 'musicgen',
    name: 'MusicGen',
    provider: 'Meta AudioCraft',
    architecture: 'EnCodec + Autoregressive LM',
    sampleRate: '32.0 kHz stereo',
    maxLength: '3 min',
    strengths: 'Melodische Konsistenz, präzise Text-Konditionierung, Open-Weights',
    latency: 'Real-time',
    isLocalAvailable: true,
    status: 'ready'
  },
  {
    id: 'stable_audio',
    name: 'Stable Audio',
    provider: 'Stability AI',
    architecture: 'Latent Diffusion Model on CLAP embeddings',
    sampleRate: '44.1 kHz stereo',
    maxLength: '3 min',
    strengths: 'Sound-Design, cinematische Texturen, saubere Instrumentals',
    latency: 'Real-time',
    isLocalAvailable: true,
    status: 'ready'
  },
  {
    id: 'ace_step',
    name: 'ACE-Step',
    provider: 'Open-Source / ShivaCore Local',
    architecture: 'Multi-Step Latent Flow Matching',
    sampleRate: '48.0 kHz / 24-bit',
    maxLength: '5 min',
    strengths: 'Lokale Privatsphäre, GPU-beschleunigte Inferenz, anpassbare Gewichte',
    latency: 'Ultra-Fast',
    isLocalAvailable: true,
    status: 'ready'
  },
  {
    id: 'yue',
    name: 'YuE (Long-Form)',
    provider: 'YuE Research',
    architecture: 'Full-Song Dual-Track LM (Vocal + Instrumental)',
    sampleRate: '44.1 kHz',
    maxLength: '5 min (End-to-End)',
    strengths: 'End-to-End Long-Form Kompositionen ohne Section-Stitching',
    latency: 'Deep Compute',
    isLocalAvailable: false,
    status: 'standby'
  },
  {
    id: 'diffrhythm',
    name: 'DiffRhythm',
    provider: 'AudioLDM Community',
    architecture: 'Rhythm-Guided Diffusion',
    sampleRate: '44.1 kHz',
    maxLength: '3 min',
    strengths: 'Präziser Beat-Lock, Trap/EDM Rhythmus-Konditionierung',
    latency: 'Real-time',
    isLocalAvailable: true,
    status: 'ready'
  },
  {
    id: 'riffusion',
    name: 'Riffusion',
    provider: 'Riffusion Open',
    architecture: 'Spectrogram-to-Audio Diffusion',
    sampleRate: '44.1 kHz',
    maxLength: '2 min',
    strengths: 'Experimentelle Klanglandschaften, Ambient, kontinuierliche Loops',
    latency: 'Ultra-Fast',
    isLocalAvailable: true,
    status: 'ready'
  }
];

interface ShivaCoreToolchainViewProps {
  onLoadSongIntoDaw?: (songData: any) => void;
  onApplyLyricsToComposer?: (lyrics: string) => void;
  onApplyStyleToComposer?: (style: string) => void;
}

export const ShivaCoreToolchainView: React.FC<ShivaCoreToolchainViewProps> = ({
  onLoadSongIntoDaw,
  onApplyLyricsToComposer,
  onApplyStyleToComposer
}) => {
  const [activeSection, setActiveSection] = useState<
    | 'architecture'
    | 'agent_planner'
    | 'pipeline'
    | 'engines'
    | 'lyrics_pro'
    | 'vocal_ai'
    | 'beat_ai'
    | 'midi_ai'
    | 'sound_design'
    | 'stems'
    | 'audio_restore'
    | 'plugins'
    | 'export_engine'
    | 'rights_provenance'
    | 'game_music'
    | 'live_ai'
    | 'music_video'
    | 'model_router'
    | 'aurmusic'
    | 'api_explorer'
    | 'mastering_pro'
    | 'module_map'
    | 'atc_blockchain'
  >('architecture');

  // Multi-Engine Selection
  const [selectedEngine, setSelectedEngine] = useState<string>('suno');

  // Text -> Song Pipeline State
  const [pipelinePrompt, setPipelinePrompt] = useState(
    'Düsterer Cyberpunk-Rap über eine Blockchain-Stadt, 140 BPM, aggressive männliche Stimme, Industrial Bass.'
  );
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [currentPipelineIndex, setCurrentPipelineIndex] = useState(-1);
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([
    {
      id: 'prompt',
      title: '1. Prompt Ingestion',
      category: 'Input',
      description: 'Strukturiert Stil-Deskriptoren, BPM-Vorgabe (140) und tonale Stimmung.',
      outputSummary: 'BPM: 140 | Key: F# Minor | Style: Cyberpunk Trap / Industrial',
      isCompleted: true,
      isRunning: false
    },
    {
      id: 'lyrics_ai',
      title: '2. Lyrics KI (Multi-Part)',
      category: 'Text',
      description: 'Generiert Reime, Metriken und Songstruktur.',
      outputSummary: 'Verse 1, Pre-Hook, Main Hook, Verse 2, Bridge, Outro generiert',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'song_structure_ai',
      title: '3. Song Structure KI',
      category: 'Arrangement',
      description: 'Definiert Taktlängen (8 Bars Intro, 16 Bars Verse, 8 Bars Hook).',
      outputSummary: 'Standard 3:20 min Arrangement mit progressivem Energieaufbau',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'genre_style_ai',
      title: '4. Genre & Style KI',
      category: 'Sonic Palette',
      description: 'Mappt analoge Synthesizer, Dystopian Reverbs & verzerrte 808-Profile.',
      outputSummary: 'Sound-Tags: Industrial Distortion, Serum Cyber Lead, 808 Saturator',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'melody_ai',
      title: '5. Melody & Harmony KI',
      category: 'Composition',
      description: 'Erzeugt die Hook-Topline und harmonische Moll-Kadenz.',
      outputSummary: 'Lead Melodie in F#m mit fallenden chromatischen Akzenten',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'arrangement_ai',
      title: '6. Arrangement KI',
      category: 'Staging',
      description: 'Verteilt Instrumentenspuren auf Strophen, Drops und Build-ups.',
      outputSummary: 'Drop bei Bar 17 mit vollständigem 808 Sub-Bass & Hi-Hat Roll',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'music_generator',
      title: '7. Music Generator Engine',
      category: 'Audio Synth',
      description: 'Rendert Stems und volles Instrumental über ShivaCore MusicGen.',
      outputSummary: 'Multi-Track Audio Buffer gerendert (Vocals + Instrumental)',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'vocal_generator',
      title: '8. Vocal Generator (Aurora)',
      category: 'Voice AI',
      description: 'Aggressive RVC/XTTS Vokal-Synthese mit Adlibs und Dopplungen.',
      outputSummary: 'Lead Vocal Track + 2 Backing Harmonies generiert',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'mix_master_ai',
      title: '9. Mix & Master AI',
      category: 'Post-Production',
      description: 'LUFS-Lautheitskorrektur (-9 LUFS Club Master) und True Peak Limiter.',
      outputSummary: 'Dynamic Range: 8.4 LU | Integrated LUFS: -9.1 | Peak: -0.8 dBTP',
      isCompleted: false,
      isRunning: false
    },
    {
      id: 'final_song',
      title: '10. Final Song & ATC Ready',
      category: 'Output',
      description: 'Song bereit für Aurora DAW Playback oder A-TownChain Tokenisierung.',
      outputSummary: 'WAV Master, 4 Stems, MIDI & JSON Metadata gepackt',
      isCompleted: false,
      isRunning: false
    }
  ]);

  // Lyrics KI Pro State
  const [lyricGenre, setLyricGenre] = useState('Trap');
  const [rhymeScheme, setRhymeScheme] = useState<'AABB (Paarreim)' | 'ABAB (Kreuzreim)' | 'ABBA (Umarmend)' | 'AAAA (Monoreim)'>('ABAB (Kreuzreim)');
  const [flowSpeed, setFlowSpeed] = useState<'Slow & Heavy' | 'Standard 16tel' | 'Fast Doubletime' | 'Melodic Triplet'>('Fast Doubletime');
  const [lyricTopic, setLyricTopic] = useState('Cyberpunk Blockchain Stadt im Dauerregen');
  const [proLyricsResult, setProLyricsResult] = useState(`[Intro: Atmospheric Synth & Siren]
(Neon leuchtet durch den Smog der Stadt...
ShivaCore erwacht im Mitternachtstakt...)

[Verse 1]
Kalter Regen tropft auf den Asphalt aus Chrom
Smart Contracts regeln jeden Cent im Beton
Nullen und Einsen fließen durch die Adern der Nacht
Während der Algorithmus über Straßen wacht
Kein Erbarmen für den Zweifel, der die Sinne betäubt
Weil der Beat in meinen Rippen jede Schwäche zerstäubt

[Pre-Hook]
Signale zucken auf den Screens
Wir brechen aus dem Code der Maschinen
Der Bass zieht an, das Licht bricht rot
A-Town lebt, während der Zweifel verfliegt

[Hook]
Cyber-Lichter schneiden durch das ewige Dunkel
140 Beats, wenn die Subwoofer funkeln
ShivaCore im Blut, keine Pause im Lauf
Wir laden den Track auf die Blockchain auf!`);

  // Vocal AI Settings
  const [vocalSettings, setVocalSettings] = useState<VocalAiSettings>({
    engine: 'RVC',
    vocalStyle: 'Aggressive Lead',
    pitchCorrection: 85,
    harmoniesEnabled: true,
    harmonyIntervals: ['+3rd Minor', '-5th Octave'],
    formantShift: -2,
    backingVocals: true
  });

  // Beat AI State
  const [beatData, setBeatData] = useState<BeatPatternData>({
    genre: 'Cyber Trap',
    bpm: 140,
    key: 'F# Minor',
    sub808Tune: 'Heavy Punch & Glide',
    sub808Glide: true,
    sub808Drive: 0.75,
    hiHatPattern: '1/32 Rolls',
    kickPattern: 'Syncopated Trap',
    snareClap: 'Heavy Trap Snare',
    grooveSwing: 20
  });

  // MIDI KI State
  const [midiKey, setMidiKey] = useState('D Minor');
  const [midiBpm, setMidiBpm] = useState(138);
  const [midiData, setMidiData] = useState(() => generateEpicIntroMidi('D Minor', 138));

  // ATC Asset Package State
  const [atcPackage, setAtcPackage] = useState<AtcAssetPackage | null>(null);
  const [isPackagingAtc, setIsPackagingAtc] = useState(false);

  const handleRunFullPipeline = async () => {
    setIsPipelineRunning(true);
    setCurrentPipelineIndex(0);

    for (let i = 0; i < pipelineSteps.length; i++) {
      setCurrentPipelineIndex(i);
      setPipelineSteps(prev =>
        prev.map((step, idx) => ({
          ...step,
          isRunning: idx === i,
          isCompleted: idx < i
        }))
      );
      // Simulate real AI processing progression
      await new Promise(r => setTimeout(r, 650));
    }

    setPipelineSteps(prev =>
      prev.map(step => ({
        ...step,
        isRunning: false,
        isCompleted: true
      }))
    );
    setIsPipelineRunning(false);
    setCurrentPipelineIndex(-1);
  };

  const handleGenerateMidi = () => {
    const generated = generateEpicIntroMidi(midiKey, midiBpm);
    setMidiData(generated);
  };

  const handleCreateAtcAsset = async () => {
    setIsPackagingAtc(true);
    try {
      const pkg = await createAtcMusicPackage({
        title: 'Cyberpunk Skyline 2099',
        artist: 'A-Town ShivaCore Producer',
        genre: beatData.genre,
        bpm: beatData.bpm,
        key: beatData.key,
        duration: '3:20',
        lyrics: proLyricsResult
      });
      setAtcPackage(pkg);
    } finally {
      setIsPackagingAtc(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Toolchain Header Banner */}
      <div className="relative overflow-hidden rounded-[36px] bg-linear-to-r from-gray-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 border border-indigo-900/40 shadow-2xl">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
              ShivaCore OS • Music AI Toolchain
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              A-TownChain Ready
            </span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            10-Stufen Musik-KI & Orchestration Stack
          </h2>
          <p className="text-sm text-indigo-200/80 max-w-3xl leading-relaxed">
            Modulare Architektur für Musikproduktion: Von der Prompt-Dekonstruktion über spezialisierte Lyrics-, Beat- und MIDI-Engines bis hin zum KI-Mastering und ATC-Blockchain-Asset.
          </p>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {[
          { id: 'architecture', label: 'Master-Architektur', icon: Icons.Layers, badge: 'v1.0' },
          { id: 'agent_planner', label: 'Music AI Agent & MSO', icon: Icons.Bot, badge: '15-Stufen' },
          { id: 'pipeline', label: 'Pipeline (8-Stufen)', icon: Icons.Sparkles, badge: 'Workflow' },
          { id: 'engines', label: 'Multi-Engines', icon: Icons.Sliders, badge: 'Suno/Udio' },
          { id: 'lyrics_pro', label: 'Lyrics KI Pro', icon: Icons.Wand2, badge: 'Creative' },
          { id: 'vocal_ai', label: 'Aurora Vocal KI', icon: Icons.Mic, badge: 'Consent' },
          { id: 'beat_ai', label: 'Beat & Drum AI', icon: Icons.Music, badge: 'BeatDNA' },
          { id: 'midi_ai', label: 'MIDI KI Studio', icon: Icons.Play, badge: 'Piano Roll' },
          { id: 'stems', label: 'Stem Engine (8-Kanal)', icon: Icons.Layers, badge: 'Demucs v4' },
          { id: 'audio_restore', label: 'Audio Restoration', icon: Icons.Zap, badge: 'Spectral' },
          { id: 'sound_design', label: 'Sound Design & Samples', icon: Icons.Sparkles, badge: 'Shivamon' },
          { id: 'plugins', label: 'Plugin Host (.aurplugin)', icon: Icons.Code, badge: 'CLAP/VST' },
          { id: 'mastering_pro', label: 'Mix & Master KI', icon: Icons.Sliders, badge: 'LUFS' },
          { id: 'export_engine', label: 'Export Engine', icon: Icons.Folder, badge: '13 Formate' },
          { id: 'game_music', label: 'Game Music AI', icon: Icons.Sliders, badge: '7-Layers' },
          { id: 'live_ai', label: 'Live AI Performance', icon: Icons.Zap, badge: '<10ms' },
          { id: 'music_video', label: 'Music Video AI', icon: Icons.Video, badge: 'Beat-Sync' },
          { id: 'model_router', label: 'Model Router & APU', icon: Icons.Cpu, badge: 'Offline' },
          { id: 'aurmusic', label: '.aurmusic Project', icon: Icons.Folder, badge: 'Bundle' },
          { id: 'api_explorer', label: 'Music Agent API', icon: Icons.Code, badge: '17 Endpoints' },
          { id: 'rights_provenance', label: 'Rights & Audio-Hashes', icon: Icons.CheckCircle, badge: 'ATC-MUSIC' },
          { id: 'module_map', label: 'Modul-Matrix (01-09)', icon: Icons.Layers, badge: 'Ecosystem' },
          { id: 'atc_blockchain', label: 'A-TownChain Asset ID', icon: Icons.Share2, badge: 'Provenance' }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-2 ring-indigo-500/30'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded-full font-mono ${
                    isActive
                      ? 'bg-indigo-700 text-indigo-100'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 1. MASTER ARCHITECTURE v1.0 */}
      {activeSection === 'architecture' && (
        <AuroraMasterArchitectureView />
      )}

      {/* 2. MUSIC AI AGENT & MSO & MUSIC GRAPH */}
      {activeSection === 'agent_planner' && (
        <MusicAgentPlannerSection />
      )}

      {/* 6 & 7. PLUGIN ARCHITECTURE & .AURPLUGIN HOST */}
      {activeSection === 'plugins' && (
        <PluginArchitectureSection />
      )}

      {/* 18 & 21. MULTI-FORMAT EXPORT ENGINE */}
      {activeSection === 'export_engine' && (
        <ExportEngineSection />
      )}

      {/* 10, 11, 12, 13. RIGHTS, PROVENANCE & AUDIO ASSET HASHES */}
      {activeSection === 'rights_provenance' && (
        <RightsAndProvenanceSection />
      )}

      {/* ------------------------------------------------------------- */}
      {/* 1. TEXT -> SONG PIPELINE INSPECTOR */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'pipeline' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">ShivaCore 8-Stufen Pipeline Inspector</h3>
              <p className="text-xs text-gray-500">
                Verfolge den exakten Inferenz- und Renderpfad vom Text-Prompt bis zum fertigen Master
              </p>
            </div>
            <button
              onClick={handleRunFullPipeline}
              disabled={isPipelineRunning}
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-2xl text-xs font-black shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isPipelineRunning ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Sparkles className="w-4 h-4" />}
              <span>{isPipelineRunning ? 'Orchestriere Engines...' : 'Gesamte Pipeline ausführen'}</span>
            </button>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-2">
              Haupt-Prompt (ShivaCore Input)
            </label>
            <div className="flex gap-3">
              <input
                type="text"
                value={pipelinePrompt}
                onChange={e => setPipelinePrompt(e.target.value)}
                className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold focus:bg-white transition-all"
                placeholder="Song-Vorgabe eingeben..."
              />
              <button
                onClick={() => {
                  if (onApplyStyleToComposer) onApplyStyleToComposer(pipelinePrompt);
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-2xl text-xs font-bold transition-all whitespace-nowrap"
              >
                In Composer kopieren
              </button>
            </div>
          </div>

          {/* Pipeline Flow Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
            {pipelineSteps.map((step, idx) => (
              <div
                key={step.id}
                className={`p-4 rounded-2xl border transition-all ${
                  step.isRunning
                    ? 'bg-indigo-50/90 border-indigo-400 shadow-md ring-2 ring-indigo-500/20'
                    : step.isCompleted
                    ? 'bg-gray-50/80 border-gray-200/90'
                    : 'bg-gray-50/40 border-gray-100 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                        step.isRunning
                          ? 'bg-indigo-600 text-white animate-pulse'
                          : step.isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {step.isCompleted ? '✓' : idx + 1}
                    </span>
                    <h4 className="text-xs font-bold text-gray-900">{step.title}</h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">
                    {step.category}
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 mb-2 leading-relaxed">{step.description}</p>
                {step.outputSummary && (
                  <div className="p-2.5 bg-white rounded-xl border border-gray-100 text-[11px] font-mono text-gray-700">
                    {step.outputSummary}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 2. MULTI-ENGINE SELECTION */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'engines' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">1. Music Generation Multi-Engine Routing</h3>
            <p className="text-xs text-gray-500">
              Wähle und konfiguriere spezialisierte Audio-Inferenz-Engines für die ShivaCore-Plattform
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ENGINES_CATALOG.map(engine => {
              const isSelected = selectedEngine === engine.id;
              return (
                <div
                  key={engine.id}
                  onClick={() => setSelectedEngine(engine.id)}
                  className={`p-5 rounded-3xl border text-left transition-all cursor-pointer space-y-3 flex flex-col justify-between ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-500/20 shadow-md'
                      : 'bg-gray-50/70 border-gray-200/80 hover:bg-gray-100/70'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-gray-900">{engine.name}</span>
                      <span
                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                          engine.status === 'online'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {engine.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400">{engine.provider}</p>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">{engine.strengths}</p>

                  <div className="pt-2 border-t border-gray-200/60 space-y-1 text-[10px] font-mono text-gray-500">
                    <div className="flex justify-between">
                      <span>Sampling:</span>
                      <span className="font-bold text-gray-700">{engine.sampleRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Max Dauer:</span>
                      <span className="font-bold text-gray-700">{engine.maxLength}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Latenz:</span>
                      <span className="font-bold text-indigo-700">{engine.latency}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                      isSelected ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-700'
                    }`}
                  >
                    {isSelected ? '✓ Aktiv ausgewählt' : 'Engine auswählen'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. LYRICS KI PRO */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'lyrics_pro' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">3. Lyrics KI Pro Studio</h3>
              <p className="text-xs text-gray-500">
                Spezialisierte Reimschemata, Flow-Geschwindigkeiten, Silbenzahl und Metaphern
              </p>
            </div>
            {onApplyLyricsToComposer && (
              <button
                onClick={() => onApplyLyricsToComposer(proLyricsResult)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                In Composer übertragen →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Genre
              </label>
              <select
                value={lyricGenre}
                onChange={e => setLyricGenre(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                {['Trap', 'Rap', 'Pop', 'Rock', 'Metal', 'EDM', 'Techno', 'Schlager', 'Cinematic', 'Game Music'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Reimschema
              </label>
              <select
                value={rhymeScheme}
                onChange={e => setRhymeScheme(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="ABAB (Kreuzreim)">ABAB (Kreuzreim)</option>
                <option value="AABB (Paarreim)">AABB (Paarreim)</option>
                <option value="ABBA (Umarmend)">ABBA (Umarmend)</option>
                <option value="AAAA (Monoreim)">AAAA (Monoreim)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Flow & Kadenz
              </label>
              <select
                value={flowSpeed}
                onChange={e => setFlowSpeed(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="Fast Doubletime">Fast Doubletime (140+ BPM)</option>
                <option value="Standard 16tel">Standard 16tel Flow</option>
                <option value="Melodic Triplet">Melodic Triplet Flow</option>
                <option value="Slow & Heavy">Slow & Heavy (Boom-Bap)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
              Generierter Songtext mit Struktur-Tags
            </label>
            <textarea
              rows={12}
              value={proLyricsResult}
              onChange={e => setProLyricsResult(e.target.value)}
              className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl font-mono text-xs text-gray-800 leading-relaxed focus:bg-white resize-y transition-all"
            />
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. AURORA VOCAL KI */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'vocal_ai' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">4. Aurora Vocal KI & Harmonie-Generator</h3>
            <p className="text-xs text-gray-500">
              Vocal Conversion (RVC / XTTS / So-VITS), automatische Harmonien, Backings und Formant-Shift
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Vocal Engine
              </label>
              <select
                value={vocalSettings.engine}
                onChange={e => setVocalSettings({ ...vocalSettings, engine: e.target.value as any })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="RVC">RVC (Retrieval-based Voice Conversion)</option>
                <option value="XTTS">Coqui XTTS (Zero-Shot Voice Cloning)</option>
                <option value="So-VITS-SVC">So-VITS-SVC 4.0</option>
                <option value="OpenVoice">OpenVoice v2</option>
                <option value="Fish Speech">Fish Speech</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Vocal Style
              </label>
              <select
                value={vocalSettings.vocalStyle}
                onChange={e => setVocalSettings({ ...vocalSettings, vocalStyle: e.target.value as any })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="Aggressive Lead">Aggressive Lead (Trap / Rock)</option>
                <option value="Melodic Auto-Tune">Melodic Auto-Tune (Pop / Trap)</option>
                <option value="Smooth Soul">Smooth Soul (R&B / Ballad)</option>
                <option value="Choir / Harmonies">Full Choir & Harmonies</option>
                <option value="Whisper / Adlibs">Intimate Whisper & Adlibs</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Auto-Tune / Pitch Correction ({vocalSettings.pitchCorrection}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={vocalSettings.pitchCorrection}
                onChange={e => setVocalSettings({ ...vocalSettings, pitchCorrection: Number(e.target.value) })}
                className="w-full mt-3 accent-indigo-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Harmonie-Layer (Terzen & Quinten)</span>
                <input
                  type="checkbox"
                  checked={vocalSettings.harmoniesEnabled}
                  onChange={e => setVocalSettings({ ...vocalSettings, harmoniesEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 accent-indigo-600"
                />
              </div>
              <p className="text-[11px] text-gray-500">Erzeugt automatische 3-stimmige Gesangsharmonien im Refrain</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900">Stereo Backing Vocals & Adlibs</span>
                <input
                  type="checkbox"
                  checked={vocalSettings.backingVocals}
                  onChange={e => setVocalSettings({ ...vocalSettings, backingVocals: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 accent-indigo-600"
                />
              </div>
              <p className="text-[11px] text-gray-500">Separates Panning für Backings (+/- 35% L/R) für breites Stereofeld</p>
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. BEAT & DRUM KI */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'beat_ai' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">6. Beat & Drum KI (Beat AI)</h3>
            <p className="text-xs text-gray-500">
              808-Sub-Bass-Design, Hi-Hat-Rolls, Snare-Layering, Swing & Groove-Steuerung
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                BPM Tempo
              </label>
              <input
                type="number"
                value={beatData.bpm}
                onChange={e => setBeatData({ ...beatData, bpm: Number(e.target.value) })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Tonart (Key)
              </label>
              <input
                type="text"
                value={beatData.key}
                onChange={e => setBeatData({ ...beatData, key: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Hi-Hat Pattern
              </label>
              <select
                value={beatData.hiHatPattern}
                onChange={e => setBeatData({ ...beatData, hiHatPattern: e.target.value as any })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="1/32 Rolls">1/32 Rolls & Triplets</option>
                <option value="1/16">Klassische 1/16 Noten</option>
                <option value="1/8">Gerade 1/8 Noten</option>
                <option value="Triplet Swung">Swung Triplet Rolls</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                808 Sub-Bass Mode
              </label>
              <select
                value={beatData.sub808Tune}
                onChange={e => setBeatData({ ...beatData, sub808Tune: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="Heavy Punch & Glide">Heavy Punch & Glide</option>
                <option value="Distorted Industrial">Distorted Industrial</option>
                <option value="Clean Sine 808">Clean Sine 808</option>
              </select>
            </div>
          </div>

          {/* Interactive Step Sequencer Preview */}
          <div className="p-4 bg-gray-900 text-white rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-400">16-Step Beat Grid ({beatData.bpm} BPM)</span>
              <span className="text-gray-400 font-mono">Swing: {beatData.grooveSwing}%</span>
            </div>
            {['Kick', 'Snare/Clap', 'Hi-Hat', '808 Sub'].map((instrument, rIdx) => (
              <div key={instrument} className="flex items-center gap-2">
                <span className="w-20 text-[11px] font-mono text-gray-400">{instrument}</span>
                <div className="grid grid-cols-16 gap-1 flex-1">
                  {Array.from({ length: 16 }).map((_, step) => {
                    const isHit =
                      (rIdx === 0 && (step === 0 || step === 6 || step === 10)) ||
                      (rIdx === 1 && (step === 4 || step === 12)) ||
                      (rIdx === 2 && (step % 2 === 0 || step === 14 || step === 15)) ||
                      (rIdx === 3 && (step === 0 || step === 8));
                    return (
                      <div
                        key={step}
                        className={`h-6 rounded-md transition-all ${
                          isHit
                            ? rIdx === 3
                              ? 'bg-purple-500 shadow-xs'
                              : rIdx === 0
                              ? 'bg-emerald-500'
                              : 'bg-indigo-500'
                            : step % 4 === 0
                            ? 'bg-gray-800'
                            : 'bg-gray-800/50'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 6. MIDI KI & PIANO ROLL */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'midi_ai' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">7. MIDI KI & Piano-Roll Studio</h3>
              <p className="text-xs text-gray-500">
                Erzeuge Akkorde, Noten & Melodien direkt aus Text («Episches Piano-Intro in D-Moll»)
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleGenerateMidi}
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Icons.Sparkles className="w-3.5 h-3.5" />
                <span>MIDI neu generieren</span>
              </button>
              <button
                onClick={() => downloadMidiFile(midiData)}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Icons.Download className="w-3.5 h-3.5" />
                <span>.mid Datei herunterladen</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Grundtonart
              </label>
              <select
                value={midiKey}
                onChange={e => setMidiKey(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="D Minor">D-Moll (Episch / Melancholisch)</option>
                <option value="F# Minor">F#-Moll (Dunkel / Cyber Trap)</option>
                <option value="A Minor">A-Moll (Klassisch / Emotional)</option>
                <option value="C Minor">C-Moll (Dramatisch / Orchestral)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                BPM Tempo
              </label>
              <input
                type="number"
                value={midiBpm}
                onChange={e => setMidiBpm(Number(e.target.value))}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Akkordfolge
              </label>
              <div className="flex gap-2 pt-1">
                {midiData.chords.map(c => (
                  <span key={c} className="px-3 py-1.5 bg-indigo-50 text-indigo-800 rounded-xl text-xs font-mono font-black border border-indigo-200">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Piano-Roll Visualizer */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 overflow-x-auto">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
              <span>Piano-Roll: {midiData.title}</span>
              <span>{midiData.notes.length} MIDI Events generiert</span>
            </div>
            <div className="space-y-1 min-w-[500px]">
              {['D5', 'Bb4', 'A4', 'F4', 'D4', 'C4', 'A2', 'D3'].map(noteLabel => (
                <div key={noteLabel} className="flex items-center gap-2">
                  <span className="w-10 text-[10px] font-mono font-bold text-slate-500">{noteLabel}</span>
                  <div className="flex-1 h-5 bg-slate-900 rounded relative border border-slate-800/80">
                    {midiData.notes
                      .filter(n => n.note === noteLabel)
                      .map((n, i) => (
                        <div
                          key={i}
                          style={{
                            left: `${(n.startBeat / 16) * 100}%`,
                            width: `${(n.durationBeats / 16) * 100}%`
                          }}
                          className="absolute top-0.5 bottom-0.5 bg-linear-to-r from-emerald-500 to-teal-400 rounded-xs opacity-90 shadow-xs flex items-center px-1"
                        >
                          <span className="text-[8px] font-mono text-slate-950 font-black truncate">{n.note}</span>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 7. MIXING & MASTERING KI */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'mastering_pro' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">8 & 9. Mix & Master AI Pipeline</h3>
            <p className="text-xs text-gray-500">
              Präzise LUFS-Analyse, Dynamic Range, True-Peak Limiter und Multi-Format-Export
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1 text-center">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Integrierte Lautheit</span>
              <div className="text-2xl font-black text-indigo-600">-9.1 LUFS</div>
              <span className="text-[10px] text-gray-500">Club / Trap Standard</span>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1 text-center">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">True Peak Decke</span>
              <div className="text-2xl font-black text-emerald-600">-0.8 dBTP</div>
              <span className="text-[10px] text-gray-500">Inter-Sample Peak geschützt</span>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-1 text-center">
              <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Dynamic Range</span>
              <div className="text-2xl font-black text-purple-600">8.4 LU</div>
              <span className="text-[10px] text-gray-500">Punchy & Transparenz</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-2">
              Unterstützte Master-Exportformate
            </label>
            <div className="flex gap-2 flex-wrap">
              {['WAV (24-Bit / 48kHz)', 'FLAC (Lossless)', 'MP3 (320 kbps)', 'AAC (Mastered for Apple)', 'OGG Vorbis'].map(fmt => (
                <span key={fmt} className="px-3.5 py-1.5 bg-gray-100 text-gray-800 rounded-xl text-xs font-bold border border-gray-200">
                  {fmt}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 8. A-TOWNCHAIN (ATC) ASSET PACKAGER */}
      {/* ------------------------------------------------------------- */}
      {activeSection === 'atc_blockchain' && (
        <section className="bg-white rounded-[32px] p-6 sm:p-8 border border-gray-200/80 card-shadow space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">10. A-TownChain (ATC) Asset Packager</h3>
              <p className="text-xs text-gray-500">
                Bündelt Master Audio, 4 Stems, MIDI, Lyrics & Metadaten in ein signiertes Blockchain-Asset
              </p>
            </div>
            <button
              onClick={handleCreateAtcAsset}
              disabled={isPackagingAtc}
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isPackagingAtc ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Share2 className="w-4 h-4" />}
              <span>{isPackagingAtc ? 'Berechne Hashes...' : 'ATC Asset Package schnüren'}</span>
            </button>
          </div>

          {atcPackage ? (
            <div className="p-6 bg-slate-900 text-white rounded-3xl space-y-4 border border-slate-800 shadow-xl animate-in fade-in">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-sm font-black text-emerald-400">{atcPackage.assetId}</span>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                  Block #{atcPackage.blockHeight}
                </span>
              </div>

              <div className="p-4 bg-slate-950 rounded-2xl font-mono text-xs text-slate-300 space-y-1.5 border border-slate-800">
                <div className="text-slate-500 uppercase tracking-widest text-[10px]">SHA-256 Checksum:</div>
                <div className="break-all text-emerald-300 font-bold">{atcPackage.sha256Hash}</div>
                <div className="pt-2 text-slate-500 uppercase tracking-widest text-[10px]">Standard & Token URI:</div>
                <div className="text-indigo-300">{atcPackage.contractStandard} → {atcPackage.tokenUri}</div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => downloadAtcAssetManifest(atcPackage)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  ATC-Manifest herunterladen (.json)
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-gray-50 rounded-3xl border border-dashed border-gray-200 space-y-2">
              <p className="text-xs font-bold text-gray-700">Noch kein ATC-Asset geschnürt</p>
              <p className="text-xs text-gray-400">
                Klicke auf den Button oben, um WAV-Master, 4 Stems, MIDI und Lyrics mit einem SHA-256 Hash für die A-TownChain zu versiegeln.
              </p>
            </div>
          )}
        </section>
      )}

      {/* 8. AURORA STEM ENGINE (8-KANAL DEMUCS) */}
      {activeSection === 'stems' && (
        <StemEngineSection
          onLoadStemToTrack={(stem) => {
            if (onLoadSongIntoDaw) onLoadSongIntoDaw({ title: stem.name, stem });
          }}
        />
      )}

      {/* 9. AUDIO RESTORATION AI */}
      {activeSection === 'audio_restore' && (
        <AudioRestoreSection />
      )}

      {/* 11. SOUND DESIGNER & SAMPLE/LOOP AI */}
      {activeSection === 'sound_design' && (
        <SoundDesignSection />
      )}

      {/* 16. GAME MUSIC AI (SHIVAMON 7-LAYER) */}
      {activeSection === 'game_music' && (
        <GameMusicEngineSection />
      )}

      {/* 16. LIVE AI PERFORMANCE */}
      {activeSection === 'live_ai' && (
        <LiveAiPerformanceSection />
      )}

      {/* 15. MUSIC VIDEO AI */}
      {activeSection === 'music_video' && (
        <MusicVideoAiSection />
      )}

      {/* 22. KI-MODELL-ROUTER & APU */}
      {activeSection === 'model_router' && (
        <ModelRouterSection />
      )}

      {/* 22. AURORA MODULE MAP (01-09 ECOSYSTEM) */}
      {activeSection === 'module_map' && (
        <AuroraModuleMapSection onNavigateSection={(sec) => setActiveSection(sec as any)} />
      )}

      {/* 19. .AURMUSIC PROJECT FORMAT */}
      {activeSection === 'aurmusic' && (
        <AurMusicProjectSection
          onLoadProjectIntoStudio={(project) => {
            if (onLoadSongIntoDaw) onLoadSongIntoDaw({ title: project.projectTitle, project });
          }}
        />
      )}

      {/* 24. MUSIC AI AGENT API (17 ENDPOINTS) */}
      {activeSection === 'api_explorer' && (
        <MusicAgentApiSection />
      )}

    </div>
  );
};
