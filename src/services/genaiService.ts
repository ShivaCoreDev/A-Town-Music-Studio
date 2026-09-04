/**
 * GenAI Service
 *
 * This module encapsulates all interactions with the Google GenAI SDK.
 * It provides functions for generating song titles, cover art, and the actual audio tracks.
 *
 * Use Cases:
 * - Requesting a short, evocative title based on music prompts and lyrics.
 * - Generating square cover art images based on the song's atmosphere.
 * - Audio generation and synthesis.
 */
import { GoogleGenAI, Modality } from "@google/genai";
import { CONFIG } from '../config';
import { logFunctionCall, logGenAiCall } from '../utils/logger';

/**
 * Parses the raw text output from the model to separate lyrics from metadata.
 * @param text The raw text output from the model.
 * @returns An object containing the separated lyrics and metadata.
 */
export const parseModelOutput = (text: string): { lyrics: string, metadata: string } => {
  logFunctionCall('parseModelOutput', { textLength: text.length });
  const metaMarkers = /Caption:|Instruments:|Metadata:|Structure:|Description:|Mood:|mosic:|bpm:/i;
  const match = text.search(metaMarkers);
  if (match !== -1) return { lyrics: text.substring(0, match).trim(), metadata: text.substring(match).trim() };
  return { lyrics: text, metadata: '' };
};

/**
 * Generates a song title based on the prompt and lyrics.
 * @param musicPrompt The original prompt used to generate the music.
 * @param lyricContext A snippet of the generated lyrics.
 * @returns A promise that resolves to the generated title string.
 */
export const generateSongTitle = async (musicPrompt: string, lyricContext: string): Promise<string> => {
  logFunctionCall('generateSongTitle', { musicPrompt, lyricContextLength: lyricContext.length });
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `Based on this music prompt: "${musicPrompt}" and these lyrics: "${lyricContext.substring(0, 500)}", generate a catchy, evocative, short song title (3 words max). Return ONLY the title string, no quotes or extra text.`;
    const response = await ai.models.generateContent({
      model: CONFIG.TEXT_MODEL,
      contents: prompt,
    });
    logGenAiCall(CONFIG.TEXT_MODEL, prompt, {}, response);
    return response.text?.trim() || "Untitled Track";
  } catch (err) {
    console.error("Failed to generate title:", err);
    return "A-Town Master Track";
  }
};

/**
 * Generates structured song lyrics based on a topic, genre, and mood.
 */
export const generateLyricsAI = async (
  topic: string, 
  genre: string = 'Pop', 
  structure: 'Standard (Verse-Chorus)' | 'Extended (5min Multi-Part)' | 'Rap/Hip-Hop' | 'Electronic/EDM' = 'Standard (Verse-Chorus)',
  language: 'Deutsch' | 'English' | 'Spanisch' = 'Deutsch'
): Promise<string> => {
  logFunctionCall('generateLyricsAI', { topic, genre, structure, language });
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `You are a world-class professional music lyricist and producer.
Write complete, hit-song lyrics in ${language} for a track about "${topic}".
Genre: ${genre}
Structure type: ${structure}

Format strictly with bracketed song section tags:
[Intro]
[Verse 1]
[Pre-Chorus]
[Chorus]
[Verse 2]
[Chorus]
[Bridge / Solo]
[Climax Chorus]
[Outro]

Make the lyrics rhythmic, catchy, emotionally compelling, with natural rhyme schemes. Include dynamic cues like (Vocal hook), (Guitar solo), or (Drop) where appropriate. Output ONLY the lyrics with the section headers, without conversational intro or outro.`;

    const response = await ai.models.generateContent({
      model: CONFIG.TEXT_MODEL,
      contents: prompt,
    });
    logGenAiCall(CONFIG.TEXT_MODEL, prompt, {}, response);
    return response.text?.trim() || "";
  } catch (err) {
    console.error("Failed to generate lyrics:", err);
    throw err;
  }
};

/**
 * Generates cover art for the song.
 * @param musicPrompt The original prompt used to generate the music.
 * @param lyricContext A snippet of the generated lyrics.
 * @param title The generated title of the song.
 * @returns A promise that resolves to a base64 encoded image string, or null if generation fails.
 */
