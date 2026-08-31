/**
 * Karaoke Synchronization Utilities
 *
 * Provides intelligent parsing, syllable/word timing interpolation, and
 * active lyric tracking for real-time karaoke animations synchronized with audio playback.
 */

export interface KaraokeWord {
  text: string;
  startTime: number;
  endTime: number;
}

export interface KaraokeLine {
  id: string;
  section?: string;
  text: string;
  startTime: number;
  endTime: number;
  words: KaraokeWord[];
}

/**
 * Formats time in seconds to mm:ss display
 */
export const formatKaraokeTime = (seconds: number): string => {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.floor(Math.max(0, seconds) % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

/**
 * Intelligently splits a line into timed words.
 */
export const splitLineIntoTimedWords = (
  lineText: string,
  lineStartTime: number,
  lineEndTime: number
): KaraokeWord[] => {
  const rawWords = lineText.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  const lineDuration = Math.max(0.5, lineEndTime - lineStartTime);
  // Weight words by length (longer words take slightly longer to sing)
  const totalWeight = rawWords.reduce((sum, w) => sum + Math.max(1, w.length), 0);

  let currentWordStart = lineStartTime;
  const words: KaraokeWord[] = [];

  rawWords.forEach((word, index) => {
    const weight = Math.max(1, word.length);
    const wordDuration = (weight / totalWeight) * lineDuration;
    const wordEnd = index === rawWords.length - 1 ? lineEndTime : currentWordStart + wordDuration;

    words.push({
      text: word,
      startTime: currentWordStart,
      endTime: wordEnd
    });

    currentWordStart = wordEnd;
  });

  return words;
};

/**
 * Checks if raw text already has explicit timestamp markers like [0:15] or [12.4]
 */
const hasExplicitTimestamps = (text: string): boolean => {
  return /\[\d+:\d{2}\]/.test(text) || /\[\d+\.?\d*\]/.test(text);
};

/**
 * Parses raw lyrics into an array of synchronized KaraokeLine items.
 * Handles both explicitly timestamped lyrics and structured text with tags ([Verse], [Chorus], etc.)
 */
export const parseKaraokeLyrics = (
  rawLyrics: string,
  totalDuration: number = 180
): KaraokeLine[] => {
  if (!rawLyrics || !rawLyrics.trim()) {
    return [];
  }

  const rawLines = rawLyrics.split('\n');
  const linesWithMeta: { section?: string; text: string; explicitTime?: number }[] = [];
  let currentSection: string | undefined = undefined;

  // 1. Pass 1: Extract sections and clean text
  for (let i = 0; i < rawLines.length; i++) {
    let line = rawLines[i].trim();
    if (!line) continue;
    if (line.startsWith('[[') && line.endsWith(']]')) continue;

    // Check for section tag at start (e.g., [Verse 1], [Chorus], [Bridge], [Outro])
    const sectionMatch = line.match(/^\[([a-zA-Z0-9\s\-]+)\]\s*(.*)/);
    if (sectionMatch && !/^\d/.test(sectionMatch[1])) {
      currentSection = `[${sectionMatch[1].trim()}]`;
      line = sectionMatch[2].trim();
      if (!line) continue; // Pure section header line
    }

    // Check for mm:ss timestamp
    const mmssMatch = line.match(/^(?:\[.*?\]\s*)*\[?(\d+):(\d{2})\]?\s*(?:-\s*)?(.*)/);
    if (mmssMatch) {
      const explicitSec = parseInt(mmssMatch[1], 10) * 60 + parseInt(mmssMatch[2], 10);
      const cleaned = mmssMatch[3].trim();
      if (cleaned) {
        linesWithMeta.push({
          section: currentSection,
          text: cleaned,
          explicitTime: explicitSec
        });
      }
      continue;
    }

    // Check for decimal second timestamp [ss.ss]
    const secMatch = line.match(/^(?:\[.*?\]\s*)*\[(\d+\.?\d*)[^\]]*\]\s*(.*)/);
    if (secMatch) {
      const explicitSec = parseFloat(secMatch[1]);
      const cleaned = secMatch[2].trim();
      if (cleaned) {
        linesWithMeta.push({
          section: currentSection,
          text: cleaned,
          explicitTime: explicitSec
        });
      }
      continue;
    }

    // Strip remaining tags at start if any
    let cleaned = line;
    while (cleaned.match(/^\[.*?\]\s*/)) {
      cleaned = cleaned.replace(/^\[.*?\]\s*/, '');
    }
    cleaned = cleaned.trim();
    if (cleaned) {
      linesWithMeta.push({
        section: currentSection,
        text: cleaned
      });
    }
  }

  if (linesWithMeta.length === 0) return [];

  // 2. Pass 2: Calculate Start & End times for each line
  const result: KaraokeLine[] = [];
  const duration = Math.max(30, totalDuration || 180);

  // If explicit timestamps are present for some or all lines:
  const hasSomeExplicit = linesWithMeta.some(l => l.explicitTime !== undefined);

  if (hasSomeExplicit) {
    let lastTime = 4; // Start at 4s for intro lead-in
    for (let i = 0; i < linesWithMeta.length; i++) {
      const item = linesWithMeta[i];
      let startTime = item.explicitTime !== undefined ? item.explicitTime : lastTime;
      if (startTime < lastTime) startTime = lastTime;

      // Next line timestamp or estimated line duration
      let endTime: number;
      const nextExplicit = linesWithMeta.slice(i + 1).find(l => l.explicitTime !== undefined);
      if (nextExplicit && nextExplicit.explicitTime !== undefined) {
        endTime = Math.min(startTime + 6, nextExplicit.explicitTime);
      } else {
        endTime = Math.min(duration - 2, startTime + Math.max(2.5, item.text.length * 0.12));
      }

      if (endTime <= startTime) endTime = startTime + 3;

      const words = splitLineIntoTimedWords(item.text, startTime, endTime);
      result.push({
        id: `kline-${i}-${startTime}`,
        section: item.section,
        text: item.text,
        startTime,
        endTime,
        words
      });

      lastTime = endTime + 0.5;
    }
  } else {
    // Proportional timing across musical sections (Intro 0-8%, Main body 8-92%, Outro 92-100%)
    const songStart = Math.min(6, duration * 0.04);
    const songEnd = duration * 0.94;
    const availableSingingDuration = songEnd - songStart;

    // Weight each line by character length plus section bonus
    const weights = linesWithMeta.map(l => {
      let w = Math.max(10, l.text.length);
      if (l.section && /chorus|refrain|hook/i.test(l.section)) {
        w *= 1.15; // Choruses often have held notes
      }
      return w;
    });

    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let runningTime = songStart;

    for (let i = 0; i < linesWithMeta.length; i++) {
      const item = linesWithMeta[i];
      const lineDuration = Math.max(2.2, (weights[i] / totalWeight) * availableSingingDuration);
      const startTime = runningTime;
      const endTime = Math.min(duration - 1, startTime + lineDuration * 0.92);

      const words = splitLineIntoTimedWords(item.text, startTime, endTime);
      result.push({
        id: `kline-${i}`,
        section: item.section,
        text: item.text,
        startTime,
        endTime,
        words
      });

      runningTime = startTime + lineDuration;
    }
  }

  return result;
};

/**
 * Returns the current active line and word indices based on playback time.
 */
export const getActiveKaraokeState = (
  lines: KaraokeLine[],
  currentTime: number
): {
  activeLineIndex: number;
  activeLine: KaraokeLine | null;
  activeWordIndex: number;
  lineProgress: number;
} => {
  if (!lines || lines.length === 0) {
    return { activeLineIndex: -1, activeLine: null, activeWordIndex: -1, lineProgress: 0 };
  }

  // 1. Find line that covers currentTime
  let lineIdx = lines.findIndex(l => currentTime >= l.startTime && currentTime <= l.endTime);

  // If between lines (e.g. during an instrumental break), highlight the most recent past line or next upcoming
  if (lineIdx === -1) {
    if (currentTime < lines[0].startTime) {
      lineIdx = 0; // Upcoming first line
    } else if (currentTime > lines[lines.length - 1].endTime) {
      lineIdx = lines.length - 1; // Completed last line
    } else {
      // Find the line that just finished
      for (let i = lines.length - 1; i >= 0; i--) {
        if (currentTime >= lines[i].endTime) {
          lineIdx = i;
          break;
        }
      }
    }
  }

  const activeLine = lines[lineIdx] || null;
  if (!activeLine) {
    return { activeLineIndex: -1, activeLine: null, activeWordIndex: -1, lineProgress: 0 };
  }

  const lineDuration = Math.max(0.1, activeLine.endTime - activeLine.startTime);
  const lineProgress = Math.max(0, Math.min(1, (currentTime - activeLine.startTime) / lineDuration));

  // Find active word
  let wordIdx = -1;
  if (currentTime >= activeLine.startTime && currentTime <= activeLine.endTime) {
    wordIdx = activeLine.words.findIndex(w => currentTime >= w.startTime && currentTime <= w.endTime);
    if (wordIdx === -1) {
      // If past last word in active line
      if (currentTime >= activeLine.words[activeLine.words.length - 1]?.endTime) {
        wordIdx = activeLine.words.length - 1;
      } else {
        wordIdx = 0;
      }
    }
  } else if (currentTime > activeLine.endTime) {
    wordIdx = activeLine.words.length - 1;
  }

  return {
    activeLineIndex: lineIdx,
    activeLine,
    activeWordIndex: wordIdx,
    lineProgress
  };
};
