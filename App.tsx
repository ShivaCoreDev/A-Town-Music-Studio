/**
 * Main Application Component for A-Town Musik Studio
 * 
 * Comprehensive AI Music Production Suite.
 * Features:
 * - Studio Composer with Simple vs Custom Modes
 * - AI Songtext & Structure Generator with tag insertion
 * - AI Style Prompt Enhancement
 * - Stem Isolation & Audio Player Bar with simulated progression & waveforms
 * - Playlist Management (Create, Add, Remove, Sequential Playback)
 * - User Creator Profile with personal stats, bio & avatar selection
 * - Prompt Vault & Saved History Drawer
 * - Video & Karaoke Export with reactive visualizers
 */
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Modality } from "@google/genai";
import { 
  Duration, 
  LyricsOption, 
  GenerationState, 
  SongResult, 
  SavedPrompt, 
  ComposerMode, 
  Playlist, 
  UserProfile, 
  ExampleSong,
  StemType,
  MasteringPresetId,
  MasteringProfileBlend,
  VocalEffectsConfig,
  VoiceReferenceSeed,
  AudioExportFormat,
  MoodColorTheme
} from './types';
import { Icons, PROMPT_HELPER_CONFIG, EXAMPLE_SONGS } from './constants';
import { CONFIG } from './src/config';
import { logFunctionCall } from './src/utils/logger';
import { createAudioUrlFromBase64 } from './src/utils/audioUtils';
import { cleanLyricsForDisplay } from './src/utils/lyricsUtils';
import { handleDownloadVideo } from './src/utils/videoUtils';
import { parseModelOutput, generateSongTitle, generateCoverArt, enhancePromptAI } from './src/services/genaiService';
import { enhancePromptOpenAI } from './src/services/openaiService';
import { getRandomItem } from './src/utils/helpers';
import { PromptBuilder, HelperSection } from './src/components/PromptBuilder';
import { PromptDrawer } from './src/components/PromptDrawer';
import { AudioPlayerBar } from './src/components/AudioPlayerBar';
import { UserProfileModal } from './src/components/UserProfileModal';
import { PlaylistsModal } from './src/components/PlaylistsModal';
import { AddToPlaylistModal } from './src/components/AddToPlaylistModal';
import { LyricGeneratorModal } from './src/components/LyricGeneratorModal';
import { OpenAIAssistantModal } from './src/components/OpenAIAssistantModal';
import { KaraokeLyricsDisplay } from './src/components/KaraokeLyricsDisplay';
import { KaraokeModal } from './src/components/KaraokeModal';
import { ShareModal } from './src/components/ShareModal';
import SongCard from './src/components/SongCard';
import { MasteringProfileSection } from './src/components/MasteringProfileSection';
import { VoiceReferenceSection } from './src/components/VoiceReferenceSection';
import { ShivaCoreToolchainView } from './src/components/toolchain/ShivaCoreToolchainView';
import { AuroraMusicStudioDAW } from './src/components/daw/AuroraMusicStudioDAW';
import { AuroraSongTextGenerator } from './src/components/lyrics/AuroraSongTextGenerator';
import { AuroraGenerationHashModal } from './src/components/atc/AuroraGenerationHashModal';
import { GlobusSoftwareWikiView } from './src/components/wiki/GlobusSoftwareWikiView';
import { exportTracksToZip, BulkExportProgress } from './src/utils/zipExport';
import { detectMoodThemeFromTags, getCardGradientForTrack } from './src/utils/moodThemes';
import { audioMasteringEngine, detectSmartMixForTrack, calculateBlendedEQ, MASTERING_PRESETS } from './src/utils/masteringEngine';

const DEFAULT_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-1',
    name: 'A-Town Studio Hits 2026',
    description: 'Die besten KI-generierten Tracks & Club-Hymnen aus unserem Studio',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80',
    createdAt: Date.now() - 86400000 * 5,
    trackIds: ['song-1', 'song-2', 'song-3', 'song-4']
  },
  {
    id: 'pl-2',
    name: 'Late Night Cyberpunk & Synth',
    description: 'Atmosphärische Nachtfahrten, dunkle Bässe & Retrowave',
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&q=80',
    createdAt: Date.now() - 86400000 * 2,
    trackIds: ['song-1', 'song-3', 'song-5']
  },
  {
    id: 'pl-3',
    name: 'Chill Beats & Lo-Fi Lounge',
    description: 'Entspannte Rhodes-Akkorde, Kaminfeuer-Vibes & sanfte Grooves',
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=300&q=80',
    createdAt: Date.now() - 86400000,
    trackIds: ['song-2', 'song-4', 'song-6']
  }
];

const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'user-worob',
  name: 'Michael Worob',
  email: 'Michael.Worob@gmail.com',
  username: 'worob_producer',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
  bio: 'A-Town Musik Studio Producer & Sound Designer. Producing melodic trap, synthwave anthems & deep atmospheric soundscapes.',
  planTier: 'Studio Master (Pro)',
  creditsRemaining: 999999,
  totalGeneratedTracks: 28,
  totalGeneratedMinutes: 114,
  favoriteGenres: ['German Trap', 'Synthwave', 'EDM', 'Cinematic'],
  joinedDate: 'Januar 2026'
};

const STYLE_QUICK_TAGS = [
  'German Trap 140 BPM',
  '80s Synthwave & Neon Arp',
  'Cyberpunk Industrial Bass',
  'Melodic Pop Anthem',
  'Hyperpop Energy',
  'Lo-Fi Warm Rhodes',
  'Dark Techno Festival Drop',
  'Acoustic Folk & Strings',
  'Modern Hard Rock Riffs'
];

const LYRIC_STRUCTURE_TAGS = [
  '[Intro]',
  '[Verse 1]',
  '[Pre-Chorus]',
  '[Chorus]',
  '[Verse 2]',
  '[Bridge]',
  '[Guitar Solo]',
  '[Drop]',
  '[Outro]'
];

