export type DawWorkspaceId =
  | 'CREATE'
  | 'EDIT'
  | 'COMPOSE'
  | 'VOCAL'
  | 'MIDI'
  | 'MIX'
  | 'MASTER'
  | 'SOUND_DESIGN'
  | 'VIDEO'
  | 'GAME_AUDIO'
  | 'LIVE'
  | 'ATC';

export type DockPosition = 'left' | 'center' | 'right' | 'bottom' | 'floating' | 'hidden';

export type PanelId =
  | 'browser'
  | 'instruments'
  | 'samples'
  | 'plugins'
  | 'ai_tools'
  | 'project'
  | 'arrangement'
  | 'piano_roll'
  | 'audio_editor'
  | 'score'
  | 'sampler'
  | 'ai_workspace'
  | 'inspector'
  | 'track_properties'
  | 'effects'
  | 'ai_assistant'
  | 'asset_info'
  | 'mixer'
  | 'master'
  | 'console'
  | 'automation'
  | 'diagnostics'
  | 'lyrics'
  | 'stems'
  | 'atc_asset'
  | 'plugin_center'
  | 'plugin_container';

export interface AuroraPanelConfig {
  id: PanelId;
  name: string;
  category: 'LEFT_DOCK' | 'CENTER_WORKSPACE' | 'RIGHT_DOCK' | 'BOTTOM_DOCK' | 'MODAL';
  dockPosition: DockPosition;
  isPinned: boolean;
  isCollapsed: boolean;
  isFloating: boolean;
  isFullscreen: boolean;
  minWidth?: number;
  minHeight?: number;
  currentWidth?: number;
  currentHeight?: number;
  permissions?: string[];
  workspaceAssignment?: DawWorkspaceId[];
}

// 3. Global Settings
export interface GeneralSettings {
  language: 'de' | 'en' | 'fr' | 'es' | 'ja';
  region: string;
  theme: 'globus-dark' | 'cyber-neon' | 'studio-slate' | 'high-contrast';
  uiScale: number; // 80% to 150%
  animation: boolean;
  tooltips: boolean;
  notifications: boolean;
  autosave: boolean;
  autosaveIntervalSec: number;
  startupProject: 'last_active' | 'blank_template' | 'trap_demo' | 'cyberpunk_demo';
}

// 4. Audio Settings & Engine
export interface AudioSettings {
  audioDevice: string;
  inputDevice: string;
  outputDevice: string;
  sampleRate: 44100 | 48000 | 96000 | 192000;
  bufferSize: 64 | 128 | 256 | 512 | 1024;
  bitDepth: 16 | 24 | 32;
  driver: 'WebAudio Engine' | 'ASIO low-jitter' | 'CoreAudio Pro' | 'ALSA Realtime' | 'WASAPI Exclusive';
  latencyMs: number;
  monitoring: 'Direct Zero-Latency' | 'Software Compensated' | 'Off';
  exclusiveMode: boolean;
  // Audio Engine Sub-layer
  realTimePriority: 'Realtime (RT-Thread)' | 'High' | 'Normal';
  multiCoreProcessing: boolean;
  dspThreads: number;
  gpuProcessing: boolean;
  cpuFallback: boolean;
  pluginDelayCompensation: boolean;
  offlineRenderQuality: '32-Bit Float 8x Oversampling' | '24-Bit Studio' | 'Fast Draft';
}

// 5. MIDI Settings
export interface MidiSettings {
  midiInput: string;
  midiOutput: string;
  controller: string;
  keyboard: string;
  velocityCurve: 'Linear' | 'Soft 1' | 'Hard 1' | 'Exponential' | 'Custom S-Curve';
  aftertouch: boolean;
  mpeEnabled: boolean; // MIDI Polyphonic Expression
  mpePitchBendRange: number;
  midiClock: 'Internal Master' | 'External Clock Sync' | 'Ableton Link (Globus)';
  midiSync: boolean;
  midiMappingPreset: 'Standard 128 CC' | 'MPE Poly' | 'Akai MPK' | 'Novation Launchpad';
}

// 6. AI Settings
export type AiProviderMode = 'LOCAL' | 'CLOUD' | 'HYBRID' | 'OFFLINE' | 'AUTO';

