export type MusicEngineId = 
  | 'musicgen'
  | 'suno'
  | 'udio'
  | 'ace_step'
  | 'stable_audio'
  | 'yue'
  | 'diffrhythm'
  | 'riffusion';

export interface MusicEngineProfile {
  id: MusicEngineId;
  name: string;
  provider: string;
  architecture: string;
  sampleRate: string;
  maxLength: string;
  strengths: string;
  latency: 'Ultra-Fast' | 'Real-time' | 'Studio HQ' | 'Deep Compute';
  isLocalAvailable: boolean;
  status: 'online' | 'ready' | 'standby';
}

export type PipelineStepId = 
  | 'prompt'
  | 'lyrics_ai'
  | 'song_structure_ai'
  | 'genre_style_ai'
  | 'melody_ai'
  | 'arrangement_ai'
  | 'music_generator'
  | 'vocal_generator'
  | 'mix_master_ai'
  | 'final_song';

export interface PipelineStep {
  id: PipelineStepId;
  title: string;
  category: string;
  description: string;
  outputSummary?: string;
  isCompleted: boolean;
  isRunning: boolean;
}

export interface MidiNote {
  note: string; // e.g. "D4", "F4", "A4"
  midiNumber: number; // 62, 65, 69
  startBeat: number; // 0, 1, 2...
  durationBeats: number; // 1, 2, 0.5...
  velocity: number; // 0 to 127
}

export interface MidiTrackData {
  title: string;
  key: string;
  bpm: number;
  timeSignature: string;
  notes: MidiNote[];
  chords: string[];
}

export interface BeatPatternData {
  genre: string;
  bpm: number;
  key: string;
  sub808Tune: string;
  sub808Glide: boolean;
  sub808Drive: number;
  hiHatPattern: '1/8' | '1/16' | '1/32 Rolls' | 'Triplet Swung';
  kickPattern: 'Standard 4-on-floor' | 'Syncopated Trap' | 'Boom Bap Heavy';
  snareClap: 'Crisp Clap' | 'Heavy Trap Snare' | 'Layered Rimshot';
  grooveSwing: number; // 0 to 100%
}

export interface VocalAiSettings {
  engine: 'RVC' | 'So-VITS-SVC' | 'OpenVoice' | 'Fish Speech' | 'XTTS';
  vocalStyle: 'Aggressive Lead' | 'Melodic Auto-Tune' | 'Smooth Soul' | 'Choir / Harmonies' | 'Whisper / Adlibs';
  pitchCorrection: number; // 0 to 100%
  harmoniesEnabled: boolean;
  harmonyIntervals: string[]; // e.g. ['+3rd', '-5th', 'Octave']
  formantShift: number; // -12 to +12
  backingVocals: boolean;
}

export interface DawTrack {
  id: string;
  name: string;
  type: 'vocals' | 'beat' | 'bass' | 'midi';
  color: string;
  volume: number; // 0 to 1
  pan: number; // -1 to +1
  muted: boolean;
  solo: boolean;
  waveformPattern: number[]; // 16 sample amplitude points
  clips: {
    id: string;
    startBar: number;
    durationBars: number;
    label: string;
  }[];
}

// ----------------------------------------------------
// Aurora Music AI v1.0 Extensions
// ----------------------------------------------------

// 1. Audio Restoration AI (Aurora Audio Restore)
export interface AudioRestoreOptions {
  noiseReductionDb: number; // 0 to -40 dB
  humRemovalHz: 50 | 60 | 'off';
  clickCrackleRemoval: boolean;
  deReverbAmount: number; // 0 to 100%
  deClipLevel: number; // 0 to 100%
  spectralRepair: boolean;
  voiceEnhancement: 'natural' | 'broadcast' | 'warm_tube' | 'air_clarity';
  upsampling: 'none' | '96kHz/24-bit' | '192kHz/32-bit float';
}

