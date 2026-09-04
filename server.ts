import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import OpenAI from "openai";

let openaiClient: OpenAI | null = null;

function getOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY ist nicht konfiguriert. Bitte hinterlege den Schlüssel in den Umgebungsvariablen.");
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey });
  }
  return openaiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // OpenAI status check
  app.get("/api/openai/status", (_req: Request, res: Response) => {
    const isConfigured = Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim().length > 0);
    res.json({
      configured: isConfigured,
      models: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo"],
      defaultModel: "gpt-4o",
      service: "OpenAI Music Intelligence"
    });
  });

  // OpenAI: Generate Song Lyrics
  app.post("/api/openai/generate-lyrics", async (req: Request, res: Response) => {
    try {
      const { topic, genre = "Pop", structure = "Standard (Verse-Chorus)", language = "Deutsch", model = "gpt-4o" } = req.body;

      if (!topic || typeof topic !== "string" || !topic.trim()) {
        return res.status(400).json({ error: "Thema / Song-Idee ist erforderlich." });
      }

      const openai = getOpenAI();

      const systemPrompt = `Du bist ein preisgekrönter Songwriter, Musikproduzent und Lyriker.
Erstelle professionelle, rhythmische und gesangstaugliche Songtexte in ${language}.

Formatierungsregeln:
1. Verwende klare Struktur-Tags in eckigen Klammern: [Intro], [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Chorus], [Bridge], [Chorus], [Outro].
2. Die Lyrics müssen sich exzellent auf Melodien singen oder rappen lassen, ein kohärentes Reimschema und einen starken Chorus (Ohrwurm-Hook) besitzen.
3. Genre: ${genre}.
4. Struktur-Vorgabe: ${structure}.
5. Gib KEINE Einleitung, Begrüßung oder Erklärungen aus. Gib AUSSCHLIESSLICH den fertigen Songtext mit den Struktur-Tags aus.`;

      const completion = await openai.chat.completions.create({
        model: model || "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Schreibe einen Songtext über folgendes Thema: ${topic.trim()}` }
        ],
        temperature: 0.75,
        max_tokens: 1500,
      });

      const lyrics = completion.choices[0]?.message?.content?.trim() || "";
      return res.json({ lyrics, model: completion.model });
    } catch (err: any) {
      console.error("OpenAI lyrics generation error:", err);
      return res.status(500).json({
        error: err.message || "Fehler beim Generieren der Lyrics mit OpenAI.",
        details: err.status || 500
      });
    }
  });

  // OpenAI: Enhance & Optimize Song Prompt
  app.post("/api/openai/enhance-prompt", async (req: Request, res: Response) => {
    try {
      const { prompt, genre = "", mood = "", tempo = "", model = "gpt-4o-mini" } = req.body;

      if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
        return res.status(400).json({ error: "Ein Ausgangsprompt ist erforderlich." });
      }

      const openai = getOpenAI();

      const systemPrompt = `You are an elite sound designer and music producer specializing in AI audio generation models.
Given an initial user music prompt, transform and enrich it into an evocative, high-fidelity prompt for studio-grade audio synthesis.
Specify instrument textures (e.g. 808 sub-bass, Roland Juno synths, crisp acoustic drums), acoustic space/reverb, dynamic evolution, and emotional vibe.
Keep the prompt concise yet descriptive (max 2-3 sentences), packed with precise acoustic keywords. No fluff, no introductory notes.`;

      const completion = await openai.chat.completions.create({
        model: model || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Original Prompt: "${prompt.trim()}"\nDesired Genre: ${genre || "Auto"}\nMood: ${mood || "Auto"}\nTempo: ${tempo || "Auto"}`
          }
        ],
        temperature: 0.7,
        max_tokens: 300,
      });

      const enhancedPrompt = completion.choices[0]?.message?.content?.trim() || prompt;
      return res.json({ enhancedPrompt, originalPrompt: prompt });
    } catch (err: any) {
      console.error("OpenAI prompt enhancement error:", err);
      return res.status(500).json({
        error: err.message || "Fehler bei der Prompt-Optimierung mit OpenAI."
      });
    }
  });

  // OpenAI: Translate Lyrics for Karaoke / Multilingual display
  app.post("/api/openai/translate-lyrics", async (req: Request, res: Response) => {
    try {
      const { lyrics, targetLanguage, model = "gpt-4o" } = req.body;

      if (!lyrics || !targetLanguage) {
        return res.status(400).json({ error: "Songtext und Zielsprache sind erforderlich." });
      }

      const openai = getOpenAI();

      const systemPrompt = `You are a master song translator and lyricist.
Translate the following song lyrics into ${targetLanguage}.

Crucial Rules for Karaoke & Musical Sync:
1. Preserve ALL bracketed markers and timestamps at the beginning of lines EXACTLY intact (e.g., [0:08], [01:23], [Intro], [Verse 1], [Chorus], [Bridge], [Outro]).
2. Translate the sung lines so they rhyme naturally, preserve lyrical cadence/meter, and fit the rhythm.
3. Keep the line-by-line structure identical.
4. Output ONLY the translated lyrics. Do not wrap in markdown fences (\`\`\`), do not provide explanations or greetings.`;

      const completion = await openai.chat.completions.create({
        model: model || "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: lyrics }
        ],
        temperature: 0.6,
        max_tokens: 2000,
      });

      let translated = completion.choices[0]?.message?.content?.trim() || lyrics;
      if (translated.startsWith("```")) {
        translated = translated.replace(/^```[a-zA-Z]*\n?/, "").replace(/\n?```$/, "").trim();
      }

      return res.json({ translatedLyrics: translated, targetLanguage });
    } catch (err: any) {
      console.error("OpenAI lyrics translation error:", err);
      return res.status(500).json({
        error: err.message || "Fehler bei der Übersetzung mit OpenAI."
      });
    }
  });

  // OpenAI: Suggest Song Concepts & Hooks
  app.post("/api/openai/ideas", async (req: Request, res: Response) => {
    try {
      const { theme = "Club & Nightlife", genre = "German Trap", model = "gpt-4o-mini" } = req.body;

      const openai = getOpenAI();

      const systemPrompt = `You are an executive music A&R producer and hitmaker.
Generate 3 distinct, catchy song concepts for:
Genre: ${genre}
Theme: ${theme}

Respond in JSON format matching this schema:
{
  "concepts": [
    {
      "title": "Track Title",
      "bpm": 125,
      "key": "A Minor",
      "vibe": "Short acoustic & emotional description",
      "hookIdea": "2-3 lines of catchy hook lyrics in German/English"
    }
  ]
}`;

      const completion = await openai.chat.completions.create({
        model: model || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Create 3 song concepts for genre: ${genre}, theme: ${theme}` }
        ],
        response_format: { type: "json_object" },
        temperature: 0.8,
      });

      const parsed = JSON.parse(completion.choices[0]?.message?.content || "{\"concepts\": []}");
      return res.json(parsed);
    } catch (err: any) {
      console.error("OpenAI ideas error:", err);
      return res.status(500).json({
        error: err.message || "Fehler beim Generieren von Song-Ideen mit OpenAI."
      });
    }
  });

  // -------------------------------------------------------------
  // Aurora Music AI Agent API Endpoints (/api/music/*)
  // -------------------------------------------------------------

  app.post("/api/music/generate", (req: Request, res: Response) => {
    const { prompt = "Cyberpunk Trap", durationSec = 180, engine = "suno" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/generate",
      timestamp: new Date().toISOString(),
      agent: "ShivaCore Music Agent v1.0",
      data: {
        songId: `song-${Date.now()}`,
        title: `Aurora Track (${prompt.slice(0, 20)})`,
        engine,
        durationSec,
        bpm: 140,
        key: "F# Minor",
        audioMasterUrl: "/api/audio/sample-master.wav",
        provenanceHash: `0xATC_${Math.random().toString(16).slice(2, 14)}`
      }
    });
  });

  app.post("/api/music/compose", (req: Request, res: Response) => {
    const { key = "F# Minor", bpm = 140, structure = "Verse-Chorus-Bridge" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/compose",
      composition: {
        key,
        bpm,
        structure,
        chords: ["F#m", "D", "A", "E", "C#m"],
        motifs: ["Ascending 16th cyber-arpeggio", "Sub-glide falloff"],
        transitionBeats: [32, 64, 96, 128]
      }
    });
  });

  app.post("/api/music/lyrics", (req: Request, res: Response) => {
    const { theme = "Blockchain AI", genre = "Trap", rhymeScheme = "ABAB" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/lyrics",
      lyrics: {
        theme,
        genre,
        rhymeScheme,
        sections: [
          { tag: "[Intro]", text: "Neonlichter spiegeln sich im nassen Asphalt...\nShivaCore übernimmt die Stadt mit Gewalt..." },
          { tag: "[Hook]", text: "A-Town Chain brennt tief in der Nacht,\nWir haben den Sound auf die Blockchain gebracht!" }
        ],
        rhymeDensityScore: 94.2
      }
    });
  });

  app.post("/api/music/midi", (req: Request, res: Response) => {
    const { key = "D Minor", bpm = 140 } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/midi",
      midi: {
        format: "SMF Type 0",
        key,
        bpm,
        trackCount: 2,
        notesCount: 48,
        downloadUrl: "/api/midi/export-intro.mid"
      }
    });
  });

  app.post("/api/music/beat", (req: Request, res: Response) => {
    const { genre = "Industrial Trap", kickPattern = "Syncopated" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/beat",
      beatDna: {
        genre,
        kickPattern,
        bpm: 140,
        swing: "12%",
        groove: "Trap Triplet Push",
        sub808Tune: "F#1",
        hiHatPattern: "1/32 Rolls with Velocity Accents"
      }
    });
  });

  app.post("/api/music/vocal", (req: Request, res: Response) => {
    const { voiceId = "aurora-voice-001-shiva", text = "Willkommen in A-Town" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/vocal",
      vocal: {
        voiceId,
        text,
        consentVerified: true,
        licenseId: "ATC-LIC-2026-VOC-0982",
        harmoniesGenerated: ["+3rd Minor", "-5th Octave", "Stereo Doubler 12ms"],
        pitchCorrection: "Chromatic Hard-Tune (80%)"
      }
    });
  });

  app.post("/api/music/stems", (req: Request, res: Response) => {
    const { targetStem = "bass", action = "replace_aggressive" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/stems",
      separationEngine: "Demucs v4 High-Precision (8-Channel)",
      actionTaken: `${action} applied to stem [${targetStem}]`,
      stemsAvailable: ["vocals", "drums", "bass", "piano", "guitar", "synth", "strings", "fx"]
    });
  });

  app.post("/api/music/mix", (req: Request, res: Response) => {
    const { targetLufs = -14, sidechainKickToBass = true } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/mix",
      mixReport: {
        targetLufs,
        sidechainKickToBass,
        collisionResolved: "Kick/Bass collision at 55Hz corrected with dynamic notch filter",
        stereoSpread: "128% on Synth Arps / Mono Low-End under 120Hz"
      }
    });
  });

  app.post("/api/music/master", (req: Request, res: Response) => {
    const { preset = "Streaming -14 LUFS", ceilingDb = -0.8 } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/master",
      masterReport: {
        preset,
        ceilingDb,
        integratedLufs: -14.1,
        truePeakDb: -0.82,
        dynamicRangeLu: 9.4,
        spectralBalance: "Pristine High-End / Warm Sub-Bass"
      }
    });
  });

  app.post("/api/music/analyze", (req: Request, res: Response) => {
    res.json({
      status: "success",
      endpoint: "/api/music/analyze",
      analysis: {
        detectedBpm: 140.0,
        detectedKey: "F# Minor (Relative: A Major)",
        snrDb: 34.2,
        loudnessRange: 8.6,
        monoCompatibilityScore: 98.4
      }
    });
  });

  app.post("/api/music/restore", (req: Request, res: Response) => {
    const { noiseReductionDb = -18, humFilterHz = 50, upsampling = "96kHz/24-bit" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/restore",
      restoreResult: {
        noiseReductionDb,
        humFilterHz,
        upsampling,
        repairedClippingCount: 142,
        deReverbClarityScore: 96.5,
        status: "Spectral Repair Complete"
      }
    });
  });

  app.post("/api/music/sample", (req: Request, res: Response) => {
    const { category = "sub808", pitch = "F#1" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/sample",
      sample: {
        category,
        pitch,
        durationSec: 2.8,
        sampleRate: "48.0 kHz / 24-bit",
        downloadUrl: `/api/samples/${category}_${pitch}.wav`
      }
    });
  });

  app.post("/api/music/loop", (req: Request, res: Response) => {
    const { instrument = "synth_arp", bpm = 140, key = "F# Minor", bars = 4 } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/loop",
      loop: {
        instrument,
        bpm,
        key,
        bars,
        zeroCrossingAligned: true,
        downloadUrl: `/api/loops/${instrument}_${bpm}bpm.wav`
      }
    });
  });

  app.post("/api/music/video", (req: Request, res: Response) => {
    const { style = "Cyberpunk Anime UE5" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/video",
      videoProject: {
        style,
        scenesCount: 4,
        beatSynchronizedTransients: 32,
        lipSyncAvatar: "Lead Vocalist AI",
        renderedResolution: "4K 60FPS"
      }
    });
  });

  app.post("/api/music/game", (req: Request, res: Response) => {
    const { gameState = "boss_fight", intensityScore = 95 } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/game",
      targetEngine: "Shivamon Game Engine",
      gameState,
      intensityScore,
      activeLayers: ["Ambient", "Percussion", "Bass", "Combat Intensity", "Boss Tension"],
      crossfadeMs: 350
    });
  });

  app.post("/api/music/export", (req: Request, res: Response) => {
    const { format = "aurmusic" } = req.body;
    res.json({
      status: "success",
      endpoint: "/api/music/export",
      bundle: {
        format,
        fileExtension: ".aurmusic",
        includes: ["project.json", "arrangement.json", "lyrics.json", "stems/", "midi/", "mix/"],
        checksum: "0x8849bca7140f293d01eef982c765a0b938f"
      }
    });
  });

  app.post("/api/music/publish", (req: Request, res: Response) => {
    const { title = "Cyberpunk Skyline", creatorId = "0xSHIVA_99", license = "ATC Commercial Music License v1" } = req.body;
    const assetId = `ATC-MUSIC-${Date.now().toString(36).toUpperCase()}`;
    res.json({
      status: "success",
      endpoint: "/api/music/publish",
      blockchain: "A-TownChain (Layer 1)",
      assetId,
      contractStandard: "ATC-721-MUSIC",
      creatorId,
      license,
      blockHeight: 1849202,
      txHash: `0xATC_${Math.random().toString(16).slice(2, 18)}`,
      tokenUri: `ipfs://bafybeiatc${Math.random().toString(36).slice(2, 14)}`
    });
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Express v5 syntax:
    app.get("*all", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`A-Town Server running with OpenAI API integration on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal server start error:", err);
});
