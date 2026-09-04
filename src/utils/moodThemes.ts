import { MoodColorTheme, SongResult, ExampleSong } from '../../types';

export const MOOD_THEMES: Record<string, MoodColorTheme> = {
  sunset_orange: {
    id: 'sunset_orange',
    name: 'Sunset Amber & Lo-Fi Lounge',
    description: 'Warme, goldene Abenddämmerung für entspannte Beats, Soul und Lo-Fi',
    accentClass: 'text-amber-500',
    accentBgClass: 'bg-amber-500',
    gradientClass: 'from-amber-950/25 via-orange-950/15 to-transparent',
    cardGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(249, 115, 22, 0.04) 50%, rgba(255, 255, 255, 0) 100%)',
    borderClass: 'border-amber-400/30',
    textClass: 'text-amber-600',
    badgeBg: 'bg-amber-100 text-amber-800'
  },
  electric_blue: {
    id: 'electric_blue',
    name: 'Electric Cyan & Industrial Techno',
    description: 'Kühler, pulsierender Cyberpunk-Glanz für Club-Drops, Techno & Industrial',
    accentClass: 'text-cyan-500',
    accentBgClass: 'bg-cyan-500',
    gradientClass: 'from-cyan-950/25 via-blue-950/15 to-transparent',
    cardGradient: 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(59, 130, 246, 0.04) 50%, rgba(255, 255, 255, 0) 100%)',
    borderClass: 'border-cyan-400/30',
    textClass: 'text-cyan-600',
    badgeBg: 'bg-cyan-100 text-cyan-800'
  },
  neon_synthwave: {
    id: 'neon_synthwave',
    name: 'Neon Magenta & 80s Retrowave',
    description: 'Futuristische 80er-Jahre Neon-Laser für Synthesizer, Arpeggios & Outrun',
    accentClass: 'text-fuchsia-500',
    accentBgClass: 'bg-fuchsia-500',
    gradientClass: 'from-fuchsia-950/25 via-purple-950/15 to-transparent',
    cardGradient: 'linear-gradient(135deg, rgba(217, 70, 239, 0.08) 0%, rgba(168, 85, 247, 0.04) 50%, rgba(255, 255, 255, 0) 100%)',
    borderClass: 'border-fuchsia-400/30',
    textClass: 'text-fuchsia-600',
    badgeBg: 'bg-fuchsia-100 text-fuchsia-800'
  },
  dark_crimson: {
    id: 'dark_crimson',
    name: 'Crimson Fury & German Trap',
    description: 'Dunkelrote 808-Vibes für Trap, Phonk, Hard Rock & schwere Bässe',
    accentClass: 'text-rose-500',
    accentBgClass: 'bg-rose-500',
    gradientClass: 'from-rose-950/25 via-red-950/15 to-transparent',
    cardGradient: 'linear-gradient(135deg, rgba(244, 63, 94, 0.08) 0%, rgba(225, 29, 72, 0.04) 50%, rgba(255, 255, 255, 0) 100%)',
    borderClass: 'border-rose-400/30',
    textClass: 'text-rose-600',
    badgeBg: 'bg-rose-100 text-rose-800'
  },
  emerald_acoustic: {
    id: 'emerald_acoustic',
    name: 'Emerald Grove & Acoustic Folk',
    description: 'Organisches Smaragdgrün für ruhige Akustik-Gitarren, Klavier & Naturklänge',
    accentClass: 'text-emerald-500',
    accentBgClass: 'bg-emerald-500',
    gradientClass: 'from-emerald-950/25 via-teal-950/15 to-transparent',
    cardGradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(20, 184, 166, 0.04) 50%, rgba(255, 255, 255, 0) 100%)',
    borderClass: 'border-emerald-400/30',
    textClass: 'text-emerald-600',
    badgeBg: 'bg-emerald-100 text-emerald-800'
  },
  royal_violet: {
    id: 'royal_violet',
    name: 'Royal Indigo & Pop Anthem',
    description: 'Eleganter Studio-Standard für hymnenartige Pop-Produktionen und Charts',
    accentClass: 'text-indigo-500',
    accentBgClass: 'bg-indigo-500',
    gradientClass: 'from-indigo-950/25 via-purple-950/15 to-transparent',
    cardGradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(79, 70, 229, 0.04) 50%, rgba(255, 255, 255, 0) 100%)',
    borderClass: 'border-indigo-400/30',
    textClass: 'text-indigo-600',
    badgeBg: 'bg-indigo-100 text-indigo-800'
  }
};

/**
 * Determines the AI mood color theme based on genres, style tags, and sentiment words.
 */
export function detectMoodThemeFromTags(tags: string[] = [], textContext: string = ''): MoodColorTheme {
  const combined = (tags.join(' ') + ' ' + textContext).toLowerCase();

  if (combined.includes('lo-fi') || combined.includes('lofi') || combined.includes('chill') || combined.includes('jazz') || combined.includes('sunset') || combined.includes('coffee') || combined.includes('ambient') || combined.includes('serene')) {
    return MOOD_THEMES.sunset_orange;
  }
  if (combined.includes('techno') || combined.includes('industrial') || combined.includes('cyberpunk') || combined.includes('club') || combined.includes('dark club') || combined.includes('electro') || combined.includes('festival')) {
    return MOOD_THEMES.electric_blue;
  }
  if (combined.includes('synthwave') || combined.includes('retrowave') || combined.includes('neon') || combined.includes('80s') || combined.includes('hyperpop') || combined.includes('disco')) {
    return MOOD_THEMES.neon_synthwave;
  }
  if (combined.includes('trap') || combined.includes('drill') || combined.includes('phonk') || combined.includes('metal') || combined.includes('hard rock') || combined.includes('bass') || combined.includes('aggressive')) {
    return MOOD_THEMES.dark_crimson;
  }
  if (combined.includes('acoustic') || combined.includes('folk') || combined.includes('piano') || combined.includes('orchestral') || combined.includes('classical') || combined.includes('ballad')) {
    return MOOD_THEMES.emerald_acoustic;
  }

  // Default elegant royal violet
  return MOOD_THEMES.royal_violet;
}

/**
 * Returns dynamic CSS background gradient for an individual song card.
 */
export function getCardGradientForTrack(
  trackOrTags: SongResult | ExampleSong | string[], 
  contextArg: string = ''
): string {
  if (Array.isArray(trackOrTags)) {
    const theme = detectMoodThemeFromTags(trackOrTags, contextArg);
    return theme.cardGradient;
  }
  const track = trackOrTags;
  const tags = 'tags' in track && Array.isArray(track.tags) 
    ? track.tags 
    : (('styleTags' in track && track.styleTags) ? track.styleTags : []);
  const context = (('prompt' in track ? track.prompt : track.originalPrompt) || '') + ' ' + (track.title || '') + ' ' + (contextArg || '');
  const theme = detectMoodThemeFromTags(tags, context);
  return theme.cardGradient;
}
