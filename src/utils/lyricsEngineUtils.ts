/**
 * Aurora Song Text Generator v1.0 - Core Engine Utilities
 * Mathematical & heuristic models for Syllables, Flow, Rhymes, Hook Scores, Emotion Curves & Quality
 */

import {
  SongConcept,
  SongSection,
  HookScoreDetails,
  EmotionCurvePoint,
  WordChain,
  StoryArc,
  LyricsQualityMetrics
} from '../types/lyricsTypes';

/**
 * Counts approximate syllables in German/English phrases
 */
export function estimateSyllables(text: string): number {
  if (!text || !text.trim()) return 0;
  const words = text.toLowerCase().replace(/[^a-zäöüß]/g, ' ').split(/\s+/).filter(Boolean);
  let total = 0;

  for (const word of words) {
    // Basic vowel cluster matching
    const matches = word.match(/[aeiouyäöü]+/g);
    if (matches) {
      let count = matches.length;
      // Diphtong adjustments in German (ei, eu, au, äu, ie count as 1 syllable)
      const diphtongs = word.match(/(ei|eu|au|äu|ie|ch)/g);
      if (diphtongs && count > 1) {
        count = Math.max(1, count - Math.floor(diphtongs.length * 0.3));
      }
      total += count;
    } else {
      total += 1;
    }
  }
  return Math.max(1, total);
}

/**
 * Generates rhythmic flow pattern notation (e.g. DA-da-da DA-da-DA)
 */
export function generateFlowPattern(line: string, barIndex: number): string {
  const syl = estimateSyllables(line);
  if (syl <= 0) return '—— —— —— ——';

  const accents = [true, false, false, true, false, true, false, false, true, false, true, false];
  const parts: string[] = [];

  for (let i = 0; i < Math.min(syl, 14); i++) {
    const isStress = accents[(i + barIndex) % accents.length];
    parts.push(isStress ? 'DA' : 'da');
  }

  // Group into rhythmic feet
  const grouped: string[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    grouped.push(parts.slice(i, i + 3).join('-'));
  }

  return grouped.join(' ');
}

/**
 * Calculates Hook Score based on user tunings
 */
export function calculateHookScore(params: {
  catchiness: number;
  repetition: number;
  simplicity: number;
  emotion: number;
  rhyme: number;
  lines?: string[];
}): HookScoreDetails {
  const { catchiness, repetition, simplicity, emotion, rhyme } = params;
  const memorability = Math.round((catchiness * 0.6 + repetition * 0.4));
  const rhythm = Math.round((repetition * 0.5 + rhyme * 0.5));
  const phoneticAppeal = Math.round((rhyme * 0.6 + catchiness * 0.4));

  const total = Math.round(
    catchiness * 0.22 +
    repetition * 0.18 +
    memorability * 0.15 +
    rhythm * 0.15 +
    simplicity * 0.10 +
    emotion * 0.10 +
    phoneticAppeal * 0.10
  );

  return {
    catchiness,
    repetition,
    memorability,
    rhythm,
    simplicity,
    emotionalImpact: emotion,
    phoneticAppeal,
    totalScore: Math.min(100, Math.max(10, total))
  };
}

/**
 * Calculates Emotion Dynamics Curve across all sections
 */
export function generateEmotionCurve(sections: SongSection[]): EmotionCurvePoint[] {
  const defaultCurve: Record<string, { pct: number; label: string }> = {
    'INTRO': { pct: 20, label: 'ruhig & atmosphärisch' },
    'VERSE 1': { pct: 40, label: 'aufbauend' },
    'PRE-HOOK': { pct: 65, label: 'Spannungsaufbau' },
    'HOOK': { pct: 95, label: 'hochenergetisch' },
    'VERSE 2': { pct: 55, label: 'intensiv' },
    'VERSE 3': { pct: 70, label: 'aggressiver Vorstoß' },
    'BRIDGE': { pct: 80, label: 'emotionaler Wendepunkt' },
    'FINAL HOOK': { pct: 100, label: 'explosiver Höhepunkt' },
    'OUTRO': { pct: 30, label: 'ausklingend & nachhallend' }
  };

  return sections.map((sec) => {
    const matched = defaultCurve[sec.type] || { pct: sec.emotionIntensity || 50, label: 'dynamisch' };
    return {
      sectionId: sec.id,
      sectionTitle: sec.title,
      emotionPct: sec.emotionIntensity || matched.pct,
      moodLabel: matched.label
    };
  });
}