export interface AudioRestoreAnalysis {
  snrDb: number;
  detectedHumHz: number | null;
  clippedPeaksCount: number;
  reverbTailSec: number;
  spectralDamageScore: number; // 0-100
  restoredClarityIndex: number; // 0-100
}

// 2. Stem Processing AI (Aurora Stem Engine)
export type StemType = 'vocals' | 'drums' | 'bass' | 'guitar' | 'piano' | 'synth' | 'strings' | 'fx' | 'other';

export interface StemTrackItem {
  id: string;
  type: StemType;
  name: string;
  volume: number;
  pan: number;
  isMuted: boolean;
  isSolo: boolean;
  status: 'original' | 'enhanced' | 'replaced' | 'regenerated';
  waveformPattern: number[];
  color: string;
}

// 3. Sound Design AI & Sample/Loop AI
export type SoundDesignCategory = 
  | 'synthesizers'
  | 'sub808s'
  | 'impacts'
  | 'risers'
  | 'whooshes'
  | 'ui_sounds'
  | 'game_sounds'
  | 'sci_fi_fx'
  | 'cyberpunk_fx'
  | 'ambient_textures'
  | 'horror_fx'
  | 'cinematic_fx';

export interface SoundDesignPreset {
  id: string;
  name: string;
  category: SoundDesignCategory;
  description: string;
  durationSec: number;
  sampleRate: string;
  tags: string[];
  gameTarget?: 'Shivamon Game Engine' | 'General DAW' | 'Film/Trailer';
}

export interface SampleLoopItem {
  id: string;
  title: string;
  type: 'one_shot' | 'loop';
  category: 'drum' | 'bass' | 'synth' | 'vocal' | 'fx' | 'guitar' | 'piano' | 'ambient';
  bpm: number;
  key: string;
  bars: number;
  mood: string;
  energy: number;
}

// 4. BeatDNA Model
export interface BeatDnaData {
  bpm: number;
  timeSignature: '4/4' | '3/4' | '6/8' | '5/4';
  genre: string;
  swingPercent: number;
  grooveType: 'Tight Quantum' | 'MPC 60 Swing' | 'Dilla Micro-Shift' | 'Trap Triplet Push';
  kickPatternString: string;
  snarePatternString: string;
  hatPatternString: string;
  bassPatternString: string;
  energyScore: number; // 1-100
  complexityScore: number; // 1-100
  dnaHash: string;
}

// 5. Game Music AI & Interactive Music Engine (Shivamon Engine)
export type GameMusicState = 
  | 'exploration'
  | 'discovery'
  | 'enemy_detected'
  | 'combat'
  | 'boss'
  | 'boss_phase_2'
  | 'low_hp'
  | 'victory';

export interface GameMusicLayer {
  id: string;
  name: string;
  role: 'Ambient' | 'Percussion' | 'Bass' | 'Harmony' | 'Melody' | 'Combat Intensity' | 'Boss Tension';
  activeInStates: GameMusicState[];
  volume: number; // 0-1
  isMuted: boolean;
  color: string;
}

// 6. Music Video AI
export interface MusicVideoScene {
  id: string;
  startSec: number;
  endSec: number;
  barRange: string;
  sceneType: 'Intro establishing shot' | 'Close-up vocal performance' | 'Beat-drop visual flash' | 'Cinematic cyberpunk drive' | 'Action climax';
  visualPrompt: string;
  cameraMovement: 'Slow push in' | 'Dynamic orbit 360' | 'FPV fast zoom' | 'Low-angle pan' | 'Glitch whip-pan';
  lightingVfx: 'Neon Teal & Purple Rim' | 'Strobe on Kick drum' | 'Holographic volumetric fog' | 'Dark cinematic noir';
  lipSyncTarget: 'Lead Vocalist AI' | 'Avatar' | 'None (B-Roll)';
}

// 7. Model Router & Local AI Runtime (Globus OS)
export type InferrerTarget = 'local_amd_apu' | 'cloud_api' | 'hybrid';

