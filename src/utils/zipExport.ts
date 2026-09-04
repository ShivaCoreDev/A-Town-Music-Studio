import JSZip from 'jszip';
import { SongResult, AudioExportFormat } from '../../types';

export interface BulkExportProgress {
  currentTrackIndex: number;
  totalTracks: number;
  currentTrackName: string;
  percent: number;
}

/**
 * Downloads multiple tracks as a single organized ZIP archive.
 */
export async function exportTracksToZip(
  tracks: SongResult[],
  onProgress?: (progress: BulkExportProgress) => void
): Promise<void> {
  if (!tracks || tracks.length === 0) return;

  const zip = new JSZip();
  const folder = zip.folder("A-Town-Studio-Export") || zip;

  const total = tracks.length;

  for (let i = 0; i < total; i++) {
    const track = tracks[i];
    const safeTitle = (track.title || `Track_${i + 1}`).replace(/[/\\?%*:|"<>]/g, '-').trim();
    const trackFolder = folder.folder(`${i + 1}_${safeTitle}`) || folder;

    if (onProgress) {
      onProgress({
        currentTrackIndex: i + 1,
        totalTracks: total,
        currentTrackName: safeTitle,
        percent: Math.round((i / total) * 90)
      });
    }

    // 1. Audio file
    if (track.audioUrl) {
      try {
        const response = await fetch(track.audioUrl);
        const blob = await response.blob();
        const ext = track.exportFormat ? track.exportFormat.toLowerCase() : 'wav';
        trackFolder.file(`${safeTitle}.${ext}`, blob);
      } catch (err) {
        console.warn(`Could not fetch audio for track ${safeTitle}:`, err);
      }
    }

    // 2. Lyrics
    if (track.lyrics) {
      trackFolder.file(`${safeTitle}_Lyrics.txt`, track.lyrics);
    }

    // 3. Metadata & Production Info
    const infoContent = `================================================
A-TOWN MUSIK STUDIO - TRACK PRODUCTION REPORT
================================================
Title: ${track.title || 'Untitled'}
Duration: ${track.duration}
BPM: ${track.bpm || 'Auto'}
Key / Tonart: ${track.musicalKey || 'Standard'}
Format: ${track.exportFormat || 'WAV (24-bit Lossless)'}
Mastering Profile: ${track.masteringPreset || 'Standard Studio'}
${track.smartMixApplied ? `Smart Mix: Aktiv (${track.smartMixPreset || 'Auto-Optimized'})` : ''}
${track.voiceReferenceUsed ? `Voice Reference Seed: Integriert in Vocal-Engine` : ''}
Created Date: ${track.timestamp ? new Date(track.timestamp).toLocaleString('de-DE') : new Date().toLocaleString('de-DE')}

--- STYLE PROMPT ---
${track.originalPrompt || track.fullPrompt || 'A-Town AI Audio Engine'}

--- LYRICS & STRUCTURE ---
${track.lyrics || '(Reines Instrumental)'}

================================================
Exported with A-Town Musik Studio
`;
    trackFolder.file(`${safeTitle}_Info.txt`, infoContent);
  }

  if (onProgress) {
    onProgress({
      currentTrackIndex: total,
      totalTracks: total,
      currentTrackName: "Komprimiere Archiv...",
      percent: 95
    });
  }

  // Generate zip file blob
  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });

  // Trigger download in browser
  const downloadUrl = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = `A-Town-Studio-Tracks-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(downloadUrl);

  if (onProgress) {
    onProgress({
      currentTrackIndex: total,
      totalTracks: total,
      currentTrackName: "Download gestartet",
      percent: 100
    });
  }
}
