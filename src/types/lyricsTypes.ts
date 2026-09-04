/**
 * Aurora Song Text Generator v1.0 - Type Definitions
 * Complete Lyrics Engine within Aurora Music AI & Globus OS / ShivaCore
 */

export type StoryType = 'linear' | 'episodisch' | 'abstrakt';
export type Perspective = 'Ich' | 'Du' | 'Er/Sie' | 'Wir';
export type SlangLevel = 'aus' | 'leicht' | 'stark';
export type ExplicitRating = 'clean' | 'explicit';

export interface SongConcept {
  theme: string;
  storyType: StoryType;
  genre: string;
  subgenre: string;
  language: string;
  perspective: Perspective;
  mood: string;
  energy: number; // 0-100
  hardness: number; // 0-100
  wordLevel: 'einfach' | 'mittel' | 'komplex';
  rhymeDensity: 'niedrig' | 'mittel' | 'hoch' | 'extrem';
  slang: SlangLevel;
  explicit: ExplicitRating;
  bpm: number;
  timeSignature: string; // '4/4', '3/4', '6/8'
  targetSyllablesPerLine: number; // e.g. 10-12
}

export type SectionType = 
  | 'INTRO' 
  | 'VERSE 1' 
  | 'PRE-HOOK' 
  | 'HOOK' 
  | 'VERSE 2' 
  | 'VERSE 3' 
  | 'BRIDGE' 
  | 'FINAL HOOK' 
  | 'OUTRO';

export interface SongSection {
  id: string;
  type: SectionType;
  title: string;
  bars: number;
  lines: string[];
  rhymePattern?: string; // e.g. 'AABB', 'ABAB', 'MULTI'
  emotionIntensity: number; // 0-100%
  hookScore?: number; // 0-100 (for hooks)
  flowPattern?: string; // DA-da-da DA-da-DA
}

export type RhymeType = 
  | 'Endreim' 
  | 'Binnenreim' 
  | 'Mehrfachreim' 
  | 'Multisilbenreim' 
  | 'unreiner Reim' 
  | 'Assonanz' 
  | 'Konsonanz' 
  | 'Kettenreim' 
  | 'Paarreim' 
  | 'Kreuzreim' 
  | 'Umarmender Reim';

export interface HookScoreDetails {
  catchiness: number; // 0-100
  repetition: number;
  memorability: number;
  rhythm: number;
  simplicity: number;
  emotionalImpact: number;
  phoneticAppeal: number;
  totalScore: number;
}

export interface EmotionCurvePoint {
  sectionId: string;
  sectionTitle: string;
  emotionPct: number;
  moodLabel: string; // 'ruhig', 'aufbauend', 'aggressiv', 'euphorisch', 'explosiv'
}

export interface WordChain {
  theme: string;
  seedWords: string[];
  semanticChains: {
    from: string;
    to: string;
    relation: string;
  }[];
}

export interface StoryArc {
  character: string;
  goal: string;
  conflict: string;
  turningPoint: string;
  climax: string;
  resolution: string;
}

export interface LyricsQualityMetrics {
  rhymeQuality: number; // %
  flowCompatibility: number;
  syllableAccuracy: number;
  storyCoherence: number;
  vocabularyDiversity: number;
  emotionalImpact: number;
  hookCatchiness: number;
  repetition: number;
  originality: number;
  totalLyricsScore: number;
}

export type PipelineStage = 
  | 'prompt'
  | 'shivacore_parser'
  | 'concept_engine'
  | 'story_engine'
  | 'structure_engine'
  | 'verse_gen'
  | 'hook_gen'
  | 'rhyme_flow'
  | 'meter_analysis'
  | 'emotion_opt'
  | 'validator'
  | 'final_text';