export interface ModelRouterConfig {
  mode: InferrerTarget;
  isOfflineMode: boolean;
  detectedHardware: {
    gpuVendor: string;
    ramGb: number;
    vramGb: number;
    lowVramOptimization: boolean;
  };
  allowedCloudServices: string[];
  maxLatencyMs: number;
  privacyLevel: 'Strict Local (Air-Gapped)' | 'Standard Encryption' | 'Public Cloud Cloud-burst';
}

// 8. Vocal AI Consent & Identity Verification System
export interface VocalConsentProfile {
  voiceId: string;
  artistName: string;
  consentStatus: 'verified_consented' | 'open_source_community' | 'synthetic_original';
  contractLicenseId: string;
  allowCommercialUse: boolean;
  allowVoiceConversion: boolean;
  signatureVerificationHash: string;
}

// 9. .aurmusic Project Bundle
export interface AurMusicProject {
  formatVersion: 'aurmusic-1.0';
  projectTitle: string;
  artist: string;
  bpm: number;
  key: string;
  scale: string;
  createdAt: string;
  lastModified: string;
  structure: {
    sections: { name: string; bars: number; energy: number }[];
  };
  files: {
    projectJson: boolean;
    arrangementJson: boolean;
    lyricsJson: boolean;
    melodyMid: boolean;
    chordsMid: boolean;
    stemsCount: number;
    mixPreset: string;
    masterPreset: string;
  };
  provenance: {
    atcAssetId: string;
    projectHash: string;
    aiDisclosure: string;
  };
}

// 10. A-TownChain Provenance & Extended Asset
export interface AtcProvenanceRecord {
  assetId: string;
  creatorId: string;
  creationTimestamp: string;
  projectHash: string;
  masterHash: string;
  metadataHash: string;
  license: 'ATC Commercial Music License v1' | 'CC-BY-NC 4.0' | 'Exclusive Web3 Asset NFT' | 'Free Non-Commercial';
  version: string;
  provenanceChain: string[];
  aiDisclosure: '100% AI Generated (ShivaCore)' | 'Hybrid AI-Human Assisted' | 'Human Lyrics + AI Master';
  assetType: 'Song' | 'Album' | 'EP' | 'Stem' | 'Sample' | 'Loop' | 'MIDI' | 'Sound Pack' | 'Game Soundtrack';
}

// -------------------------------------------------------------
// Aurora Music AI v1.0 Extensions
// -------------------------------------------------------------

// 3. Music Specification Object (MSO)
export interface MusicSpecificationObject {
  genre: string;
  subgenre: string;
  bpm: number;
  key: string;
  scale: string;
  duration: number; // seconds
  energy: number; // 0.0 to 1.0
  mood: string[];
  instruments: string[];
  vocals: boolean;
  game_context?: 'boss_battle' | 'exploration' | 'combat' | 'low_hp' | 'victory' | 'discovery';
}

// 4. Music Graph
export interface MusicGraphSection {
  id: string;
  name: 'Intro' | 'Verse' | 'Pre-Chorus' | 'Chorus' | 'Drop' | 'Bridge' | 'Outro';
  startBar: number;
  bars: number;
  energyLevel: number;
}

export interface MusicGraphTrackItem {
  trackName: string;
  role: 'Drums' | 'Bass' | 'Synth' | 'Strings' | 'Vocals' | 'FX';
  midiNotesCount: number;
  hasAudio: boolean;
  stemIsolated: boolean;
  automationActive: boolean;
}

export interface MusicGraph {
  songTitle: string;
  sections: MusicGraphSection[];
  tracks: MusicGraphTrackItem[];
  midiTracksCount: number;
  stemsCount: number;
  automationsCount: number;
}