export const generateCoverArt = async (musicPrompt: string, lyricContext: string, title?: string): Promise<string | null> => {
  logFunctionCall('generateCoverArt', { musicPrompt, lyricContextLength: lyricContext.length, title });
  const imagePrompt = `A high-quality, professional square song cover for a music track titled "${title || 'Music'}". Atmosphere: ${musicPrompt}. Context: ${ lyricContext.substring(0, 200) }. Abstract, cinematic album art aesthetic. IMPORTANT: Do NOT print any numbers, BPM, or scale text on the image.`;
  try {
    const imgGenAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const config = { imageConfig: { aspectRatio: "1:1" } };
    const contents = { parts: [{ text: imagePrompt }] };
    const imageResponse = await imgGenAi.models.generateContent({
      model: CONFIG.IMAGE_MODEL,
      contents,
      config
    });
    logGenAiCall(CONFIG.IMAGE_MODEL, contents, config, imageResponse);

    let base64Image = null;
    if (imageResponse.candidates?.[0]?.content?.parts) {
      for (const part of imageResponse.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
    }
    return base64Image;
  } catch (imgErr) {
    console.error("Visual synthesis skipped.", imgErr);
    return null;
  }
};

/**
 * Enhances a style prompt using AI to give rich acoustic and production adjectives.
 */
export const enhancePromptAI = async (rawPrompt: string, mode: 'simple' | 'custom' = 'custom'): Promise<string> => {
  logFunctionCall('enhancePromptAI', { rawPrompt, mode });
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `You are a legendary music producer and sound engineer.
Take this basic musical idea / genre prompt: "${rawPrompt}"
Expand and enhance it into a rich, professional audio synthesis prompt.
Include specific instrumentation, sonic textures (e.g., analog synth warmth, deep 808 sub-bass, crisp snare transients, atmospheric reverb tails), vocal style (if any), and mixing details.
Keep it concise (1 to 2 sentences or comma-separated rich descriptors). Output ONLY the refined style prompt.`;

    const response = await ai.models.generateContent({
      model: CONFIG.TEXT_MODEL,
      contents: prompt,
    });
    logGenAiCall(CONFIG.TEXT_MODEL, prompt, {}, response);
    return response.text?.trim() || rawPrompt;
  } catch (err) {
    console.error("Failed to enhance prompt:", err);
    return rawPrompt;
  }
};

/**
 * Translates song lyrics into a target language on-the-fly using the Gemini API.
 * Preserves musical flow, line-by-line structure, and section markers ([Intro], [Verse], [Chorus], etc.)
 * so karaoke synchronization remains accurate.
 */
export const translateLyricsAI = async (
  rawLyrics: string,
  targetLanguage: string
): Promise<string> => {
  logFunctionCall('translateLyricsAI', { lyricsLength: rawLyrics.length, targetLanguage });
  if (!rawLyrics || !rawLyrics.trim()) return '';

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `You are a professional music translator and lyrical songwriter.
Translate the following song lyrics into ${targetLanguage}.

Crucial Rules for Karaoke Sync:
1. Preserve all timestamp tags and bracketed markers at the start of lines EXACTLY intact (e.g. [0:08], [01:23], [Intro], [Verse 1], [Chorus], [Bridge], [Outro], etc.).
2. Translate the sung lyrics into natural, poetic, rhyming, and rhythmic ${targetLanguage} that fits the original song tempo.
3. Preserve the exact line-by-line structure and stanza breaks.
4. Do NOT output markdown code blocks (no \`\`\`), no introduction, no conversational filler, and no notes. Output ONLY the translated lyric lines with their bracketed markers intact.

Lyrics to translate:
"""
${rawLyrics}
"""`;

    const response = await ai.models.generateContent({
      model: CONFIG.TEXT_MODEL,
      contents: prompt,
    });
    logGenAiCall(CONFIG.TEXT_MODEL, prompt, {}, response);

    let translated = response.text?.trim() || rawLyrics;
    // Strip markdown code fences if present
    if (translated.startsWith('```')) {
      translated = translated.replace(/^```[a-zA-Z]*\n?/, '').replace(/\n?```$/, '').trim();
    }
    return translated || rawLyrics;
  } catch (err) {
    console.error(`Failed to translate lyrics to ${targetLanguage}:`, err);
    throw err;
  }
};



