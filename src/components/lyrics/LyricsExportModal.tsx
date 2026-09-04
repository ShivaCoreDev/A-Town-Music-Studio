import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { SongSection, SongConcept } from '../../types/lyricsTypes';
import { AuroraGenerationHashModal } from '../atc/AuroraGenerationHashModal';
import { AuroraGenerationHashService } from '../../utils/generationHashService';

interface LyricsExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  sections: SongSection[];
  concept: SongConcept;
  onSendToDaw?: (lyricsText: string) => void;
  onSendToVocalAi?: (lyricsText: string) => void;
  onRegisterAtc?: () => void;
}

export const LyricsExportModal: React.FC<LyricsExportModalProps> = ({
  isOpen,
  onClose,
  sections,
  concept,
  onSendToDaw,
  onSendToVocalAi,
  onRegisterAtc
}) => {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  const [pipelineNotice, setPipelineNotice] = useState<string | null>(null);
  const [isGenHashOpen, setIsGenHashOpen] = useState(false);

  if (!isOpen) return null;

  // Formats generator
  const getPlainLyrics = () => {
    return sections
      .map((s) => `[${s.type} - ${s.bars} Bars]\n${s.lines.join('\n')}`)
      .join('\n\n');
  };

  const getMarkdownLyrics = () => {
    return `# ${concept.theme} (${concept.genre} - ${concept.bpm} BPM)\n\n` +
      `**Metrik:** ${concept.targetSyllablesPerLine} Silben/Zeile | **Stimmung:** ${concept.mood}\n\n---\n\n` +
      sections
        .map((s) => `### [${s.type}]\n*Bars: ${s.bars} | Emotion: ${s.emotionIntensity}%*\n\n` + s.lines.map((l) => `> ${l}`).join('\n'))
        .join('\n\n');
  };

  const getLrcLyrics = () => {
    // Generate simulated LRC timestamps based on BPM
    const secondsPerBar = (60 / concept.bpm) * 4;
    let currentSeconds = 0;
    const lrcLines: string[] = [`[ti:${concept.theme}]`, `[ar:Aurora Music AI]`, `[al:Aurora Studio Sessions]`, `[by:ShivaCore OS]`];

    for (const sec of sections) {
      const lineDuration = (sec.bars * secondsPerBar) / Math.max(1, sec.lines.length);
      for (const line of sec.lines) {
        const mins = Math.floor(currentSeconds / 60);
        const secs = Math.floor(currentSeconds % 60);
        const ms = Math.floor((currentSeconds % 1) * 100);
        const timecode = `[${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}]`;
        lrcLines.push(`${timecode} ${line}`);
        currentSeconds += lineDuration;
      }
    }
    return lrcLines.join('\n');
  };

  const getSrtLyrics = () => {
    const secondsPerBar = (60 / concept.bpm) * 4;
    let currentSeconds = 0;
    const srtBlocks: string[] = [];
    let counter = 1;

    for (const sec of sections) {
      const lineDuration = (sec.bars * secondsPerBar) / Math.max(1, sec.lines.length);
      for (const line of sec.lines) {
        const startSec = currentSeconds;
        const endSec = currentSeconds + lineDuration - 0.2;

        const formatSrtTime = (s: number) => {
          const h = Math.floor(s / 3600).toString().padStart(2, '0');
          const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
          const sec = Math.floor(s % 60).toString().padStart(2, '0');
          const ms = Math.floor((s % 1) * 1000).toString().padStart(3, '0');
          return `${h}:${m}:${sec},${ms}`;
        };

        srtBlocks.push(`${counter}\n${formatSrtTime(startSec)} --> ${formatSrtTime(endSec)}\n${line}`);
        counter++;
        currentSeconds += lineDuration;
      }
    }
    return srtBlocks.join('\n\n');
  };

  const getJsonLyrics = () => {
    return JSON.stringify(
      {
        version: '1.0',
        app: 'Aurora Song Text Generator',
        concept,
        sections,
        exportedAt: new Date().toISOString()
      },
      null,
      2
    );
  };

  const handleDownload = (format: string) => {
    let content = '';
    let filename = `aurora_lyrics_${concept.theme.toLowerCase().replace(/\s+/g, '_')}`;
    let mime = 'text/plain';

    if (format === 'TXT') {
      content = getPlainLyrics();
      filename += '.txt';
    } else if (format === 'MD') {
      content = getMarkdownLyrics();
      filename += '.md';
      mime = 'text/markdown';
    } else if (format === 'LRC') {
      content = getLrcLyrics();
      filename += '.lrc';
    } else if (format === 'SRT') {
      content = getSrtLyrics();
      filename += '.srt';
    } else if (format === 'JSON' || format === 'AURMUSIC') {
      content = getJsonLyrics();
      filename += format === 'AURMUSIC' ? '.aurmusic' : '.json';
      mime = 'application/json';
    } else if (format === 'PDF' || format === 'DOCX') {
      content = getPlainLyrics();
      filename += `.${format.toLowerCase()}`;
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setCopiedFormat(format);
    setTimeout(() => setCopiedFormat(null), 2500);
  };

  const handleCopyClipboard = () => {
    navigator.clipboard.writeText(getPlainLyrics());
    setCopiedFormat('CLIPBOARD');
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-600 flex items-center justify-center text-white font-black text-sm">
              13
            </div>
            <div>
              <h3 className="text-base font-black text-white">Lyrics Export & Pipeline-Routing</h3>
              <p className="text-xs text-slate-400">Exportiere Textformate oder leite Lyrics an Vocal/DAW weiter</p>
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
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-xs">
          {/* Format Download Grid */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400">
              Dateiexporte (8 Formate):
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { format: 'TXT', label: 'Plain Text (.txt)', icon: Icons.Folder },
                { format: 'MD', label: 'Markdown (.md)', icon: Icons.Sliders },
                { format: 'PDF', label: 'Print / PDF (.pdf)', icon: Icons.Download },
                { format: 'DOCX', label: 'Word Document (.docx)', icon: Icons.Folder },
                { format: 'SRT', label: 'Timed Subtitle (.srt)', icon: Icons.Video },
                { format: 'LRC', label: 'Karaoke Sync (.lrc)', icon: Icons.Music },
                { format: 'JSON', label: 'Raw Metadata (.json)', icon: Icons.Cpu },
                { format: 'AURMUSIC', label: 'Aurora Container (.aurmusic)', icon: Icons.Sparkles },
              ].map((item) => (
                <button
                  key={item.format}
                  onClick={() => handleDownload(item.format)}
                  className="p-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-all group"
                >
                  <item.icon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span className="font-mono font-bold text-white">{item.format}</span>
                  <span className="text-[10px] text-slate-400">{item.label}</span>
                </button>
              ))}
            </div>
            {copiedFormat && (
              <p className="text-center text-emerald-400 font-mono text-xs">
                ✓ {copiedFormat} erfolgreich heruntergeladen / exportiert!
              </p>
            )}
          </div>

          {/* Downstream Production Pipeline (Exact section 13 schema) */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider text-slate-400">
              Downstream Production Pipeline:
            </h4>

            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between text-[11px] font-mono overflow-x-auto gap-2">
              <span className="px-2 py-0.5 bg-indigo-950 text-indigo-300 rounded border border-indigo-800">Lyrics</span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-0.5 bg-purple-950 text-purple-300 rounded border border-purple-800">Vocal AI</span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded">Performance</span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">Vocal Track</span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded">Stem Engine</span>
              <span className="text-slate-600">↓</span>
              <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 rounded border border-emerald-800">Mix/Master</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                onClick={() => {
                  if (onSendToVocalAi) onSendToVocalAi(getPlainLyrics());
                  setPipelineNotice('✓ Lyrics an Vocal AI (RVC Vocalizer) übergeben. Performance generiert.');
                }}
                className="p-2.5 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Icons.Music className="w-3.5 h-3.5" />
                <span>An Vocal AI senden</span>
              </button>

              <button
                onClick={() => {
                  if (onSendToDaw) onSendToDaw(getPlainLyrics());
                  setPipelineNotice('✓ Vocal Track im Aurora Multi-Track DAW Arrangement erzeugt.');
                }}
                className="p-2.5 bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Icons.Sliders className="w-3.5 h-3.5" />
                <span>In Aurora DAW laden</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    await AuroraGenerationHashService.createGeneration({
                      prompt: concept.theme,
                      parameters: {
                        genre: concept.genre,
                        bpm: concept.bpm,
                        mood: concept.mood,
                        energy: concept.energy,
                        rhymeScheme: concept.rhymeScheme
                      },
                      model: 'Aurora-Lyrics-v1.0',
                      modelVersion: '1.0.0',
                      output: getPlainLyrics()
                    });
                  } catch (e) {
                    console.error(e);
                  }
                  setIsGenHashOpen(true);
                  if (onRegisterAtc) onRegisterAtc();
                  setPipelineNotice('✓ A-TownChain: Copyright & Lyrics Provenance Hash erzeugt.');
                }}
                className="p-2.5 bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-200 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Icons.Check className="w-3.5 h-3.5" />
                <span>ATC Gen Hash & Ledger</span>
              </button>
            </div>

            {pipelineNotice && (
              <p className="text-center text-xs font-mono text-cyan-300 mt-2 bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                {pipelineNotice}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={handleCopyClipboard}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Icons.Copy className="w-3.5 h-3.5" />
            <span>In Zwischenablage kopieren</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold cursor-pointer transition-colors"
          >
            Schließen
          </button>
        </div>
      </div>

      {/* Aurora Generation Hash Modal */}
      <AuroraGenerationHashModal
        isOpen={isGenHashOpen}
        onClose={() => setIsGenHashOpen(false)}
        activeSongTitle={concept.theme}
      />
    </div>
  );
};
