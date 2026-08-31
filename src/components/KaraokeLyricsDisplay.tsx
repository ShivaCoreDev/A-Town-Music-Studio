import React, { useEffect, useRef, useState, useMemo } from 'react';
import { parseKaraokeLyrics, getActiveKaraokeState, formatKaraokeTime, KaraokeLine, KaraokeWord } from '../utils/karaokeUtils';
import { Icons } from '../../constants';

interface KaraokeLyricsDisplayProps {
  rawLyrics: string;
  currentTime: number;
  duration?: number;
  isPlaying?: boolean;
  onSeek?: (seconds: number) => void;
  variant?: 'card' | 'modal' | 'fullscreen';
  theme?: 'light' | 'dark' | 'studio';
  fontSize?: 'sm' | 'md' | 'lg' | 'xl';
  title?: string;
  artist?: string;
  autoScroll?: boolean;
}

export const KaraokeLyricsDisplay: React.FC<KaraokeLyricsDisplayProps> = ({
  rawLyrics,
  currentTime,
  duration = 180,
  isPlaying = false,
  onSeek,
  variant = 'card',
  theme = 'light',
  fontSize = 'md',
  title,
  artist,
  autoScroll = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);
  const [userHasScrolled, setUserHasScrolled] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const scrollTimeoutRef = useRef<any>(null);

  // Parse lines with intelligent timing
  const karaokeLines: KaraokeLine[] = useMemo(() => {
    return parseKaraokeLyrics(rawLyrics, duration);
  }, [rawLyrics, duration]);

  // Determine active line and active word state
  const { activeLineIndex, activeLine, activeWordIndex } = useMemo(() => {
    return getActiveKaraokeState(karaokeLines, currentTime);
  }, [karaokeLines, currentTime]);

  // Smooth auto-scroll to keep active line centered
  useEffect(() => {
    if (!autoScroll || userHasScrolled || activeLineIndex === -1) return;
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeLineIndex, autoScroll, userHasScrolled]);

  // Handle user manual scroll interaction
  const handleContainerScroll = () => {
    // If user scrolled manually, pause auto-scroll briefly
    setUserHasScrolled(true);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      setUserHasScrolled(false);
    }, 4000);
  };

  const handleCopyText = () => {
    if (!rawLyrics) return;
    navigator.clipboard.writeText(rawLyrics);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const scrollToActive = () => {
    setUserHasScrolled(false);
    if (activeLineRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };

  if (karaokeLines.length === 0) {
    return (
      <div className={`p-8 text-center rounded-2xl ${
        theme === 'dark' || theme === 'studio' ? 'bg-zinc-900/60 text-zinc-400 border border-zinc-800' : 'bg-gray-50 text-gray-400 border border-gray-100'
      }`}>
        <Icons.Mic className="w-10 h-10 mx-auto mb-2 opacity-40 text-blue-500 animate-pulse" />
        <p className="text-sm font-semibold">Kein Songtext vorhanden oder reines Instrumental.</p>
        <p className="text-xs text-gray-500 mt-1">Generiere einen Songtext mit dem KI-Lyrics Studio oder starte die Wiedergabe.</p>
      </div>
    );
  }

  // Typography scaling
  const textSizes = {
    sm: 'text-sm leading-relaxed',
    md: 'text-base sm:text-lg leading-relaxed',
    lg: 'text-lg sm:text-2xl leading-relaxed',
    xl: 'text-xl sm:text-3xl font-black leading-loose',
  };

  const isDark = theme === 'dark' || theme === 'studio';

  return (
    <div className="relative flex flex-col h-full select-none">
      {/* Top Floating Mini-Bar (Actions & Sync Re-center) */}
      <div className="flex items-center justify-between gap-2 px-1 pb-3 text-xs border-b border-gray-100 dark:border-zinc-800/80 mb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            {isPlaying && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isPlaying ? 'bg-blue-600' : 'bg-gray-400'}`}></span>
          </span>
          <span className={`font-bold tracking-wider uppercase text-[10px] ${isDark ? 'text-zinc-400' : 'text-gray-500'}`}>
            Karaoke-Sync {isPlaying ? '• Live' : '• Bereit'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {userHasScrolled && (
            <button
              onClick={scrollToActive}
              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] flex items-center gap-1 transition-all shadow-xs animate-bounce"
              title="Zur aktuellen Songposition scrollen"
            >
              <Icons.Mic className="w-3 h-3" />
              <span>Auto-Sync</span>
            </button>
          )}

          <button
            onClick={handleCopyText}
            className={`px-2 py-1 rounded-lg font-medium text-[11px] flex items-center gap-1 transition-colors ${
              isDark ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title="Songtext kopieren"
          >
            {copiedNotice ? <Icons.Check className="w-3 h-3 text-emerald-500" /> : <Icons.Copy className="w-3 h-3" />}
            <span>{copiedNotice ? 'Kopiert!' : 'Text'}</span>
          </button>
        </div>
      </div>

      {/* Main Scrolling Lyrics Area */}
      <div
        ref={containerRef}
        onScroll={handleContainerScroll}
        className={`flex-1 overflow-y-auto px-2 sm:px-4 py-6 space-y-4 custom-scrollbar transition-all ${
          variant === 'card' ? 'max-h-72 sm:max-h-80' : 'h-full'
        }`}
      >
        {karaokeLines.map((line, lineIdx) => {
          const isActiveLine = lineIdx === activeLineIndex;
          const isPastLine = lineIdx < activeLineIndex;
          const isUpcomingLine = lineIdx > activeLineIndex;

          return (
            <div
              key={line.id}
              ref={isActiveLine ? activeLineRef : null}
              onClick={() => onSeek && onSeek(line.startTime)}
              className={`group relative rounded-2xl p-3 sm:p-4 transition-all duration-300 cursor-pointer ${
                isActiveLine
                  ? isDark
                    ? 'bg-linear-to-r from-blue-950/60 via-indigo-950/40 to-transparent border-l-4 border-blue-500 shadow-lg scale-[1.02]'
                    : 'bg-linear-to-r from-blue-50/90 via-indigo-50/50 to-white/90 border-l-4 border-blue-600 shadow-md scale-[1.015]'
                  : isPastLine
                  ? isDark
                    ? 'hover:bg-zinc-800/40 opacity-75'
                    : 'hover:bg-gray-50/80 opacity-85'
                  : isDark
                  ? 'hover:bg-zinc-800/40 opacity-40 hover:opacity-75'
                  : 'hover:bg-gray-50/80 opacity-45 hover:opacity-85'
              }`}
            >
              {/* Section Header Tag if available */}
              {line.section && (
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    isActiveLine
                      ? 'bg-blue-600 text-white'
                      : isDark
                      ? 'bg-zinc-800 text-zinc-400'
                      : 'bg-gray-200/80 text-gray-600'
                  }`}>
                    {line.section}
                  </span>
                  <span className="text-[10px] font-mono text-gray-400 opacity-60">
                    {formatKaraokeTime(line.startTime)}
                  </span>
                </div>
              )}

              {/* Line Content with Karaoke Word Highlight Sweep */}
              <div className="flex items-center justify-between gap-3">
                <div className={`flex-1 flex flex-wrap gap-x-2 gap-y-1 font-serif tracking-tight ${textSizes[fontSize]}`}>
                  {line.words.map((word, wordIdx) => {
                    const isWordCompleted = currentTime >= word.endTime || isPastLine;
                    const isWordActive = isActiveLine && currentTime >= word.startTime && currentTime < word.endTime;
                    const isWordUpcoming = !isWordCompleted && !isWordActive;

                    // Word progressive highlight calculation
                    let wordProgress = 0;
                    if (isWordActive) {
                      const wordDuration = Math.max(0.05, word.endTime - word.startTime);
                      wordProgress = Math.max(0, Math.min(1, (currentTime - word.startTime) / wordDuration));
                    }

                    return (
                      <span
                        key={`${line.id}-w-${wordIdx}`}
                        className="relative inline-block transition-transform duration-100"
                      >
                        {/* Static / Base Layer */}
                        <span
                          className={`transition-colors duration-200 ${
                            isWordCompleted
                              ? isDark
                                ? 'text-blue-300 font-bold'
                                : 'text-blue-700 font-extrabold'
                              : isWordActive
                              ? isDark
                                ? 'text-zinc-600 font-bold'
                                : 'text-gray-300 font-bold'
                              : isDark
                              ? 'text-zinc-500 font-normal'
                              : 'text-gray-400 font-normal'
                          }`}
                        >
                          {word.text}
                        </span>

                        {/* Animated Karaoke Sweep Overlay Layer (Active Word) */}
                        {isWordActive && (
                          <span
                            className={`absolute inset-0 font-extrabold bg-linear-to-r ${
                              isDark
                                ? 'from-cyan-300 via-blue-400 to-indigo-300'
                                : 'from-blue-600 via-indigo-600 to-purple-600'
                            } bg-clip-text text-transparent overflow-hidden whitespace-nowrap drop-shadow-xs`}
                            style={{
                              clipPath: `inset(0 ${(1 - wordProgress) * 100}% 0 0)`,
                              transition: 'clip-path 60ms linear',
                            }}
                          >
                            {word.text}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>

                {/* Right side: Live Equalizer Bars on Active Line or Jump Time Badge */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {isActiveLine ? (
                    <div className="flex items-center gap-0.5 h-4 px-2 py-0.5 bg-blue-600 text-white rounded-full text-[10px] font-mono font-bold shadow-xs">
                      {isPlaying ? (
                        <div className="flex items-end gap-0.5 h-2.5 w-3 mr-1">
                          <span className="w-0.5 bg-white rounded-full animate-[bounce_0.6s_infinite_100ms] h-full" />
                          <span className="w-0.5 bg-white rounded-full animate-[bounce_0.6s_infinite_300ms] h-2/3" />
                          <span className="w-0.5 bg-white rounded-full animate-[bounce_0.6s_infinite_200ms] h-4/5" />
                        </div>
                      ) : (
                        <Icons.Play className="w-2.5 h-2.5 mr-1" />
                      )}
                      <span>{formatKaraokeTime(line.startTime)}</span>
                    </div>
                  ) : (
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-mono text-gray-400 px-2 py-0.5 bg-gray-100 dark:bg-zinc-800 rounded-md">
                      ▶ {formatKaraokeTime(line.startTime)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
