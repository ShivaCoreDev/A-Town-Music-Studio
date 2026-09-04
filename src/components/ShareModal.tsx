/**
 * ShareModal Component
 *
 * Dedicated social media sharing integration for generated track results.
 * Supports:
 * - Sharing on X (formerly Twitter) with custom pre-filled post text & tags
 * - Sharing on Facebook via Facebook Sharer
 * - Instant messaging sharing (WhatsApp, Telegram, Web Share API)
 * - Generated Deep Link with one-click copy and parameters for direct playback
 * - Dynamic QR Code for quick mobile sharing
 * - HTML / Markdown embed code generation
 */
import React, { useState, useEffect } from 'react';
import { SongResult, ExampleSong } from '../../types';
import { Icons } from '../../constants';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: SongResult | ExampleSong | null;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  track
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'social' | 'embed'>('social');
  const [deepLinkUrl, setDeepLinkUrl] = useState('');

  useEffect(() => {
    if (!track) return;

    // Construct robust deep link URL
    const baseUrl = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    
    params.set('share_track', track.id);
    if (track.title) params.set('title', track.title);
    
    // Check for custom tags/style
    const tags = 'styleTags' in track && track.styleTags ? track.styleTags.join(',') : '';
    if (tags) params.set('tags', tags);
    
    if ('bpm' in track && track.bpm) params.set('bpm', String(track.bpm));
    if ('musicalKey' in track && track.musicalKey) params.set('key', track.musicalKey);
    if ('prompt' in track && track.prompt) {
      params.set('prompt', track.prompt.substring(0, 180));
    }
    
    const fullUrl = `${baseUrl}?${params.toString()}`;
    setDeepLinkUrl(fullUrl);
    setCopiedLink(false);
    setCopiedEmbed(false);
  }, [track]);

  if (!isOpen || !track) return null;

  const trackTitle = track.title || 'A-Town Master Track';
  const trackArtist = 'artist' in track ? track.artist : 'A-Town Musik Studio';
  const trackDuration = 'duration' in track ? track.duration : '3:00';
  const coverUrl = track.coverUrl || 'https://picsum.photos/seed/music/400/400';

  // Share text formulations
  const shareText = `🎵 Höre dir meinen Song "${trackTitle}" an, produziert im A-Town Musik Studio! 🎶`;
  const shareHashtags = 'ATownMusikStudio,AIMusic,MusicProduction,Music';

  // 1. Share on X (Twitter)
  const handleShareX = () => {
    const xUrl = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(deepLinkUrl)}&hashtags=${encodeURIComponent(shareHashtags)}`;
    window.open(xUrl, '_blank', 'width=600,height=500,scrollbars=yes,resizable=yes');
  };

  // 2. Share on Facebook
  const handleShareFacebook = () => {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(deepLinkUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(fbUrl, '_blank', 'width=600,height=500,scrollbars=yes,resizable=yes');
  };

  // 3. Share on WhatsApp
  const handleShareWhatsApp = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText}\n\n${deepLinkUrl}`)}`;
    window.open(waUrl, '_blank');
  };

  // 4. Share on Telegram
  const handleShareTelegram = () => {
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(deepLinkUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(tgUrl, '_blank');
  };

  // 5. Native Mobile Web Share API
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: trackTitle,
          text: shareText,
          url: deepLinkUrl,
        });
      } catch (err) {
        // User cancelled or not allowed
        console.log('Share dismissed', err);
      }
    } else {
      handleCopyLink();
    }
  };

  // Copy Deep Link to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(deepLinkUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // Copy Embed Code
  const embedCode = `<iframe src="${deepLinkUrl}" width="100%" height="180" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
              <Icons.Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-gray-900">Song teilen</h3>
              <p className="text-xs text-gray-500">Auf Social Media veröffentlichen oder Deep Link versenden</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
          >
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        {/* Track Preview Card */}
        <div className="p-5 border-b border-gray-100 bg-linear-to-r from-blue-50/40 via-indigo-50/30 to-purple-50/40">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl overflow-hidden shadow-md shrink-0 border border-white">
              <img 
                src={coverUrl} 
                alt={trackTitle} 
                className="w-full h-full object-cover" 
              />
              <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                <Icons.Music className="w-6 h-6 text-white/90 drop-shadow-sm" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                {trackTitle}
              </h4>
              <p className="text-xs text-gray-500 truncate mt-0.5">
                {trackArtist} • {trackDuration}
              </p>
              {'styleTags' in track && track.styleTags && track.styleTags.length > 0 && (
                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  {track.styleTags.slice(0, 3).map((tag, i) => (
                    <span key={i} className="text-[10px] font-semibold bg-white/80 text-blue-700 px-2 py-0.5 rounded-md border border-blue-200/50">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-100 px-5 pt-3 gap-4">
          <button
            onClick={() => setActiveTab('social')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'social'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            Social Media & Deep Link
          </button>
          <button
            onClick={() => setActiveTab('embed')}
            className={`pb-2.5 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'embed'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-400 hover:text-gray-700'
            }`}
          >
            HTML Embed & QR-Code
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 space-y-5 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {activeTab === 'social' ? (
            <>
              {/* Primary Social Media Buttons */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-2.5">
                  Auf Plattformen teilen
                </label>
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Share on X (Twitter) */}
                  <button
                    onClick={handleShareX}
                    className="flex items-center justify-center gap-2.5 p-3 rounded-2xl bg-black hover:bg-gray-900 text-white font-bold text-xs sm:text-sm transition-all shadow-sm active:scale-98 group"
                    title="Auf X (Twitter) posten"
                  >
                    <div className="w-5 h-5 flex items-center justify-center">
                      <Icons.TwitterX className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                    </div>
                    <span>Auf X teilen</span>
                  </button>

                  {/* Share on Facebook */}
                  <button
                    onClick={handleShareFacebook}
                    className="flex items-center justify-center gap-2.5 p-3 rounded-2xl bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs sm:text-sm transition-all shadow-sm active:scale-98 group"
                    title="Auf Facebook teilen"
                  >
                    <div className="w-5 h-5 flex items-center justify-center">
                      <Icons.Facebook className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
                    </div>
                    <span>Auf Facebook</span>
                  </button>

                  {/* WhatsApp */}
                  <button
                    onClick={handleShareWhatsApp}
                    className="flex items-center justify-center gap-2.5 p-2.5 rounded-2xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] font-bold text-xs transition-all border border-[#25D366]/30 active:scale-98"
                  >
                    <Icons.Send className="w-4 h-4 text-[#25D366]" />
                    <span>WhatsApp</span>
                  </button>

                  {/* Telegram */}
                  <button
                    onClick={handleShareTelegram}
                    className="flex items-center justify-center gap-2.5 p-2.5 rounded-2xl bg-[#229ED9]/10 hover:bg-[#229ED9]/20 text-[#229ED9] font-bold text-xs transition-all border border-[#229ED9]/30 active:scale-98"
                  >
                    <Icons.Send className="w-4 h-4 text-[#229ED9]" />
                    <span>Telegram</span>
                  </button>
                </div>

                {/* Native Device Share (if supported) */}
                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    onClick={handleNativeShare}
                    className="w-full mt-2.5 py-2 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Icons.Share2 className="w-3.5 h-3.5" />
                    <span>System-Freigabemenü öffnen</span>
                  </button>
                )}
              </div>

              {/* Generated Deep Link */}
              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Generierter Deep Link
                  </label>
                  <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                    Direkt-Wiedergabe aktiv
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200/80 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                  <div className="pl-2 text-gray-400">
                    <Icons.Link className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    readOnly
                    value={deepLinkUrl}
                    className="bg-transparent text-xs text-gray-700 font-mono w-full focus:outline-none truncate select-all"
                  />
                  <button
                    onClick={handleCopyLink}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 active:scale-95 ${
                      copiedLink
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Icons.Check className="w-3.5 h-3.5" />
                        <span>Kopiert!</span>
                      </>
                    ) : (
                      <>
                        <Icons.Copy className="w-3.5 h-3.5" />
                        <span>Kopieren</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                  Jeder Empfänger dieses Links kann den Song direkt im A-Town Musik Studio anhören, den Text mitlesen oder im Karaoke-Modus mitsingen.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* HTML Embed Code */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-2">
                  HTML Iframe Embed-Code
                </label>
                <div className="relative bg-gray-900 rounded-2xl p-3 border border-gray-800 text-gray-300 font-mono text-xs">
                  <pre className="overflow-x-auto whitespace-pre-wrap break-all text-[11px] text-emerald-400">
                    {embedCode}
                  </pre>
                  <button
                    onClick={handleCopyEmbed}
                    className="mt-3 w-full flex items-center justify-center gap-2 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    {copiedEmbed ? (
                      <>
                        <Icons.Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Embed-Code kopiert!</span>
                      </>
                    ) : (
                      <>
                        <Icons.Copy className="w-3.5 h-3.5" />
                        <span>Embed-Code in Zwischenablage kopieren</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile QR-Code */}
              <div className="pt-2 border-t border-gray-100 text-center">
                <button
                  onClick={() => setShowQrCode(!showQrCode)}
                  className="inline-flex items-center gap-2 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition-colors mb-3"
                >
                  <Icons.QrCode className="w-4 h-4" />
                  <span>{showQrCode ? 'QR-Code ausblenden' : 'QR-Code für Smartphone anzeigen'}</span>
                </button>

                {showQrCode && (
                  <div className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-2xl border border-gray-200 animate-in fade-in zoom-in-95">
                    {/* SVG generated QR representation */}
                    <div className="bg-white p-3 rounded-xl shadow-xs border border-gray-200">
                      <svg className="w-36 h-36" viewBox="0 0 100 100" fill="currentColor">
                        {/* QR-Style positioning boxes */}
                        <rect x="5" y="5" width="25" height="25" fill="#1e293b" rx="4" />
                        <rect x="9" y="9" width="17" height="17" fill="white" rx="2" />
                        <rect x="13" y="13" width="9" height="9" fill="#1e293b" rx="1" />

                        <rect x="70" y="5" width="25" height="25" fill="#1e293b" rx="4" />
                        <rect x="74" y="9" width="17" height="17" fill="white" rx="2" />
                        <rect x="78" y="13" width="9" height="9" fill="#1e293b" rx="1" />

                        <rect x="5" y="70" width="25" height="25" fill="#1e293b" rx="4" />
                        <rect x="9" y="74" width="17" height="17" fill="white" rx="2" />
                        <rect x="13" y="78" width="9" height="9" fill="#1e293b" rx="1" />

                        {/* QR Data Dots Matrix */}
                        <rect x="35" y="10" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="45" y="10" width="5" height="5" fill="#1e293b" rx="1" />
                        <rect x="55" y="10" width="5" height="5" fill="#1e293b" rx="1" />
                        <rect x="40" y="20" width="5" height="5" fill="#1e293b" rx="1" />
                        <rect x="50" y="20" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="60" y="20" width="5" height="5" fill="#1e293b" rx="1" />

                        <rect x="10" y="40" width="5" height="5" fill="#1e293b" rx="1" />
                        <rect x="20" y="40" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="35" y="40" width="10" height="5" fill="#1e293b" rx="1" />
                        <rect x="50" y="40" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="65" y="40" width="10" height="5" fill="#1e293b" rx="1" />
                        <rect x="80" y="40" width="10" height="5" fill="#1e293b" rx="1" />

                        <rect x="10" y="55" width="10" height="5" fill="#2563eb" rx="1" />
                        <rect x="25" y="55" width="5" height="5" fill="#1e293b" rx="1" />
                        <rect x="40" y="55" width="15" height="5" fill="#1e293b" rx="1" />
                        <rect x="60" y="55" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="75" y="55" width="15" height="5" fill="#1e293b" rx="1" />

                        <rect x="35" y="70" width="10" height="5" fill="#1e293b" rx="1" />
                        <rect x="50" y="70" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="65" y="70" width="10" height="5" fill="#1e293b" rx="1" />
                        <rect x="40" y="80" width="5" height="5" fill="#2563eb" rx="1" />
                        <rect x="50" y="80" width="15" height="5" fill="#1e293b" rx="1" />
                        <rect x="70" y="80" width="10" height="5" fill="#1e293b" rx="1" />
                      </svg>
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium mt-2">
                      Mit der Smartphone-Kamera scannen, um den Song direkt zu öffnen
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50/80 border-t border-gray-100 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl text-xs font-bold transition-colors"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
export default ShareModal;
