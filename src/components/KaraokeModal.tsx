import React, { useState, useEffect } from 'react';
import { SongResult, ExampleSong, StemType } from '../../types';
import { KaraokeLyricsDisplay } from './KaraokeLyricsDisplay';
import { Icons } from '../../constants';

interface KaraokeModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: SongResult | ExampleSong | null;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  activeStem?: StemType;
  onStemChange?: (stem: StemType) => void;
}

export const KaraokeModal: React.FC<KaraokeModalProps> = ({
  isOpen,
  onClose,
  track,
  currentTime,
  duration,
  isPlaying,
  onTogglePlay,
  onSeek,
  activeStem = 'all',
  onStemChange,
}) => {
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg' | 'xl'>('lg');
  const [theme, setTheme] = useState<'studio' | 'dark' | 'light'>('studio');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Keyboard shortcut listener for Esc and Space
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.code === 'Space' && (e.target as HTMLElement)?.tagName !== 'INPUT') {
        e.preventDefault();
        onTogglePlay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onTogglePlay, onClose]);

  if (!isOpen || !track) return null;

  const title = ('title' in track && track.title) ? track.title : 'A-Town Track';
  const artist = 'artist' in track ? (track as ExampleSong).artist : 'A-Town AI Producer';
  const lyrics = ('lyrics' in track && track.lyrics) ? track.lyrics : '';
  const coverUrl = ('coverImageUrl' in track && track.coverImageUrl)
    ? track.coverImageUrl
    : ('coverUrl' in track ? track.coverUrl : 'https://picsum.photos/seed/music/300/300');

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const isDark = theme !== 'light';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-200">
      {/* Dynamic Ambient Background Glow from Cover Art */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none bg-cover bg-center blur-3xl scale-125 transition-all duration-1000"
        style={{ backgroundImage: `url(${coverUrl})` }}
      />

      <div className={`relative w-full max-w-5xl h-[92vh] max-h-[920px] rounded-3xl sm:rounded-4xl shadow-2xl flex flex-col overflow-hidden border transition-colors duration-300 ${
        isDark ? 'bg-zinc-950/95 border-zinc-800/80 text-white' : 'bg-white/95 border-gray-200 text-gray-900'
      }`}>

        {/* Modal Header */}
        <div className={`px-6 py-4 flex items-center justify-between border-b ${
          isDark ? 'border-zinc-800/80 bg-zinc-900/40' : 'border-gray-100 bg-gray-50/70'
        }`}>
          {/* Track metadata */}
          <div className="flex items-center gap-3 min-w-0">
            <img 
              src={coverUrl} 
              alt={title} 
              className="w-11 h-11 rounded-xl object-cover shadow-md ring-2 ring-blue-500/20"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold truncate tracking-tight">{title}</h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Icons.Mic className="w-2.5 h-2.5" />
                  <span>Karaoke Studio</span>
                </span>
              </div>
              <p className={`text-xs truncate ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}>{artist}</p>
            </div>
          </div>

          {/* Quick Settings & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Font Size Selector */}
            <div className={`hidden sm:flex items-center p-0.5 rounded-xl border text-xs font-bold ${
              isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-gray-100 border-gray-200 text-gray-600'
            }`}>
              {(['sm', 'md', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => setFontSize(sz)}
                  className={`px-2 py-1 rounded-lg uppercase text-[10px] transition-all ${
                    fontSize === sz ? 'bg-blue-600 text-white shadow-xs' : 'hover:text-white'
                  }`}
                  title={`Schriftgröße: ${sz.toUpperCase()}`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(prev => prev === 'studio' ? 'light' : 'studio')}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-gray-100 border-gray-200 text-gray-700 hover:text-black'
              }`}
              title="Design anpassen"
            >
              <Icons.Sparkles className="w-4 h-4" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className={`hidden sm:flex p-2 rounded-xl border text-xs transition-colors ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-gray-100 border-gray-200 text-gray-700 hover:text-black'
              }`}
              title="Vollbildmodus"
            >
              <Icons.Layers className="w-4 h-4" />
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className={`p-2 rounded-xl border transition-colors ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800' : 'bg-gray-100 border-gray-200 text-gray-600 hover:text-black hover:bg-gray-200'
              }`}
              title="Schließen"
            >
              <Icons.X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Live Synchronized Karaoke Lyrics View */}
        <div className="flex-1 overflow-hidden p-3 sm:p-6">
          <KaraokeLyricsDisplay
            rawLyrics={lyrics || `[Verse 1]\nWillkommen im A-Town Musik Studio\nSpüre den Bass und lass die Melodie fließen\n[Chorus]\nWir kreieren den Hit der Nacht\nMit voller Energie und Leidenschaft\n[Outro]\nA-Town Sound bis zum Morgenlicht`}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            onSeek={onSeek}
            variant="modal"
            theme={theme}
            fontSize={fontSize}
            title={title}
            artist={artist}
            autoScroll={true}
          />
        </div>

        {/* Bottom Interactive Playback Console */}
        <div className={`px-6 py-4 border-t flex flex-col gap-3 ${
          isDark ? 'border-zinc-800/80 bg-zinc-950/80' : 'border-gray-100 bg-gray-50'
        }`}>
          {/* Progress / Seek bar */}
          <div 
            className="group relative h-2 bg-gray-700/30 rounded-full cursor-pointer overflow-hidden transition-all hover:h-3"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const pos = (e.clientX - rect.left) / rect.width;
              onSeek(Math.max(0, Math.min(1, pos)) * duration);
            }}
          >
            <div 
              className="h-full bg-linear-to-r from-blue-500 via-indigo-500 to-cyan-400 transition-all duration-100"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            {/* Left: Replay / Jump -5s / +5s */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSeek(Math.max(0, currentTime - 5))}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
                  isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
                title="5 Sekunden zurück"
              >
                -5s
              </button>
              <button
                onClick={() => onSeek(Math.min(duration, currentTime + 5))}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
                  isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
                title="5 Sekunden vor"
              >
                +5s
              </button>
            </div>

            {/* Center: Play/Pause */}
            <div className="flex items-center gap-3">
              <button
                onClick={onTogglePlay}
                className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
              >
                {isPlaying ? <Icons.Pause className="w-6 h-6" /> : <Icons.Play className="w-6 h-6 ml-0.5" />}
              </button>
            </div>

            {/* Right: Stem Isolation (Vocals vs Instrumental for Karaoke) */}
            {onStemChange && (
              <div className={`flex items-center p-0.5 rounded-xl border text-xs font-bold ${
                isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-gray-200'
              }`}>
                {(['all', 'vocals', 'instrumental'] as StemType[]).map((stem) => (
                  <button
                    key={stem}
                    onClick={() => onStemChange(stem)}
                    className={`px-2.5 py-1 rounded-lg transition-all capitalize text-[10px] ${
                      activeStem === stem ? 'bg-blue-600 text-white font-extrabold shadow-2xs' : isDark ? 'text-zinc-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'
                    }`}
                    title={`Karaoke Audio Spur: ${stem}`}
                  >
                    {stem === 'all' ? 'Master' : stem === 'vocals' ? 'Nur Vocals' : 'Mitsingen (Inst.)'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
