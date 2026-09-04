/**
 * Aurora Generation Hash v1.0 & ATC Content Identity Standard (ATC-CIS)
 * Type Definitions for Generation-bound Content Hashing & Cryptographic Provenance
 */

export interface FileLevelHashes {
  audioHash: string;
  lyricsHash: string;
  midiHash: string;
  projectHash: string;
}

export interface GenerationRecord {
  generationId: string; // e.g. "AUR-GEN-01J8842"
  generationNumber: number; // e.g. 1842
  generationHash: string; // e.g. "sha3-256:8f72e3b1..."
  model: string; // e.g. "Aurora-Lyrics-v1.0" or "Aurora-SoundGen-v1.0"
  modelVersion: string; // e.g. "1.0.4"
  timestamp: string; // ISO 8601
  creatorWallet: string; // e.g. "ATC1worob9876543210abcdef0123456789fedcba"
  parentGenerationId?: string; // e.g. "AUR-GEN-01J8841" or undefined for Genesis
  prompt: string;
  parameters: Record<string, any>;
  outputSnippet: string;
  metadata: Record<string, any>;
  watermarkPayload?: string;
}

export interface ExportManifest {
  asset_id: string; // e.g. "ATC-MUSIC-8F92A1B7"
  generation_id: string; // e.g. "AUR-GEN-01J8842"
  generation_hash: string; // "sha3-256:8f72..."
  creator_wallet: string; // "ATC1..."
  export_id: string; // e.g. "AUR-EXP-01J991"
  timestamp: string;
  signature: string; // e.g. "ATC-SIG-ed25519-7c4a8d0..."
  version: string; // "1.0"
  model: string;
  parent_id?: string;
  license: string;
  file_hashes: FileLevelHashes;
  watermark: {
    enabled: boolean;
    frequency_band: string; // e.g. "19.5 kHz - 21.0 kHz (Inaudible Psychoacoustic)"
    watermark_hash: string;
  };
}

export interface AtcOnChainRecord {
  asset: string; // "ATC-MUSIC-8392"
  generation: string; // "AUR-GEN-1842"
  hash: string; // "8f72..."
  wallet: string; // "ATC1..."
  parent: string; // "AUR-GEN-1841"
  timestamp: number; // Unix epoch seconds, e.g. 1788523200
  signature: string;
  blockHeight: number;
  txHash: string;
  gasFeeAtc: string;
  validatorNode: string;
}

export interface ProvenanceNode {
  id: string; // generation_id
  label: string; // e.g. "Genesis Idea", "Remix A", "Radio Edit"
  generationHash: string;
  timestamp: string;
  model: string;
  parent?: string;
  children: string[];
  isExported: boolean;
  signature?: string;
  assetId?: string;
}

export interface VerificationResult {
  isVerified: boolean;
  status: 'VERIFIED' | 'MISMATCH' | 'NOT_FOUND' | 'INVALID_SIGNATURE';
  assetId?: string;
  generationId?: string;
  hashMatch: boolean;
  walletVerified: boolean;
  signatureValid: boolean;
  timestampVerified: boolean;
  provenanceVerified: boolean;
  watermarkDetected?: boolean;
  watermarkPayload?: string;
  computedHash: string;
  expectedHash?: string;
  verifiedAt: string;
  message: string;
}

export interface GenerationCertificate {
  certificateId: string;
  generationId: string;
  assetId: string;
  contentHash: string;
  creatorWallet: string;
  model: string;
  parentGenerationId: string;
  createdAt: string;
  signature: string;
  status: 'VALID' | 'REVOKED' | 'SUPERSEDED';
  license: string;
}
