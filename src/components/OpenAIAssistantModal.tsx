import React, { useState, useEffect } from 'react';
import { Icons } from '../../constants';
import {
  checkOpenAIStatus,
  fetchSongIdeasOpenAI,
  enhancePromptOpenAI,
  SongIdeaConcept,
  OpenAIStatus
} from '../services/openaiService';

interface OpenAIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyConcept: (concept: { title: string; bpm: number; key: string; lyrics?: string; prompt?: string }) => void;
  onApplyPrompt: (enhancedPrompt: string) => void;
  initialPrompt?: string;
  initialGenre?: string;
}

export const OpenAIAssistantModal: React.FC<OpenAIAssistantModalProps> = ({
  isOpen,
  onClose,
  onApplyConcept,
  onApplyPrompt,
  initialPrompt = '',
  initialGenre = 'German Trap'
}) => {
  const [activeTab, setActiveTab] = useState<'concepts' | 'prompt_optimizer'>('concepts');
  const [status, setStatus] = useState<OpenAIStatus | null>(null);

  // Concept generator states
  const [theme, setTheme] = useState('Nachtfahrt & City Lights');
  const [genre, setGenre] = useState(initialGenre);
  const [concepts, setConcepts] = useState<SongIdeaConcept[]>([]);
  const [isLoadingConcepts, setIsLoadingConcepts] = useState(false);
  const [conceptError, setConceptError] = useState<string | null>(null);

  // Prompt Optimizer states
  const [promptToEnhance, setPromptToEnhance] = useState(initialPrompt);
  const [soundMood, setSoundMood] = useState('Atmospheric & Punchy');
  const [enhancedResult, setEnhancedResult] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceError, setEnhanceError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      checkOpenAIStatus().then(setStatus);
      if (initialPrompt && !promptToEnhance) {
        setPromptToEnhance(initialPrompt);
      }
    }
  }, [isOpen, initialPrompt]);

  if (!isOpen) return null;

  const handleGenerateConcepts = async () => {
    setIsLoadingConcepts(true);
    setConceptError(null);
    try {
      const results = await fetchSongIdeasOpenAI(theme, genre);
      setConcepts(results);
    } catch (err: any) {
      setConceptError(err?.message || 'Fehler beim Generieren der Song-Ideen mit OpenAI.');
    } finally {
      setIsLoadingConcepts(false);
    }
  };

  const handleEnhancePrompt = async () => {
    if (!promptToEnhance.trim()) return;
    setIsEnhancing(true);
    setEnhanceError(null);
    try {
      const res = await enhancePromptOpenAI(promptToEnhance, genre, soundMood);
      setEnhancedResult(res);
    } catch (err: any) {
      setEnhanceError(err?.message || 'Fehler bei der Prompt-Optimierung mit OpenAI.');
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-[32px] w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-gray-100 p-6 space-y-5 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-emerald-600 via-teal-600 to-cyan-600 text-white flex items-center justify-center shadow-md">
              <Icons.Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-gray-900">OpenAI Musik Studio Assistent</h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  status?.configured 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {status?.configured ? '● GPT-4o Aktiv' : '○ OpenAI API Key fehlt'}
                </span>
              </div>
              <p className="text-xs text-gray-500">Kreative Song-Konzepte, Hooks, BPM-Sets & Prompt-Veredelung</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-full transition-colors">
            <Icons.X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 bg-gray-100/80 p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('concepts')}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'concepts'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Icons.Lightbulb className="w-4 h-4 text-amber-500" />
            <span>Hit-Konzepte & Hookline-Ideen</span>
          </button>
          <button
            onClick={() => setActiveTab('prompt_optimizer')}
            className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'prompt_optimizer'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            <Icons.Sparkles className="w-4 h-4 text-emerald-600" />
            <span>OpenAI Prompt-Optimizer</span>
          </button>
        </div>

        {/* Tab 1: Concepts Generator */}
        {activeTab === 'concepts' && (
          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                  Thema / Vibe
                </label>
                <input
                  type="text"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  placeholder="z.B. Herzschmerz im Regen, Sommerfest am See, Cyberpunk 2099..."
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                  Musik-Genre
                </label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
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
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleGenerateConcepts}
                disabled={isLoadingConcepts}
                className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isLoadingConcepts ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Sparkles className="w-4 h-4" />}
                <span>{isLoadingConcepts ? 'Konzepte werden generiert...' : '3 Song-Ideen mit OpenAI generieren'}</span>
              </button>
            </div>

            {conceptError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl font-medium">
                {conceptError}
              </div>
            )}

            {/* Concepts Grid */}
            {concepts.length > 0 && (
              <div className="space-y-3 pt-2">
                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block">
                  Generierte Konzepte (GPT-4o)
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {concepts.map((c, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl border border-gray-200/90 bg-gray-50/60 hover:bg-white hover:border-emerald-300 hover:shadow-md transition-all space-y-2.5 group"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black flex items-center justify-center">
                            {i + 1}
                          </span>
                          <h4 className="font-bold text-gray-900 text-sm">{c.title}</h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-lg text-[10px] font-mono font-bold">
                            {c.bpm} BPM
                          </span>
                          <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded-lg text-[10px] font-mono font-bold">
                            {c.key}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-600 italic">„{c.vibe}“</p>

                      {c.hookIdea && (
                        <div className="p-2.5 bg-white rounded-xl border border-gray-100 text-xs font-mono text-gray-800">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">Hookline:</span>
                          <p className="whitespace-pre-line leading-relaxed">{c.hookIdea}</p>
                        </div>
                      )}

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => {
                            onApplyConcept({
                              title: c.title,
                              bpm: c.bpm,
                              key: c.key,
                              lyrics: c.hookIdea ? `[Chorus]\n${c.hookIdea}` : undefined,
                              prompt: `${genre}, ${c.vibe}`
                            });
                            onClose();
                          }}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95"
                        >
                          In Composer übernehmen →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Prompt Optimizer */}
        {activeTab === 'prompt_optimizer' && (
          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-1">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Dein Basis-Prompt / Musik-Idee
              </label>
              <textarea
                rows={3}
                value={promptToEnhance}
                onChange={(e) => setPromptToEnhance(e.target.value)}
                placeholder="z.B. Melancholischer Trap-Beat mit schnellen Hi-Hats und warmen Gitarren-Akkorden"
                className="w-full p-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-medium focus:bg-white resize-none transition-all"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-1.5">
                Klangtextur & Dynamik
              </label>
              <select
                value={soundMood}
                onChange={(e) => setSoundMood(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs font-semibold"
              >
                <option value="Atmospheric & Punchy">Atmospheric & Punchy (Studio Master)</option>
                <option value="Heavy 808 Sub-Bass & Crisp Highs">Heavy 808 Sub-Bass & Crisp Highs</option>
                <option value="Vintage Analog & Warm Tape Saturation">Vintage Analog & Warm Tape Saturation</option>
                <option value="High-Energy Festival Sound & Wide Stereo">High-Energy Festival Sound & Wide Stereo</option>
                <option value="Intimate Acoustic & Organic Reverb">Intimate Acoustic & Organic Reverb</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleEnhancePrompt}
                disabled={isEnhancing || !promptToEnhance.trim()}
                className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isEnhancing ? <Icons.Loading className="w-4 h-4 animate-spin" /> : <Icons.Wand2 className="w-4 h-4" />}
                <span>{isEnhancing ? 'Optimiere Prompt...' : 'Prompt mit OpenAI veredeln'}</span>
              </button>
            </div>

            {enhanceError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl font-medium">
                {enhanceError}
              </div>
            )}

            {enhancedResult && (
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Veredelter Studio-Prompt (GPT-4o)</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Optimiert</span>
                </div>
                <p className="text-xs font-mono text-emerald-950 leading-relaxed bg-white p-3 rounded-xl border border-emerald-100">
                  {enhancedResult}
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(enhancedResult)}
                    className="px-3 py-1.5 bg-white text-gray-700 hover:bg-gray-100 rounded-xl text-xs font-bold border border-gray-200 transition-all"
                  >
                    Kopieren
                  </button>
                  <button
                    onClick={() => {
                      onApplyPrompt(enhancedResult);
                      onClose();
                    }}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
                  >
                    Im Studio anwenden →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
