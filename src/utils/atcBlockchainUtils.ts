import { AtcAssetPackage } from '../types/toolchainTypes';

/**
 * Calculates SHA-256 checksum string for any text / JSON payload
 */
export async function computeSha256(content: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(content);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generates an immutable A-TownChain (ATC) Asset Package for Globus OS
 */
export async function createAtcMusicPackage(params: {
  title: string;
  artist: string;
  genre: string;
  bpm: number;
  key: string;
  duration: string;
  lyrics: string;
  audioUrl?: string;
  coverUrl?: string;
}): Promise<AtcAssetPackage> {
  const pseudoBlock = Math.floor(1082400 + Math.random() * 4500);
  const rawMetaString = JSON.stringify({
    ...params,
    network: 'A-TownChain-Mainnet',
    chainNode: 'ShivaCore-Genesis-Node-01',
    standard: 'ATC-721-MUSIC',
    timestamp: new Date().toISOString()
  });

  const fullHash = await computeSha256(rawMetaString);
  const assetId = `ATC-MUSIC-${fullHash.substring(0, 8).toUpperCase()}-${fullHash.substring(fullHash.length - 6).toUpperCase()}`;

  const midiHash = await computeSha256(`MIDI-${params.title}-${params.key}-${params.bpm}`);
  const audioHash = await computeSha256(params.audioUrl || `AUDIO-${params.title}`);
  const coverHash = await computeSha256(params.coverUrl || `COVER-${params.title}`);

  return {
    assetId,
    sha256Hash: fullHash,
    blockHeight: pseudoBlock,
    timestamp: new Date().toISOString(),
    contractStandard: 'ATC-721-MUSIC',
    tokenUri: `ipfs://bafybeic${fullHash.substring(0, 32)}/metadata.json`,
    metadata: {
      title: params.title,
      artist: params.artist || 'A-Town Producer',
      genre: params.genre,
      bpm: params.bpm,
      key: params.key,
      duration: params.duration,
      lyricsLrc: params.lyrics,
      midiDataHash: `0x${midiHash}`,
      stemsAvailable: ['Vocals', 'Drums', 'Bass', 'Synth/Instrumental'],
      audioMasterHash: `0x${audioHash}`,
      coverArtHash: `0x${coverHash}`
    }
  };
}

export function downloadAtcAssetManifest(atcPackage: AtcAssetPackage) {
  const json = JSON.stringify(atcPackage, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${atcPackage.assetId.toLowerCase()}_atc_manifest.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
