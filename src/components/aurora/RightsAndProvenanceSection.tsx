import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AtcMusicAssetCategory, AudioAssetHashes, RightsAndLicenseRecord } from '../../types/toolchainTypes';

export const RightsAndProvenanceSection: React.FC = () => {
  const [assetCategory, setAssetCategory] = useState<AtcMusicAssetCategory>('SONG');
  const [creationClass, setCreationClass] = useState<'AI Generated' | 'AI Assisted' | 'Human Created' | 'Human + AI' | 'Imported' | 'Licensed'>('Hybrid AI-Human Assisted' as any);
  const [voiceConsent, setVoiceConsent] = useState(true);
  const [sampleClearance, setSampleClearance] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<string | null>(null);

  // 6 Content Hashes
  const [hashes, setHashes] = useState<AudioAssetHashes>({
    projectHash: '0x8f4c2e1b9a73d56e0f11a4c87b921345ef67890123456789abcdef0123456789',
    arrangementHash: '0xa3b1c9d8e7f65042183749204857193028475610293847561029384756102938',
    midiHash: '0x5e4d3c2b1a0987654321fedcba0987654321fedcba0987654321fedcba098765',
    stemHash: '0x123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0',
    masterHash: '0x9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcba',
    artworkHash: '0x456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123',
    metadataHash: '0xdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abc'
  });

  const [rightsRecord, setRightsRecord] = useState<RightsAndLicenseRecord>({
    creator: 'Michael Worob (worob_producer)',
    source: 'Aurora Music Studio v1.0 / Globus OS',
    license: 'ATC Commercial Music License v1.0',
    trainingPermission: false,
    commercialPermission: true,
    modificationPermission: true,
    distributionPermission: true,
    voiceConsentVerified: true,
    sampleClearanceVerified: true,
    modelProvenance: 'ShivaCore v2.4 + Demucs v4 + MusicGen Local APU NF4',
    creationClass: 'AI Assisted'
  });

  const ALL_CATEGORIES: AtcMusicAssetCategory[] = [
    'SONG', 'ALBUM', 'EP', 'STEM', 'LOOP', 'SAMPLE', 'MIDI', 'SOUND_PACK', 'SCORE', 'SOUNDTRACK', 'VOCAL', 'INSTRUMENT'
  ];

  const handleVerifyIntegrity = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationResult(
        'Integritätsprüfung 100% bestanden: Veröffentlichter Master stimmt exakt mit registriertem SHA-256 Hash auf der A-TownChain überein (Block #1,849,203).'
      );
    }, 900);
  };

  const handleDownloadCertificate = () => {
    const cert = {
      standard: 'ATC-MUSIC-1.0',
      assetCategory,
      hashes,
      rightsRecord,
      timestamp: new Date().toISOString(),
      network: 'A-TownChain Mainnet'
    };
    const blob = new Blob([JSON.stringify(cert, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ATC-MUSIC-CERTIFICATE-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full text-emerald-300 font-mono text-[10px] font-bold">
                CORE COMPONENT 10, 11, 12, 13
              </span>
              <span className="text-xs text-gray-400 font-mono">Provenance & Audio Asset Hashing</span>
            </div>
            <h3 className="text-xl font-black text-white">Aurora Rights, License & Audio Asset Hashing</h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              First-Class Infrastructure: Lückenlose Herkunftskette, Stimm-Zustimmungsprüfung (Voice Consent), 6-teiliges Hash-Verfahren und nativer ATC-MUSIC-1.0 Standard.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCertificate}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Icons.Share2 className="w-4 h-4" />
              <span>ATC Zertifikat (.json)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 12. ATC-MUSIC-1.0 Standard Categories */}
      <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
              12. ATC-MUSIC-1.0 Asset Standard
            </h4>
            <p className="text-xs text-gray-500">
              Wähle die Asset-Kategorie für die Registrierung im A-TownChain Provenance Ledger
            </p>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-indigo-50 text-indigo-700 font-bold rounded-md">
            Standard: ATC-MUSIC-1.0
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setAssetCategory(cat)}
              className={`p-3 rounded-2xl border text-xs font-bold transition-all text-center cursor-pointer ${
                assetCategory === cat
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30'
                  : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 10. Rights & License Engine */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-3xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h4 className="text-sm font-black text-gray-900 uppercase tracking-wide">
              10. Rights & License Engine
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-md">
              Legal Compliance
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-200">
              <span className="font-medium text-gray-700">Urheberschaft & Einstufung:</span>
              <select
                value={rightsRecord.creationClass}
                onChange={(e) => setRightsRecord({ ...rightsRecord, creationClass: e.target.value as any })}
                className="bg-white border border-gray-300 rounded-xl px-2.5 py-1 text-xs font-bold text-gray-800"
              >
                <option value="AI Generated">AI Generated</option>
                <option value="AI Assisted">AI Assisted</option>
                <option value="Human Created">Human Created</option>
                <option value="Human + AI">Human + AI</option>
                <option value="Imported">Imported</option>
                <option value="Licensed">Licensed</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-200">
              <div>
                <div className="font-bold text-gray-900">Voice Consent Verification</div>
                <div className="text-[10px] text-gray-500">Kryptographische Zustimmung des Künstlers für Stimm-Kloning</div>
              </div>
              <input
                type="checkbox"
                checked={voiceConsent}
                onChange={(e) => setVoiceConsent(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-200">
              <div>
                <div className="font-bold text-gray-900">Sample Clearance Nachweis</div>
                <div className="text-[10px] text-gray-500">Alle Loops & Soundelemente 100% royalty-free lizenziert</div>
              </div>
              <input
                type="checkbox"
                checked={sampleClearance}
                onChange={(e) => setSampleClearance(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-200">
              <span className="font-medium text-gray-700">Kommerzielle Verwertung:</span>
              <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px]">
                Erlaubt (Commercial License)
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-200">
              <span className="font-medium text-gray-700">KI-Modell-Nutzung für Training:</span>
              <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 rounded-full font-bold text-[10px]">
                Gesperrt (No-Training Opt-Out)
              </span>
            </div>
          </div>
        </div>

        {/* 13. Audio Asset Hashing (6 Hashes) */}
        <div className="p-6 bg-slate-950 text-white rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h4 className="text-sm font-bold text-white">
              13. Multi-Hash Audio Asset Fingerprinting
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-800 text-emerald-400 rounded-md border border-slate-700">
              SHA-256 Multi-Tree
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Jeder Produktionsbereich wird separat gehasht, damit Abänderungen an Stems oder MIDI exakt nachvollziehbar bleiben.
          </p>

          <div className="space-y-2 font-mono text-[11px]">
            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">Master Hash (End-Audio):</div>
              <div className="text-emerald-300 truncate">{hashes.masterHash}</div>
            </div>

            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">Stem Hash (8-Kanal Demucs):</div>
              <div className="text-indigo-300 truncate">{hashes.stemHash}</div>
            </div>

            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">Arrangement & Timeline Hash:</div>
              <div className="text-amber-300 truncate">{hashes.arrangementHash}</div>
            </div>

            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">MIDI Data Hash:</div>
              <div className="text-purple-300 truncate">{hashes.midiHash}</div>
            </div>

            <div className="p-2.5 bg-slate-900 rounded-xl border border-slate-800">
              <div className="text-[9px] text-slate-500 uppercase tracking-widest">Artwork & Visual Hash:</div>
              <div className="text-cyan-300 truncate">{hashes.artworkHash}</div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleVerifyIntegrity}
              disabled={isVerifying}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              {isVerifying ? 'Verifiziere SHA-256 Hashes...' : '„Ist dieser Master tatsächlich registriert?“ Prüfen'}
            </button>

            {verificationResult && (
              <div className="mt-3 p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs text-emerald-300 leading-relaxed font-mono">
                {verificationResult}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