export interface AiSettings {
  provider: AiProviderMode;
  localModelsEnabled: boolean;
  cloudModelsEnabled: boolean;
  hybridMode: boolean;
  modelRouter: 'Auto-Routing (Cost & Latency)' | 'Force Local APU (0€)' | 'High Quality Cloud';
  gpuBackend: 'Vulkan Compute' | 'AMD ROCm 6.2' | 'NVIDIA CUDA 12.4' | 'Intel oneAPI' | 'OpenCL 3.0' | 'CPU Float32';
  vramLimitGb: number; // 4, 8, 16, 24, 64
  ramLimitGb: number;
  cpuThreads: number;
  quantization: 'NF4 4-Bit NormalFloat' | 'INT8 Quantized' | 'FP16 Half Precision' | 'BF16 Native';
  contextLength: number; // e.g. 4096 / 8192
  creativity: number; // 0.0 - 1.0
  generationQuality: 'Ultra Hi-Fi (64 Steps)' | 'Balanced Studio (32 Steps)' | 'Fast Performance (16 Steps)';
  aiCacheEnabled: boolean;
  privacyMode: 'Local Zero-Telemetry' | 'Anonymized Telemetry';
}

// 7. Model Manager
export interface AuroraModelRecord {
  id: string;
  name: string;
  category: 'Music' | 'Vocal' | 'Lyrics' | 'MIDI' | 'Stem' | 'Audio' | 'Mixing' | 'Mastering' | 'TTS';
  version: string;
  sizeMb: number;
  vramRequiredGb: number;
  ramRequiredGb: number;
  backend: string;
  license: string;
  capabilities: string[];
  offlineSupport: boolean;
  performanceScore: string;
  isInstalled: boolean;
  isLoaded: boolean;
}

// 8. Native Aurora Plugin Standard (AURPLUGIN)
export type PluginFormat = 'AURPLUGIN' | 'VST3' | 'CLAP' | 'LV2';
export type PluginType = 'instrument' | 'effect' | 'ai' | 'midi' | 'utility';

export interface AurPluginManifest {
  id: string;
  name: string;
  version: string;
  type: PluginType;
  format: PluginFormat;
  offline: boolean;
  gpu: boolean;
  author: string;
  category: string;
  description: string;
  permissionsRequired: (
    | 'Audio Input'
    | 'Audio Output'
    | 'Filesystem'
    | 'Network'
    | 'GPU'
    | 'MIDI'
    | 'AI Models'
    | 'Blockchain'
    | 'Microphone'
    | 'Camera'
  )[];
}

export interface AurPluginPreset {
  id: string;
  name: string;
  author: string;
  genre: string;
  instrument?: string;
  bpm?: number;
  key?: string;
  tags: string[];
  version: string;
  isAiGenerated?: boolean;
  isFavorite?: boolean;
}

export interface AurPluginInstance {
  manifest: AurPluginManifest;
  isSandboxed: boolean;
  sandboxStatus: 'Isolated & Secure' | 'Direct Memory' | 'Violated';
  grantedPermissions: string[];
  activePreset: AurPluginPreset;
  parameters: Record<string, number>;
  dspLoadPct: number;
  isBypassed: boolean;
}

// 15. AI Assistant Dialogue State (ShivaCore Music)
export interface AiAssistantDialogue {
  id: string;
  timestamp: string;
  userQuery: string;
  shivaAnalysis: string;
  recommendedAction: {
    label: string;
    actionType: 'EQ_CUT' | 'COMP_SIDECHAIN' | 'ENERGY_BOOST' | 'VOCAL_BRIGHTEN' | 'STEREO_EXPAND' | 'SPLIT_LAYOUT';
    parameters: Record<string, any>;
  };
  status: 'PENDING' | 'APPLIED' | 'DISMISSED';
}

// 16. Diagnostics & Hardware
export type PerformanceMode = 'Performance Mode' | 'Balanced Mode' | 'Quality Mode' | 'Ultra Mode';

export interface AuroraDiagnosticsState {
  cpuUsagePct: number;
  gpuUsagePct: number;
  ramUsedGb: number;
  ramTotalGb: number;
  vramUsedGb: number;
  vramTotalGb: number;
  dspLoadPct: number;
  aiLoadPct: number;
  audioLatencyMs: number;
  pluginLoadPct: number;
  droppedSamplesCount: number;
  thermalTempC: number;
  errorsLogged: string[];
  performanceMode: PerformanceMode;
}

// 17. ATC Asset State
export interface AtcAssetRecord {
  assetId: string;
  title: string;
  creator: string;
  version: string;
  audioHashSha256: string;
  provenanceProof: string;
  licenseType: string;
  aiDisclosureLevel: '100% Synthetic AI (Aurora v1.0)' | 'Hybrid Human+AI' | 'Human Seed + AI Master';
  timestamp: string;
  ownershipAddress: string;
  blockchainStatus: 'Registered on A-TownChain' | 'Pending Block Validation' | 'Local Draft';
  tokenStandard: 'ATC-MUSIC-1.0' | 'ERC-721 Audio';
}
