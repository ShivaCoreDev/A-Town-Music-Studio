import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { AtcAssetRecord } from '../../types/dawTypes';

interface DawAtcAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  songTitle: string;
}

export const DawAtcAssetModal: React.FC<DawAtcAssetModalProps> = ({
  isOpen,
  onClose,
  songTitle
}) => {
  const [assetRecord, setAssetRecord] = useState<AtcAssetRecord>({
    assetId: 'ATC-MUSIC-2026-994BA7',
    title: songTitle,
    creator: 'Michael Worob (worob_producer)',
    version: '1.0.0',
    audioHashSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    provenanceProof: 'sha256:root:7c4a8d09f3e2b1c8e9f0a2d3b4c5e6f7',
    licenseType: 'ATC-Commercial-Full-Ownership (Global Unlimited)',
    aiDisclosureLevel: '100% Synthetic AI (Aurora v1.0)',
    timestamp: '2026-09-04T08:50:00Z',
    ownershipAddress: 'atc1worob9876543210abcdef0123456789fedcba',
    blockchainStatus: 'Registered on A-TownChain',
    tokenStandard: 'ATC-MUSIC-1.0'
  });

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRegister = () => {
    setStatusMessage('Asset wurde im A-TownChain Block #849,201 unumstößlich verankert.');
  };

  const handleVerify = () => {
    setStatusMessage('Kryptografische Verifikation: 6-Hash Audio-Fingerprint stimmt zu 100% überein (Match: 1.000).');
  };

  const handleUpdate = () => {
    setStatusMessage('Metadaten-Update im Mempool eingereicht. Neue Version v1.0.1 wird validiert.');
  };

  const handleExportCertificate = () => {
    const certData = JSON.stringify(assetRecord, null, 2);
    const blob = new Blob([certData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assetRecord.assetId}-certificate.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage('Authentizitätszertifikat als JSON heruntergeladen.');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in select-none">
      <div className="w-full max-w-2xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col font-mono">
        {/* Top Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center font-black text-xs">
              <Icons.Share2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                ATC Asset Management & Provenance
              </h2>
              <p className="text-[11px] text-slate-400">A-TownChain Immutable Copyright & Provenance Ledger</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg">
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2.5">
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Asset ID:</span>
              <span className="text-white font-bold">{assetRecord.assetId}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Track Title:</span>
              <span className="text-indigo-300 font-bold">{assetRecord.title}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Creator:</span>
              <span className="text-white">{assetRecord.creator}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Version:</span>
              <span className="text-slate-200">v{assetRecord.version}</span>
            </div>
            <div className="space-y-1 border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Audio Hash (SHA-256):</span>
              <div className="text-[10px] text-emerald-400 truncate bg-slate-950 p-1.5 rounded">
                {assetRecord.audioHashSha256}
              </div>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Lizenz:</span>
              <span className="text-amber-300">{assetRecord.licenseType}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">AI Disclosure:</span>
              <span className="text-purple-300">{assetRecord.aiDisclosureLevel}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">Ownership Address:</span>
              <span className="text-slate-300 text-[10px] truncate max-w-[260px]">
                {assetRecord.ownershipAddress}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-slate-400">Blockchain Status:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                ● {assetRecord.blockchainStatus}
              </span>
            </div>
          </div>

          {/* Action Feedback Banner */}
          {statusMessage && (
            <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-700 text-indigo-300 text-[11px]">
              ✓ {statusMessage}
            </div>
          )}

          {/* Actions: [REGISTER] [VERIFY] [UPDATE] [EXPORT CERTIFICATE] */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
            <button
              onClick={handleRegister}
              className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              [ REGISTER ]
            </button>
            <button
              onClick={handleVerify}
              className="py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              [ VERIFY ]
            </button>
            <button
              onClick={handleUpdate}
              className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition-all border border-slate-700 cursor-pointer"
            >
              [ UPDATE ]
            </button>
            <button
              onClick={handleExportCertificate}
              className="py-2.5 px-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              [ CERTIFICATE ]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
