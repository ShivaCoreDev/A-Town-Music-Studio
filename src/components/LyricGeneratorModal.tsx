import React, { useState, useEffect } from 'react';
import { Icons } from '../../constants';
import { generateLyricsAI } from '../services/genaiService';
import { generateLyricsOpenAI, checkOpenAIStatus } from '../services/openaiService';

interface LyricGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyLyrics: (lyrics: string) => void;
}

type AiEngine = 'openai_gpt4o' | 'openai_gpt4o_mini' | 'gemini';

export const LyricGeneratorModal: React.FC<LyricGeneratorModalProps> = ({
  isOpen,
  onClose,
  onApplyLyrics,
}) => {
  const [topic, setTopic] = useState('');
  const [genre, setGenre] = useState('Pop');
  const [structure, setStructure] = useState<'Standard (Verse-Chorus)' | 'Extended (5min Multi-Part)' | 'Rap/Hip-Hop' | 'Electronic/EDM'>('Standard (Verse-Chorus)');
  const [language, setLanguage] = useState<'Deutsch' | 'English' | 'Spanisch'>('Deutsch');
  const [aiEngine, setAiEngine] = useState<AiEngine>('openai_gpt4o');
  const [isOpenAiConfigured, setIsOpenAiConfigured] = useState<boolean | null>(null);
  const [generatedLyrics, setGeneratedLyrics] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      checkOpenAIStatus().then(status => {
        setIsOpenAiConfigured(status.configured);
        // If OpenAI is not configured, default to Gemini, or vice versa
        if (!status.configured) {
          setAiEngine('gemini');
        }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      let lyrics = '';
      if (aiEngine === 'openai_gpt4o') {
        lyrics = await generateLyricsOpenAI(topic.trim(), genre, structure, language, 'gpt-4o');
      } else if (aiEngine === 'openai_gpt4o_mini') {
        lyrics = await generateLyricsOpenAI(topic.trim(), genre, structure, language, 'gpt-4o-mini');
      } else {
        lyrics = await generateLyricsAI(topic.trim(), genre, structure, language);
      }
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
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">A-Town KI Songtext-Studio</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-50 text-purple-700 border border-purple-200 uppercase tracking-wider">
                  OpenAI & Gemini
                </span>
              </div>
              <p className="text-xs text-gray-500">Erstelle professionelle Verse, Hooks & Refrains mit Struktur-Tags</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-full">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Controls */}
        <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
          {/* AI Model Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400">
                KI-Modell & Provider
              </label>
              {isOpenAiConfigured !== null && (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isOpenAiConfigured 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {isOpenAiConfigured ? '● OpenAI API bereit' : '○ OpenAI API Key noch nicht hinterlegt'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAiEngine('openai_gpt4o')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  aiEngine === 'openai_gpt4o'
                    ? 'bg-purple-50/80 border-purple-300 ring-2 ring-purple-500/20 shadow-xs'
                    : 'bg-gray-50/70 border-gray-200/80 hover:bg-gray-100/70'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-gray-900">OpenAI GPT-4o</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-purple-600 text-white">Studio</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-tight">Beste Reime, Flow & Metrik</p>
              </button>

              <button
                type="button"
                onClick={() => setAiEngine('openai_gpt4o_mini')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  aiEngine === 'openai_gpt4o_mini'
                    ? 'bg-purple-50/80 border-purple-300 ring-2 ring-purple-500/20 shadow-xs'
                    : 'bg-gray-50/70 border-gray-200/80 hover:bg-gray-100/70'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-gray-900">OpenAI Mini</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-blue-600 text-white">Schnell</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-tight">Schnelle Hooks & Verse</p>
              </button>

              <button
                type="button"
                onClick={() => setAiEngine('gemini')}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  aiEngine === 'gemini'
                    ? 'bg-purple-50/80 border-purple-300 ring-2 ring-purple-500/20 shadow-xs'
                    : 'bg-gray-50/70 border-gray-200/80 hover:bg-gray-100/70'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-gray-900">Gemini Flash</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-600 text-white">Standard</span>
                </div>
                <p className="text-[11px] text-gray-500 leading-tight">Google DeepMind Modell</p>
              </button>
            </div>
          </div>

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
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all disabled:opacity-50 active:scale-95 cursor-pointer"
            >
              {isLoading ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Sparkles className="w-4 h-4" />}
              <span>{isLoading ? 'Schreibe Songtext...' : 'Songtext generieren'}</span>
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