const App: React.FC = () => {
  // Composer Core Modes
  const [composerMode, setComposerMode] = useState<ComposerMode>('custom');
  const [prompt, setPrompt] = useState('');
  const [isPromptManual, setIsPromptManual] = useState(false);
  const [duration, setDuration] = useState<Duration>('Extended (5m)');
  const [lyricsOption, setLyricsOption] = useState<LyricsOption>('Auto');
  const [customLyrics, setCustomLyrics] = useState('');

  // Custom Mode specific fields
  const [customStyle, setCustomStyle] = useState('German Trap with heavy 808s, atmospheric dark synths, melodic auto-tune hook');
  const [customTitle, setCustomTitle] = useState('');
  const [isInstrumentalOnly, setIsInstrumentalOnly] = useState(false);
  const [bpm, setBpm] = useState<number>(130);
  const [musicalKey, setMusicalKey] = useState<string>('A Minor');
  const [isEnhancingStyle, setIsEnhancingStyle] = useState(false);

  // Mastering Profiles & Hybrid Blend
  const [selectedMasteringPreset, setSelectedMasteringPreset] = useState<MasteringPresetId>('club_punch');
  const [masteringBlend, setMasteringBlend] = useState<MasteringProfileBlend>({
    profileA: 'club_punch',
    profileB: 'vintage_vinyl',
    ratio: 50
  });
  const [isBlendMode, setIsBlendMode] = useState(false);

  // Voice Reference Seed & Vocal Processor
  const [voiceSeed, setVoiceSeed] = useState<VoiceReferenceSeed | null>(null);
  const [vocalEffects, setVocalEffects] = useState<VocalEffectsConfig>({
    reverbTail: true,
    studioCompression: true,
    vocalDoubler: false,
    pitchCorrection: true
  });

  // Export Audio Format (WAV, MP3, FLAC)
  const [exportFormat, setExportFormat] = useState<AudioExportFormat>('WAV');

  // Bulk Download Selection
  const [selectedTrackIds, setSelectedTrackIds] = useState<string[]>([]);
  const [isBulkExporting, setIsBulkExporting] = useState(false);
  const [bulkExportProgress, setBulkExportProgress] = useState<BulkExportProgress | null>(null);

  // Auto-Draft State
  const [draftLastSavedTime, setDraftLastSavedTime] = useState<string | null>(null);
  const [hasStoredDraft, setHasStoredDraft] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem('atown_custom_draft'));
    } catch {
      return false;
    }
  });

  // Generation & Results
  const [gen, setGen] = useState<GenerationState>({ results: [] });
  const [isResultPlaying, setIsResultPlaying] = useState<string | null>(null);
  const [encodingVideoId, setEncodingVideoId] = useState<string | null>(null);
  const [encodingProgress, setEncodingProgress] = useState(0);
  const [selectedImages, setSelectedImages] = useState<{data: string, mimeType: string, previewUrl: string}[]>([]);
  const [isTriggering, setIsTriggering] = useState(false);
  const [extendingTrackId, setExtendingTrackId] = useState<string | null>(null);

  // Likes & Dislikes
  const [likedSongIds, setLikedSongIds] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem('atown_liked_songs');
      return cached ? JSON.parse(cached) : ['song-1', 'song-3'];
    } catch {
      return ['song-1', 'song-3'];
    }
  });

  const [dislikedSongIds, setDislikedSongIds] = useState<string[]>([]);

  // Top-Level Studio Workspace: 'composer' | 'lyrics' | 'daw' | 'toolchain' | 'wiki'
  const [studioView, setStudioView] = useState<'composer' | 'lyrics' | 'daw' | 'toolchain' | 'wiki'>('composer');

  // Persistent Player & Playlists State
  const [currentlyPlayingTrack, setCurrentlyPlayingTrack] = useState<SongResult | ExampleSong | null>(null);
  const [playbackCurrentTime, setPlaybackCurrentTime] = useState<number>(0);
  const [activeStem, setActiveStem] = useState<StemType>('all');
  const [playlistQueue, setPlaylistQueue] = useState<(SongResult | ExampleSong)[]>([]);
  const [currentQueueIndex, setCurrentQueueIndex] = useState<number>(0);

  // Modals & Drawers
  const [isPromptDrawerOpen, setIsPromptDrawerOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isPlaylistsOpen, setIsPlaylistsOpen] = useState(false);
  const [isLyricGenOpen, setIsLyricGenOpen] = useState(false);
  const [isOpenAiAssistantOpen, setIsOpenAiAssistantOpen] = useState(false);
  const [isKaraokeModalOpen, setIsKaraokeModalOpen] = useState(false);
  const [karaokeModalTrack, setKaraokeModalTrack] = useState<SongResult | ExampleSong | null>(null);
  const [lyricsViewMode, setLyricsViewMode] = useState<Record<string, 'karaoke' | 'raw'>>({});
  const [addToPlaylistTarget, setAddToPlaylistTarget] = useState<SongResult | ExampleSong | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareModalTrack, setShareModalTrack] = useState<SongResult | ExampleSong | null>(null);
  const [copiedDeepLinkId, setCopiedDeepLinkId] = useState<string | null>(null);
  const [sharedTrackNotice, setSharedTrackNotice] = useState<string | null>(null);
  const [isGenerationHashModalOpen, setIsGenerationHashModalOpen] = useState(false);

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const cached = localStorage.getItem('atown_user_profile');
      return cached ? JSON.parse(cached) : DEFAULT_USER_PROFILE;
    } catch {
      return DEFAULT_USER_PROFILE;
    }
  });

  // Playlists
  const [playlists, setPlaylists] = useState<Playlist[]>(() => {
    try {
      const cached = localStorage.getItem('atown_playlists');
      return cached ? JSON.parse(cached) : DEFAULT_PLAYLISTS;
    } catch {
      return DEFAULT_PLAYLISTS;
    }
  });

  // Saved Prompts Vault
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(() => {
    try {
      const cached = localStorage.getItem('atown_saved_prompts');
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.error('Failed to load prompts from storage', e);
    }
    return [];
  });

  // Prompt Helper
  const [isHelperOpen, setIsHelperOpen] = useState(false);
  const [helperSections, setHelperSections] = useState<HelperSection[]>([
    { 
      id: 'initial', 
      type: 'main', 
      mood: getRandomItem(PROMPT_HELPER_CONFIG.moods), 
      gender: getRandomItem(PROMPT_HELPER_CONFIG.genders), 
      theme: getRandomItem(PROMPT_HELPER_CONFIG.themes) 
    }
  ]);
  const [activeSelector, setActiveSelector] = useState<{ sectionId: string, type: 'mood' | 'gender' | 'theme' | 'timestamp' | 'bpm' | 'scale' } | null>(null);
  
  const consoleRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const promptTextareaRef = useRef<HTMLTextAreaElement>(null);
  const lyricsTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('atown_playlists', JSON.stringify(playlists));
    } catch (e) { console.error(e); }
  }, [playlists]);

  useEffect(() => {
    try {
      localStorage.setItem('atown_user_profile', JSON.stringify(userProfile));
    } catch (e) { console.error(e); }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem('atown_liked_songs', JSON.stringify(likedSongIds));
    } catch (e) { console.error(e); }
  }, [likedSongIds]);

  useEffect(() => {
    try {
      localStorage.setItem('atown_saved_prompts', JSON.stringify(savedPrompts));
    } catch (e) { console.error(e); }
  }, [savedPrompts]);

  // Ingest Shared Deep Link Parameters on mount
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const shareTrackId = urlParams.get('share_track') || urlParams.get('track');
      const shareTitle = urlParams.get('title');
      if (shareTrackId || shareTitle) {
        const existingExample = EXAMPLE_SONGS.find(s => s.id === shareTrackId);
        if (existingExample) {
          setCurrentlyPlayingTrack(existingExample);
          setSharedTrackNotice(`Geteilter Track geladen: "${existingExample.title}"`);
        } else if (shareTitle) {
          const tags = urlParams.get('tags') ? urlParams.get('tags')!.split(',') : ['AI Masterpiece', 'A-Town'];
          const promptFromUrl = urlParams.get('prompt') || '';
          const bpmFromUrl = urlParams.get('bpm') ? Number(urlParams.get('bpm')) : 128;
          const keyFromUrl = urlParams.get('key') || 'C Minor';
          const sharedSong: SongResult = {
            id: shareTrackId || `shared-${Date.now()}`,
            title: shareTitle,
            lyrics: promptFromUrl ? `[Intro]\n${promptFromUrl}\n\n[Chorus]\nShared Masterpiece aus dem A-Town Musik Studio\n` : '[Instrumental Track]',
            metadata: `BPM: ${bpmFromUrl} | Key: ${keyFromUrl} | Style: ${tags.join(', ')}`,
            fullPrompt: promptFromUrl || `Shared Track: ${shareTitle}`,
            originalPrompt: promptFromUrl || `Shared Track: ${shareTitle}`,
            originalDuration: 'Standard (2m)',
            originalLyricsOption: 'Auto',
            error: null,
            duration: 'Standard (2m)',
            timestamp: new Date(),
            isExpanded: false,
            styleTags: tags,
            bpm: bpmFromUrl,
            musicalKey: keyFromUrl,
            status: 'completed',
            coverImageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80',
            audioUrl: 'https://cdn.freesound.org/previews/511/511394_11005886-lq.mp3',
            logs: ['[Shared Deep Link] Track erfolgreich aus Deep Link URL geladen.'],
            stemVocalsUrl: 'https://cdn.freesound.org/previews/511/511394_11005886-lq.mp3',
            stemInstrumentalUrl: 'https://cdn.freesound.org/previews/511/511394_11005886-lq.mp3'
          };
          setGen(prev => ({ results: [sharedSong, ...prev.results] }));
          setCurrentlyPlayingTrack(sharedSong);
          setSharedTrackNotice(`Geteilter Song erfolgreich geladen: "${shareTitle}"`);
        }
      }
    } catch (e) {
      console.error('Failed to parse share parameters from URL', e);
    }
  }, []);

  // Auto-Draft Persistence for Custom Mode
  useEffect(() => {
    if (composerMode !== 'custom') return;
    const timer = setTimeout(() => {
      try {
        const draftPayload = {
          customTitle,
          customStyle,
          customLyrics,
          bpm,
          musicalKey,
          duration,
          isInstrumentalOnly,
          selectedMasteringPreset,
          masteringBlend,
          isBlendMode,
          exportFormat,
          vocalEffects,
          timestamp: Date.now()
        };
        localStorage.setItem('atown_custom_draft', JSON.stringify(draftPayload));
        setDraftLastSavedTime(new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }));
        setHasStoredDraft(true);
      } catch (err) {
        console.warn("Could not save auto-draft:", err);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [
    customTitle,
    customStyle,
    customLyrics,
    bpm,
    musicalKey,
    duration,
    isInstrumentalOnly,
    selectedMasteringPreset,
    masteringBlend,
    isBlendMode,
    exportFormat,
    vocalEffects,
    composerMode
  ]);

  const handleRestoreDraft = () => {
    try {
      const cached = localStorage.getItem('atown_custom_draft');
      if (!cached) return;
      const data = JSON.parse(cached);
      if (data.customTitle !== undefined) setCustomTitle(data.customTitle);
      if (data.customStyle !== undefined) setCustomStyle(data.customStyle);
      if (data.customLyrics !== undefined) setCustomLyrics(data.customLyrics);
      if (data.bpm !== undefined) setBpm(data.bpm);
      if (data.musicalKey !== undefined) setMusicalKey(data.musicalKey);
      if (data.duration !== undefined) setDuration(data.duration);
      if (data.isInstrumentalOnly !== undefined) setIsInstrumentalOnly(data.isInstrumentalOnly);
      if (data.selectedMasteringPreset !== undefined) setSelectedMasteringPreset(data.selectedMasteringPreset);
      if (data.masteringBlend !== undefined) setMasteringBlend(data.masteringBlend);
      if (data.isBlendMode !== undefined) setIsBlendMode(data.isBlendMode);
      if (data.exportFormat !== undefined) setExportFormat(data.exportFormat);
      if (data.vocalEffects !== undefined) setVocalEffects(data.vocalEffects);
    } catch (err) {
      console.error("Failed to restore draft:", err);
    }
  };

  // Bulk Download Selection Handlers
  const handleToggleTrackSelection = (id: string) => {
    setSelectedTrackIds(prev => 
      prev.includes(id) ? prev.filter(tId => tId !== id) : [...prev, id]
    );
  };

  const handleSelectAllTracks = () => {
    if (selectedTrackIds.length === gen.results.length) {
      setSelectedTrackIds([]);
    } else {
      setSelectedTrackIds(gen.results.map(r => r.id));
    }
  };

  const handleBulkDownloadZip = async () => {
    const selectedTracks = gen.results.filter(r => selectedTrackIds.includes(r.id));
    if (selectedTracks.length === 0) return;

    setIsBulkExporting(true);
    setBulkExportProgress({
      currentTrackIndex: 0,
      totalTracks: selectedTracks.length,
      currentTrackName: 'Vorbereitung...',
      percent: 0
    });

    try {
      await exportTracksToZip(selectedTracks, (progress) => {
        setBulkExportProgress(progress);
      });
    } catch (err) {
      console.error("Bulk export failed:", err);
      alert("Fehler beim Erstellen des ZIP-Archivs.");
    } finally {
      setIsBulkExporting(false);
      setBulkExportProgress(null);
    }
  };

  // Smart Mix & DSP Mastering Handlers
  const handleToggleSmartMix = (track: SongResult) => {
    const isNowApplied = !track.smartMixApplied;
    const detected = detectSmartMixForTrack(track.styleTags || [], track.originalPrompt || track.lyrics);
    
    updateResult(track.id, r => ({
      ...r,
      smartMixApplied: isNowApplied,
      smartMixPreset: detected.recommendedPreset,
      smartMixPreviewActive: isNowApplied
    }));

    const audioEl = document.getElementById(`audio-${track.id}`) as HTMLAudioElement;
    if (audioEl) {
      audioMasteringEngine.attachToAudioElement(audioEl, track.id);
      audioMasteringEngine.setMasteringActive(track.id, isNowApplied, detected.recommendedBlend);
    }
  };

  const handleToggleSmartMixPreview = (track: SongResult) => {
    const nextPreviewState = !track.smartMixPreviewActive;
    const detected = detectSmartMixForTrack(track.styleTags || [], track.originalPrompt || track.lyrics);
    
    updateResult(track.id, r => ({
      ...r,
      smartMixPreviewActive: nextPreviewState
    }));

    const audioEl = document.getElementById(`audio-${track.id}`) as HTMLAudioElement;
    if (audioEl) {
      audioMasteringEngine.attachToAudioElement(audioEl, track.id);
      audioMasteringEngine.setMasteringActive(track.id, nextPreviewState, detected.recommendedBlend);
    }
  };

  useEffect(() => {
    if (promptTextareaRef.current) {
      promptTextareaRef.current.style.height = 'auto';
      promptTextareaRef.current.style.height = `${promptTextareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  // Sync Helper sections to Prompt (in Simple Mode)
  useEffect(() => {
    if (isHelperOpen && composerMode === 'simple') {
      const generated = helperSections.map(s => {
        const scaleInfo = s.scale ? ` in the scale of ${s.scale.toLowerCase()}` : '';
        if (s.type === 'main') {
          const bpmInfo = s.bpm ? ` at ${s.bpm.toLowerCase()}` : '';
          return `Create a ${s.mood?.toLowerCase()} ${s.gender?.toLowerCase()} song about ${s.theme?.toLowerCase()}${bpmInfo}${scaleInfo}.`;
        } else {
          return `[From ${s.timestamp}] the song transitions to a ${s.mood?.toLowerCase()} ${s.gender?.toLowerCase()} song${scaleInfo}.`;
        }
      }).join('\n');
      setPrompt(generated);
      setIsPromptManual(false);
    }
  }, [isHelperOpen, helperSections, composerMode]);

  useEffect(() => {
    Object.values(consoleRefs.current).forEach(el => {
      if (el) {
        (el as HTMLDivElement).scrollTop = (el as HTMLDivElement).scrollHeight;
      }
    });
  }, [gen.results]);

  const handleSelectKey = async () => {
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remainingSlots = 10 - selectedImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    filesToProcess.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        setSelectedImages(prev => [...prev, { data: base64, mimeType: file.type, previewUrl: URL.createObjectURL(file) }]);
      };
      reader.readAsDataURL(file);
    });
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].previewUrl);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const handleFeelingLucky = () => {
    if (composerMode === 'custom') {
      const randomStyle = getRandomItem(STYLE_QUICK_TAGS);
      setCustomStyle(randomStyle);
      const randomTitle = getRandomItem([
        'Neon Horizon', 'Midnight Echoes', 'Herz Aus Titan', 'Lost in Tokyo',
        'Schwarzer Asphalt', 'Starlight Symphony', 'Endless Velocity', 'Cyber Bass'
      ]);
      setCustomTitle(randomTitle);
    } else {
      if (isPromptManual && prompt.trim() !== '') return;
      const randomMood = getRandomItem(PROMPT_HELPER_CONFIG.moods);
      const randomGender = getRandomItem(PROMPT_HELPER_CONFIG.genders);
      const randomTheme = getRandomItem(PROMPT_HELPER_CONFIG.themes);
      setPrompt(`Create a ${randomMood.toLowerCase()} ${randomGender.toLowerCase()} song about ${randomTheme.toLowerCase()}.`);
      setIsPromptManual(false);
    }
  };

  const handleEnhanceStyle = async () => {
    if (!customStyle.trim()) return;
    setIsEnhancingStyle(true);
    try {
      let enhanced = '';
      try {
        enhanced = await enhancePromptAI(customStyle, 'custom');
      } catch (geminiErr) {
        console.warn('Gemini style enhance failed, trying OpenAI...', geminiErr);
        enhanced = await enhancePromptOpenAI(customStyle, 'custom');
      }
      setCustomStyle(enhanced);
    } catch (e) {
      console.error(e);
    } finally {
      setIsEnhancingStyle(false);
    }
  };

  const insertLyricTag = (tag: string) => {
    setCustomLyrics(prev => {
      if (!prev.trim()) return `${tag}\n`;
      return `${prev}\n\n${tag}\n`;
    });
    if (lyricsTextareaRef.current) {
      lyricsTextareaRef.current.focus();
    }
  };

  const updateHelperSection = (id: string, updates: Partial<HelperSection>) => {
    setHelperSections(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const updateResult = (id: string, updater: (prev: SongResult) => SongResult) => {
    setGen(prev => ({ results: prev.results.map(r => r.id === id ? updater(r) : r) }));
  };

  const addLog = (id: string, message: string) => {
    updateResult(id, prev => ({ ...prev, logs: [...prev.logs, `[${new Date().toLocaleTimeString()}] ${message}`] }));
  };

  const toggleExpand = (id: string) => {
    setGen(prev => ({ results: prev.results.map(r => r.id === id ? { ...r, isExpanded: !r.isExpanded } : r) }));
  };

  const handleGenerateSongTitle = async (id: string, musicPrompt: string, lyricContext: string) => {
    if (customTitle.trim()) {
      updateResult(id, r => ({ ...r, title: customTitle.trim() }));
      return customTitle.trim();
    }
    addLog(id, "Decoding narrative architecture for title...");
    const title = await generateSongTitle(musicPrompt, lyricContext);
    updateResult(id, r => ({ ...r, title }));
    addLog(id, `Identity confirmed: "${title}"`);
    return title;
  };

  const handleGenerateCoverArt = async (id: string, musicPrompt: string, lyricContext: string, title?: string) => {
    addLog(id, "Synthesizing visual representation...");
    const base64Image = await generateCoverArt(musicPrompt, lyricContext, title);
    if (base64Image) {
      updateResult(id, r => ({ ...r, coverImageUrl: base64Image }));
      addLog(id, "Visual synthesis finalized.");
    } else {
      addLog(id, "Visual synthesis skipped.");
    }
  };

  const handleSelectPromptFromDrawer = (promptData: {
    prompt: string;
    duration?: Duration;
    lyricsOption?: LyricsOption;
    customLyrics?: string;
  }) => {
    setPrompt(promptData.prompt);
    setIsPromptManual(true);
    setIsHelperOpen(false);
    if (promptData.duration) setDuration(promptData.duration);
    if (promptData.lyricsOption) setLyricsOption(promptData.lyricsOption);
    if (promptData.customLyrics !== undefined) setCustomLyrics(promptData.customLyrics);

    setSavedPrompts(prev => prev.map(p => {
      if (p.text.trim().toLowerCase() === promptData.prompt.trim().toLowerCase()) {
        return { ...p, timesUsed: (p.timesUsed || 0) + 1 };
      }
      return p;
    }));

    setIsPromptDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavoritePrompt = (id: string) => {
    setSavedPrompts(prev => prev.map(p => p.id === id ? { ...p, isFavorite: !p.isFavorite } : p));
  };

  const handleDeleteSavedPrompt = (id: string) => {
    setSavedPrompts(prev => prev.filter(p => p.id !== id));
  };

  const handleSaveNewPromptToVault = (newPrompt: Omit<SavedPrompt, 'id' | 'createdAt'>) => {
    const item: SavedPrompt = {
      ...newPrompt,
      id: Math.random().toString(36).substring(7),
      createdAt: Date.now()
    };
    setSavedPrompts(prev => [item, ...prev]);
  };

  const handleClearPromptHistory = () => {
    setSavedPrompts(prev => prev.filter(p => p.source === 'custom' || p.isFavorite));
  };

  const handleSaveResultPromptToVault = (result: SongResult) => {
    const textToSave = result.originalPrompt || result.fullPrompt;
    if (!textToSave) return;
    const exists = savedPrompts.some(p => p.text.trim().toLowerCase() === textToSave.trim().toLowerCase());
    if (!exists) {
      const item: SavedPrompt = {
        id: Math.random().toString(36).substring(7),
        title: result.title || 'Generated Track Directive',
        text: textToSave,
        duration: result.duration,
        lyricsOption: result.originalLyricsOption,
        createdAt: Date.now(),
        isFavorite: true,
        source: 'custom',
        timesUsed: 1
      };
      setSavedPrompts(prev => [item, ...prev]);
    } else {
      setSavedPrompts(prev => prev.map(p => {
        if (p.text.trim().toLowerCase() === textToSave.trim().toLowerCase()) {
          return { ...p, isFavorite: true };
        }
        return p;
      }));
    }
    setIsPromptDrawerOpen(true);
  };

  // Like & Dislike Handlers
  const handleToggleLike = (id: string) => {
    setLikedSongIds(prev => {
      const isAlreadyLiked = prev.includes(id);
      if (isAlreadyLiked) return prev.filter(item => item !== id);
      setDislikedSongIds(d => d.filter(item => item !== id));
      return [...prev, id];
    });
  };

  const handleToggleDislike = (id: string) => {
    setDislikedSongIds(prev => {
      const isAlreadyDisliked = prev.includes(id);
      if (isAlreadyDisliked) return prev.filter(item => item !== id);
      setLikedSongIds(l => l.filter(item => item !== id));
      return [...prev, id];
    });
  };

  // Playlist Operations
  const handleCreatePlaylist = (name: string, description: string) => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description,
      coverUrl: `https://picsum.photos/seed/${encodeURIComponent(name)}/300/300`,
      createdAt: Date.now(),
      trackIds: []
    };
    setPlaylists(prev => [newPl, ...prev]);
  };

  const handleDeletePlaylist = (id: string) => {
    setPlaylists(prev => prev.filter(p => p.id !== id));
  };

  const handleToggleTrackInPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        const exists = pl.trackIds.includes(trackId);
        return {
          ...pl,
          trackIds: exists ? pl.trackIds.filter(id => id !== trackId) : [...pl.trackIds, trackId]
        };
      }
      return pl;
    }));
  };

  const handleCreateAndAdd = (name: string, trackId: string) => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}`,
      name,
      description: 'Erstellt in A-Town Musik Studio',
      coverUrl: `https://picsum.photos/seed/${encodeURIComponent(name)}/300/300`,
      createdAt: Date.now(),
      trackIds: [trackId]
    };
    setPlaylists(prev => [newPl, ...prev]);
    setAddToPlaylistTarget(null);
  };

  const handleRemoveTrackFromPlaylist = (playlistId: string, trackId: string) => {
    setPlaylists(prev => prev.map(pl => {
      if (pl.id === playlistId) {
        return { ...pl, trackIds: pl.trackIds.filter(id => id !== trackId) };
      }
      return pl;
    }));
  };

  // Sequential Playback from Playlist
  const handlePlayPlaylist = (playlist: Playlist) => {
    const allTracks: (SongResult | ExampleSong)[] = [...gen.results, ...EXAMPLE_SONGS];
    const tracks = playlist.trackIds
      .map(id => allTracks.find(t => t.id === id))
      .filter((t): t is (SongResult | ExampleSong) => Boolean(t));
    if (tracks.length === 0) return;

    setPlaylistQueue(tracks);
    setCurrentQueueIndex(0);
    setCurrentlyPlayingTrack(tracks[0]);
    setIsResultPlaying(tracks[0].id);
    setIsPlaylistsOpen(false);
  };

  const handleNextTrackInQueue = () => {
    if (playlistQueue.length === 0) return;
    const nextIdx = (currentQueueIndex + 1) % playlistQueue.length;
    setCurrentQueueIndex(nextIdx);
    setCurrentlyPlayingTrack(playlistQueue[nextIdx]);
    setIsResultPlaying(playlistQueue[nextIdx].id);
  };

  const handlePrevTrackInQueue = () => {
    if (playlistQueue.length === 0) return;
    const prevIdx = (currentQueueIndex - 1 + playlistQueue.length) % playlistQueue.length;
    setCurrentQueueIndex(prevIdx);
    setCurrentlyPlayingTrack(playlistQueue[prevIdx]);
    setIsResultPlaying(playlistQueue[prevIdx].id);
  };

  // Single Play Action (from cards or modal)
  const handlePlayTrack = (track: SongResult | ExampleSong) => {
    if (currentlyPlayingTrack?.id !== track.id) {
      setCurrentlyPlayingTrack(track);
      setPlaybackCurrentTime(0);
    }
    setIsResultPlaying(track.id);
  };

  const getTrackDurationSeconds = (track: SongResult | ExampleSong | null): number => {
    if (!track) return 180;
    if ('duration' in track) {
      const dur = track.duration;
      if (typeof dur === 'string') {
        if (dur.includes('30s')) return 30;
        else if (dur.includes('2m')) return 120;
        else if (dur.includes('3m')) return 180;
        else if (dur.includes('5m')) return 300;
        else if (dur.includes(':')) {
          const parts = dur.split(':');
          if (parts.length === 2) {
            return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
          }
        }
      }
    }
    return 180;
  };

  const handleSeekAudio = (seconds: number) => {
    setPlaybackCurrentTime(seconds);
    if (currentlyPlayingTrack) {
      const audioEl = document.getElementById(`audio-${currentlyPlayingTrack.id}`) as HTMLAudioElement;
      if (audioEl) {
        audioEl.currentTime = seconds;
      }
    }
  };

  const handleOpenKaraokeModal = (track: SongResult | ExampleSong) => {
    setKaraokeModalTrack(track);
    if (currentlyPlayingTrack?.id !== track.id) {
      setCurrentlyPlayingTrack(track);
      setPlaybackCurrentTime(0);
    }
    setIsResultPlaying(track.id);
    setIsKaraokeModalOpen(true);
  };

  // Remix Action (load into Custom Mode)
  const handleRemixSong = (song: ExampleSong | SongResult) => {
    setComposerMode('custom');
    if ('tags' in song && song.tags) {
      setCustomStyle(song.tags.join(', ') + ' - Modern Studio Remix');
    } else if ('originalPrompt' in song && song.originalPrompt) {
      setCustomStyle(song.originalPrompt + ' - Studio Variation');
    }
    if ('title' in song && song.title) {
      setCustomTitle(`${song.title} (A-Town Remix)`);
    }
    if ('lyrics' in song && song.lyrics) {
      setCustomLyrics(song.lyrics);
      setIsInstrumentalOnly(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Main Generation Handler
  const handleGenerate = async (overrides?: { prompt: string, duration: Duration, lyricsOption: LyricsOption, customLyrics?: string }) => {
    let activePrompt = overrides?.prompt ?? prompt;
    let activeDuration = overrides?.duration ?? duration;
    let activeLyricsOption = overrides?.lyricsOption ?? lyricsOption;
    let activeCustomLyrics = overrides?.customLyrics ?? customLyrics;

    // In Custom Mode, construct structured prompt
    if (composerMode === 'custom' && !overrides) {
      const styleDirectives = `Style: ${customStyle.trim() || 'Modern Electronic Pop'}. Tempo: ${bpm} BPM. Key: ${musicalKey}.`;
      const instrumentalDirective = isInstrumentalOnly ? 'Strictly Instrumental without vocals.' : '';
      activePrompt = `${styleDirectives} ${instrumentalDirective}`.trim();
      activeLyricsOption = isInstrumentalOnly ? 'Instrumental' : (customLyrics.trim() ? 'Custom' : 'Auto');
      activeCustomLyrics = customLyrics;
    }

    if (!activePrompt.trim() && selectedImages.length === 0) return;

    // Automatically record to Prompt History Vault
    if (activePrompt.trim()) {
      setSavedPrompts(prev => {
        const existingIdx = prev.findIndex(p => p.text.trim().toLowerCase() === activePrompt.trim().toLowerCase());
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            timesUsed: (updated[existingIdx].timesUsed || 0) + 1,
            createdAt: Date.now()
          };
          return updated;
        } else {
          const newEntry: SavedPrompt = {
            id: Math.random().toString(36).substring(7),
            text: activePrompt.trim(),
            title: customTitle.trim() || (activePrompt.length > 40 ? activePrompt.slice(0, 40) + '...' : activePrompt),
            createdAt: Date.now(),
            duration: activeDuration,
            lyricsOption: activeLyricsOption,
            customLyrics: activeLyricsOption === 'Custom' ? activeCustomLyrics : undefined,
            isFavorite: false,
            source: 'history',
            timesUsed: 1
          };
          return [newEntry, ...prev.slice(0, 49)];
        }
      });
    }

    // Check API Key
    if (activeDuration !== 'Clip (30s)') {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
          if ((window as any).aistudio?.openSelectKey) {
            await (window as any).aistudio.openSelectKey();
          }
          return;
        }
      }
    }

    setIsTriggering(true);
    setTimeout(() => setIsTriggering(false), 200);

    const newId = Math.random().toString(36).substring(7);
    const newResult: SongResult = {
      id: newId, 
      status: 'generating', 
      logs: [], 
      audioUrl: null, 
      coverImageUrl: null, 
      title: customTitle.trim() || null, 
      lyrics: '', 
      metadata: '', 
      fullPrompt: null, 
      error: null, 
      duration: activeDuration, 
      timestamp: new Date(), 
      isExpanded: true,
      originalPrompt: activePrompt, 
      originalDuration: activeDuration, 
      originalLyricsOption: activeLyricsOption, 
      extendFromId: extendingTrackId ?? undefined,
      bpm: bpm,
      musicalKey: musicalKey,
      mode: composerMode,
      styleTags: customStyle.split(',').map(s => s.trim()).filter(Boolean),
      masteringPreset: selectedMasteringPreset,
      masteringBlend: isBlendMode ? masteringBlend : undefined,
      exportFormat: exportFormat,
      voiceReferenceUsed: Boolean(voiceSeed),
      vocalEffects: voiceSeed ? { ...vocalEffects } : undefined
    };

    setGen(prev => ({ results: [newResult, ...prev.results.map(r => ({ ...r, isExpanded: false }))] }));
    
    // Update User Profile stats
    setUserProfile(prev => ({
      ...prev,
      totalGeneratedTracks: prev.totalGeneratedTracks + 1,
      totalGeneratedMinutes: prev.totalGeneratedMinutes + (activeDuration === 'Extended (5m)' ? 5 : activeDuration === 'Pro (3m)' ? 3 : 2)
    }));

    const baseTrack = extendingTrackId ? gen.results.find(r => r.id === extendingTrackId) : null;
    const isLongTrack = activeDuration !== 'Clip (30s)';
    const modelId = isLongTrack ? CONFIG.MODEL_ID_FULL : CONFIG.MODEL_ID_SHORT;
    const modelDisplayName = activeDuration === 'Extended (5m)' 
      ? 'A-Town 5-Minute Studio Master' 
      : activeDuration === 'Pro (3m)' || activeDuration === 'Pro'
      ? 'A-Town Pro 3m' 
      : activeDuration === 'Standard (2m)' 
      ? 'A-Town Standard 2m' 
      : 'A-Town Clip (30s)';
    
    setExtendingTrackId(null);
    addLog(newId, `Initialisiere ${modelDisplayName} Audio-Engine...`);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let lyricInstruction = activeLyricsOption === 'Instrumental' 
        ? "IMPORTANT: This track MUST be strictly INSTRUMENTAL with no vocals." 
        : activeLyricsOption === 'Custom' 
        ? `\nUse these exact lyrics with section cues:\n ${activeCustomLyrics}` 
        : "\nGenerate complete lyrics with precise [0:00 - ...] timestamp timing markers.";
      
      const contextPart = activePrompt.trim() ? `\nContext & Style: "${activePrompt}".` : '';
      const continuationPart = baseTrack ? `\nCONTINUING FROM PREVIOUS TRACK (TITLE: "${baseTrack.title}"). Ensure seamless musical and stylistic continuity from the prior theme.` : '';
      
      let durationDirective = 'a 30-second audio clip';
      if (activeDuration === 'Extended (5m)') {
        durationDirective = 'an extended 5-minute full track (up to 5:00 minutes) with rich multi-section song progression (Intro, Verse 1, Pre-Chorus, Chorus, Verse 2, Chorus, Instrumental / Solo Bridge, Climactic Chorus, and Outro)';
      } else if (activeDuration === 'Pro (3m)' || activeDuration === 'Pro') {
        durationDirective = 'a full-length 3-minute professional track (3:00 minutes) with standard Verse, Chorus, and Bridge structure';
      } else if (activeDuration === 'Standard (2m)') {
        durationDirective = 'a complete 2-minute radio edit track (2:00 minutes)';
      }

      let voiceDirective = '';
      if (voiceSeed && activeLyricsOption !== 'Instrumental') {
        const activeEffects = [
          vocalEffects.reverbTail ? 'reverb tail' : '',
          vocalEffects.studioCompression ? 'studio compression' : '',
          vocalEffects.vocalDoubler ? 'vocal doubler' : '',
          vocalEffects.pitchCorrection ? 'pitch correction auto-tune' : ''
        ].filter(Boolean).join(', ');
        voiceDirective = `\nVOCAL STYLE REFERENCE SEED: An audio snippet of the user's voice is supplied as an audio prompt for content-guided vocal style transfer. Emulate and transfer this vocal timbre, pitch character, and identity for the sung vocals. Applied Vocal DSP: ${activeEffects || 'standard studio mix'}.`;
      }

      const masteringDirective = isBlendMode
        ? `\nMastering Signature Blend: ${calculateBlendedEQ(masteringBlend).label} (blended EQ frequency response and dynamics).`
        : `\nMastering Preset: ${MASTERING_PRESETS[selectedMasteringPreset]?.name || selectedMasteringPreset} (${MASTERING_PRESETS[selectedMasteringPreset]?.badge || ''}).`;

      const promptText = `Generate ${durationDirective}.${continuationPart}${contextPart} ${lyricInstruction}.${voiceDirective}${masteringDirective}`;
      updateResult(newId, r => ({ ...r, fullPrompt: promptText }));
      
      const parts: any[] = [{ text: promptText }];
      if (selectedImages.length > 0) {
        parts.push(...selectedImages.map(img => ({ inlineData: { data: img.data, mimeType: img.mimeType } })));
      }
      if (voiceSeed && voiceSeed.base64Data && activeLyricsOption !== 'Instrumental') {
        parts.push({
          inlineData: {
            data: voiceSeed.base64Data,
            mimeType: voiceSeed.mimeType || 'audio/wav'
          }
        });
      }
      const contents: any = parts.length > 1 ? { parts } : promptText;

      const responseStream = await ai.models.generateContentStream({ 
        model: modelId, 
        contents: contents, 
        config: { responseModalities: [Modality.AUDIO] } 
      });

      let audioAccumulator = ""; 
      let textAccumulator = ""; 
      let mimeType = "audio/wav"; 
      let auxTriggered = false;
      let currentPartType = ''; 
      let textPartsSeen = 0;
      
      for await (const chunk of responseStream) {
        const parts = chunk.candidates?.[0]?.content?.parts;
        if (!parts) continue;
        for (const part of parts) {
          if (part.inlineData?.data) { 
            currentPartType = 'audio';
            if (!audioAccumulator && part.inlineData.mimeType) mimeType = part.inlineData.mimeType; 
            audioAccumulator += part.inlineData.data; 
          }
          if (part.text) {
            if (currentPartType !== 'text') { 
              textPartsSeen++; 
              currentPartType = 'text'; 
            }
            if (textPartsSeen === 1) {
              textAccumulator += part.text;
              const { lyrics, metadata } = parseModelOutput(textAccumulator);
              updateResult(newId, r => ({ ...r, lyrics, metadata }));
              if (!auxTriggered && textAccumulator.length > 50) { 
                auxTriggered = true; 
                handleGenerateSongTitle(newId, activePrompt, textAccumulator).then(t => handleGenerateCoverArt(newId, activePrompt, textAccumulator, t)); 
              }
            }
          }
        }
      }

      if (audioAccumulator) { 
        const createdAudioUrl = createAudioUrlFromBase64(audioAccumulator, mimeType);
        updateResult(newId, r => ({ 
          ...r, 
          status: 'completed', 
          audioUrl: createdAudioUrl,
          stems: {
            full: createdAudioUrl,
            vocals: createdAudioUrl, // Stems fallback
            instrumental: createdAudioUrl
          }
        })); 
        addLog(newId, "Audio-Signal stabilisiert & Mastering abgeschlossen."); 
        
        // Auto-select in persistent player
        const completedTrack = gen.results.find(r => r.id === newId);
        if (completedTrack) {
          setCurrentlyPlayingTrack({ ...completedTrack, audioUrl: createdAudioUrl, status: 'completed' });
        }
      } else {
        throw new Error("Zero audio bits captured.");
      }
    } catch (err: any) { 
      updateResult(newId, r => ({ ...r, status: 'error', error: err.message || "Synthese unterbrochen." })); 
    }
  };

  const handleDownload = (result: SongResult) => {
    if (!result.audioUrl) return;
    const format = (result.exportFormat || exportFormat || 'WAV').toLowerCase();
    const link = document.createElement('a'); 
    link.href = result.audioUrl; 
    link.download = `${result.title || 'A-Town-Track'}.${format}`; 
    link.click();
  };

  const onDownloadVideo = async (result: SongResult, withLyrics: boolean = false) => {
    if (!result.audioUrl || !result.coverImageUrl || encodingVideoId) return;
    setEncodingVideoId(result.id);
    setEncodingProgress(0);

    await handleDownloadVideo(
      result,
      withLyrics,
      (progress) => setEncodingProgress(progress),
      () => {
        setEncodingVideoId(null);
        setEncodingProgress(0);
      }
    );
  };

  const generateDeepLinkForTrack = (track: SongResult | ExampleSong): string => {
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set('share_track', track.id);
    if (track.title) params.set('title', track.title);
    if ('styleTags' in track && track.styleTags?.length) {
      params.set('tags', track.styleTags.join(','));
    } else if ('tags' in track && track.tags?.length) {
      params.set('tags', track.tags.join(','));
    }
    if ('bpm' in track && track.bpm) params.set('bpm', String(track.bpm));
    if ('musicalKey' in track && track.musicalKey) params.set('key', track.musicalKey);
    if ('prompt' in track && track.prompt) {
      params.set('prompt', track.prompt.substring(0, 150));
    }
    return `${baseUrl}?${params.toString()}`;
  };

  const handleOpenShareModal = (track: SongResult | ExampleSong) => {
    setShareModalTrack(track);
    setIsShareModalOpen(true);
  };

  const handleQuickShareX = (track: SongResult | ExampleSong, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const link = generateDeepLinkForTrack(track);
    const title = track.title || 'A-Town Master Track';
    const text = `🎵 Höre dir meinen Song "${title}" an, produziert im A-Town Musik Studio! 🎶`;
    const url = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}&hashtags=ATownMusikStudio,AIMusic,MusicProduction`;
    window.open(url, '_blank', 'width=600,height=500,scrollbars=yes,resizable=yes');
  };

  const handleQuickShareFacebook = (track: SongResult | ExampleSong, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const link = generateDeepLinkForTrack(track);
    const title = track.title || 'A-Town Master Track';
    const text = `🎵 Höre dir meinen Song "${title}" an, produziert im A-Town Musik Studio!`;
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}&quote=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'width=600,height=500,scrollbars=yes,resizable=yes');
  };

  const handleQuickCopyDeepLink = (track: SongResult | ExampleSong, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const link = generateDeepLinkForTrack(track);
    navigator.clipboard.writeText(link);
    setCopiedDeepLinkId(track.id);
    setTimeout(() => setCopiedDeepLinkId(null), 3000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => { 
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleGenerate(); 
  };

  // AI-Mood-Adaptive Theme Detection from most recent track or currently playing
  const activeTrack = currentlyPlayingTrack || (gen.results.length > 0 ? gen.results[0] : null);
  const activeTrackTags = activeTrack 
    ? ('tags' in activeTrack && Array.isArray(activeTrack.tags) ? activeTrack.tags : (('styleTags' in activeTrack && activeTrack.styleTags) ? activeTrack.styleTags : [])) 
    : [];
  const activeTrackContext = activeTrack 
    ? ((activeTrack.title || '') + ' ' + ('prompt' in activeTrack ? activeTrack.prompt : (activeTrack.originalPrompt || '')))
    : '';
  const currentMoodTheme = detectMoodThemeFromTags(activeTrackTags, activeTrackContext);

  return (
    <div className="min-h-screen flex flex-col pb-32 overflow-x-hidden bg-[#fafafc] relative transition-colors duration-700" onClick={() => setActiveSelector(null)}>
      
      {/* AI-Mood-Adaptive Ambient Backdrop Lighting */}
      <div 
        className={`fixed inset-x-0 top-0 h-96 bg-gradient-to-b ${currentMoodTheme.gradientClass} pointer-events-none transition-all duration-1000 z-0 opacity-70`} 
      />

      {/* Top Main Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200/60 h-16 flex items-center px-4 md:px-8 justify-between shadow-2xs">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-linear-to-tr from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Icons.Music className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-lg tracking-tight text-gray-900">A-Town</span>
              <span className="font-semibold text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">Musik Studio</span>
            </div>
            <p className="text-[10px] text-gray-400 font-medium hidden sm:block">AI Music Generation & Stem Studio</p>
          </div>
        </div>

        {/* Center: AI-Mood Indicator */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 bg-white/80 backdrop-blur border border-gray-200/80 rounded-full shadow-2xs text-xs font-semibold">
          <span className={`w-2 h-2 rounded-full ${currentMoodTheme.accentBgClass} animate-pulse`} />
          <span className="text-gray-400 font-medium">AI-Mood:</span>
          <span className={`font-bold ${currentMoodTheme.textClass}`}>{currentMoodTheme.name.split('&')[0].trim()}</span>
        </div>

        {/* Center / Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Playlists Button */}
          <button
            onClick={() => setIsPlaylistsOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold transition-all active:scale-95 shadow-2xs group"
          >
            <Icons.ListMusic className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Playlisten</span>
            <span className="px-1.5 py-0.5 bg-blue-600 text-white rounded-full text-[10px] font-bold leading-none">
              {playlists.length}
            </span>
          </button>

          {/* Prompt Vault Button */}
          <button 
            onClick={() => setIsPromptDrawerOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 text-xs font-bold transition-all active:scale-95 shadow-2xs group"
            title="Prompt Vault & Verlauf"
          >
            <Icons.History className="w-4 h-4 text-purple-600 group-hover:rotate-[-20deg] transition-transform" />
            <span className="hidden md:inline">Prompt Vault</span>
            {savedPrompts.length > 0 && (
              <span className="px-1.5 py-0.5 bg-purple-600 text-white rounded-full text-[10px] font-bold leading-none">
                {savedPrompts.length}
              </span>
            )}
          </button>

          {/* User Profile Button */}
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2 pl-1 pr-3 py-1 bg-white hover:bg-gray-50 border border-gray-200 rounded-full shadow-2xs transition-all active:scale-95"
            title="Nutzer Profil"
          >
            <img
              src={userProfile?.avatarUrl || DEFAULT_USER_PROFILE.avatarUrl}
              alt={userProfile?.name || 'Producer'}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-blue-500/20"
            />
            <div className="text-left hidden lg:block">
              <div className="text-xs font-bold text-gray-900 truncate max-w-[90px]">{userProfile?.name || 'Producer'}</div>
            </div>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-linear-to-r from-blue-600 to-indigo-600 text-white">
              PRO
            </span>
          </button>

          {/* API Key Modal Button */}
          <button 
            onClick={handleSelectKey} 
            className="p-2 text-gray-400 hover:text-blue-600 rounded-xl hover:bg-gray-100 transition-colors"
            title="API Schlüssel verwalten"
          >
            <Icons.Settings className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-8 pb-16">
        
        {/* Shared Track Deep Link Alert Banner */}
        {sharedTrackNotice && (
          <div className="mb-6 p-4 bg-sky-50 border border-sky-200 rounded-3xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-md shadow-sky-500/20">
                <Icons.Share2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-sky-950 uppercase tracking-wider">Geteilter Track Empfangen</h4>
                <p className="text-xs text-sky-800 font-medium">{sharedTrackNotice}</p>
              </div>
            </div>
            <button
              onClick={() => setSharedTrackNotice(null)}
              className="p-2 rounded-xl hover:bg-sky-100 text-sky-600 hover:text-sky-900 transition-colors"
              title="Schließen"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Studio Hero Header */}
        <section className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200/60 rounded-full text-blue-700 text-xs font-bold tracking-wide uppercase">
            <Icons.Sparkles className="w-3.5 h-3.5" />
            <span>A-Town Pro AI Music Engine</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-gray-900 leading-tight">
            A-Town Musik Studio
          </h1>
          <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto font-normal">
            Erstelle vollständige Songs, Hooklines, Stems & Songtexte bis zu 5 Minuten mit modernster KI.
          </p>
        </section>

        {/* Top-Level Workspace Switcher: Composer vs Lyrics AI vs Aurora DAW vs ShivaCore Toolchain */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="bg-white/90 backdrop-blur p-1.5 rounded-2xl border border-gray-200/90 shadow-sm flex items-center gap-1.5 flex-wrap justify-center">
            <button
              onClick={() => setStudioView('composer')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                studioView === 'composer'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 ring-1 ring-blue-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
              }`}
            >
              <Icons.Music className="w-4 h-4" />
              <span>Studio Composer</span>
            </button>

            <button
              onClick={() => setStudioView('lyrics')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                studioView === 'lyrics'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/25 ring-2 ring-purple-500'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
              }`}
            >
              <Icons.Sparkles className="w-4 h-4 text-purple-300" />
              <span>Song Text Generator</span>
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-purple-500/20 text-purple-600">
                v1.0 Metrik
              </span>
            </button>

            <button
              onClick={() => setStudioView('daw')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                studioView === 'daw'
                  ? 'bg-slate-900 text-white shadow-md shadow-slate-900/30 ring-2 ring-slate-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
              }`}
            >
              <Icons.Sliders className="w-4 h-4 text-emerald-400" />
              <span>Aurora DAW</span>
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-400">
                Multi-Track
              </span>
            </button>

            <button
              onClick={() => setStudioView('toolchain')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                studioView === 'toolchain'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30 ring-1 ring-indigo-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
              }`}
            >
              <Icons.Sparkles className="w-4 h-4 text-purple-300" />
              <span>ShivaCore Toolchain</span>
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-purple-100 text-purple-700">
                10-Stufen & ATC
              </span>
            </button>

            <button
              onClick={() => setStudioView('wiki')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                studioView === 'wiki'
                  ? 'bg-linear-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30 ring-2 ring-cyan-500'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
              }`}
            >
              <span>📚</span>
              <span>Software Wiki</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase ${studioView === 'wiki' ? 'bg-white/20 text-white' : 'bg-cyan-100 text-cyan-800'}`}>
                v1.0 CMDB
              </span>
            </button>

            <button
              onClick={() => setIsGenerationHashModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer bg-slate-900 text-cyan-300 hover:bg-slate-800 border border-cyan-500/40 shadow-sm"
              title="Aurora Generation Hash v1.0 (ATC-CIS Content Identity Standard)"
            >
              <span>🔐</span>
              <span>Gen Hash v1.0</span>
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase bg-cyan-500/20 text-cyan-300">
                ATC-CIS
              </span>
            </button>
          </div>
        </div>

        {/* View: Aurora Song Text Generator v1.0 */}
        {studioView === 'lyrics' && (
          <div className="mb-12">
            <AuroraSongTextGenerator
              onApplyLyricsToStudio={(lyrics) => {
                setCustomLyrics(lyrics);
                setLyricsOption('Custom');
                setStudioView('composer');
              }}
              onSendToDaw={() => setStudioView('daw')}
              onSendToVocalAi={() => setStudioView('daw')}
              onRegisterAtc={() => setStudioView('toolchain')}
            />
          </div>
        )}

        {/* View: Aurora Music Studio DAW */}
        {studioView === 'daw' && (
          <div className="mb-12">
            <AuroraMusicStudioDAW
              initialSongTitle={gen.results.find(r => r.status === 'completed')?.title || 'Cyberpunk Skyline (Aurora Mix)'}
              initialBpm={typeof gen.results.find(r => r.bpm)?.bpm === 'number' ? Number(gen.results.find(r => r.bpm)?.bpm) : 140}
              onExportToAtc={() => setStudioView('toolchain')}
              onOpenWiki={() => setStudioView('wiki')}
            />
          </div>
        )}

        {/* View: ShivaCore 10-Stufen Toolchain */}
        {studioView === 'toolchain' && (
          <div className="mb-12">
            <ShivaCoreToolchainView
              onLoadSongIntoDaw={() => setStudioView('daw')}
              onApplyLyricsToComposer={(lyrics) => {
                setCustomLyrics(lyrics);
                setLyricsOption('Custom');
                setStudioView('composer');
              }}
              onApplyStyleToComposer={(style) => {
                setCustomStyle(style);
                setComposerMode('custom');
                setStudioView('composer');
              }}
            />
          </div>
        )}

        {/* View: Globus Software Wiki v1.0 & CMDB */}
        {studioView === 'wiki' && (
          <div className="mb-12">
            <GlobusSoftwareWikiView
              onOpenDaw={() => setStudioView('daw')}
              onOpenLyrics={() => setStudioView('lyrics')}
              onOpenToolchain={() => setStudioView('toolchain')}
            />
          </div>
        )}

        {/* View: Studio Composer (Default) */}
        {studioView === 'composer' && (
          <>
        {/* Composer Studio Workstation */}
        <section className="bg-white rounded-[36px] p-6 sm:p-10 card-shadow border border-gray-200/80 mb-12 relative z-10">
          
          {/* Extend Track Active Banner */}
          {extendingTrackId && (
            <div className="flex justify-between flex-wrap gap-4 items-center mb-6 p-4 bg-orange-50 border border-orange-200 rounded-3xl animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-xs">
                  <Icons.Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-orange-950 uppercase tracking-wider">Song-Erweiterung aktiv</h3>
                  <p className="text-xs text-orange-700 font-medium">Weiterschreiben von „{gen.results.find(r => r.id === extendingTrackId)?.title || 'Untitled Composition'}“</p>
                </div>
              </div>
              <button 
                onClick={() => setExtendingTrackId(null)} 
                className="px-4 py-2 bg-white text-orange-700 text-xs font-bold rounded-xl shadow-xs hover:bg-orange-100 transition-all"
              >
                Abbrechen
              </button>
            </div>
          )}

          {/* Mode Switcher Tabs (Simple vs Custom) */}
          <div className="flex items-center justify-between flex-wrap gap-4 border-b border-gray-100 pb-6 mb-6">
            <div className="flex bg-gray-100/90 p-1.5 rounded-2xl gap-1">
              <button
                onClick={() => setComposerMode('custom')}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  composerMode === 'custom'
                    ? 'bg-white shadow-md text-blue-900 font-black ring-1 ring-black/5'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Icons.Sliders className="w-3.5 h-3.5 text-blue-600" />
                <span>Custom Modus</span>
              </button>
              <button
                onClick={() => setComposerMode('simple')}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold transition-all ${
                  composerMode === 'simple'
                    ? 'bg-white shadow-md text-blue-900 font-black ring-1 ring-black/5'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <Icons.Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Einfacher Modus</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              {composerMode === 'custom' && (
                <>
                  {/* Auto-Draft Status & Restore */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200/80 rounded-xl text-[11px] font-medium text-gray-500 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>
                      {draftLastSavedTime ? `Entwurf gespeichert (${draftLastSavedTime})` : 'Auto-Draft aktiv'}
                    </span>
                    {hasStoredDraft && (
                      <button
                        type="button"
                        onClick={handleRestoreDraft}
                        className="ml-1 text-blue-600 hover:text-blue-800 font-bold hover:underline"
                        title="Gespeicherten Entwurf wiederherstellen"
                      >
                        Laden
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => setIsLyricGenOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-linear-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 border border-purple-200 text-purple-700 text-xs font-bold shadow-2xs transition-all active:scale-95"
                  >
                    <Icons.Wand2 className="w-3.5 h-3.5 text-purple-600" />
                    <span>✨ KI-Songtext schreiben</span>
                  </button>

                  <button
                    onClick={() => setIsOpenAiAssistantOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-linear-to-r from-emerald-50 to-teal-50 hover:from-emerald-100 hover:to-teal-100 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-2xs transition-all active:scale-95"
                    title="OpenAI Hit-Konzepte & Prompt-Optimizer"
                  >
                    <Icons.Bot className="w-3.5 h-3.5 text-emerald-600" />
                    <span>OpenAI Hitmaker</span>
                  </button>
                </>
              )}
              <button
                onClick={handleFeelingLucky}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-gray-100 rounded-xl transition-colors"
                title="Zufällige Inspiration"
              >
                <Icons.Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* COMPOSER BODY: CUSTOM MODE */}
          {composerMode === 'custom' ? (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Top Row: Instrumental Switch & Song Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                    Song-Titel (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="z.B. A-Town Anthem, Midnight Horizon, Herzen aus Gold"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold focus:bg-white transition-all"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-2xl sm:mt-5">
                  <div className="flex items-center gap-2.5">
                    <Icons.Volume className="w-4 h-4 text-gray-600" />
                    <div>
                      <div className="text-xs font-bold text-gray-900">Reines Instrumental</div>
                      <div className="text-[10px] text-gray-400">Kein Gesang / Vocals im Track</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInstrumentalOnly}
                      onChange={(e) => setIsInstrumentalOnly(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>

              {/* Lyrics / Songtext Section */}
              {!isInstrumentalOnly && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-400">
                      Songtext & Struktur-Tags
                    </label>
                    <span className="text-[11px] text-gray-400">
                      Verwende Struktur-Tags wie [Verse 1], [Chorus], [Bridge]
                    </span>
                  </div>

                  {/* Quick Tag Insert Pills */}
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {LYRIC_STRUCTURE_TAGS.map(tag => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => insertLyricTag(tag)}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-gray-200/80 rounded-lg text-[11px] font-mono font-bold text-gray-600 transition-all active:scale-95"
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>

                  <textarea
                    ref={lyricsTextareaRef}
                    rows={6}
                    value={customLyrics}
                    onChange={(e) => setCustomLyrics(e.target.value)}
                    placeholder={`[Intro]\n(Atmosphärischer Synthesizer & tiefe 808s)\n\n[Verse 1]\nNacht in der Stadt, der Regen glänzt im Schein\nWir lassen alles hinter uns und fühlen uns frei...\n\n[Chorus]\nLichter von A-Town brennen durch die Nacht\nWir haben den Sound zum Leben gebracht!\n\n[Outro]\n(Sanftes Fadeout)`}
                    className="w-full p-5 bg-gray-50 border border-gray-200 rounded-3xl font-mono text-sm leading-relaxed focus:bg-white resize-none transition-all custom-scrollbar"
                  />
                </div>
              )}

              {/* Style of Music Prompt */}
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">
                    Musikstil & Genre-Prompt (Style of Music)
                  </label>
                  <button
                    onClick={handleEnhanceStyle}
                    disabled={isEnhancingStyle || !customStyle.trim()}
                    className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors disabled:opacity-50"
                  >
                    {isEnhancingStyle ? <Icons.Loading className="w-3.5 h-3.5 animate-spin" /> : <Icons.Wand2 className="w-3.5 h-3.5" />}
                    <span>Stil-Prompt veredeln (AI)</span>
                  </button>
                </div>

                <input
                  type="text"
                  value={customStyle}
                  onChange={(e) => setCustomStyle(e.target.value)}
                  placeholder="z.B. German Trap, Melodic 808s, Auto-Tune, 80s Synthwave Lead, Deep Atmosphere"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold focus:bg-white transition-all"
                />

                {/* Quick Style Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {STYLE_QUICK_TAGS.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setCustomStyle(prev => prev ? `${prev}, ${tag}` : tag)}
                      className="px-3 py-1 bg-gray-100/80 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-semibold transition-all active:scale-95"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Advanced Audio Controls: Duration, BPM, Key & File Format */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-gray-100">
                {/* Duration */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Song-Länge</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value as Duration)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                  >
                    <option value="Extended (5m)">Extended Master (5 Min.)</option>
                    <option value="Pro (3m)">Pro Track (3 Min.)</option>
                    <option value="Standard (2m)">Standard Radio Edit (2 Min.)</option>
                    <option value="Clip (30s)">Clip / Teaser (30 Sek.)</option>
                  </select>
                </div>

                {/* BPM Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Tempo (BPM)</label>
                    <span className="text-xs font-mono font-bold text-blue-600">{bpm} BPM</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={180}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="w-full accent-blue-600 h-2 bg-gray-200 rounded-lg cursor-pointer mt-2"
                  />
                </div>

                {/* Musical Key */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Tonart / Key</label>
                  <select
                    value={musicalKey}
                    onChange={(e) => setMusicalKey(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                  >
                    <option value="A Minor">A Minor (Melancholisch / Trap)</option>
                    <option value="C Major">C Major (Hell / Pop)</option>
                    <option value="D Minor">D Minor (Dunkel / Cinematic)</option>
                    <option value="G Major">G Major (Euphorisch / Festival)</option>
                    <option value="E Minor">E Minor (Tief / Synthwave)</option>
                    <option value="F Major">F Major (Warm / R&B)</option>
                  </select>
                </div>

                {/* File Format Selector */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                    Audio Export-Format
                  </label>
                  <select
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as AudioExportFormat)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                  >
                    <option value="WAV">WAV (24-bit Lossless Studio)</option>
                    <option value="MP3">MP3 (320 kbps Streaming)</option>
                    <option value="FLAC">FLAC (Lossless Hi-Res)</option>
                  </select>
                </div>
              </div>

              {/* Mastering Profile Selector & Multi-Profile Blend */}
              <MasteringProfileSection
                selectedPreset={selectedMasteringPreset}
                onSelectPreset={setSelectedMasteringPreset}
                blend={masteringBlend}
                onChangeBlend={setMasteringBlend}
                isBlendMode={isBlendMode}
                onToggleBlendMode={setIsBlendMode}
              />

              {/* Voice Reference Seed & Vocal Processor */}
              <VoiceReferenceSection
                voiceSeed={voiceSeed}
                onSetVoiceSeed={setVoiceSeed}
                vocalEffects={vocalEffects}
                onChangeVocalEffects={setVocalEffects}
                isInstrumentalOnly={isInstrumentalOnly}
              />

            </div>
          ) : (
            /* COMPOSER BODY: SIMPLE MODE */
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="space-y-3">
                <div className="flex justify-between items-end mb-1">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400 ml-1">Freitext Prompt-Eingabe (Strg + Enter)</label>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsHelperOpen(!isHelperOpen); }}
                    className={`text-[11px] font-bold uppercase tracking-widest flex items-center gap-1.5 transition-colors ${isHelperOpen ? 'text-blue-600' : 'text-blue-400 hover:text-blue-600'}`}
                  >
                    <Icons.Sparkles className="w-3.5 h-3.5" />
                    {isHelperOpen ? 'Freitext' : 'Assistent aktivieren'}
                  </button>
                </div>
                
                <div className="relative group/prompt min-h-[160px]">
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" multiple className="hidden" />
                  {isHelperOpen ? (
                    <PromptBuilder
                      isHelperOpen={isHelperOpen}
                      helperSections={helperSections}
                      setHelperSections={setHelperSections}
                      activeSelector={activeSelector}
                      setActiveSelector={setActiveSelector}
                      selectedImages={selectedImages}
                      onImageSelect={() => fileInputRef.current?.click()}
                      onImageRemove={removeImage}
                    />
                  ) : (
                    <div className="relative">
                      <textarea
                        ref={promptTextareaRef}
                        value={prompt}
                        onChange={(e) => {
                          setPrompt(e.target.value);
                          setIsPromptManual(true);
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="Atmosphärischer German Trap Song mit tiefen 808-Bässen, melodiöser Hookline und energiegeladenen Drops..."
                        className="w-full min-h-[130px] bg-gray-50 border border-gray-100 rounded-3xl p-6 pb-20 text-lg font-light leading-relaxed resize-none focus:bg-white transition-all pr-16"
                        style={{ overflow: 'hidden' }}
                      />
                      <div className="absolute bottom-4 left-4 flex items-center gap-2">
                        {selectedImages.length < 10 && (
                          <button 
                            onClick={() => fileInputRef.current?.click()} 
                            className={`transition-all shadow-sm border border-gray-100 flex items-center justify-center ${selectedImages.length > 0 ? 'p-2.5 rounded-2xl bg-blue-500 text-white' : 'px-4 py-2.5 rounded-2xl bg-white text-gray-500 hover:text-blue-600 gap-2 text-sm font-medium'}`}
                          >
                            <Icons.Camera className="w-4 h-4" />
                            {selectedImages.length === 0 && <span className="text-xs font-semibold">Bild als Vorlage</span>}
                          </button>
                        )}
                        {selectedImages.length > 0 && (
                          <div className="flex gap-2">
                            {selectedImages.map((img, idx) => (
                              <div key={idx} className="relative w-11 h-11 rounded-xl overflow-hidden border-2 border-white shadow-lg animate-in zoom-in duration-200">
                                <img src={img.previewUrl} className="w-full h-full object-cover" />
                                <button onClick={() => removeImage(idx)} className="absolute top-0 right-0 w-4 h-4 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur hover:bg-black"><Icons.X className="w-2.5 h-2.5" /></button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Simple Mode Duration & Lyrics Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Song-Länge</label>
                  <div className="flex bg-gray-100 p-1 rounded-2xl flex-wrap gap-1">
                    {(['Clip (30s)', 'Standard (2m)', 'Pro (3m)', 'Extended (5m)'] as Duration[]).map((dur) => (
                      <button 
                        key={dur} 
                        onClick={() => setDuration(dur)} 
                        className={`flex-1 min-w-[70px] py-2 rounded-xl text-xs font-semibold transition-all ${
                          duration === dur 
                            ? 'bg-white shadow-xs text-blue-900 font-bold' 
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                      >
                        {dur.replace('Extended (5m)', '5 Min.').replace('Standard (2m)', '2 Min.').replace('Pro (3m)', '3 Min.').replace('Clip (30s)', '30s')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Lyrics-Modus</label>
                  <div className="flex bg-gray-100 p-1 rounded-2xl flex-wrap gap-1">
                    {(['Auto', 'Custom', 'Instrumental'] as LyricsOption[]).map((opt) => (
                      <button 
                        key={opt} 
                        onClick={() => setLyricsOption(opt)} 
                        className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all ${
                          lyricsOption === opt 
                            ? 'bg-white shadow-xs text-blue-900 font-bold' 
                            : 'text-gray-500 hover:text-gray-800'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Big Action Generate Button */}
          <div className="pt-8">
            <button 
              onClick={() => handleGenerate()} 
              disabled={CONFIG.IS_MAINTENANCE_MODE} 
              className={`w-full py-5 rounded-3xl text-lg font-black text-white transition-all shadow-xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-blue-500/25 hover:shadow-blue-500/40 active:scale-[0.99] flex items-center justify-center gap-3 ${
                isTriggering ? 'scale-[0.98] brightness-125' : ''
              }`}
            >
              <Icons.Sparkles className="w-6 h-6" />
              <span>Song jetzt generieren (bis 5 Min.)</span>
            </button>
          </div>
        </section>

        {/* Generated Songs Gallery & Results */}
        {gen.results.length > 0 && (
          <div className="space-y-6 mb-16">
            <div className="flex items-center justify-between border-b border-gray-200/60 pb-4 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></div>
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">Studio Ergebnisse ({gen.results.length})</h3>
                {selectedTrackIds.length > 0 && (
                  <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                    {selectedTrackIds.length} ausgewählt
                  </span>
                )}
              </div>

              {/* Bulk Actions Header */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllTracks}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-bold text-gray-700 transition-all active:scale-95"
                >
                  {selectedTrackIds.length === gen.results.length ? 'Auswahl aufheben' : 'Alle auswählen'}
                </button>

                <button
                  type="button"
                  onClick={handleBulkDownloadZip}
                  disabled={selectedTrackIds.length === 0 || isBulkExporting}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-2xs transition-all active:scale-95"
                >
                  {isBulkExporting ? (
                    <Icons.Loading className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Icons.Download className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isBulkExporting 
                      ? `ZIP Export (${bulkExportProgress?.percent || 0}%)` 
                      : `Download (${selectedTrackIds.length || 0}) als ZIP`}
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {gen.results.map((result) => {
                const isExpanded = result.isExpanded;
                const isEncoding = encodingVideoId === result.id;
                const isGenerating = result.status === 'generating';
                const isFailed = result.status === 'error';
                const isLiked = likedSongIds.includes(result.id);
                const isDisliked = dislikedSongIds.includes(result.id);
                const isSelected = selectedTrackIds.includes(result.id);
                const cardGradient = getCardGradientForTrack(result.styleTags || [], result.originalPrompt || result.lyrics);

                return (
                  <div 
                    key={result.id} 
                    className="group relative border border-gray-200/70 rounded-[36px] overflow-hidden shadow-lg transition-all duration-500"
                    style={{ background: cardGradient }}
                  >
                    
                    {/* Background Blur Art */}
                    {result.coverImageUrl && (
                      <div 
                        className="absolute inset-0 opacity-10 bg-cover bg-center pointer-events-none"
                        style={{ backgroundImage: `url(${result.coverImageUrl})` }}
                      />
                    )}

                    <div className="p-6 md:p-8 space-y-6 relative z-10">
                      
                      {/* Top Header Card */}
                      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        
                        <div className="flex items-center gap-4 min-w-0">
                          {/* Track Checkbox for Bulk Download */}
                          <button
                            type="button"
                            onClick={() => handleToggleTrackSelection(result.id)}
                            className={`w-7 h-7 rounded-xl border flex items-center justify-center transition-all shrink-0 ${
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white shadow-2xs'
                                : 'bg-white/80 border-gray-300 text-transparent hover:border-gray-400'
                            }`}
                            title={isSelected ? "Auswahl entfernen" : "Für Bulk ZIP-Download markieren"}
                          >
                            <Icons.Check className="w-4 h-4 stroke-[3]" />
                          </button>

                          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-gray-100 shrink-0 shadow-md">
                            {result.coverImageUrl ? (
                              <img src={result.coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-blue-50 text-blue-400">
                                <Icons.Music className="w-8 h-8 animate-pulse" />
                              </div>
                            )}

                            {result.audioUrl && (
                              <button
                                onClick={() => handlePlayTrack(result)}
                                className="absolute inset-0 bg-black/30 hover:bg-black/40 text-white flex items-center justify-center transition-colors"
                              >
                                {isResultPlaying === result.id ? <Icons.Pause className="w-8 h-8" /> : <Icons.Play className="w-8 h-8 ml-1" />}
                              </button>
                            )}
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-[10px] font-black uppercase tracking-wider">
                                A-TOWN MASTER
                              </span>
                              <span className="text-xs text-gray-400 font-mono font-bold">• {result.duration}</span>
                              {result.bpm && <span className="text-xs text-gray-400 font-mono">• {result.bpm} BPM</span>}
                              {result.musicalKey && <span className="text-xs text-gray-400 font-mono">• {result.musicalKey}</span>}
                              {result.masteringPreset && (
                                <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 text-[10px] font-bold">
                                  {MASTERING_PRESETS[result.masteringPreset]?.name || result.masteringPreset}
                                </span>
                              )}
                              {result.voiceReferenceUsed && (
                                <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-bold flex items-center gap-1">
                                  <Icons.Mic className="w-2.5 h-2.5" />
                                  <span>Voice Seed</span>
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[10px] font-bold uppercase">
                                {result.exportFormat || exportFormat || 'WAV'}
                              </span>
                            </div>
                            <h4 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight truncate">
                              {isFailed ? 'Synthese Fehlgeschlagen' : (result.title || (isGenerating ? "Generiere Meisterwerk..." : "Untitled Track"))}
                            </h4>
                            <p className="text-xs text-gray-500 truncate max-w-md">
                              {result.originalPrompt || result.fullPrompt || 'A-Town AI Audio Engine'}
                            </p>
                          </div>
                        </div>

                        {/* Top Right Action Bar */}
                        <div className="flex items-center flex-wrap gap-2 self-end md:self-center">
                          
                          {/* Like & Dislike */}
                          <button
                            onClick={() => handleToggleLike(result.id)}
                            className={`p-2.5 rounded-2xl border transition-all ${
                              isLiked 
                                ? 'bg-red-50 border-red-200 text-red-600 shadow-2xs' 
                                : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-700'
                            }`}
                            title="Gefällt mir"
                          >
                            <Icons.Heart className="w-4 h-4" filled={isLiked} />
                          </button>

                          <button
                            onClick={() => handleToggleDislike(result.id)}
                            className={`p-2.5 rounded-2xl border transition-all ${
                              isDisliked 
                                ? 'bg-gray-200 border-gray-300 text-gray-800' 
                                : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-gray-700'
                            }`}
                            title="Gefällt mir nicht"
                          >
                            <Icons.ThumbsDown className="w-4 h-4" />
                          </button>

                          {/* Social Sharing Integration (Modal & Quick Actions) */}
                          <div className="flex items-center bg-sky-50/70 border border-sky-200/80 rounded-2xl p-0.5 gap-0.5">
                            <button
                              onClick={() => handleOpenShareModal(result)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sky-700 hover:bg-white text-xs font-bold transition-all shadow-2xs active:scale-95 group"
                              title="Song auf Social Media teilen & Deep Link generieren"
                            >
                              <Icons.Share2 className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                              <span>Teilen</span>
                            </button>
                            <div className="w-[1px] h-4 bg-sky-200/60 my-auto" />
                            <button
                              onClick={(e) => handleQuickShareX(result, e)}
                              className="p-1.5 rounded-lg text-sky-800 hover:bg-black hover:text-white transition-colors"
                              title="Sofort auf X teilen"
                            >
                              <Icons.TwitterX className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => handleQuickShareFacebook(result, e)}
                              className="p-1.5 rounded-lg text-sky-800 hover:bg-[#1877F2] hover:text-white transition-colors"
                              title="Sofort auf Facebook teilen"
                            >
                              <Icons.Facebook className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => handleQuickCopyDeepLink(result, e)}
                              className="p-1.5 rounded-lg text-sky-800 hover:bg-sky-200/60 transition-colors"
                              title={copiedDeepLinkId === result.id ? "Deep Link kopiert!" : "Deep Link in die Zwischenablage kopieren"}
                            >
                              {copiedDeepLinkId === result.id ? <Icons.Check className="w-3 h-3 text-emerald-600 font-bold" /> : <Icons.Link className="w-3 h-3" />}
                            </button>
                          </div>

                          {/* Add to Playlist */}
                          <button
                            onClick={() => setAddToPlaylistTarget(result)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold hover:bg-blue-100 transition-all active:scale-95"
                          >
                            <Icons.ListMusic className="w-3.5 h-3.5" />
                            <span>+ Playlist</span>
                          </button>

                          {/* Remix Song */}
                          <button
                            onClick={() => handleRemixSong(result)}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold hover:bg-purple-100 transition-all active:scale-95"
                          >
                            <Icons.Sliders className="w-3.5 h-3.5" />
                            <span>Remix</span>
                          </button>

                          {/* Open in Aurora DAW */}
                          <button
                            onClick={() => {
                              setStudioView('daw');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-white text-xs font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-2xs"
                            title="Track in mehrspuriger Aurora DAW öffnen"
                          >
                            <Icons.Sliders className="w-3.5 h-3.5 text-emerald-400" />
                            <span>In DAW</span>
                          </button>

                          {/* Package as ATC Asset */}
                          <button
                            onClick={() => {
                              setStudioView('toolchain');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 transition-all active:scale-95 shadow-2xs"
                            title="Track als A-TownChain Asset bündeln & versiegeln"
                          >
                            <Icons.Share2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>ATC Token</span>
                          </button>

                          {/* Extend */}
                          {result.audioUrl && (
                            <button
                              onClick={() => {
                                setExtendingTrackId(result.id);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-orange-50 border border-orange-200 text-orange-700 text-xs font-bold hover:bg-orange-100 transition-all active:scale-95"
                            >
                              <Icons.Sparkles className="w-3.5 h-3.5" />
                              <span>Weiterschreiben</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Stems & Audio Playback Engine */}
                      {result.audioUrl && (
                        <div className="space-y-3 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400">Audio-Stems:</span>
                              <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
                                <button
                                  onClick={() => setActiveStem('all')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                    activeStem === 'all' ? 'bg-white shadow-xs text-blue-700' : 'text-gray-500'
                                  }`}
                                >
                                  Master Mix
                                </button>
                                <button
                                  onClick={() => setActiveStem('vocals')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                    activeStem === 'vocals' ? 'bg-white shadow-xs text-blue-700' : 'text-gray-500'
                                  }`}
                                >
                                  Nur Vocals
                                </button>
                                <button
                                  onClick={() => setActiveStem('instrumental')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                    activeStem === 'instrumental' ? 'bg-white shadow-xs text-blue-700' : 'text-gray-500'
                                  }`}
                                >
                                  Instrumental
                                </button>
                              </div>

                              {/* Smart Mix & DSP Auto-Mastering Preset */}
                              <div className="flex items-center gap-1.5 p-1 bg-purple-50/80 border border-purple-200/80 rounded-xl shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => handleToggleSmartMix(result)}
                                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                                    result.smartMixApplied
                                      ? 'bg-purple-600 text-white shadow-xs'
                                      : 'bg-white text-purple-700 hover:bg-purple-100'
                                  }`}
                                  title="Genre-basierte EQ & Mastering Presets automatisch vorschlagen und anwenden"
                                >
                                  <Icons.Wand2 className="w-3.5 h-3.5" />
                                  <span>Smart Mix {result.smartMixApplied ? 'Aktiv' : ''}</span>
                                </button>

                                {result.smartMixApplied && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSmartMixPreview(result)}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                                      result.smartMixPreviewActive
                                        ? 'bg-emerald-600 text-white shadow-2xs'
                                        : 'bg-white text-gray-600 hover:bg-gray-100'
                                    }`}
                                    title="A/B Vergleich: Höre den Unterschied zwischen Original und gemastertem DSP-Mix"
                                  >
                                    <span>Preview: {result.smartMixPreviewActive ? 'Mastered' : 'Original'}</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Download & Video Exports & Karaoke Studio & Social Share */}
                            <div className="flex items-center flex-wrap gap-2">
                              <button
                                onClick={() => handleOpenShareModal(result)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-bold transition-colors border border-sky-200/60 shadow-2xs active:scale-95"
                                title="Song auf X, Facebook & via Deep Link teilen"
                              >
                                <Icons.Share2 className="w-3.5 h-3.5" />
                                <span>Teilen</span>
                              </button>
                              <button
                                onClick={() => handleOpenKaraokeModal(result)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95"
                                title="Im Karaoke-Studio mitsingen & Text synchronisieren"
                              >
                                <Icons.Mic className="w-3.5 h-3.5" />
                                <span>Karaoke Studio</span>
                              </button>
                              <button
                                onClick={() => handleDownload(result)}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition-colors"
                              >
                                <Icons.Download className="w-3.5 h-3.5" />
                                <span>{result.exportFormat || exportFormat || 'WAV'} Download</span>
                              </button>
                              <button
                                onClick={() => onDownloadVideo(result, false)}
                                disabled={isEncoding}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-bold transition-colors"
                              >
                                <Icons.Video className="w-3.5 h-3.5" />
                                <span>{isEncoding ? `Video (${Math.round(encodingProgress)}%)` : 'Video Export'}</span>
                              </button>
                            </div>
                          </div>

                          <audio
                            id={`audio-${result.id}`}
                            onPlay={() => {
                              setIsResultPlaying(result.id);
                              if (currentlyPlayingTrack?.id !== result.id) {
                                setCurrentlyPlayingTrack(result);
                              }
                            }}
                            onPause={() => setIsResultPlaying(null)}
                            onTimeUpdate={(e) => {
                              setPlaybackCurrentTime(e.currentTarget.currentTime);
                            }}
                            controls
                            className="w-full h-11 rounded-2xl"
                          >
                            <source src={result.audioUrl} />
                          </audio>
                        </div>
                      )}

                      {/* Expandable Details: Lyrics & System Console */}
                      <div className="pt-2">
                        <button
                          onClick={() => toggleExpand(result.id)}
                          className="text-xs font-bold text-gray-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
                        >
                          <Icons.ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                          <span>{isExpanded ? 'Songtext & Log-Konsole einklappen' : 'Songtext & Karaoke anzeigen'}</span>
                        </button>

                        {isExpanded && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 animate-in fade-in duration-200">
                            {/* Interactive Synchronized Karaoke Lyrics Display */}
                            <div className="space-y-2 flex flex-col">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Songtext & Karaoke</label>
                                  {/* Mode switcher tabs */}
                                  <div className="flex items-center bg-gray-100 p-0.5 rounded-lg text-[10px] font-bold">
                                    <button
                                      onClick={() => setLyricsViewMode(prev => ({ ...prev, [result.id]: 'karaoke' }))}
                                      className={`px-2 py-0.5 rounded-md transition-all ${
                                        (lyricsViewMode[result.id] || 'karaoke') === 'karaoke' ? 'bg-white text-blue-600 shadow-2xs font-extrabold' : 'text-gray-500'
                                      }`}
                                    >
                                      Karaoke Sync
                                    </button>
                                    <button
                                      onClick={() => setLyricsViewMode(prev => ({ ...prev, [result.id]: 'raw' }))}
                                      className={`px-2 py-0.5 rounded-md transition-all ${
                                        lyricsViewMode[result.id] === 'raw' ? 'bg-white text-blue-600 shadow-2xs font-extrabold' : 'text-gray-500'
                                      }`}
                                    >
                                      Text
                                    </button>
                                  </div>
                                </div>

                                <button
                                  onClick={() => handleOpenKaraokeModal(result)}
                                  className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                                  title="Karaoke Studio Modus öffnen"
                                >
                                  <Icons.Mic className="w-3 h-3" />
                                  <span>Vollbild Studio</span>
                                </button>
                              </div>

                              <div className="bg-gray-50/80 rounded-2xl p-3 sm:p-4 h-72 overflow-hidden border border-gray-100 flex flex-col">
                                {(lyricsViewMode[result.id] || 'karaoke') === 'karaoke' ? (
                                  <KaraokeLyricsDisplay
                                    rawLyrics={result.lyrics || ''}
                                    currentTime={currentlyPlayingTrack?.id === result.id ? playbackCurrentTime : 0}
                                    duration={getTrackDurationSeconds(result)}
                                    isPlaying={currentlyPlayingTrack?.id === result.id && Boolean(isResultPlaying)}
                                    onSeek={handleSeekAudio}
                                    variant="card"
                                    theme="light"
                                    fontSize="md"
                                    title={result.title}
                                    autoScroll={true}
                                  />
                                ) : (
                                  <div className="flex-1 overflow-y-auto font-serif text-sm leading-relaxed text-gray-800 whitespace-pre-wrap p-2 custom-scrollbar">
                                    {result.lyrics ? cleanLyricsForDisplay(result.lyrics) : (isGenerating ? "Synthetisiere Text..." : "Instrumental")}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Studio Signal Konsole</label>
                              <div
                                ref={el => { consoleRefs.current[result.id] = el; }}
                                className="bg-[#18181b] rounded-2xl p-5 h-72 overflow-y-auto font-mono text-[11px] text-[#22c55e] space-y-1 border border-gray-800 custom-scrollbar"
                              >
                                {result.logs.map((log, i) => (
                                  <div key={i} className="opacity-90">{log}</div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        </>
        )}

        {/* Example Studio Tracks / Presets Gallery */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-gray-200/60 pb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900 tracking-tight">Studio Inspiration & Presets</h3>
              <p className="text-xs text-gray-500">Höre dir vorab generierte A-Town Meisterwerke an und remixe sie</p>
            </div>
            <button
              onClick={() => setIsPlaylistsOpen(true)}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>Alle Playlists</span>
              <Icons.ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {EXAMPLE_SONGS.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                isPlaying={currentlyPlayingTrack?.id === song.id && isResultPlaying === song.id}
                onPlay={(s) => handlePlayTrack(s)}
                onAddToPlaylist={(s) => setAddToPlaylistTarget(s)}
                onRemix={(s) => handleRemixSong(s)}
                onOpenKaraoke={(s) => handleOpenKaraokeModal(s)}
                onToggleLike={(id) => handleToggleLike(id)}
                onShare={(s) => handleOpenShareModal(s)}
                isLiked={likedSongIds.includes(song.id)}
              />
            ))}
          </div>
        </section>

      </main>

      {/* Persistent Bottom Audio Player Bar */}
      {currentlyPlayingTrack && (
        <AudioPlayerBar
          currentTrack={currentlyPlayingTrack}
          isPlaying={Boolean(isResultPlaying)}
          currentTime={playbackCurrentTime}
          onTimeUpdate={setPlaybackCurrentTime}
          onSeek={handleSeekAudio}
          onOpenKaraoke={(t) => handleOpenKaraokeModal(t)}
          onShare={(t) => handleOpenShareModal(t)}
          onTogglePlay={() => {
            if (isResultPlaying) {
              setIsResultPlaying(null);
            } else {
              setIsResultPlaying(currentlyPlayingTrack.id);
            }
          }}
          onNext={playlistQueue.length > 1 ? handleNextTrackInQueue : undefined}
          onPrevious={playlistQueue.length > 1 ? handlePrevTrackInQueue : undefined}
          onAddToPlaylist={() => setAddToPlaylistTarget(currentlyPlayingTrack)}
          activeStem={activeStem}
          onStemChange={setActiveStem}
          isLiked={likedSongIds.includes(currentlyPlayingTrack.id)}
          isDisliked={dislikedSongIds.includes(currentlyPlayingTrack.id)}
          onToggleLike={() => handleToggleLike(currentlyPlayingTrack.id)}
          onToggleDislike={() => handleToggleDislike(currentlyPlayingTrack.id)}
        />
      )}

      {/* Fullscreen Karaoke & Synchronized Singing Studio Modal */}
      <KaraokeModal
        isOpen={isKaraokeModalOpen}
        onClose={() => setIsKaraokeModalOpen(false)}
        track={karaokeModalTrack || currentlyPlayingTrack}
        currentTime={playbackCurrentTime}
        duration={getTrackDurationSeconds(karaokeModalTrack || currentlyPlayingTrack)}
        isPlaying={Boolean(isResultPlaying)}
        onTogglePlay={() => {
          if (isResultPlaying) {
            setIsResultPlaying(null);
          } else {
            const trackToPlay = karaokeModalTrack || currentlyPlayingTrack;
            if (trackToPlay) {
              setCurrentlyPlayingTrack(trackToPlay);
              setIsResultPlaying(trackToPlay.id);
            }
          }
        }}
        onSeek={handleSeekAudio}
        activeStem={activeStem}
        onStemChange={setActiveStem}
      />

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={userProfile}
        user={userProfile}
        onUpdateProfile={setUserProfile}
        onUpdateUser={setUserProfile}
        userSongs={gen.results}
        songResults={gen.results}
        playlists={playlists}
        onOpenPlaylists={() => {
          setIsProfileOpen(false);
          setIsPlaylistsOpen(true);
        }}
      />

      {/* Playlists Management Modal */}
      <PlaylistsModal
        isOpen={isPlaylistsOpen}
        onClose={() => setIsPlaylistsOpen(false)}
        playlists={playlists}
        onCreatePlaylist={handleCreatePlaylist}
        onDeletePlaylist={handleDeletePlaylist}
        onPlayPlaylist={handlePlayPlaylist}
        onPlayTrack={handlePlayTrack}
        onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
        userSongs={gen.results}
      />

      {/* Quick Add To Playlist Popup Modal */}
      <AddToPlaylistModal
        isOpen={Boolean(addToPlaylistTarget)}
        onClose={() => setAddToPlaylistTarget(null)}
        track={addToPlaylistTarget}
        playlists={playlists}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        onCreateAndAdd={handleCreateAndAdd}
      />

      {/* KI Songtext Writer Modal */}
      <LyricGeneratorModal
        isOpen={isLyricGenOpen}
        onClose={() => setIsLyricGenOpen(false)}
        onApplyLyrics={(lyrics) => {
          setCustomLyrics(lyrics);
          setIsInstrumentalOnly(false);
        }}
      />

      {/* OpenAI Studio Assistent & Hitmaker Modal */}
      <OpenAIAssistantModal
        isOpen={isOpenAiAssistantOpen}
        onClose={() => setIsOpenAiAssistantOpen(false)}
        initialPrompt={customStyle || prompt}
        initialGenre={customStyle.split(',')[0] || 'German Trap'}
        onApplyConcept={(concept) => {
          if (concept.title) setCustomTitle(concept.title);
          if (concept.bpm) setBpm(concept.bpm);
          if (concept.key) setMusicalKey(concept.key);
          if (concept.lyrics) {
            setCustomLyrics(concept.lyrics);
            setIsInstrumentalOnly(false);
          }
          if (concept.prompt) {
            setCustomStyle(concept.prompt);
          }
        }}
        onApplyPrompt={(enhancedPrompt) => {
          setCustomStyle(enhancedPrompt);
          setPrompt(enhancedPrompt);
        }}
      />

      {/* Saved Prompts Drawer */}
      <PromptDrawer
        isOpen={isPromptDrawerOpen}
        onClose={() => setIsPromptDrawerOpen(false)}
        savedPrompts={savedPrompts}
        onSelectPrompt={handleSelectPromptFromDrawer}
        onToggleFavorite={handleToggleFavoritePrompt}
        onDeletePrompt={handleDeleteSavedPrompt}
        onSaveNewPrompt={handleSaveNewPromptToVault}
        onClearHistory={handleClearPromptHistory}
        currentPromptText={prompt}
        currentDuration={duration}
        currentLyricsOption={lyricsOption}
        currentCustomLyrics={customLyrics}
      />

      {/* Social Media Sharing Modal (X, Facebook, Deep Links, QR-Code) */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        track={shareModalTrack}
      />

      {/* Aurora Generation Hash v1.0 & ATC-CIS Modal */}
      <AuroraGenerationHashModal
        isOpen={isGenerationHashModalOpen}
        onClose={() => setIsGenerationHashModalOpen(false)}
        activeSongTitle={currentlyPlayingTrack?.title || gen.results[0]?.title || 'Cyberpunk Skyline'}
      />

    </div>
  );
};

export default App;