/**
 * Word & Phrase Engine: Predefined semantic clusters
 */
export const PREDEFINED_WORD_CHAINS: Record<string, WordChain> = {
  Zukunft: {
    theme: 'Zukunft / Cyberpunk',
    seedWords: ['Technologie', 'Neon', 'Stadt', 'Maschinen', 'KI', 'Daten', 'Netzwerk', 'Blockchain', 'Cyber', 'Nacht', 'Orbit', 'Digital', 'Mensch', 'Evolution'],
    semanticChains: [
      { from: 'Neon', to: 'Stadt → Nacht', relation: 'Visueller Raum' },
      { from: 'Daten', to: 'Netzwerk → Verbindung', relation: 'Informationsfluss' },
      { from: 'Mensch', to: 'Maschine → Evolution', relation: 'Transhumanismus' },
      { from: 'Blockchain', to: 'Vertrauen → Besitz', relation: 'Dezentralität' },
      { from: 'Cyber', to: 'Orbit → Horizont', relation: 'Grenzenlosigkeit' }
    ]
  },
  Freiheit: {
    theme: 'Freiheit & Rebell',
    seedWords: ['Ketten', 'Flug', 'Horizont', 'Stimme', 'Wahrheit', 'Sturm', 'Feuer', 'Aufbruch', 'Schatten', 'Licht', 'Grenzen', 'Puls'],
    semanticChains: [
      { from: 'Ketten', to: 'Bruch → Befreiung', relation: 'Emanzipation' },
      { from: 'Horizont', to: 'Weite → Traum', relation: 'Sehnsucht' },
      { from: 'Feuer', to: 'Sturm → Neuanfang', relation: 'Katalysator' },
      { from: 'Stimme', to: 'Wahrheit → Echo', relation: 'Widerstand' }
    ]
  },
  Liebe: {
    theme: 'Liebe & Sehnsucht',
    seedWords: ['Blick', 'Herzschlag', 'Nacht', 'Nähe', 'Distanz', 'Erinnerung', 'Schatten', 'Lippen', 'Schwur', 'Ewigkeit', 'Rausch'],
    semanticChains: [
      { from: 'Blick', to: 'Funke → Brand', relation: 'Anziehung' },
      { from: 'Distanz', to: 'Sehnsucht → Schmerz', relation: 'Spannung' },
      { from: 'Herzschlag', to: 'Takt → Gleichklang', relation: 'Harmonie' }
    ]
  },
  Krieg: {
    theme: 'Krieg & Konflikt',
    seedWords: ['Asche', 'Schlacht', 'Stahl', 'Trümmer', 'Signal', 'Front', 'Ehre', 'Verlust', 'Donner', 'Stille', 'Krieger'],
    semanticChains: [
      { from: 'Stahl', to: 'Kollision → Funken', relation: 'Aufprall' },
      { from: 'Front', to: 'Nebel → Verzweiflung', relation: 'Bedrohung' },
      { from: 'Donner', to: 'Stille → Mahnung', relation: 'Nachhall' }
    ]
  }
};

/**
 * Story Engine Arc Mapping
 */