// 6. Plugin Architecture & .aurplugin
export interface AurPluginManifest {
  pluginId: string;
  name: string;
  version: string;
  category: 'Synth' | 'Effect' | 'AI Processor' | 'Dynamics' | 'Mastering';
  author: string;
  format: 'Aurora Native' | 'VST3' | 'CLAP' | 'LV2' | 'Native Globus Plugin';
  isLocalApuOptimized: boolean;
  fileStructure: {
    manifestJson: boolean;
    binaryDir: boolean;
    uiDir: boolean;
    presetsDir: boolean;
    modelsDir: boolean;
    assetsDir: boolean;
  };
}

// 8. Model Router 2.0 with Capability Matrix
export interface ModelRouterCandidate {
  id?: string;
  name?: string;
  task?: string;
  vramGb?: number;
  ramGb?: number;
  cpuLoad?: string;
  gpuRequirement?: string;
  latencyMs?: number;
  qualityScore: number; // 0-100
  offlineReady?: boolean;
  costTier?: '0€ (Local APU)' | 'Free Open-Source' | 'API Tokens' | string;
  license?: string;
  isSelected?: boolean;

  // Capability Matrix Evaluation fields
  candidateId?: string;
  modelName?: string;
  provider?: string;
  vramRequiredGb?: number;
  ramRequiredGb?: number;
  latencyScore?: string;
  isOfflineCompatible?: boolean;
  costPerQuery?: string;
  licenseCompliant?: boolean;
  recommended?: boolean;
}

// 10. Rights & License Engine Record
export interface RightsAndLicenseRecord {
  creator: string;
  source: string;
  license: string;
  trainingPermission: boolean;
  commercialPermission: boolean;
  modificationPermission: boolean;
  distributionPermission: boolean;
  voiceConsentVerified: boolean;
  sampleClearanceVerified: boolean;
  modelProvenance: string;
  creationClass: 'AI Generated' | 'AI Assisted' | 'Human Created' | 'Human + AI' | 'Imported' | 'Licensed';
}

// 12. ATC-MUSIC-1.0 Asset Standard
export type AtcMusicAssetCategory =
  | 'SONG'
  | 'ALBUM'
  | 'EP'
  | 'STEM'
  | 'LOOP'
  | 'SAMPLE'
  | 'MIDI'
  | 'SOUND_PACK'
  | 'SCORE'
  | 'SOUNDTRACK'
  | 'VOCAL'
  | 'INSTRUMENT';

// 13. Audio Asset Hashing
export interface AudioAssetHashes {
  projectHash: string;
  arrangementHash: string;
  midiHash: string;
  stemHash: string;
  masterHash: string;
  artworkHash: string;
  metadataHash: string;
}

// 14 & 15. Game Music State Machine for Shivamon
export type ShivamonMusicState =
  | 'EXPLORE'
  | 'COMBAT'
  | 'BOSS'
  | 'BOSS_PHASE_2'
  | 'DANGER'
  | 'VICTORY'
  | 'DISCOVERY';

// 21. Multi-Format Export Payload
export type ExportAudioFormat = 'WAV' | 'FLAC' | 'MP3' | 'OGG' | 'AAC' | 'MIDI' | 'MusicXML' | 'Stems ZIP' | 'Instrumental' | 'Acapella' | 'Loop' | 'Game Audio' | 'Video';
export type ExportEditVersion = 'Master' | 'Radio Edit' | 'Extended Mix' | 'Instrumental' | 'Acapella' | 'Trailer Edit' | 'Game Edit' | '30s' | '60s' | '90s';

export interface AtcAssetPackage {
  assetId: string;
  sha256Hash: string;
  blockHeight: number;
  timestamp: string;
  contractStandard: 'ATC-721-MUSIC';
  tokenUri: string;
  provenance?: AtcProvenanceRecord;
  metadata: {
    title: string;
    artist: string;
    genre: string;
    bpm: number;
    key: string;
    duration: string;
    lyricsLrc: string;
    midiDataHash: string;
    stemsAvailable: string[];
    audioMasterHash: string;
    coverArtHash: string;
  };
}
