import React, { useState, useEffect, useRef } from 'react';
import { SongResult, ExampleSong, StemType, Playlist } from '../../types';
import { Icons } from '../../constants';

interface AudioPlayerBarProps {
  currentTrack: SongResult | ExampleSong | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNextTrack?: () => void;
  onNext?: () => void;
  onPrevTrack?: () => void;
  onPrevious?: () => void;
  onToggleLike?: (id: string) => void;
  onToggleDislike?: (id: string) => void;
  onOpenAddToPlaylist?: (track: SongResult | ExampleSong) => void;
  onAddToPlaylist?: (track: SongResult | ExampleSong) => void;
  onRemixTrack?: (track: SongResult | ExampleSong) => void;
  onOpenLyrics?: (track: SongResult | ExampleSong) => void;
  onOpenKaraoke?: (track: SongResult | ExampleSong) => void;
  onShare?: (track: SongResult | ExampleSong) => void;
  currentTime?: number;
  onSeek?: (seconds: number) => void;
  onTimeUpdate?: (seconds: number) => void;
  activeStem?: StemType;
  onStemChange?: (stem: StemType) => void;
  isLiked?: boolean;
  isDisliked?: boolean;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onNextTrack,
  onNext,
  onPrevTrack,
  onPrevious,
  onToggleLike,
  onToggleDislike,
  onOpenAddToPlaylist,
  onAddToPlaylist,
  onRemixTrack,
  onOpenLyrics,
  onOpenKaraoke,
  onShare,
  currentTime: controlledCurrentTime,
  onSeek: controlledOnSeek,
  onTimeUpdate,
  activeStem: controlledStem,
  onStemChange: controlledOnStemChange,
  isLiked = false,
  isDisliked = false,
}) => {
  const effectiveNext = onNextTrack || onNext;
  const effectivePrev = onPrevTrack || onPrevious;
  const effectiveAddToPlaylist = onOpenAddToPlaylist || onAddToPlaylist;
  const effectiveOpenKaraoke = onOpenKaraoke || onOpenLyrics;

  const [progress, setProgress] = useState(0); // 0 to 100
  const [internalCurrentTime, setInternalCurrentTime] = useState(0); // seconds
  const [totalDuration, setTotalDuration] = useState(180); // seconds default
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isLooping, setIsLooping] = useState(false);
  const [internalStem, setInternalStem] = useState<StemType>('all');
  const [isScrubbing, setIsScrubbing] = useState(false);

  const currentTimeRef = useRef(0);

  const currentTime = controlledCurrentTime !== undefined ? controlledCurrentTime : internalCurrentTime;

  // Keep currentTimeRef in sync
  useEffect(() => {
    currentTimeRef.current = controlledCurrentTime !== undefined ? controlledCurrentTime : internalCurrentTime;
  }, [controlledCurrentTime, internalCurrentTime]);

  const activeStem = controlledStem !== undefined ? controlledStem : internalStem;
  const handleStemChange = (stem: StemType) => {
    setInternalStem(stem);
    if (controlledOnStemChange) controlledOnStemChange(stem);
  };

  // Parse duration from track
  useEffect(() => {
    if (!currentTrack) return;
    let durSec = 180;
    if ('duration' in currentTrack) {
      const dur = currentTrack.duration;
      if (typeof dur === 'string') {
        if (dur.includes('30s')) durSec = 30;
        else if (dur.includes('2m')) durSec = 120;
        else if (dur.includes('3m')) durSec = 180;
        else if (dur.includes('5m')) durSec = 300;
        else if (dur.includes(':')) {
          const parts = dur.split(':');
          if (parts.length === 2) {
            durSec = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
          }
        }
      }
    }
    setTotalDuration(durSec || 180);
    setInternalCurrentTime(0);
    currentTimeRef.current = 0;
    setProgress(0);
  }, [currentTrack?.id]);

  // Sync progress if controlledCurrentTime changes
  useEffect(() => {
    if (controlledCurrentTime !== undefined && totalDuration > 0) {
      setProgress(Math.min(100, Math.max(0, (controlledCurrentTime / totalDuration) * 100)));
    }
  }, [controlledCurrentTime, totalDuration]);

  // Audio playback progression without invoking external setState inside an updater function
  useEffect(() => {
    let interval: any;
    if (isPlaying && !isScrubbing) {
      interval = setInterval(() => {
        const prev = currentTimeRef.current;
        const next = prev + 0.5 * playbackRate;
        if (next >= totalDuration) {
          if (isLooping) {
            currentTimeRef.current = 0;
            setInternalCurrentTime(0);
            setProgress(0);
            if (onTimeUpdate) onTimeUpdate(0);
          } else {
            currentTimeRef.current = totalDuration;
            setInternalCurrentTime(totalDuration);
            setProgress(100);
            if (onTimeUpdate) onTimeUpdate(totalDuration);
            if (effectiveNext) effectiveNext();
          }
        } else {
          currentTimeRef.current = next;
          setInternalCurrentTime(next);
          setProgress(totalDuration > 0 ? (next / totalDuration) * 100 : 0);
          if (onTimeUpdate) onTimeUpdate(next);
        }
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isScrubbing, totalDuration, playbackRate, isLooping, effectiveNext, onTimeUpdate]);

  if (!currentTrack) return null;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const newProgress = Math.max(0, Math.min(1, pos)) * 100;
    const newSec = (newProgress / 100) * totalDuration;
    currentTimeRef.current = newSec;
    setProgress(newProgress);
    setInternalCurrentTime(newSec);
    if (controlledOnSeek) controlledOnSeek(newSec);
    if (onTimeUpdate) onTimeUpdate(newSec);
  };

  const title = ('title' in currentTrack && currentTrack.title) ? currentTrack.title : 'A-Town Master Composition';
  const coverUrl = ('coverImageUrl' in currentTrack && currentTrack.coverImageUrl) 
    ? currentTrack.coverImageUrl 
    : ('coverUrl' in currentTrack ? currentTrack.coverUrl : 'https://picsum.photos/seed/music/200/200');
  
  const artist = 'artist' in currentTrack ? (currentTrack as ExampleSong).artist : 'A-Town AI Producer';
  const bpm = ('bpm' in currentTrack && currentTrack.bpm) ? currentTrack.bpm : '124 BPM';
  const key = ('musicalKey' in currentTrack && currentTrack.musicalKey) ? currentTrack.musicalKey : 'C Minor';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-gray-200/80 shadow-2xl transition-all duration-300">
      {/* Top progress bar (hover-to-seek) */}
      <div 
        className="group relative h-1.5 hover:h-3 w-full bg-gray-100 cursor-pointer transition-all"
        onClick={handleSeek}
      >
        <div 
          className="h-full bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 transition-all duration-100 relative"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white border-2 border-blue-600 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Track Info & Cover */}
        <div className="flex items-center gap-3 min-w-0 max-w-[240px] sm:max-w-[320px]">
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shadow-md flex-shrink-0 group">
            <img src={coverUrl || ''} alt={title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-[10px] text-white font-bold uppercase">View</span>
            </div>
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate tracking-tight">{title}</h4>
            <p className="text-[11px] text-gray-500 truncate flex items-center gap-1.5 mt-0.5">
              <span>{artist}</span>
              <span className="text-gray-300">•</span>
              <span className="px-1.5 py-0.2 bg-gray-100 text-gray-600 rounded text-[9px] font-bold uppercase">{bpm}</span>
            </p>
          </div>
          
          {/* Like / Dislike buttons */}
          <div className="hidden md:flex items-center gap-1 ml-1">
            <button
              onClick={() => onToggleLike && onToggleLike(currentTrack.id)}
              className={`p-1.5 rounded-full transition-colors ${isLiked ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'}`}
              title="Like / Favorit"
            >
              <Icons.Heart className="w-4 h-4" filled={isLiked} />
            </button>
            <button
              onClick={() => onToggleDislike && onToggleDislike(currentTrack.id)}
              className={`p-1.5 rounded-full transition-colors ${isDisliked ? 'text-gray-900 bg-gray-200' : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'}`}
              title="Dislike"
            >
              <Icons.ThumbsDown className="w-3.5 h-3.5" filled={isDisliked} />
            </button>
          </div>
        </div>

        {/* Center: Main Playback Controls & Waveform Simulation */}
        <div className="flex flex-col items-center gap-1 flex-1 max-w-[480px]">
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Shuffle */}
            <button 
              className="hidden sm:block p-1.5 text-gray-400 hover:text-gray-700 transition-colors"
              title="Shuffle"
            >
              <Icons.Shuffle className="w-4 h-4" />
            </button>

            {/* Previous */}
            <button 
              onClick={effectivePrev}
              className="p-1.5 text-gray-600 hover:text-gray-900 transition-colors active:scale-95"
              title="Vorheriger Track"
            >
              <Icons.SkipBack className="w-4 h-4" />
            </button>

            {/* Play/Pause Main */}
            <button
              onClick={onTogglePlay}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
              title={isPlaying ? "Pause" : "Abspielen"}
            >
              {isPlaying ? <Icons.Pause className="w-5 h-5" /> : <Icons.Play className="w-5 h-5 ml-0.5" />}
            </button>

            {/* Next */}
            <button 
              onClick={effectiveNext}
              className="p-1.5 text-gray-600 hover:text-gray-900 transition-colors active:scale-95"
              title="Nächster Track"
            >
              <Icons.SkipForward className="w-4 h-4" />
            </button>

            {/* Repeat */}
            <button 
              onClick={() => setIsLooping(!isLooping)}
              className={`hidden sm:block p-1.5 rounded-full transition-colors ${isLooping ? 'text-blue-600 bg-blue-50 font-bold' : 'text-gray-400 hover:text-gray-700'}`}
              title={isLooping ? "Wiederholen: An" : "Wiederholen: Aus"}
            >
              <Icons.Repeat className="w-4 h-4" />
            </button>
          </div>

          {/* Time & Mini Waveform Bar */}
          <div className="w-full flex items-center gap-2 text-[10px] font-mono text-gray-400">
            <span>{formatTime(currentTime)}</span>
            
            {/* Waveform graphic bars */}
            <div className="flex-1 h-3 flex items-center gap-0.5 px-1 bg-gray-50 rounded-md overflow-hidden">
              {Array.from({ length: 36 }).map((_, i) => {
                const heightPct = Math.sin(i * 0.45) * 35 + 45;
                const isPassed = (i / 36) * 100 <= progress;
                return (
                  <div
                    key={i}
                    className={`flex-1 rounded-full transition-all duration-150 ${
                      isPassed ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>

            <span>{formatTime(totalDuration)}</span>
          </div>
        </div>

        {/* Right: Stem Isolation, Speed, Volume & Playlist Add */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Stem Isolation Switcher */}
          <div className="hidden lg:flex items-center bg-gray-100/80 p-0.5 rounded-xl border border-gray-200/60 text-[10px] font-bold">
            {(['all', 'vocals', 'instrumental'] as StemType[]).map((stem) => (
              <button
                key={stem}
                onClick={() => handleStemChange(stem)}
                className={`px-2.5 py-1 rounded-lg transition-all capitalize ${
                  activeStem === stem ? 'bg-white text-blue-700 shadow-2xs font-extrabold' : 'text-gray-500 hover:text-gray-800'
                }`}
                title={`Stem: ${stem}`}
              >
                {stem === 'all' ? 'Full Mix' : stem === 'vocals' ? 'Vocals' : 'Inst.'}
              </button>
            ))}
          </div>

          {/* Speed Selector */}
          <button
            onClick={() => {
              const rates = [1.0, 1.25, 1.5, 0.8];
              const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
              setPlaybackRate(rates[nextIdx]);
            }}
            className="hidden sm:inline-block px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-mono font-bold"
            title="Wiedergabegeschwindigkeit"
          >
            {playbackRate}x
          </button>

          {/* Karaoke / Synchronized Lyrics button */}
          <button
            onClick={() => effectiveOpenKaraoke && effectiveOpenKaraoke(currentTrack)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-sm active:scale-95 group"
            title="Karaoke Songtext Modus öffnen"
          >
            <Icons.Mic className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            <span className="hidden xs:inline sm:inline">Karaoke</span>
            {isPlaying && (
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-200"></span>
              </span>
            )}
          </button>

          {/* Add to Playlist */}
          <button
            onClick={() => effectiveAddToPlaylist && effectiveAddToPlaylist(currentTrack)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200/70 text-blue-700 rounded-xl text-xs font-bold transition-all shadow-2xs active:scale-95"
            title="Zur Playlist hinzufügen"
          >
            <Icons.ListMusic className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">+ Playlist</span>
          </button>

          {/* Social Share & Deep Link Button */}
          {onShare && (
            <button
              onClick={() => onShare(currentTrack)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-sky-50 hover:bg-sky-100 border border-sky-200/70 text-sky-700 rounded-xl text-xs font-bold transition-all shadow-2xs active:scale-95"
              title="Song auf X, Facebook oder via Deep Link teilen"
            >
              <Icons.Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Teilen</span>
            </button>
          )}

          {/* Volume Control */}
          <div className="hidden md:flex items-center gap-1.5 text-gray-500">
            <button onClick={() => setIsMuted(!isMuted)} className="p-1 hover:text-gray-800">
              {isMuted || volume === 0 ? <Icons.VolumeX className="w-4 h-4" /> : <Icons.Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                if (isMuted) setIsMuted(false);
              }}
              className="w-16 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
