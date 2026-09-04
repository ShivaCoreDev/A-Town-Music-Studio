import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AurMusicProject } from '../../types/toolchainTypes';

interface AurMusicProjectSectionProps {
  onLoadProjectIntoStudio?: (project: AurMusicProject) => void;
}

export const AurMusicProjectSection: React.FC<AurMusicProjectSectionProps> = ({
  onLoadProjectIntoStudio
}) => {
  const [projectData, setProjectData] = useState<AurMusicProject>({
    formatVersion: 'aurmusic-1.0',
    projectTitle: 'Cyberpunk Skyline (Aurora Master)',
    artist: 'A-Town AI & ShivaCore Collective',
    bpm: 140,
    key: 'F# Minor',
    scale: 'Natural Minor',
    createdAt: new Date().toISOString(),
    lastModified: new Date().toISOString(),
    structure: {
      sections: [
        { name: 'Intro', bars: 8, energy: 30 },
        { name: 'Verse 1', bars: 16, energy: 65 },
        { name: 'Pre-Chorus', bars: 8, energy: 80 },
        { name: 'Chorus (Drop)', bars: 16, energy: 95 },
        { name: 'Verse 2', bars: 16, energy: 70 },
        { name: 'Bridge', bars: 8, energy: 85 },
        { name: 'Final Chorus', bars: 16, energy: 100 },
        { name: 'Outro', bars: 8, energy: 40 }
      ]
    },
    files: {
      projectJson: true,
      arrangementJson: true,
      lyricsJson: true,
      melodyMid: true,
      chordsMid: true,
      stemsCount: 8,
      mixPreset: 'Club Trap / Heavy 808',
      masterPreset: 'Streaming -14 LUFS / True-Peak -0.8 dB'
    },
    provenance: {
      atcAssetId: 'ATC-MUSIC-2026-09-4182a',
      projectHash: '0x8849bca7140f293d01eef982c765a0b938f',
      aiDisclosure: '100% AI Generated (ShivaCore)'
    }
  });

  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Generate & Download the .aurmusic project file
  const handleDownloadAurmusic = () => {
    const payload = JSON.stringify(projectData, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectData.projectTitle.toLowerCase().replace(/\s+/g, '_')}.aurmusic`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-teal-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-teal-500/20 text-white">
            <Icons.Folder className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight">Aurora Project Format (.aurmusic)</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Format v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Vollständiges Projekt-Bundle inklusive Arrangement, Lyrics, MIDI, Stems, Mix & Metadaten
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadAurmusic}
            className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs shadow-md shadow-teal-500/20 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <Icons.Download className="w-4 h-4" />
            <span>.aurmusic Datei Herunterladen</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3 bg-teal-950/60 border border-teal-500/60 rounded-xl text-xs font-mono text-teal-300 flex items-center gap-2 animate-in fade-in">
          <Icons.CheckCircle className="w-4 h-4 text-teal-400" />
          <span>Projekt erfolgreich als <strong>{projectData.projectTitle}.aurmusic</strong> exportiert!</span>
        </div>
      )}

      {/* Container Tree Structure View */}
      <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 font-mono text-xs space-y-4">
        <div className="flex justify-between items-center text-slate-400 border-b border-slate-800 pb-2">
          <span className="font-bold text-teal-300">song.aurmusic Bundle-Struktur:</span>
          <span className="text-[11px] text-slate-500">ATC Provenance Verified</span>
        </div>

        <div className="space-y-1 text-slate-300 text-xs">
          <div className="text-teal-400 font-bold">📦 {projectData.projectTitle}.aurmusic/</div>
          <div className="pl-4 text-slate-400">├── 📄 project.json <span className="text-slate-600">(Globales Projekt-Manifest, BPM: 140, F# Minor)</span></div>
          <div className="pl-4 text-slate-400">├── 📄 arrangement.json <span className="text-slate-600">(8 Sektionen, Taktlängen & Energieverläufe)</span></div>
          <div className="pl-4 text-slate-400">├── 📄 lyrics.json <span className="text-slate-600">(Synchronisierte Lyrics mit Zeitstempeln & Reimschema)</span></div>
          <div className="pl-4 text-slate-400">├── 🎹 melody.mid <span className="text-slate-600">(SMF Type 0 MIDI Topline & Melodie)</span></div>
          <div className="pl-4 text-slate-400">├── 🎹 chords.mid <span className="text-slate-600">(Vollständige Akkordprogression)</span></div>
          <div className="pl-4 text-slate-400">├── 📁 vocals/ <span className="text-slate-600">(Lead Vocal, Adlibs, Backings & Formanten)</span></div>
          <div className="pl-4 text-slate-400">├── 📁 stems/ <span className="text-slate-600">(8 Einzelaudiospuren: Vocals, Drums, Bass, Piano, Synth...)</span></div>
          <div className="pl-4 text-slate-400">├── 📁 samples/ <span className="text-slate-600">(One-Shots, Sound FX & BeatDNA Profile)</span></div>
          <div className="pl-4 text-slate-400">├── 📁 mix/ <span className="text-slate-600">(Kanalzüge, Fader, EQs, Dynamic Sidechain Profil)</span></div>
          <div className="pl-4 text-slate-400">├── 📁 master/ <span className="text-slate-600">(Unkomprimierter 24-Bit WAV Master & True-Peak Limiter)</span></div>
          <div className="pl-4 text-slate-400">├── 📁 video/ <span className="text-slate-600">(Music Video Storyboard & Beat-Sync Keyframes)</span></div>
          <div className="pl-4 text-slate-400">└── 📁 metadata/ <span className="text-slate-600">(A-TownChain Provenance, Hash & AI Disclosure)</span></div>
        </div>
      </div>

      {/* Project Metadata Snapshot */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-500 font-mono block">ATC ASSET ID</span>
          <span className="font-mono font-bold text-teal-400">{projectData.provenance.atcAssetId}</span>
        </div>
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-500 font-mono block">SEKTIONEN</span>
          <span className="font-bold text-white">{projectData.structure.sections.length} Song-Teile</span>
        </div>
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-500 font-mono block">ISOLIERTE STEMS</span>
          <span className="font-bold text-white">{projectData.files.stemsCount} Spuren verpackt</span>
        </div>
        <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-500 font-mono block">AI DISCLOSURE</span>
          <span className="font-bold text-emerald-400">{projectData.provenance.aiDisclosure}</span>
        </div>
      </div>

    </div>
  );
};
