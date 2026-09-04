import React, { useState } from 'react';
import { Icons } from '../../../constants';

interface ArchitectureNode {
  id: string;
  label: string;
  sublabel: string;
  category: 'orchestrator' | 'agent' | 'pillars' | 'engine' | 'runtime' | 'studio' | 'output' | 'blockchain';
  description: string;
  status: 'active' | 'synced' | 'standby';
  details: string[];
}

export const AuroraMasterArchitectureView: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string>('agent');

  const ARCHITECTURE_NODES: Record<string, ArchitectureNode> = {
    shivacore: {
      id: 'shivacore',
      label: 'SHIVACORE',
      sublabel: 'Global AI Orchestrator',
      category: 'orchestrator',
      description: 'Zentrales Nervensystem für Globus OS. Erkennt kreative Nutzerabsichten, verwaltet Systemressourcen und steuert alle Sub-Agenten.',
      status: 'active',
      details: [
        'Global Task Allocation & Intent Routing',
        'APU & Cloud Hardware Resource Balancing',
        'Cross-Application Memory & Context Management'
      ]
    },
    agent: {
      id: 'agent',
      label: 'AURORA MUSIC AGENT',
      sublabel: 'Intent + Planning AI',
      category: 'agent',
      description: 'Transformiert freie Nutzersprache in 15 strukturierte Produktionsschritte, erzeugt das Music Specification Object (MSO) und baut den Music Graph.',
      status: 'active',
      details: [
        '15-Stage Workflow Planer (Intent → MSO → Graph → Mix → ATC)',
        'Music Specification Object (MSO) Generator',
        'Dynamische Parameter-Übersetzung (BPM, Key, Energy, Context)'
      ]
    },
    creative_ai: {
      id: 'creative_ai',
      label: 'CREATIVE AI',
      sublabel: 'Lyrics, Melodie & Harmonik',
      category: 'pillars',
      description: 'Schöpferische Ebene für Textdichtung, Melodieführung, Akkordprogressionen und genre-spezifische Songstrukturen.',
      status: 'synced',
      details: ['Lyrics AI (Rhymes, Metrik, Hooks)', 'Melody AI & Lead Line Generation', 'Arrangement & Song Structure AI']
    },
    audio_ai: {
      id: 'audio_ai',
      label: 'AUDIO AI',
      sublabel: 'Analyse, Stems & Restauration',
      category: 'pillars',
      description: 'Neuronale Audio-Signalverarbeitung, 8-Kanal Demucs Stem Separation, Spektralreparatur und AI Sound Design.',
      status: 'synced',
      details: ['8-Kanal Stem Engine (Demucs v4)', 'Audio Restoration & 96kHz Upsampler', 'Sound Designer & BeatDNA Generator']
    },
    production_ai: {
      id: 'production_ai',
      label: 'PRODUCTION AI',
      sublabel: 'MIDI, Mixing, Mastering',
      category: 'pillars',
      description: 'Studiotechnische Vollendung: Intelligenter MIDI-Generator, Frequenzkonflikt-Beseitigung und LUFS-gerechtes Mastering.',
      status: 'synced',
      details: ['Piano-Roll MIDI & Chords Studio', 'AI Mix Engine (Sidechain, Dynamic EQ)', 'Mastering Engine (-14 LUFS Spotify, -9 LUFS Club)']
    },
    engine: {
      id: 'engine',
      label: 'AURORA MUSIC ENGINE',
      sublabel: 'Unified Audio Runtime',
      category: 'engine',
      description: 'Zentrale Echtzeit-Engine für Globus OS. Bündelt Audio-, DSP-, MIDI-, Timeline- und Rendering-Pipelines.',
      status: 'active',
      details: [
        '11 Sub-Engines (Audio, MIDI, DSP, Plugin Host, AI Runtime, Sample, Synth, Routing, Automation, Timeline, Render)',
        'Latenzarme Web-Audio- / C++-Brücke',
        '.aurplugin Host (Aurora, VST3, CLAP, LV2)'
      ]
    },
    runtimes: {
      id: 'runtimes',
      label: 'RUNTIMES (LOCAL / HYBRID / CLOUD)',
      sublabel: 'Compute Layer',
      category: 'runtime',
      description: 'Hardware-Abstraktionsschicht für lokale AMD APU (RDNA3 4-Bit NF4), Hybrid-Inferenz oder Cloud-Skalierung.',
      status: 'active',
      details: [
        'Local Runtime: AMD APU 2GB Low VRAM Mode',
        'Hybrid Runtime: Local Voice + Cloud Stems',
        'Cloud Runtime: Unbegrenzte Rechenpower für Studio HQ'
      ]
    },
    studio: {
      id: 'studio',
      label: 'AURORA MUSIC STUDIO',
      sublabel: 'DAW + AI Workspace',
      category: 'studio',
      description: 'Vollständige Produktionsumgebung mit 7 Workspaces (CREATE, EDIT, MIX, MASTER, VIDEO, GAME, ATC) und natürlicher AI-Command-Bar.',
      status: 'active',
      details: [
        '7 Integrierte Workspaces',
        'Multi-Track Timeline mit DRUMS, BASS, SYNTH, VOCAL',
        'ShivaCore Natural Language Command Bar'
      ]
    },
    outputs: {
      id: 'outputs',
      label: 'EXPERIENCE LAYER',
      sublabel: 'Music, Video & Shivamon Game',
      category: 'output',
      description: 'Nahtlose Weiterverarbeitung der produzierten Musik in interaktive Musikvideos und adaptive 7-Layer Game-Soundtracks.',
      status: 'synced',
      details: [
        'Music Video AI: Beat-synchrone Schnitte & Lipsync',
        'Game Music AI: 7-Layer State Machine für Shivamon',
        'Multi-Format Export (12 Formate & 10 Edits)'
      ]
    },
    atc_layer: {
      id: 'atc_layer',
      label: 'ATC ASSET LAYER & A-TOWNCHAIN',
      sublabel: 'Provenance & Ownership',
      category: 'blockchain',
      description: 'Unveränderliche Registrierung von Urheberrechten, Stimm-Zustimmungen und 6 Content-Hashes auf der A-TownChain.',
      status: 'synced',
      details: [
        'ATC-MUSIC-1.0 Standard (12 Asset-Kategorien)',
        '6-Punkte Audio-Hashing (Arrangement, MIDI, Stems, Master, Art, Meta)',
        'Voice Consent & Sample Clearance Verification'
      ]
    }
  };

  const currentNode = ARCHITECTURE_NODES[selectedNode] || ARCHITECTURE_NODES.agent;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl border border-indigo-500/20 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-indigo-300 font-mono text-[10px] font-bold">
                AURORA MUSIC AI v1.0
              </span>
              <span className="flex items-center gap-1 text-emerald-400 text-xs font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Master Architecture Synchronized
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight text-white">
              Native Music Intelligence Platform für Globus OS
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              <strong className="text-indigo-300">ShivaCore</strong> ist der Orchestrator · <strong className="text-indigo-300">Aurora Music AI</strong> ist die Intelligence-Plattform · <strong className="text-indigo-300">Aurora Music Studio</strong> ist die Benutzeroberfläche/DAW · <strong className="text-indigo-300">A-TownChain</strong> ist die Provenance- und Asset-Infrastruktur.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-4 py-2 bg-slate-800/80 rounded-2xl border border-slate-700 text-right">
              <div className="text-[10px] text-slate-400 font-mono">GLOBUS OS RUNTIME</div>
              <div className="text-xs font-bold text-indigo-300 font-mono">v1.0.4-SHIVA-PROD</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Flow Diagram */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-gray-900 tracking-wide uppercase">
              Interaktiver Architektur-Graph (Klicke auf einen Baustein)
            </h3>
            <p className="text-xs text-gray-500">
              Vollständige Signal- und Steuerkette von der Intent-Erfassung bis zur A-TownChain
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-bold">
            Live Interactive Map
          </span>
        </div>

        {/* Visual Architecture Tree */}
        <div className="space-y-4 max-w-4xl mx-auto">
          {/* Level 1: ShivaCore */}
          <div className="flex justify-center">
            <button
              onClick={() => setSelectedNode('shivacore')}
              className={`w-full max-w-md p-4 rounded-2xl border transition-all text-center cursor-pointer ${
                selectedNode === 'shivacore'
                  ? 'bg-slate-900 text-white border-indigo-500 shadow-lg ring-2 ring-indigo-500/30'
                  : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-black tracking-widest text-indigo-400">SHIVACORE</div>
              <div className="text-[11px] text-slate-300 font-mono">Global AI Orchestrator</div>
            </button>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-slate-400">
            <Icons.ChevronDown className="w-5 h-5 animate-bounce" />
          </div>

          {/* Level 2: Aurora Music Agent */}
          <div className="flex justify-center">
            <button
              onClick={() => setSelectedNode('agent')}
              className={`w-full max-w-md p-4 rounded-2xl border transition-all text-center cursor-pointer ${
                selectedNode === 'agent'
                  ? 'bg-indigo-600 text-white border-indigo-400 shadow-xl shadow-indigo-600/30 ring-2 ring-indigo-300'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-950 hover:bg-indigo-100'
              }`}
            >
              <div className="text-xs font-black tracking-widest uppercase">AURORA MUSIC AGENT</div>
              <div className="text-[11px] opacity-90 font-mono">Intent + Planning AI (15-Stufen Planer)</div>
            </button>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-slate-400">
            <Icons.ChevronDown className="w-5 h-5" />
          </div>

          {/* Level 3: 3 Pillars (Creative AI, Audio AI, Production AI) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => setSelectedNode('creative_ai')}
              className={`p-4 rounded-2xl border transition-all text-left cursor-pointer ${
                selectedNode === 'creative_ai'
                  ? 'bg-pink-50 border-pink-500 ring-2 ring-pink-500/20 shadow-md'
                  : 'bg-white border-gray-200 hover:border-pink-300'
              }`}
            >
              <div className="text-xs font-black text-pink-600 uppercase">1. Creative AI</div>
              <div className="text-[11px] font-bold text-gray-800">Lyrics & Composition</div>
              <div className="text-[10px] text-gray-500 mt-1">Lyrics · Composer · Melody · Harmony · Style · Arrangement</div>
            </button>

            <button
              onClick={() => setSelectedNode('audio_ai')}
              className={`p-4 rounded-2xl border transition-all text-left cursor-pointer ${
                selectedNode === 'audio_ai'
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                  : 'bg-white border-gray-200 hover:border-emerald-300'
              }`}
            >
              <div className="text-xs font-black text-emerald-600 uppercase">2. Audio AI</div>
              <div className="text-[11px] font-bold text-gray-800">Stems & Restoration</div>
              <div className="text-[10px] text-gray-500 mt-1">Analysis · 8-Stem · Restore · Separation · Enhancement · Sound Design</div>
            </button>

            <button
              onClick={() => setSelectedNode('production_ai')}
              className={`p-4 rounded-2xl border transition-all text-left cursor-pointer ${
                selectedNode === 'production_ai'
                  ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                  : 'bg-white border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="text-xs font-black text-blue-600 uppercase">3. Production AI</div>
              <div className="text-[11px] font-bold text-gray-800">MIDI, Mix & Master</div>
              <div className="text-[10px] text-gray-500 mt-1">MIDI · Mixing · Mastering · Automation · Export · Publishing</div>
            </button>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-slate-400">
            <Icons.ChevronDown className="w-5 h-5" />
          </div>

          {/* Level 4: Aurora Music Engine */}
          <div className="flex justify-center">
            <button
              onClick={() => setSelectedNode('engine')}
              className={`w-full max-w-lg p-4 rounded-2xl border transition-all text-center cursor-pointer ${
                selectedNode === 'engine'
                  ? 'bg-amber-500 text-white border-amber-600 shadow-lg ring-2 ring-amber-400'
                  : 'bg-amber-50 border-amber-200 text-amber-950 hover:bg-amber-100'
              }`}
            >
              <div className="text-xs font-black tracking-wider uppercase">AURORA MUSIC ENGINE</div>
              <div className="text-[11px] opacity-90 font-mono">Unified Audio Runtime (11 Sub-Engines & .aurplugin Host)</div>
            </button>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-slate-400">
            <Icons.ChevronDown className="w-5 h-5" />
          </div>

          {/* Level 5: Runtimes & Aurora Music Studio DAW */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              onClick={() => setSelectedNode('runtimes')}
              className={`p-4 rounded-2xl border transition-all text-left cursor-pointer ${
                selectedNode === 'runtimes'
                  ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-500/20'
                  : 'bg-white border-gray-200 hover:border-purple-300'
              }`}
            >
              <div className="text-xs font-black text-purple-600 uppercase">Hardware Compute</div>
              <div className="text-[11px] font-bold text-gray-800">Local APU / Hybrid / Cloud</div>
              <div className="text-[10px] text-gray-500 mt-1">AMD APU RDNA3 (2GB Low VRAM NF4) · CPU Offload · Cloud HQ</div>
            </button>

            <button
              onClick={() => setSelectedNode('studio')}
              className={`p-4 rounded-2xl border transition-all text-left cursor-pointer ${
                selectedNode === 'studio'
                  ? 'bg-slate-900 text-white border-slate-700 ring-2 ring-slate-600'
                  : 'bg-white border-gray-200 hover:border-gray-400'
              }`}
            >
              <div className="text-xs font-black text-emerald-400 uppercase">DAW & UI Workspace</div>
              <div className="text-[11px] font-bold text-gray-900 dark:text-white">Aurora Music Studio</div>
              <div className="text-[10px] text-gray-500 mt-1">CREATE · EDIT · MIX · MASTER · VIDEO · GAME · ATC</div>
            </button>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-slate-400">
            <Icons.ChevronDown className="w-5 h-5" />
          </div>

          {/* Level 6: Outputs (Music, Video, Game) */}
          <div className="flex justify-center">
            <button
              onClick={() => setSelectedNode('outputs')}
              className={`w-full max-w-lg p-4 rounded-2xl border transition-all text-center cursor-pointer ${
                selectedNode === 'outputs'
                  ? 'bg-indigo-900 text-white border-indigo-700 shadow-md ring-2 ring-indigo-500'
                  : 'bg-gray-50 border-gray-200 text-gray-800 hover:bg-gray-100'
              }`}
            >
              <div className="text-xs font-black uppercase">Experience Layer</div>
              <div className="text-[11px] text-gray-600 font-mono">Music · Video AI (Beat-Sync) · Game (Shivamon 7-Layer Adaptive Audio)</div>
            </button>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-slate-400">
            <Icons.ChevronDown className="w-5 h-5" />
          </div>

          {/* Level 7: ATC & A-TownChain */}
          <div className="flex justify-center">
            <button
              onClick={() => setSelectedNode('atc_layer')}
              className={`w-full max-w-md p-4 rounded-2xl border transition-all text-center cursor-pointer ${
                selectedNode === 'atc_layer'
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-xl shadow-emerald-600/30 ring-2 ring-emerald-300'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950 hover:bg-emerald-100'
              }`}
            >
              <div className="text-xs font-black tracking-wider uppercase">A-TOWNCHAIN (ATC ASSET LAYER)</div>
              <div className="text-[11px] opacity-90 font-mono">Provenance · SHA-256 Hashes · ATC-MUSIC-1.0 NFT Standard</div>
            </button>
          </div>
        </div>

        {/* Node Detail Inspector */}
        <div className="p-5 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <h4 className="font-bold text-sm text-white">{currentNode.label}</h4>
              <span className="text-xs text-indigo-400 font-mono">({currentNode.sublabel})</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-slate-300 rounded-md uppercase">
              Status: {currentNode.status}
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            {currentNode.description}
          </p>

          <div className="space-y-1.5 pt-1">
            <div className="text-[10px] uppercase font-mono text-slate-500 tracking-wider">Kernfunktionen:</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {currentNode.details.map((detail, idx) => (
                <div key={idx} className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60 text-[11px] text-slate-200 font-mono">
                  • {detail}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
