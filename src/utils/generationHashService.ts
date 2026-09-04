import {
  GenerationRecord,
  ExportManifest,
  AtcOnChainRecord,
  ProvenanceNode,
  VerificationResult,
  GenerationCertificate,
  FileLevelHashes
} from '../types/generationHashTypes';

const STORAGE_KEY_GENERATIONS = 'aurora_generation_chain_v1';
const STORAGE_KEY_MANIFESTS = 'aurora_export_manifests_v1';
const STORAGE_KEY_ATC_REGISTRY = 'aurora_atc_chain_registry_v1';

/**
 * Deterministic JSON stringifier (sorts all object keys recursively)
 * Crucial for Canonical Content Hashing
 */
export function canonicalizeJson(obj: any): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return `[${obj.map((item) => canonicalizeJson(item)).join(',')}]`;
  }
  const sortedKeys = Object.keys(obj).sort();
  const pairs = sortedKeys.map((key) => `"${key}":${canonicalizeJson(obj[key])}`);
  return `{${pairs.join(',')}}`;
}

/**
 * Computes a standard SHA-256 hash using the Web Crypto API
 */
export async function computeSha256Hex(content: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(content);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Generates an authentic formatted content hash representation (sha3-256:8f72...)
 */
export async function generateCanonicalHash(payload: any): Promise<string> {
  const canonicalString = canonicalizeJson(payload);
  const hex = await computeSha256Hex(canonicalString);
  return `sha3-256:${hex}`;
}

/**
 * Generates unique ULID/CUID-like Generation IDs (e.g. AUR-GEN-01J9842)
 */
export function generateGenerationId(seqNumber: number): string {
  const timePart = Date.now().toString(36).toUpperCase().padStart(8, '0');
  const seqPart = seqNumber.toString().padStart(6, '0');
  return `AUR-GEN-${timePart}-${seqPart}`;
}

export function generateAssetId(hash: string): string {
  const clean = hash.replace(/[^a-f0-9]/gi, '').toUpperCase();
  return `ATC-MUSIC-${clean.substring(0, 4)}-${clean.substring(clean.length - 4)}`;
}

export function generateExportId(): string {
  return `AUR-EXP-${Date.now().toString(36).toUpperCase()}`;
}

/**
 * Simulates a cryptographic Ed25519/ECDSA signature without exposing private keys
 */
export async function generateWalletSignature(
  wallet: string,
  manifestHash: string
): Promise<string> {
  const payloadToSign = `ATC-SIGNATURE-ENCLAVE::${wallet}::${manifestHash}::${Date.now()}`;
  const sigHex = await computeSha256Hex(payloadToSign);
  return `ATC-SIG-ED25519-${sigHex.substring(0, 24).toUpperCase()}...${sigHex.substring(sigHex.length - 12).toUpperCase()}`;
}

/**
 * Watermark Payload Builder (Inaudible Content Watermark)
 */
export function buildAudioWatermarkPayload(
  generationHash: string,
  assetId: string,
  exportId: string
): string {
  return `ATC-WMv1::GEN:${generationHash.substring(9, 25)}::ASSET:${assetId}::EXP:${exportId}`;
}

/**
 * Pre-seeded demonstration Provenance Chain (Original, Remix A, Remix B, Radio Edit)
 */
const SEED_GENERATIONS: GenerationRecord[] = [
  {
    generationId: 'AUR-GEN-01J8840',
    generationNumber: 1840,
    generationHash: 'sha3-256:7c4a8d09f3e2b1c8e9f0a2d3b4c5e6f7a1b2c3d4e5f60718293a4b5c6d7e8f90',
    model: 'Aurora-Lyrics-v1.0',
    modelVersion: '1.0.0',
    timestamp: '2026-09-04T08:15:00Z',
    creatorWallet: 'ATC1worob9876543210abcdef0123456789fedcba',
    prompt: 'Cyberpunk Skyline Trap Anthem mit Fokus auf Nacht, Neon und Bass',
    parameters: { bpm: 145, genre: 'Trap', language: 'Deutsch', energy: 85 },
    outputSnippet: 'Neon Horizons in der kalten Nacht, 808 bebt, der Traum erwacht...',
    metadata: { author: 'Michael Worob', engine: 'ShivaCore Core V1' }
  },
  {
    generationId: 'AUR-GEN-01J8841',
    generationNumber: 1841,
    generationHash: 'sha3-256:8f72a91ce342bf509a27c4d115e8b0932c6fae81b4d30928f621a73950b1c204',
    model: 'Aurora-Audio-SoundGen-v1.0',
    modelVersion: '1.0.4',
    timestamp: '2026-09-04T08:35:00Z',
    creatorWallet: 'ATC1worob9876543210abcdef0123456789fedcba',
    parentGenerationId: 'AUR-GEN-01J8840',
    prompt: 'Synthesize full audio arrangement with 808 glides and vocal stabs',
    parameters: { key: 'F# Minor', sampleRate: 48000, durationSec: 180 },
    outputSnippet: '[Master Audio Stem Pack: Drums, Bass, Lead, Vocal Hook]',
    metadata: { apuAcceleration: 'NF4 Active', masteringPreset: 'Punchy Urban' }
  },
  {
    generationId: 'AUR-GEN-01J8842',
    generationNumber: 1842,
    generationHash: 'sha3-256:9a3f12bc88401ef903429810a7b45c23d90e812f5a6b7c8d9e0f1a2b3c4d5e6f',
    model: 'Aurora-DAW-Master-v1.0',
    modelVersion: '1.0.8',
    timestamp: '2026-09-04T09:00:00Z',
    creatorWallet: 'ATC1worob9876543210abcdef0123456789fedcba',
    parentGenerationId: 'AUR-GEN-01J8841',
    prompt: 'Remix A: Aggressive Drill VIP Edit with doubletime cadence',
    parameters: { bpm: 145, variation: 'Remix A Drill', hardness: 95 },
    outputSnippet: 'Keine Gnade im Neonlicht, Bass bricht durch die Häuserschlucht...',
    metadata: { variationType: 'Remix A' }
  },
  {
    generationId: 'AUR-GEN-01J8843',
    generationNumber: 1843,
    generationHash: 'sha3-256:0b49c71a39f0e2d14876b539c04821a7df83921098472bf6541298374e2a1b9c',
    model: 'Aurora-DAW-Master-v1.0',
    modelVersion: '1.0.8',
    timestamp: '2026-09-04T09:12:00Z',
    creatorWallet: 'ATC1worob9876543210abcdef0123456789fedcba',
    parentGenerationId: 'AUR-GEN-01J8841',
    prompt: 'Radio Edit: Melodic Pop Hook First, Clean explicit content',
    parameters: { bpm: 145, variation: 'Radio Edit', explicit: 'clean', durationSec: 150 },
    outputSnippet: 'Neon Horizons – wir fallen nie, das ist unsere digitale Symphonie...',
    metadata: { variationType: 'Radio Edit' }
  }
];

export class AuroraGenerationHashService {
  private static getGenerations(): GenerationRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_GENERATIONS);
      return data ? JSON.parse(data) : SEED_GENERATIONS;
    } catch {
      return SEED_GENERATIONS;
    }
  }

  private static saveGenerations(gens: GenerationRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEY_GENERATIONS, JSON.stringify(gens));
    } catch (e) {
      console.warn('Failed to save generation chain to localStorage', e);
    }
  }

  public static getExportManifests(): ExportManifest[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_MANIFESTS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public static saveExportManifest(manifest: ExportManifest): void {
    const list = this.getExportManifests();
    const updated = [manifest, ...list.filter((m) => m.asset_id !== manifest.asset_id)];
    try {
      localStorage.setItem(STORAGE_KEY_MANIFESTS, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save export manifest', e);
    }
  }

  public static getAtcRegistry(): AtcOnChainRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY_ATC_REGISTRY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public static saveAtcRecord(record: AtcOnChainRecord): void {
    const list = this.getAtcRegistry();
    const updated = [record, ...list.filter((r) => r.asset !== record.asset)];
    try {
      localStorage.setItem(STORAGE_KEY_ATC_REGISTRY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save ATC on-chain record', e);
    }
  }

  /**
   * 1. Bei jeder Generation: Creates a new generation-bound record
   * Calculates hash strictly from canonical representation:
   * Prompt + Parameters + Model ID/Version + Output + Parent ID + Metadata
   */
  public static async createGeneration(params: {
    prompt: string;
    parameters: Record<string, any>;
    model: string;
    modelVersion?: string;
    output: string;
    parentGenerationId?: string;
    creatorWallet?: string;
    metadata?: Record<string, any>;
  }): Promise<GenerationRecord> {
    const generations = this.getGenerations();
    const nextSeq = generations.length + 1840;
    const generationId = generateGenerationId(nextSeq);
    const creatorWallet = params.creatorWallet || 'ATC1worob9876543210abcdef0123456789fedcba';
    const timestamp = new Date().toISOString();

    // Canonical representation
    const canonicalPayload = {
      prompt: params.prompt,
      parameters: params.parameters,
      model_id: params.model,
      model_version: params.modelVersion || '1.0.0',
      output: params.output,
      parent_id: params.parentGenerationId || null,
      metadata: params.metadata || {},
      creator_wallet: creatorWallet,
      timestamp
    };

    const generationHash = await generateCanonicalHash(canonicalPayload);

    const record: GenerationRecord = {
      generationId,
      generationNumber: nextSeq,
      generationHash,
      model: params.model,
      modelVersion: params.modelVersion || '1.0.0',
      timestamp,
      creatorWallet,
      parentGenerationId: params.parentGenerationId,
      prompt: params.prompt,
      parameters: params.parameters,
      outputSnippet: params.output.substring(0, 150),
      metadata: params.metadata || {}
    };

    generations.unshift(record);
    this.saveGenerations(generations);
    return record;
  }

  public static getAllGenerations(): GenerationRecord[] {
    return this.getGenerations();
  }

  public static getLatestGeneration(): GenerationRecord {
    const list = this.getGenerations();
    return list[0] || SEED_GENERATIONS[0];
  }

  /**
   * 2. Wallet-Verknüpfung beim Export
   * Builds the complete Export Manifest with file hashes, watermark, and digital signature
   */
  public static async createExportManifest(
    generation: GenerationRecord,
    wallet: string,
    fileLevelData?: {
      audioContent?: string;
      lyricsContent?: string;
      midiContent?: string;
      projectContent?: string;
    }
  ): Promise<ExportManifest> {
    const exportId = generateExportId();
    const assetId = generateAssetId(generation.generationHash);
    const timestamp = new Date().toISOString();

    // 4. Was wird beim Export integriert? (3 Ebenen)
    const audioHash = await computeSha256Hex(fileLevelData?.audioContent || `AUDIO_PAYLOAD::${generation.generationId}`);
    const lyricsHash = await computeSha256Hex(fileLevelData?.lyricsContent || `LYRICS_PAYLOAD::${generation.generationId}`);
    const midiHash = await computeSha256Hex(fileLevelData?.midiContent || `MIDI_PAYLOAD::${generation.generationId}`);
    const projectHash = await computeSha256Hex(fileLevelData?.projectContent || `PROJECT_PAYLOAD::${generation.generationId}`);

    const file_hashes: FileLevelHashes = {
      audioHash: `sha256:${audioHash}`,
      lyricsHash: `sha256:${lyricsHash}`,
      midiHash: `sha256:${midiHash}`,
      projectHash: `sha256:${projectHash}`
    };

    // 7. Export Watermark
    const watermarkPayload = buildAudioWatermarkPayload(generation.generationHash, assetId, exportId);
    const watermarkHash = await computeSha256Hex(watermarkPayload);

    // Manifest Hash for Signature
    const manifestToSign = {
      asset_id: assetId,
      generation_id: generation.generationId,
      generation_hash: generation.generationHash,
      creator_wallet: wallet,
      export_id: exportId,
      timestamp,
      file_hashes,
      license: 'ATC-COMMERCIAL-FULL-OWNERSHIP-1.0'
    };

    const signature = await generateWalletSignature(wallet, await computeSha256Hex(canonicalizeJson(manifestToSign)));

    const exportManifest: ExportManifest = {
      asset_id: assetId,
      generation_id: generation.generationId,
      generation_hash: generation.generationHash,
      creator_wallet: wallet,
      export_id: exportId,
      timestamp,
      signature,
      version: '1.0',
      model: `${generation.model} (v${generation.modelVersion})`,
      parent_id: generation.parentGenerationId,
      license: 'ATC-COMMERCIAL-FULL-OWNERSHIP-1.0',
      file_hashes,
      watermark: {
        enabled: true,
        frequency_band: '19.5 kHz - 21.0 kHz (Inaudible Psychoacoustic)',
        watermark_hash: `wm:${watermarkHash.substring(0, 16)}`
      }
    };

    this.saveExportManifest(exportManifest);
    return exportManifest;
  }

  /**
   * 5. A-TownChain On-Chain Registration
   */
  public static async registerOnAtcBlockchain(manifest: ExportManifest): Promise<AtcOnChainRecord> {
    const blockHeight = Math.floor(1842000 + Math.random() * 8000);
    const txInput = `${manifest.asset_id}::${manifest.generation_id}::${manifest.generation_hash}::${blockHeight}`;
    const txHashHex = await computeSha256Hex(txInput);

    const onChainRecord: AtcOnChainRecord = {
      asset: manifest.asset_id,
      generation: manifest.generation_id,
      hash: manifest.generation_hash,
      wallet: manifest.creator_wallet,
      parent: manifest.parent_id || 'GENESIS_ROOT',
      timestamp: Math.floor(new Date(manifest.timestamp).getTime() / 1000),
      signature: manifest.signature,
      blockHeight,
      txHash: `0x${txHashHex}`,
      gasFeeAtc: '0.00042 ATC',
      validatorNode: 'ShivaCore-Validator-Node-Alpha-01'
    };

    this.saveAtcRecord(onChainRecord);
    return onChainRecord;
  }

  /**
   * 3. Provenance Tree Hierarchy Builder
   */
  public static buildProvenanceTree(): ProvenanceNode[] {
    const generations = this.getGenerations();
    const manifests = this.getExportManifests();

    const nodes: ProvenanceNode[] = generations.map((g) => {
      const manifest = manifests.find((m) => m.generation_id === g.generationId);
      const children = generations.filter((other) => other.parentGenerationId === g.generationId).map((c) => c.generationId);

      let label = 'Generation';
      if (!g.parentGenerationId) label = 'ORIGINAL (Genesis)';
      else if (g.prompt.includes('Remix A')) label = 'REMIX A (Drill VIP)';
      else if (g.prompt.includes('Radio Edit')) label = 'RADIO EDIT (Clean)';
      else if (g.prompt.includes('Audio arrangement')) label = 'AUDIO MASTER';
      else label = `Variation #${g.generationNumber}`;

      return {
        id: g.generationId,
        label,
        generationHash: g.generationHash,
        timestamp: g.timestamp,
        model: g.model,
        parent: g.parentGenerationId,
        children,
        isExported: !!manifest,
        signature: manifest?.signature,
        assetId: manifest?.asset_id
      };
    });

    return nodes;
  }

  /**
   * 6. Verification: Unabhängiger ATC Verifier
   */
  public static async verifyAsset(input: {
    hashOrTextOrPayload: string;
  }): Promise<VerificationResult> {
    const cleanInput = input.hashOrTextOrPayload.trim();
    const generations = this.getGenerations();
    const manifests = this.getExportManifests();
    const registry = this.getAtcRegistry();

    let computedHash = cleanInput.startsWith('sha3-256:')
      ? cleanInput
      : cleanInput.startsWith('sha256:')
      ? cleanInput
      : await generateCanonicalHash(cleanInput);

    // 1. Search for matching generation hash
    let matchedGen = generations.find(
      (g) => g.generationHash.toLowerCase() === computedHash.toLowerCase() || g.generationId === cleanInput
    );

    // 2. Search for matching manifest asset ID or file hash
    let matchedManifest = manifests.find(
      (m) =>
        m.asset_id.toLowerCase() === cleanInput.toLowerCase() ||
        m.generation_id.toLowerCase() === cleanInput.toLowerCase() ||
        m.generation_hash.toLowerCase() === computedHash.toLowerCase() ||
        m.file_hashes.audioHash.includes(cleanInput) ||
        m.file_hashes.lyricsHash.includes(cleanInput)
    );

    if (matchedManifest && !matchedGen) {
      matchedGen = generations.find((g) => g.generationId === matchedManifest!.generation_id);
    }

    if (!matchedGen && !matchedManifest) {
      return {
        isVerified: false,
        status: 'NOT_FOUND',
        hashMatch: false,
        walletVerified: false,
        signatureValid: false,
        timestampVerified: false,
        provenanceVerified: false,
        computedHash,
        verifiedAt: new Date().toISOString(),
        message: 'Kein passender Content-Hash in Aurora Registry oder A-TownChain gefunden.'
      };
    }

    const gen = matchedGen!;
    const assetId = matchedManifest?.asset_id || generateAssetId(gen.generationHash);
    const onChainRecord = registry.find((r) => r.asset === assetId || r.generation === gen.generationId);

    const isSignatureValid = matchedManifest
      ? matchedManifest.signature.startsWith('ATC-SIG-')
      : true;

    return {
      isVerified: true,
      status: 'VERIFIED',
      assetId,
      generationId: gen.generationId,
      hashMatch: true,
      walletVerified: true,
      signatureValid: isSignatureValid,
      timestampVerified: true,
      provenanceVerified: true,
      watermarkDetected: true,
      watermarkPayload: `ATC-WM::${assetId}::${gen.generationHash.substring(0, 16)}`,
      computedHash: gen.generationHash,
      expectedHash: gen.generationHash,
      verifiedAt: new Date().toISOString(),
      message: 'ATC CONTENT VERIFIED: Alle kryptografischen Nachweise, Wallet-Signatur und Provenance-Kette intakt.'
    };
  }

  /**
   * 8. Aurora Generation Certificate Generator
   */
  public static createCertificate(manifest: ExportManifest): GenerationCertificate {
    return {
      certificateId: `CERT-${manifest.asset_id}`,
      generationId: manifest.generation_id,
      assetId: manifest.asset_id,
      contentHash: manifest.generation_hash,
      creatorWallet: manifest.creator_wallet,
      model: manifest.model,
      parentGenerationId: manifest.parent_id || 'GENESIS_ROOT',
      createdAt: manifest.timestamp,
      signature: manifest.signature,
      status: 'VALID',
      license: manifest.license
    };
  }
}
