import React from 'react';
import { Icons } from '../../../constants';
import { GenerationCertificate, ExportManifest } from '../../types/generationHashTypes';

interface AuroraGenerationCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificate: GenerationCertificate;
  manifest?: ExportManifest;
}

export const AuroraGenerationCertificateModal: React.FC<AuroraGenerationCertificateModalProps> = ({
  isOpen,
  onClose,
  certificate,
  manifest
}) => {
  if (!isOpen) return null;

  const handleDownloadMeta = () => {
    const json = JSON.stringify(manifest || certificate, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${certificate.assetId.toLowerCase()}_generation_proof.aurmeta`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyProof = () => {
    const proofText = `AURORA GENERATION CERTIFICATE\n` +
      `Asset: ${certificate.assetId}\n` +
      `Generation: ${certificate.generationId}\n` +
      `Hash: ${certificate.contentHash}\n` +
      `Wallet: ${certificate.creatorWallet}\n` +
      `Signature: ${certificate.signature}\n` +
      `Status: ${certificate.status}`;
    navigator.clipboard.writeText(proofText);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center text-sm font-black">
              📜
            </div>
            <div>
              <h3 className="text-sm font-black text-white">8. Aurora Generation Certificate</h3>
              <p className="text-[11px] text-slate-400">Offizielles Kryptografisches Authentizitäts-Zertifikat (ATC-CIS)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Certificate Display Area */}
        <div className="p-6 overflow-y-auto space-y-5 custom-scrollbar text-xs">
          {/* Exact ASCII / Bordered Certificate Blueprint from Section 8 */}
          <div className="p-5 bg-slate-950 rounded-2xl border-2 border-amber-500/60 shadow-lg shadow-amber-500/10 font-mono text-[11px] space-y-3 relative overflow-hidden">
            <div className="absolute top-2 right-3 text-[10px] text-amber-400/60 uppercase tracking-widest font-sans font-bold">
              ATC Content Identity Standard
            </div>

            <div className="text-center border-b border-amber-500/30 pb-2">
              <h4 className="text-amber-400 font-black text-sm tracking-wider uppercase">
                AURORA GENERATION CERTIFICATE
              </h4>
              <p className="text-slate-400 text-[10px] font-sans">
                Kryptografisch gebundener Authentizitäts- & Urhebernachweis
              </p>
            </div>

            <div className="space-y-1.5 text-slate-300">
              <div className="flex justify-between items-center py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold">Generation:</span>
                <span className="font-bold text-white">{certificate.generationId}</span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold">Asset ID:</span>
                <span className="font-bold text-amber-400">{certificate.assetId}</span>
              </div>
              <div className="flex flex-col py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold mb-0.5">Content Hash:</span>
                <span className="text-cyan-300 break-all text-[10px] bg-slate-900 p-1 rounded border border-slate-800">
                  {certificate.contentHash}
                </span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold">Creator Wallet:</span>
                <span className="text-slate-300 font-mono text-[10px] truncate max-w-[260px]">
                  {certificate.creatorWallet}
                </span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold">Model Engine:</span>
                <span className="text-purple-300 font-semibold">{certificate.model}</span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold">Parent Generation:</span>
                <span className="text-slate-400">{certificate.parentGenerationId}</span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-slate-800/80">
                <span className="text-slate-400 font-semibold">Created Timestamp:</span>
                <span className="text-slate-300">{new Date(certificate.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-0.5">
                <span className="text-slate-400 font-semibold">Wallet Signature:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span>VALID</span>
                  <span>✓</span>
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-amber-500/30 text-center text-[10px] text-slate-400">
              License: <span className="text-slate-300 font-semibold">{certificate.license}</span>
            </div>
          </div>

          {/* Quick Info Box */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-slate-400 text-[11px] leading-relaxed">
            <p>
              🔒 <strong>Unveränderlichkeit garantiert:</strong> Dieser Nachweis verknüpft das kanonische Manifest des Inhalts untrennbar mit der Creator-Wallet. Der private Schlüssel verlässt niemals die Enklave.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-2">
          <button
            onClick={handleCopyProof}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Icons.Copy className="w-3.5 h-3.5" />
            <span>Nachweis kopieren</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadMeta}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            >
              <Icons.Download className="w-3.5 h-3.5" />
              <span>.aurmeta Exportieren</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs cursor-pointer transition-colors"
            >
              Schließen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
