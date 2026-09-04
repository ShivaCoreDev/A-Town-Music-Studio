/**
 * OpenAI API Client Service
 *
 * Proxies requests to our server-side /api/openai/* endpoints to ensure
 * all API keys remain securely hidden on the backend.
 */

export interface OpenAIStatus {
  configured: boolean;
  models: string[];
  defaultModel: string;
  service?: string;
}

export interface SongIdeaConcept {
  title: string;
  bpm: number;
  key: string;
  vibe: string;
  hookIdea: string;
}

export async function checkOpenAIStatus(): Promise<OpenAIStatus> {
  try {
    const res = await fetch('/api/openai/status');
    if (!res.ok) {
      return { configured: false, models: ['gpt-4o', 'gpt-4o-mini'], defaultModel: 'gpt-4o' };
    }
    return await res.json();
  } catch (err) {
    console.warn('Failed to check OpenAI status:', err);
    return { configured: false, models: ['gpt-4o', 'gpt-4o-mini'], defaultModel: 'gpt-4o' };
  }
}

export async function generateLyricsOpenAI(
  topic: string,
  genre: string = 'Pop',
  structure: string = 'Standard (Verse-Chorus)',
  language: string = 'Deutsch',
  model: string = 'gpt-4o'
): Promise<string> {
  const res = await fetch('/api/openai/generate-lyrics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, genre, structure, language, model }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Fehler bei der Textgenerierung mit OpenAI.');
  }

  return data.lyrics;
}

export async function enhancePromptOpenAI(
  prompt: string,
  genre: string = '',
  mood: string = '',
  tempo: string = '',
  model: string = 'gpt-4o-mini'
): Promise<string> {
  const res = await fetch('/api/openai/enhance-prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, genre, mood, tempo, model }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Fehler bei der Prompt-Optimierung mit OpenAI.');
  }

  return data.enhancedPrompt || prompt;
}

export async function translateLyricsOpenAI(
  lyrics: string,
  targetLanguage: string,
  model: string = 'gpt-4o'
): Promise<string> {
  const res = await fetch('/api/openai/translate-lyrics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lyrics, targetLanguage, model }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Fehler bei der Übersetzung mit OpenAI.');
  }

  return data.translatedLyrics || lyrics;
}

export async function fetchSongIdeasOpenAI(
  theme: string,
  genre: string,
  model: string = 'gpt-4o-mini'
): Promise<SongIdeaConcept[]> {
  const res = await fetch('/api/openai/ideas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ theme, genre, model }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Fehler beim Abrufen von Song-Ideen mit OpenAI.');
  }

  return data.concepts || [];
}