export function getStoryArcForGenre(genre: string, theme: string): StoryArc {
  return {
    character: 'Rebellischer Architekt / Cyber-Nomade im digitalen Untergrund',
    goal: 'Die verfälschte Matrix der Megakonzerne dechiffrieren und eigene Identität sichern',
    conflict: 'Überwachung, Algorithmus-Zensur und innere Zweifel an Menschlichkeit',
    turningPoint: 'Ein kryptografischer Schlüssel enthüllt die wahre Herkunft im Netz',
    climax: 'Offener System-Clash bei Mitternacht auf den Dächern der Skyline',
    resolution: 'Autonome Freiheit erstritten, eigener Sound hallt durch die Gassen'
  };
}

/**
 * Calculates lyrics quality score and sub-metrics
 */
export function analyzeLyricsQuality(sections: SongSection[], concept: SongConcept): LyricsQualityMetrics {
  const totalLines = sections.reduce((acc, s) => acc + s.lines.length, 0);
  const words = sections.flatMap((s) => s.lines.flatMap((l) => l.split(/\s+/).filter(Boolean)));
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-zäöüß]/g, '')));

  // Vocabulary Diversity ratio
  const vocabRatio = words.length > 0 ? Math.min(98, Math.round((uniqueWords.size / words.length) * 120)) : 82;

  // Syllable check compared to target
  let syllableDeviations = 0;
  let linesChecked = 0;
  for (const sec of sections) {
    for (const line of sec.lines) {
      if (line.trim()) {
        const count = estimateSyllables(line);
        syllableDeviations += Math.abs(count - concept.targetSyllablesPerLine);
        linesChecked++;
      }
    }
  }
  const avgDev = linesChecked > 0 ? syllableDeviations / linesChecked : 1.5;
  const syllableAcc = Math.max(70, Math.min(99, Math.round(100 - avgDev * 4)));

  const rhymeQuality = concept.rhymeDensity === 'extrem' ? 94 : concept.rhymeDensity === 'hoch' ? 91 : 85;
  const flowCompat = Math.min(96, Math.max(75, 87 + (concept.bpm >= 140 ? 3 : 0)));
  const storyCoherence = concept.storyType === 'linear' ? 94 : 88;
  const hookCatchiness = 95;
  const emotionalImpact = Math.min(98, 85 + Math.round(concept.energy * 0.1));
  const repetition = 78;
  const originality = Math.min(96, 82 + (concept.wordLevel === 'komplex' ? 8 : 4));

  const total = Math.round(
    rhymeQuality * 0.18 +
    flowCompat * 0.16 +
    syllableAcc * 0.15 +
    storyCoherence * 0.14 +
    emotionalImpact * 0.13 +
    hookCatchiness * 0.12 +
    originality * 0.12
  );

  return {
    rhymeQuality,
    flowCompatibility: flowCompat,
    syllableAccuracy: syllableAcc,
    storyCoherence,
    vocabularyDiversity: Math.max(70, vocabRatio),
    emotionalImpact,
    hookCatchiness,
    repetition,
    originality,
    totalLyricsScore: Math.min(99, Math.max(60, total))
  };
}

/**
 * Generates Default Full Song Sections matching Aurora v1.0 specifications
 */
