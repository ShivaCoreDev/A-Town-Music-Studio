
export type Duration = 'Clip (30s)' | 'Standard (2m)' | 'Pro (3m)' | 'Extended (5m)' | 'Pro';
export type LyricsOption = 'Auto' | 'Custom' | 'Instrumental';
export type ComposerMode = 'simple' | 'custom';
export type ActiveTab = 'create' | 'library' | 'playlists' | 'profile' | 'explore';
export type StemType = 'all' | 'vocals' | 'instrumental' | 'bass' | 'drums';

export interface ExampleSong {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  prompt: string;
  duration: string;
  tags: string[];
  audioUrl?: string;
  isLiked?: boolean;
  lyrics?: string;
  bpm?: number | string;
  musicalKey?: string;
}

export type GenerationStatus = 'idle' | 'generating' | 'completed' | 'error';

export interface SongResult {
  id: string;
  status: GenerationStatus;
  logs: string[];
  audioUrl: string | null;
  coverImageUrl: string | null;
  title: string | null;
  lyrics: string;
  metadata: string;
  fullPrompt: string | null;
  error: string | null;
  duration: Duration;
  timestamp: Date;
  isExpanded: boolean;
  // Storage for retries & remixing
  originalPrompt: string;
  originalDuration: Duration;
  originalLyricsOption: LyricsOption;
  extendFromId?: string;
  
  // Custom Studio track additions
  mode?: ComposerMode;
  styleTags?: string[];
  bpm?: number | string;
  musicalKey?: string;
  isLiked?: boolean;
  isDisliked?: boolean;
  playCount?: number;
  isPublic?: boolean;
  remixParentId?: string;
  stemVocalsUrl?: string | null;
  stemInstrumentalUrl?: string | null;
  activeStem?: StemType;
}

export interface SavedPrompt {
  id: string;
  text: string;
  title?: string;
  createdAt: number;
  duration?: Duration;
  lyricsOption?: LyricsOption;
  customLyrics?: string;
  isFavorite?: boolean;
  tags?: string[];
  timesUsed?: number;
  source?: 'history' | 'custom' | 'template';
  styleTags?: string;
  bpm?: number;
  key?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  createdAt: number;
  updatedAt?: number;
  trackIds: string[];
  isPinned?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  handle?: string;
  username?: string;
  email?: string;
  avatarUrl: string;
  bio: string;
  favoriteGenres: string[];
  creditsRemaining: number;
  tier?: 'Free Studio' | 'Creator Pro' | 'Master Studio';
  planTier?: string;
  joinedDate: string;
  totalGeneratedTracks?: number;
  totalGeneratedMinutes?: number;
  stats?: {
    totalTracksGenerated: number;
    totalMinutesGenerated: number;
    totalPlaylists: number;
    totalLikesReceived: number;
  };
}

export interface GenerationState {
  results: SongResult[];
}

