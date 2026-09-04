import React, { useState } from 'react';
import { Icons } from '../../../constants';

interface ModuleCluster {
  id: string;
  num: string;
  title: string;
  badge: string;
  color: string;
  description: string;
  components: { name: string; status: 'Active' | 'APU-Ready' | 'Cloud' | 'ATC-Linked'; desc: string }[];
}

interface AuroraModuleMapSectionProps {
  onNavigateSection?: (sectionId: string) => void;
}

export const AuroraModuleMapSection: React.FC<AuroraModuleMapSectionProps> = ({ onNavigateSection }) => {
  const [selectedClusterId, setSelectedClusterId] = useState<string>('c1');

  const CLUSTERS: ModuleCluster[] = [
    {
      id: 'c1',
      num: '01',
      title: 'Creative AI',
      badge: 'Lyrics & Style',
      color: 'from-purple-500 to-indigo-600',
      description: 'Generiert Songtexte, Harmonien, Melodien, Arrangements und Stile.',
      components: [
        { name: 'Lyrics AI Pro', status: 'Active', desc: 'Mehrsprachig, Reimschemata, Vers-Metrik & Phrasierung' },
        { name: 'Composer AI', status: 'APU-Ready', desc: 'Akkordfolgen, Stimmführung, Tonarten & Phrygische Skalen' },
        { name: 'Melody & Harmony AI', status: 'Active', desc: 'Ohrwurm-Generierung & kontrapunktische Begleitstimmen' },
        { name: 'Arrangement AI', status: 'Active', desc: '72-Takt Strukturierung von Intro bis Outro' },
        { name: 'Style & Prompt DNA', status: 'Active', desc: 'Stiltransfer & genre-spezifische Prompt-Interpolation' }
      ]
    },
    {
      id: 'c2',
      num: '02',
      title: 'Generation AI',
      badge: 'Neural Audio',
      color: 'from-blue-500 to-cyan-600',
      description: 'Erzeugt vollständige Audiosignale, Vocals, Instrumente, Beats und Loops.',
      components: [
        { name: 'Music Generation Core', status: 'Cloud', desc: 'Suno v4, Udio v1.5 & ShivaCore Native Engine' },
        { name: 'Vocal AI & Voice Models', status: 'APU-Ready', desc: 'RVC mit verifiziertem Voice Consent Standard' },
        { name: 'Instrument AI', status: 'Active', desc: 'Akustische und synthetische Einzelinstrument-Synthese' },
        { name: 'Beat & Drum AI', status: 'Active', desc: 'BeatDNA Engine für Trap, Techno, DnB & HipHop' },
        { name: 'Sample & Loop Generator', status: 'Active', desc: 'Zero-Crossing nahtlose One-Shots & 4/8-Takt Phrasen' }
      ]
    },
    {
      id: 'c3',
      num: '03',
      title: 'Composition AI',
      badge: 'Symbolic MIDI',
      color: 'from-emerald-500 to-teal-600',
      description: 'Arbeitet auf Notenebene für professionelle DAW- und Orchester-Bearbeitung.',
      components: [
        { name: 'MIDI Generation & Edit', status: 'Active', desc: 'Polyphone Piano Roll Matrix & Velocity-Kurven' },
        { name: 'Chord Progression Matrix', status: 'Active', desc: 'Neoharmonische Modulationen & Jazz-Voicings' },
        { name: 'MusicXML Notation Engine', status: 'Active', desc: 'Vollständige Partitur-Ausgabe für echte Musiker' },
        { name: 'Performance Expression AI', status: 'Active', desc: 'Humanize-Timing & dynamische Velocity-Varianz' }
      ]
    },
    {
      id: 'c4',
      num: '04',
      title: 'Audio Intelligence',
      badge: 'DSP & Separation',
      color: 'from-amber-500 to-orange-600',
      description: 'Analysiert, trennt, bereinigt und restauriert Audiosignale.',
      components: [
        { name: 'Music Information Retrieval (MIR)', status: 'Active', desc: 'BPM, Tonart, Spektrum & Taktart-Erkennung' },
        { name: 'Demucs 8-Channel Stem Engine', status: 'APU-Ready', desc: 'Isolierung von Drums, Bass, Synth, Strings, FX, Vocals' },
        { name: 'Audio Restoration & De-Noise', status: 'Active', desc: 'Spectral Cleaning, De-Click, De-Reverb & De-Bleed' },
        { name: 'Audio Enhancement AI', status: 'Active', desc: 'Obertongenerierung & analoge Röhrenwärme' },
        { name: 'Sound Design & FX Generator', status: 'Active', desc: 'Shivamon Kampf-, Sci-Fi- und Magie-Effekte' }
      ]
    },
    {
      id: 'c5',
      num: '05',
      title: 'Production AI',
      badge: 'Mix & Master',
      color: 'from-rose-500 to-pink-600',
      description: 'Mischt, mastert und steuert professionelle DAW-Automationen.',
      components: [
        { name: 'Mix AI Engine', status: 'Active', desc: 'Dynamischer Sidechain EQ, Panning & Maskierungsbereinigung' },
        { name: 'Master AI Engine', status: 'Active', desc: '-9 bis -14 LUFS EBU R128 & True-Peak Limiter (-0.2 dBTP)' },
        { name: 'Automation AI', status: 'Active', desc: 'Filter-Sweeps, Lautstärke-Kurven & Reverb-Throws' },
        { name: 'Spatial Audio / 3D Binaural', status: 'Active', desc: 'Dolby Atmos und binaurales Gaming-Panning' },
        { name: 'Export & Render Engine', status: 'Active', desc: '13 Audioformate & 10 Version-Edits' }
      ]
    },
    {
      id: 'c6',
      num: '06',
      title: 'Aurora Studio DAW',
      badge: 'Workstation',
      color: 'from-indigo-600 to-violet-700',
      description: 'Die native Benutzeroberfläche und Produktionsumgebung für Globus OS.',
      components: [
        { name: 'Multi-Track Timeline', status: 'Active', desc: 'Drums, Bass, Synth, Vocals & Master Bus' },
        { name: '7 Workspaces', status: 'Active', desc: 'CREATE, EDIT, MIX, MASTER, VIDEO, GAME, ATC' },
        { name: 'Aurora Plugin Host', status: 'Active', desc: 'Unterstützung für .aurplugin, VST3, CLAP, LV2' },
        { name: 'ShivaCore Command Bar', status: 'Active', desc: 'Natürliche Sprachbefehle für Studio-Eingriffe' },
        { name: 'Hardware Control Sync', status: 'Active', desc: 'USB MIDI Controller, MPE & Tastatur-Steuerung' }
      ]
    },
    {
      id: 'c7',
      num: '07',
      title: 'Experience & Media',
      badge: 'Video & Game',
      color: 'from-fuchsia-600 to-rose-600',
      description: 'Verbindet Audio mit interaktiven Spielen und synchronisierten Videos.',
      components: [
        { name: 'Music Video AI', status: 'Active', desc: 'Beat-synchrone Storyboard- & Clip-Generierung' },
        { name: 'Shivamon Adaptive Audio', status: 'Active', desc: '7-Layer dynamische State Machine (Explore bis Boss)' },
        { name: 'Aurora Live AI', status: 'Active', desc: 'Echtzeit-Inferenz mit <10ms Latenz für die Bühne' },
        { name: 'Interactive Soundtrack Exporter', status: 'Active', desc: 'Nahtlose Integration in Globus OS Game Engines' }
      ]
    },
    {
      id: 'c8',
      num: '08',
      title: 'Infrastructure & Engine',
      badge: 'APU & Runtime',
      color: 'from-slate-700 to-slate-900',
      description: 'Die Ausführungsumgebung für lokale Hardware und Cloud-Verbindungen.',
      components: [
        { name: 'Model Router 2.0', status: 'APU-Ready', desc: 'Capability Matrix für VRAM, Latenz, Qualität & Kosten' },
        { name: 'Low VRAM Optimization', status: 'APU-Ready', desc: 'NF4/INT8 Quantisierung, Chunking & CPU-Offload' },
        { name: 'Hardware Abstraction (HAL)', status: 'Active', desc: 'Vulkan, ROCm, OpenCL & CPU-Fallback' },
        { name: '.aurmusic Projekt-Format', status: 'Active', desc: 'Hierarchisches Bundle mit Manifest, Audio & Provenance' },
        { name: 'Rights & License Engine', status: 'Active', desc: 'Voice Consent, Sample Clearance & No-Training Tags' }
      ]
    },
    {
      id: 'c9',
      num: '09',
      title: 'Blockchain & Provenance',
      badge: 'A-TownChain',
      color: 'from-emerald-600 to-teal-700',
      description: 'Unveränderliche Provenienz, Hashing und Asset-Verbriefung auf der A-TownChain.',
      components: [
        { name: 'ATC-MUSIC-1.0 Standard', status: 'ATC-Linked', desc: 'Verbriefung für Songs, Stems, Samples, Scores & Packs' },
        { name: '6-Hash Fingerprint Registry', status: 'ATC-Linked', desc: 'Project, Arrangement, MIDI, Stem, Master & Artwork Hashes' },
        { name: 'Smart Licensing Contracts', status: 'ATC-Linked', desc: 'Automatische Royalty-Splits & Nutzungsrechte' },
        { name: 'Integritäts-Verifizierer', status: 'ATC-Linked', desc: 'Kryptographischer Beweis der Master-Echtheit' }
      ]
    }
  ];

  const selectedCluster = CLUSTERS.find(c => c.id === selectedClusterId) || CLUSTERS[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 22
              </span>
              <span className="text-xs text-gray-400 font-mono">Globus OS Architecture Matrix</span>
            </div>
            <h3 className="text-xl font-black text-white">Aurora Music AI v1.0 – Modul-Übersicht (01 bis 09)</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Das vollständige 9-Domänen-Ökosystem: Von Creative AI über Audio Intelligence und die Aurora DAW bis zur A-TownChain Provenance-Infrastruktur.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 bg-slate-800 rounded-xl border border-slate-700 font-mono text-xs text-emerald-400 font-bold">
              44 Module Integriert
            </span>
          </div>
        </div>
      </div>

      {/* 9-Cluster Grid Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {CLUSTERS.map((c) => {
          const isSelected = c.id === selectedClusterId;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedClusterId(c.id)}
              className={`p-4 rounded-3xl border transition-all text-left cursor-pointer ${
                isSelected
                  ? 'bg-slate-900 text-white border-indigo-500 shadow-lg ring-2 ring-indigo-500/40'
                  : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-900 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono text-xs font-black px-2 py-0.5 rounded-lg ${
                  isSelected ? 'bg-indigo-500/30 text-indigo-300' : 'bg-gray-100 text-gray-600'
                }`}>
                  Cluster {c.num}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isSelected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-indigo-50 text-indigo-700'
                }`}>
                  {c.badge}
                </span>
              </div>

              <div className="text-base font-black mt-2">{c.title}</div>
              <div className={`text-xs mt-1 leading-relaxed ${isSelected ? 'text-slate-300' : 'text-gray-500'}`}>
                {c.description}
              </div>

              <div className="text-[10px] font-mono mt-3 opacity-60">
                {c.components.length} Sub-Module
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Cluster Deep-Dive */}
      <div className="p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-black text-indigo-400">Cluster {selectedCluster.num}</span>
              <h4 className="text-lg font-black text-white">{selectedCluster.title}</h4>
            </div>
            <p className="text-xs text-slate-400 mt-1">{selectedCluster.description}</p>
          </div>

          <span className="px-3 py-1 rounded-full text-xs font-bold font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 self-start">
            Bereich: {selectedCluster.badge}
          </span>
        </div>

        {/* Sub-Components List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {selectedCluster.components.map((comp, idx) => (
            <div
              key={idx}
              className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-1.5 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-200">{comp.name}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                  comp.status === 'Active'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : comp.status === 'APU-Ready'
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : comp.status === 'ATC-Linked'
                    ? 'bg-teal-950 text-teal-300 border border-teal-800'
                    : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                }`}>
                  {comp.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{comp.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