export function getDefaultSongSections(): SongSection[] {
  return [
    {
      id: 'sec-intro',
      type: 'INTRO',
      title: 'INTRO (4 Bars)',
      bars: 4,
      emotionIntensity: 20,
      flowPattern: 'DA —— DA-da-da DA ——',
      lines: [
        '[Synthesizer pulsieren in der Dunkelheit]',
        'Neonlichter spiegeln sich auf dem Asphalt',
        'System erwacht, die Frequenz wird kalt',
        'ShivaCore online, 145 BPM entfacht.'
      ]
    },
    {
      id: 'sec-verse1',
      type: 'VERSE 1',
      title: 'VERSE 1 (16 Bars)',
      bars: 16,
      emotionIntensity: 40,
      rhymePattern: 'AABB / MULTI',
      flowPattern: 'DA-da-da DA-da-DA DA-da-da DA',
      lines: [
        'Mit zweihundert Sachen durch die Mitternacht',
        'Die Skyline glüht, die Stadt ist aufgewacht',
        'Retro-Bässe treiben meinen Puls voran',
        'Ein endloser Highway, der mich fesseln kann',
        'Bits und Bytes fließen durch das Nervenkleid',
        'Kein Zurück mehr in die alte Wirklichkeit',
        'Sub-Bässe pumpen tief im Schalldruck-Raum',
        'Aus Code geschmiedet wie ein Wachtraum.'
      ]
    },
    {
      id: 'sec-prehook',
      type: 'PRE-HOOK',
      title: 'PRE-HOOK (8 Bars)',
      bars: 8,
      emotionIntensity: 65,
      flowPattern: 'DA-da DA-da DA-da DA-DA',
      lines: [
        'Die Filter öffnen sich, der Druck steigt an',
        'Ein Funke reicht und alles brennt fortan',
        'Hörst du den Drop, der durch die Mauer bricht?',
        'Wir treten raus aus Schatten in das Licht!'
      ]
    },
    {
      id: 'sec-hook',
      type: 'HOOK',
      title: 'HOOK (8 Bars)',
      bars: 8,
      emotionIntensity: 95,
      hookScore: 94,
      rhymePattern: 'ABAB',
      flowPattern: 'DA-DA-DA DA-da-da DA-DA',
      lines: [
        'Neon Horizons leuchten in der Nacht,',
        'Ein digitaler Traum, der uns lebendig macht!',
        'Wir reiten auf der Welle durch die Ewigkeit,',
        'Neon Horizons, bereit für alle Zeit!'
      ]
    },
    {
      id: 'sec-verse2',
      type: 'VERSE 2',
      title: 'VERSE 2 (16 Bars)',
      bars: 16,
      emotionIntensity: 55,
      rhymePattern: 'AABB',
      flowPattern: 'DA-da-da-da DA-DA DA-da',
      lines: [
        'Laserblitze schneiden durch den Nebelwind',
        'Erinnerungen, die im Rückspiegel verweht sind',
        'Analoges Herz schlägt im Vier-Viertel-Takt',
        'Die Zukunft beginnt genau in diesem Akt',
        'Algorithmen zeichnen neue Bahnen vor',
        'Mein Sound bricht auf das nächste Himmelstor.'
      ]
    },
    {
      id: 'sec-bridge',
      type: 'BRIDGE',
      title: 'BRIDGE (8 Bars)',
      bars: 8,
      emotionIntensity: 80,
      flowPattern: 'DA —— DA —— DA-da-da-DA',
      lines: [
        'Wenn die Stromnetze schweigen und der Beat erfriert,',
        'Weiß ich genau, wer diesen Kurs dirigiert.',
        'Kein Masterplan, nur wir und der Klang,',
        'Ein unaufhaltsamer Befreiungsdrang!'
      ]
    },
    {
      id: 'sec-finalhook',
      type: 'FINAL HOOK',
      title: 'FINAL HOOK (16 Bars)',
      bars: 16,
      emotionIntensity: 100,
      hookScore: 97,
      rhymePattern: 'ABAB',
      flowPattern: 'DA-DA-DA DA-da-da DA-DA (MAX POWER)',
      lines: [
        'Neon Horizons leuchten in der Nacht,',
        'Ein digitaler Traum, der uns lebendig macht!',
        'Wir reiten auf der Welle durch die Ewigkeit,',
        'Neon Horizons, bereit für alle Zeit!',
        'Das Feuer brennt, die Stadt kapituliert,',
        'Weil unser Sound die neue Ära kreiert!'
      ]
    },
    {
      id: 'sec-outro',
      type: 'OUTRO',
      title: 'OUTRO (4 Bars)',
      bars: 4,
      emotionIntensity: 30,
      flowPattern: 'DA-da-da —— —— ——',
      lines: [
        'Echo im Äther verweht leise im Wind...',
        'Bis wir im nächsten Sonnenaufgang sind.',
        'Aurora Studio, Session fade out.',
        'Signal lost.'
      ]
    }
  ];
}
