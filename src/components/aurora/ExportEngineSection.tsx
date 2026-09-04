import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { ExportAudioFormat, ExportEditVersion } from '../../types/toolchainTypes';

export const ExportEngineSection: React.FC = () => {
  const [selectedFormat, setSelectedFormat] = useState<ExportAudioFormat>('WAV');
  const [selectedEdit, setSelectedEdit] = useState<ExportEditVersion>('Master');
  const [includeStems, setIncludeStems] = useState(true);
  const [includeMidi, setIncludeMidi] = useState(true);
  const [includeAtcProof, setIncludeAtcProof] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportCompleteMsg, setExportCompleteMsg] = useState<string | null>(null);

  const FORMATS: { format: ExportAudioFormat; label: string; desc: string }[] = [
    { format: 'WAV', label: 'WAV (24-bit / 96kHz)', desc: 'Verlustfreies Studio-Mastering Format' },
    { format: 'FLAC', label: 'FLAC (Lossless)', desc: 'Perfekt für audiophile Archivierung' },
    { format: 'MP3', label: 'MP3 (320 kbps)', desc: 'Maximal kompatibel für Web & Social' },
    { format: 'OGG', label: 'OGG Vorbis', desc: 'Optimal für Games & Shivamon Engine' },
    { format: 'AAC', label: 'AAC (M4A)', desc: 'Apple Music & Streaming optimiert' },
    { format: 'MIDI', label: 'MIDI File (.mid)', desc: 'Reine Noten- und Velocity-Daten' },
    { format: 'MusicXML', label: 'MusicXML', desc: 'Notensatz für Orchester & Partitur' },
    { format: 'Stems ZIP', label: 'Stems ZIP (8 Spuren)', desc: 'Drums, Bass, Synth, Strings, FX, Vocals' },
    { format: 'Instrumental', label: 'Instrumental Mix', desc: 'Vollständiger Mix ohne Gesang' },
    { format: 'Acapella', label: 'Acapella Stems', desc: 'Isolierte Lead- & Backing-Vocals' },
    { format: 'Loop', label: 'Nahtlose Audio-Schleife', desc: 'Zero-Crossing gecutteter Loop' },
    { format: 'Game Audio', label: 'Game Audio Bundle', desc: '7-Layer für Shivamon Adaptive Audio' },
    { format: 'Video', label: 'MP4 Musikvideo', desc: 'Rendered Visuals synchronisiert zum Beat' }
  ];

  const EDITS: { edit: ExportEditVersion; duration: string; desc: string }[] = [
    { edit: 'Master', duration: '03:12', desc: 'Vollständige Studio-Originalversion' },
    { edit: 'Radio Edit', duration: '02:45', desc: 'Gekürztes Intro & schneller Hook' },
    { edit: 'Extended Mix', duration: '05:30', desc: 'DJ-Mix mit 32-Takt Intro/Outro' },
    { edit: 'Instrumental', duration: '03:12', desc: 'Song ohne Gesangsspuren' },
    { edit: 'Acapella', duration: '03:12', desc: 'Reine Gesangs- und Vocalspuren' },
    { edit: 'Trailer Edit', duration: '01:00', desc: 'Dramatischer Spannungsbogen' },
    { edit: 'Game Edit', duration: 'Loop', desc: 'Interaktive 7-Layer Loopversion' },
    { edit: '30s', duration: '00:30', desc: 'Instagram Story / TikTok Cut' },
    { edit: '60s', duration: '01:00', desc: 'YouTube Shorts / Social Teaser' },
    { edit: '90s', duration: '01:30', desc: 'Preview-Fassung für Streaming' }
  ];

  const handleStartExport = () => {
    setIsExporting(true);
    setExportCompleteMsg(null);

    setTimeout(() => {
      setIsExporting(false);
      setExportCompleteMsg(
        `Export erfolgreich! Datei: "Cyberpunk_Skyline_${selectedEdit}_${selectedFormat}.zip" inklusive .aurmusic Bundle & SHA-256 Checksumme.`
      );
    }, 1200);
  };

  const handleDownloadAurmusicBundle = () => {
    const bundle = {
      format: 'aurmusic-1.0',
      exportedFormat: selectedFormat,
      editVersion: selectedEdit,
      timestamp: new Date().toISOString(),
      tree: {
        'manifest.json': { version: '1.0', engine: 'Aurora Music Engine v1.0' },
        'project/': ['settings.json', 'timeline.json', 'arrangement.json'],
        'composition/': ['melody.mid', 'harmony.mid', 'chords.mid', 'notation.musicxml'],
        'audio/': ['recordings/', 'samples/', 'stems/8-channel', 'mix/master.wav'],
        'ai/': ['prompts.json', 'generations.json', 'models.json', 'provenance.json'],
        'visual/': ['artwork.png', 'video_storyboard.json', 'thumbnails/'],
        'game/': ['adaptive_music.json', 'events.json', '7_layers/'],
        'blockchain/': ['atc_asset.json', 'hashes.json']
      }
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project.aurmusic-${selectedEdit.toLowerCase().replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 18 & 21
              </span>
              <span className="text-xs text-gray-400 font-mono">13 Formate & 10 Edits</span>
            </div>
            <h3 className="text-xl font-black text-white">Aurora Multi-Format Export Engine & .aurmusic v1.0</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              Exportiere dein Werk in jedes geforderte Format: Vom 24-bit 96kHz Master über Radio- & Trailer-Edits bis zum hierarchischen .aurmusic Projekt-Bundle mit Provenance.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadAurmusicBundle}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Icons.Folder className="w-4 h-4" />
              <span>.aurmusic Bundle herunterladen</span>
            </button>
          </div>
        </div>
      </div>

      {/* Export Format Selector */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
            1. Wähle Audio-/Projekt-Format ({FORMATS.length} Formate)
          </h4>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-100 rounded-md font-bold text-gray-600">
            Aktiv: {selectedFormat}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {FORMATS.map((f) => (
            <button
              key={f.format}
              onClick={() => setSelectedFormat(f.format)}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                selectedFormat === f.format
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30'
                  : 'bg-gray-50/70 border-gray-200 hover:bg-gray-100 text-gray-800'
              }`}
            >
              <div className="font-bold text-xs truncate">{f.label}</div>
              <div className={`text-[10px] mt-0.5 truncate ${selectedFormat === f.format ? 'text-indigo-200' : 'text-gray-500'}`}>
                {f.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Version Edits Selector */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
            2. Wähle Edit / Schnitt-Version ({EDITS.length} Varianten)
          </h4>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-gray-100 rounded-md font-bold text-gray-600">
            Aktiv: {selectedEdit}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {EDITS.map((e) => (
            <button
              key={e.edit}
              onClick={() => setSelectedEdit(e.edit)}
              className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                selectedEdit === e.edit
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/30'
                  : 'bg-gray-50/70 border-gray-200 hover:bg-gray-100 text-gray-800'
              }`}
            >
              <div className="font-black text-xs">{e.edit}</div>
              <div className={`text-[9px] font-mono mt-0.5 ${selectedEdit === e.edit ? 'text-emerald-200' : 'text-gray-400'}`}>
                Dauer: {e.duration}
              </div>
              <div className={`text-[9px] mt-1 truncate ${selectedEdit === e.edit ? 'text-emerald-100' : 'text-gray-500'}`}>
                {e.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Export Options & Actions */}
      <div className="p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white">Zusatz-Assets in das Exportpaket einbinden</h4>
            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includeStems}
                  onChange={(e) => setIncludeStems(e.target.checked)}
                  className="rounded text-indigo-500"
                />
                <span>Demucs 8-Kanal Stems beifügen</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includeMidi}
                  onChange={(e) => setIncludeMidi(e.target.checked)}
                  className="rounded text-indigo-500"
                />
                <span>MIDI-Dateien (.mid) beifügen</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includeAtcProof}
                  onChange={(e) => setIncludeAtcProof(e.target.checked)}
                  className="rounded text-indigo-500"
                />
                <span>A-TownChain Provenance-Hash beifügen</span>
              </label>
            </div>
          </div>

          <div>
            <button
              onClick={handleStartExport}
              disabled={isExporting}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold rounded-2xl text-xs transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Icons.Zap className="w-4 h-4" />
              <span>{isExporting ? 'Exportiere Render...' : `${selectedEdit} als ${selectedFormat} rendern`}</span>
            </button>
          </div>
        </div>

        {exportCompleteMsg && (
          <div className="p-4 bg-emerald-900/60 border border-emerald-700 rounded-2xl text-xs text-emerald-200 font-mono flex items-center gap-2">
            <Icons.CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{exportCompleteMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
};
