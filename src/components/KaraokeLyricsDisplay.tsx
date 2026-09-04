import React, { useEffect, useRef, useState, useMemo } from 'react';
import { parseKaraokeLyrics, getActiveKaraokeState, formatKaraokeTime, KaraokeLine, KaraokeWord } from '../utils/karaokeUtils';
import { Icons } from '../../constants';
import { translateLyricsAI } from '../services/genaiService';
import { translateLyricsOpenAI } from '../services/openaiService';

export interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'English', name: 'Englisch', nativeName: 'English', flag: '🇬🇧' },
  { code: 'Deutsch', name: 'Deutsch', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'Spanisch', name: 'Spanisch', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'Französisch', name: 'Französisch', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'Italienisch', name: 'Italienisch', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'Portugiesisch', name: 'Portugiesisch', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'Japanisch', name: 'Japanisch', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'Koreanisch', name: 'Koreanisch', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'Chinesisch', name: 'Chinesisch (Mandarin)', nativeName: '中文', flag: '🇨🇳' },
  { code: 'Türkisch', name: 'Türkisch', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'Niederländisch', name: 'Niederländisch', nativeName: 'Nederlands', flag: '🇳🇱' },
  { code: 'Polnisch', name: 'Polnisch', nativeName: 'Polski', flag: '🇵🇱' },
  { code: 'Russisch', name: 'Russisch', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'Arabisch', name: 'Arabisch', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'Schwedisch', name: 'Schwedisch', nativeName: 'Svenska', flag: '🇸🇪' },
  { code: 'Ukrainisch', name: 'Ukrainisch', nativeName: 'Українська', flag: '🇺🇦' },
  { code: 'Griechisch', name: 'Griechisch', nativeName: 'Ελληνικά', flag: '🇬🇷' },
];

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
  const dropdownRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<any>(null);
  const lastRawLyricsRef = useRef(rawLyrics);

  const [userHasScrolled, setUserHasScrolled] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Translation States
  const [selectedLang, setSelectedLang] = useState<string>('original');
  const [translations, setTranslations] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [searchLangQuery, setSearchLangQuery] = useState<string>('');

  // Reset translations cache if original song lyrics change
  useEffect(() => {
    if (lastRawLyricsRef.current !== rawLyrics) {
      lastRawLyricsRef.current = rawLyrics;
      setSelectedLang('original');
      setTranslations({});
      setTranslationError(null);
    }
  }, [rawLyrics]);

  // Click outside listener for translation dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Active lyrics to display (original or translated)
  const displayLyrics = useMemo(() => {
    if (selectedLang !== 'original' && translations[selectedLang]) {
      return translations[selectedLang];
    }
    return rawLyrics;
  }, [selectedLang, translations, rawLyrics]);

  // Parse lines with intelligent timing
  const karaokeLines: KaraokeLine[] = useMemo(() => {
    return parseKaraokeLyrics(displayLyrics, duration);
  }, [displayLyrics, duration]);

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
    setUserHasScrolled(true);
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      setUserHasScrolled(false);
    }, 4000);
  };

  const handleCopyText = () => {
    if (!displayLyrics) return;
    navigator.clipboard.writeText(displayLyrics);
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

  // Trigger on-the-fly Gemini translation
  const handleSelectLanguage = async (targetLang: string) => {
    setIsDropdownOpen(false);
    setTranslationError(null);

    if (targetLang === 'original') {
      setSelectedLang('original');
      return;
    }

    setSelectedLang(targetLang);

    // If already cached in memory, no need to re-fetch
    if (translations[targetLang]) {
      return;
    }

    if (!rawLyrics || !rawLyrics.trim()) {
      return;
    }

    setIsTranslating(true);
    try {
      let translatedText = '';
      try {
        translatedText = await translateLyricsAI(rawLyrics, targetLang);
      } catch (geminiErr) {
        console.warn('Gemini translation failed, trying OpenAI...', geminiErr);
        translatedText = await translateLyricsOpenAI(rawLyrics, targetLang);
      }

      setTranslations(prev => ({
        ...prev,
        [targetLang]: translatedText
      }));
    } catch (err: any) {
      console.error('Failed to translate lyrics:', err);
      setTranslationError(`Übersetzung nach ${targetLang} fehlgeschlagen. Bitte erneut versuchen.`);
    } finally {
      setIsTranslating(false);
    }
  };

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLang);

  const filteredLanguages = useMemo(() => {
    if (!searchLangQuery.trim()) return SUPPORTED_LANGUAGES;
    const q = searchLangQuery.toLowerCase();
    return SUPPORTED_LANGUAGES.filter(
      l => l.name.toLowerCase().includes(q) || l.nativeName.toLowerCase().includes(q) || l.code.toLowerCase().includes(q)
    );
  }, [searchLangQuery]);

  if (!rawLyrics || rawLyrics.trim().length === 0) {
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
      {/* Top Floating Bar: Status, AI Translation Dropdown & Quick Actions */}
      <div className="flex items-center justify-between flex-wrap gap-2 px-1 pb-3 text-xs border-b border-gray-100 dark:border-zinc-800/80 mb-2">
        
        {/* Left: Karaoke Status Indicator & Active Translation Badge */}
        <div className="flex items-center flex-wrap gap-2">
          <div className="flex items-center gap-1.5">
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

          {selectedLang !== 'original' && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-[10px] font-bold flex items-center gap-1 animate-in fade-in">
              <Icons.Sparkles className="w-2.5 h-2.5" />
              <span>KI-Übersetzt ({currentLangObj?.nativeName || selectedLang})</span>
            </span>
          )}
        </div>

        {/* Right: Language Dropdown Selector + Auto-Sync + Copy */}
        <div className="flex items-center gap-1.5 flex-wrap relative">
          
          {/* Gemini AI Translation Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(prev => !prev)}
              disabled={isTranslating}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all shadow-2xs active:scale-95 ${
                selectedLang !== 'original'
                  ? 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700'
                  : isDark
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-black'
              }`}
              title="Songtext live mit Gemini KI übersetzen"
            >
              {isTranslating ? (
                <Icons.Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-300" />
              ) : (
                <Icons.Languages className="w-3.5 h-3.5" />
              )}
              
              <span>
                {isTranslating
                  ? 'Übersetze...'
                  : selectedLang === 'original'
                  ? '🌐 Übersetzen'
                  : `${currentLangObj?.flag || '🌐'} ${currentLangObj?.nativeName || selectedLang}`}
              </span>

              <Icons.ChevronDown className={`w-3 h-3 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Language Selection Popup Menu */}
            {isDropdownOpen && (
              <div className={`absolute right-0 top-full mt-1.5 w-64 rounded-2xl shadow-2xl border p-2 z-50 animate-in fade-in zoom-in-95 duration-150 ${
                isDark
                  ? 'bg-zinc-900/95 border-zinc-700/80 text-white backdrop-blur-xl'
                  : 'bg-white/98 border-gray-200 text-gray-900 backdrop-blur-xl'
              }`}>
                {/* Header info */}
                <div className="px-2 py-1.5 mb-1 flex items-center justify-between border-b border-gray-100 dark:border-zinc-800">
                  <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-500">
                    <Icons.Sparkles className="w-3 h-3" />
                    <span>Gemini KI-Übersetzer</span>
                  </div>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 font-bold">Live</span>
                </div>

                {/* Filter Search Input */}
                <div className="p-1 mb-1.5">
                  <input
                    type="text"
                    value={searchLangQuery}
                    onChange={(e) => setSearchLangQuery(e.target.value)}
                    placeholder="Sprache suchen..."
                    className={`w-full px-2.5 py-1 rounded-xl text-xs outline-hidden border ${
                      isDark 
                        ? 'bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500 focus:border-indigo-500' 
                        : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-indigo-500'
                    }`}
                  />
                </div>

                {/* Languages List */}
                <div className="max-h-56 overflow-y-auto space-y-0.5 custom-scrollbar pr-1">
                  {/* Option: Original Text */}
                  <button
                    onClick={() => handleSelectLanguage('original')}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                      selectedLang === 'original'
                        ? 'bg-indigo-600 text-white font-bold'
                        : isDark
                        ? 'text-zinc-300 hover:bg-zinc-800'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🌐</span>
                      <span>Originaltext</span>
                    </div>
                    {selectedLang === 'original' && <Icons.Check className="w-3.5 h-3.5" />}
                  </button>

                  <div className="h-[1px] bg-gray-100 dark:bg-zinc-800 my-1" />

                  {filteredLanguages.map((lang) => {
                    const isSelected = selectedLang === lang.code;
                    const isCached = Boolean(translations[lang.code]);

                    return (
                      <button
                        key={lang.code}
                        onClick={() => handleSelectLanguage(lang.code)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'bg-indigo-600 text-white font-bold'
                            : isDark
                            ? 'text-zinc-300 hover:bg-zinc-800'
                            : 'text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{lang.flag}</span>
                          <span className="truncate">{lang.nativeName}</span>
                          <span className={`text-[10px] ${isSelected ? 'text-indigo-200' : 'text-gray-400'}`}>({lang.name})</span>
                        </div>

                        <div className="flex items-center gap-1">
                          {isCached && !isSelected && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono">Bereit</span>
                          )}
                          {isSelected && <Icons.Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    );
                  })}

                  {filteredLanguages.length === 0 && (
                    <div className="p-3 text-center text-xs text-gray-400">
                      Keine passende Sprache gefunden.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Switch to Original if translated */}
          {selectedLang !== 'original' && (
            <button
              onClick={() => setSelectedLang('original')}
              className={`px-2 py-1 rounded-xl text-[10px] font-bold border transition-colors ${
                isDark ? 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:bg-zinc-700' : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'
              }`}
              title="Zurück zum Originaltext"
            >
              Original
            </button>
          )}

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
            title="Angezeigten Songtext kopieren"
          >
            {copiedNotice ? <Icons.Check className="w-3 h-3 text-emerald-500" /> : <Icons.Copy className="w-3 h-3" />}
            <span>{copiedNotice ? 'Kopiert!' : 'Text'}</span>
          </button>
        </div>
      </div>

      {/* Translation Loading or Error Feedback Banner */}
      {isTranslating && (
        <div className="mb-2 p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 flex items-center justify-between text-xs text-indigo-800 dark:text-indigo-200 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Icons.Loader2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-spin" />
            <span className="font-semibold">
              Gemini KI übersetzt Songtext nach <strong>{currentLangObj?.nativeName || selectedLang}</strong>...
            </span>
          </div>
          <span className="text-[10px] text-indigo-500 font-mono">On-the-fly Sync</span>
        </div>
      )}

      {translationError && (
        <div className="mb-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 flex items-center justify-between text-xs text-amber-800 dark:text-amber-200 animate-in fade-in">
          <div className="flex items-center gap-2">
            <Icons.AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-medium">{translationError}</span>
          </div>
          <button
            onClick={() => handleSelectLanguage(selectedLang)}
            className="px-2 py-0.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold"
          >
            Wiederholen
          </button>
        </div>
      )}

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
