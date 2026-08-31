import React, { useState } from 'react';
import { Icons } from '../../constants';
import { generateLyricsAI } from '../services/genaiService';

interface LyricGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyLyrics: (lyrics: string) => void;
}

export const LyricGeneratorModal: React.FC<LyricGeneratorModalProps> = ({
  isOpen,
  onClose,
  onApplyLyrics,
}) => {
  const [topic, setTopic] = useState('');
  const [genre, setGenre] = useState('Pop');
  const [structure, setStructure] = useState<'Standard (Verse-Chorus)' | 'Extended (5min Multi-Part)' | 'Rap/Hip-Hop' | 'Electronic/EDM'>('Standard (Verse-Chorus)');
  const [language, setLanguage] = useState<'Deutsch' | 'English' | 'Spanisch'>('Deutsch');
  const [generatedLyrics, setGeneratedLyrics] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const lyrics = await generateLyricsAI(topic.trim(), genre, structure, language);
      setGeneratedLyrics(lyrics);
    } catch (err: any) {
      setError(err?.message || 'Fehler bei der Textgenerierung. Bitte prüfe deinen API-Key.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedLyrics) {
      onApplyLyrics(generatedLyrics);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 p-6 space-y-5 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-purple-600 to-pink-600 text-white flex items-center justify-center shadow-md">
              <Icons.Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">A-Town KI Songtext-Studio</h3>
              <p className="text-xs text-gray-500">Erstelle professionelle Verse & Refrains mit Struktur-Tags</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-full">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Controls */}
        <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
              Thema / Song-Idee
            </label>
            <input
              type="text"
              placeholder="z.B. Nachtfahrt über die Autobahn, Herzschmerz im Club, Cyberpunk City 2099..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-medium focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Genre */}
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Genre</label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold"
              >
                <option value="German Trap">German Trap / Hip-Hop</option>
                <option value="Synthwave">80s Synthwave / Retrowave</option>
                <option value="Pop">Melodic Pop Anthem</option>
                <option value="Rock / Metal">Modern Rock / Metal</option>
                <option value="EDM / House">EDM / Festival House</option>
                <option value="Lo-Fi Chill">Lo-Fi / R&B Chill</option>
                <option value="Acoustic Ballad">Acoustic Ballad</option>
              </select>
            </div>

            {/* Structure */}
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Song-Struktur</label>
              <select
                value={structure}
                onChange={(e) => setStructure(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold"
              >
                <option value="Standard (Verse-Chorus)">Standard (Vers - Hook - Bridge)</option>
                <option value="Extended (5min Multi-Part)">Extended (5 Min. Mehrteilig)</option>
                <option value="Rap/Hip-Hop">Rap / Hip-Hop Bars</option>
                <option value="Electronic/EDM">EDM (Build - Drop - Climax)</option>
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">Sprache</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold"
              >
                <option value="Deutsch">Deutsch</option>
                <option value="English">English</option>
                <option value="Spanisch">Spanisch</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={isLoading || !topic.trim()}
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all disabled:opacity-50"
            >
              {isLoading ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Sparkles className="w-4 h-4" />}
              <span>Songtext generieren</span>
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl font-medium">
              {error}
            </div>
          )}

          {generatedLyrics && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Generierter Songtext</label>
                <span className="text-[10px] text-green-600 font-bold">Fertig zum Übertragen</span>
              </div>
              <textarea
                rows={7}
                value={generatedLyrics}
                onChange={(e) => setGeneratedLyrics(e.target.value)}
                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-mono leading-relaxed focus:bg-white resize-none"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        {generatedLyrics && (
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <button
              onClick={() => navigator.clipboard.writeText(generatedLyrics)}
              className="text-xs font-bold text-gray-500 hover:text-gray-800 flex items-center gap-1.5"
            >
              <Icons.Copy className="w-3.5 h-3.5" />
              <span>In Zwischenablage kopieren</span>
            </button>
            <button
              onClick={handleApply}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95"
            >
              Im Composer übernehmen
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
