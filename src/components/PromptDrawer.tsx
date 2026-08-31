import React, { useState, useMemo, useEffect } from 'react';
import { Duration, LyricsOption, SavedPrompt } from '../../types';
import { Icons } from '../../constants';

interface PromptDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedPrompts: SavedPrompt[];
  onSelectPrompt: (promptData: {
    prompt: string;
    duration?: Duration;
    lyricsOption?: LyricsOption;
    customLyrics?: string;
  }) => void;
  onToggleFavorite: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  onSaveNewPrompt: (prompt: Omit<SavedPrompt, 'id' | 'createdAt'>) => void;
  onClearHistory: () => void;
  currentPromptText?: string;
  currentDuration?: Duration;
  currentLyricsOption?: LyricsOption;
  currentCustomLyrics?: string;
}

const DEFAULT_PRESETS: Omit<SavedPrompt, 'id' | 'createdAt'>[] = [
  {
    title: 'Neon Cyberpunk Odyssey (5m Extended)',
    text: 'A dark, driving extended 5-minute synthwave odyssey with analog Moog basslines, evolving neon arpeggios, melodic synth solo section, and a massive cinematic climax.',
    duration: 'Extended (5m)',
    lyricsOption: 'Auto',
    tags: ['Synthwave', '5 Min', 'Cyberpunk', 'Cinematic'],
    source: 'template',
    isFavorite: false,
    timesUsed: 0
  },
  {
    title: 'Midnight Rain Lounge',
    text: 'Smooth late-night lo-fi jazz with mellow Rhodes chords, subtle vinyl crackle, gentle saxophone melodies, and warm upright bass.',
    duration: 'Standard (2m)',
    lyricsOption: 'Instrumental',
    tags: ['Jazz', 'Lo-Fi', 'Chill'],
    source: 'template',
    isFavorite: false,
    timesUsed: 0
  },
  {
    title: 'Epic Orchestral Suite (5m Epic)',
    text: 'A soaring 5-minute cinematic orchestral piece featuring thunderous timpani, Hans Zimmer-style brass swells, evolving thematic movements, Urgent string ostinatos, and choir.',
    duration: 'Extended (5m)',
    lyricsOption: 'Instrumental',
    tags: ['Orchestral', '5 Min', 'Cinematic', 'Epic'],
    source: 'template',
    isFavorite: false,
    timesUsed: 0
  },
  {
    title: 'Sunny Acoustic Pop Anthem',
    text: 'An energetic indie folk-pop track with bright strummed acoustic guitars, catchy handclaps, uplifting vocals, full verse-chorus-bridge build, and an infectious chorus.',
    duration: 'Pro (3m)',
    lyricsOption: 'Auto',
    tags: ['Indie Pop', 'Acoustic', 'Uplifting'],
    source: 'template',
    isFavorite: false,
    timesUsed: 0
  },
  {
    title: 'Deep Space Ambient Drift (5m Extended)',
    text: 'Ethereal 5-minute ambient soundscape with lush evolving synthesizer pads, cosmic reverb, subtle granular glitch textures, and deep spatial immersion.',
    duration: 'Extended (5m)',
    lyricsOption: 'Instrumental',
    tags: ['Ambient', '5 Min', 'Space', 'Relaxing'],
    source: 'template',
    isFavorite: false,
    timesUsed: 0
  },
  {
    title: 'Berlin Underground Techno (5m Club Cut)',
    text: 'Hypnotic dark extended techno at 134 BPM with a heavy sub-rumble kick, industrial metallic percussion, modular acid synth lines, mid-track breakdown, and raw warehouse energy.',
    duration: 'Extended (5m)',
    lyricsOption: 'Instrumental',
    tags: ['Techno', '5 Min', 'Industrial', 'Club'],
    source: 'template',
    isFavorite: false,
    timesUsed: 0
  }
];

export const PromptDrawer: React.FC<PromptDrawerProps> = ({
  isOpen,
  onClose,
  savedPrompts,
  onSelectPrompt,
  onToggleFavorite,
  onDeletePrompt,
  onSaveNewPrompt,
  onClearHistory,
  currentPromptText = '',
  currentDuration = 'Clip (30s)',
  currentLyricsOption = 'Auto',
  currentCustomLyrics = ''
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'history' | 'templates'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPromptText, setNewPromptText] = useState('');
  const [newDuration, setNewDuration] = useState<Duration>('Clip (30s)');
  const [newLyricsOption, setNewLyricsOption] = useState<LyricsOption>('Auto');
  const [newCustomLyrics, setNewCustomLyrics] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [newTags, setNewTags] = useState<string[]>([]);
  const [justAppliedId, setJustAppliedId] = useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Combine user prompts and templates if needed
  const allPrompts = useMemo(() => {
    const templateItems: SavedPrompt[] = DEFAULT_PRESETS.map((preset, index) => ({
      id: `template-${index}`,
      ...preset,
      createdAt: Date.now() - 10000000 + index
    }));

    // Avoid duplicates if template is already stored
    const existingTexts = new Set(savedPrompts.map(p => p.text.trim().toLowerCase()));
    const filteredTemplates = templateItems.filter(t => !existingTexts.has(t.text.trim().toLowerCase()));

    return [...savedPrompts, ...filteredTemplates];
  }, [savedPrompts]);

  const counts = useMemo(() => {
    const favCount = allPrompts.filter(p => p.isFavorite).length;
    const historyCount = allPrompts.filter(p => p.source === 'history' || !p.source).length;
    const templateCount = allPrompts.filter(p => p.source === 'template').length;
    return {
      all: allPrompts.length,
      favorites: favCount,
      history: historyCount,
      templates: templateCount
    };
  }, [allPrompts]);

  const filteredPrompts = useMemo(() => {
    return allPrompts.filter(p => {
      // Tab filter
      if (activeTab === 'favorites' && !p.isFavorite) return false;
      if (activeTab === 'history' && p.source !== 'history' && p.source !== 'custom' && p.source !== undefined) return false;
      if (activeTab === 'templates' && p.source !== 'template') return false;

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesText = p.text.toLowerCase().includes(query);
        const matchesTitle = p.title ? p.title.toLowerCase().includes(query) : false;
        const matchesTags = p.tags ? p.tags.some(tag => tag.toLowerCase().includes(query)) : false;
        return matchesText || matchesTitle || matchesTags;
      }
      return true;
    }).sort((a, b) => {
      // Pinned favorites at top if in 'all' view
      if (activeTab === 'all' && a.isFavorite !== b.isFavorite) {
        return a.isFavorite ? -1 : 1;
      }
      return b.createdAt - a.createdAt;
    });
  }, [allPrompts, activeTab, searchQuery]);

  const handleCopy = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleApply = (item: SavedPrompt, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onSelectPrompt({
      prompt: item.text,
      duration: item.duration,
      lyricsOption: item.lyricsOption,
      customLyrics: item.customLyrics
    });
    setJustAppliedId(item.id);
    setTimeout(() => setJustAppliedId(null), 1500);
  };

  const handleQuickSaveCurrent = () => {
    if (!currentPromptText.trim()) return;
    onSaveNewPrompt({
      title: 'Current Prompt',
      text: currentPromptText.trim(),
      duration: currentDuration,
      lyricsOption: currentLyricsOption,
      customLyrics: currentCustomLyrics,
      isFavorite: true,
      source: 'custom',
      timesUsed: 1
    });
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromptText.trim()) return;

    onSaveNewPrompt({
      title: newTitle.trim() || 'Custom Prompt',
      text: newPromptText.trim(),
      duration: newDuration,
      lyricsOption: newLyricsOption,
      customLyrics: newLyricsOption === 'Custom' ? newCustomLyrics : undefined,
      tags: newTags,
      isFavorite: false,
      source: 'custom',
      timesUsed: 0
    });

    setNewTitle('');
    setNewPromptText('');
    setNewCustomLyrics('');
    setNewTags([]);
    setNewTagInput('');
    setShowAddForm(false);
  };

  const handleAddTag = () => {
    const trimmed = newTagInput.trim();
    if (trimmed && !newTags.includes(trimmed)) {
      setNewTags([...newTags, trimmed]);
      setNewTagInput('');
    }
  };

  const formatRelativeTime = (timestamp: number) => {
    const diffSeconds = Math.floor((Date.now() - timestamp) / 1000);
    if (diffSeconds < 60) return 'Just now';
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    if (diffSeconds < 604800) return `${Math.floor(diffSeconds / 86400)}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
        onClick={onClose}
        aria-label="Close drawer backdrop"
      />

      {/* Drawer Panel */}
      <div 
        className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300 border-l border-gray-200/80 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-b from-gray-50/70 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Icons.History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-gray-900 tracking-tight">Prompt Vault & History</h2>
                <span className="px-2 py-0.5 bg-blue-50 text-blue-600 font-semibold text-[11px] rounded-full border border-blue-100">
                  {counts.all}
                </span>
              </div>
              <p className="text-xs text-gray-500 font-medium">Quick re-use, favorite & manage song directives</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className={`p-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                showAddForm ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              title="Add Custom Prompt"
            >
              <Icons.Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New</span>
            </button>
            <button 
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              aria-label="Close drawer"
            >
              <Icons.X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Save Current Prompt Bar (If user has prompt in editor) */}
        {currentPromptText.trim() && (
          <div className="px-6 py-3 bg-blue-50/70 border-b border-blue-100 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
              <span className="font-semibold text-blue-900 shrink-0">Current Editor:</span>
              <span className="text-blue-700 truncate font-light italic">"{currentPromptText}"</span>
            </div>
            <button
              onClick={handleQuickSaveCurrent}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] shadow-sm flex items-center gap-1 shrink-0 transition-all active:scale-95"
            >
              <Icons.Star className="w-3.5 h-3.5" />
              <span>Save to Vault</span>
            </button>
          </div>
        )}

        {/* New Prompt Form Modal / Inline Collapsible */}
        {showAddForm && (
          <form onSubmit={handleCreateCustom} className="p-6 bg-gray-50 border-b border-gray-200 space-y-4 animate-in slide-in-from-top-4 duration-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Create Custom Prompt</span>
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)} 
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Cancel
              </button>
            </div>
            <div>
              <input
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="Title / Description (e.g. Dream Pop Melancholy)"
                className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <textarea
                value={newPromptText}
                onChange={e => setNewPromptText(e.target.value)}
                required
                placeholder="Enter prompt directive (e.g. Upbeat 128 BPM electronic dance track with bright supersaw leads...)"
                rows={3}
                className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-sm font-light resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Duration</label>
                <select
                  value={newDuration}
                  onChange={e => setNewDuration(e.target.value as Duration)}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="Clip (30s)">Clip (30s)</option>
                  <option value="Standard (2m)">Standard (2m)</option>
                  <option value="Pro (3m)">Pro (3m)</option>
                  <option value="Extended (5m)">Extended (5m)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Lyrics</label>
                <select
                  value={newLyricsOption}
                  onChange={e => setNewLyricsOption(e.target.value as LyricsOption)}
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="Auto">Auto</option>
                  <option value="Custom">Custom</option>
                  <option value="Instrumental">Instrumental</option>
                </select>
              </div>
            </div>

            {newLyricsOption === 'Custom' && (
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Custom Lyrics</label>
                <textarea
                  value={newCustomLyrics}
                  onChange={e => setNewCustomLyrics(e.target.value)}
                  placeholder="[0:00 - 0:15] Lyrics here..."
                  rows={2}
                  className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs font-light resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Tags</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={e => setNewTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(); } }}
                  placeholder="Add a tag (e.g. Chill, Electro)"
                  className="flex-1 px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-xl"
                >
                  Add Tag
                </button>
              </div>
              {newTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {newTags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-lg text-[11px] font-medium">
                      #{tag}
                      <button type="button" onClick={() => setNewTags(newTags.filter((_, i) => i !== idx))} className="hover:text-red-500">
                        <Icons.X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm"
              >
                Save Prompt
              </button>
            </div>
          </form>
        )}

        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-gray-100 space-y-3 bg-white">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search prompts by keyword, mood, or tags..."
              className="w-full pl-10 pr-9 py-2.5 bg-gray-50 border border-gray-200/80 rounded-2xl text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            />
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Icons.Search className="w-4 h-4" />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                aria-label="Clear search"
              >
                <Icons.X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'all'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <span>All</span>
              <span className={`px-1.5 py-0.2 text-[10px] rounded-full ${activeTab === 'all' ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-600'}`}>
                {counts.all}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'favorites'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icons.Star className="w-3.5 h-3.5 fill-current" />
              <span>Favorites</span>
              <span className={`px-1.5 py-0.2 text-[10px] rounded-full ${activeTab === 'favorites' ? 'bg-amber-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                {counts.favorites}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icons.History className="w-3.5 h-3.5" />
              <span>History</span>
              <span className={`px-1.5 py-0.2 text-[10px] rounded-full ${activeTab === 'history' ? 'bg-blue-700 text-white' : 'bg-gray-200 text-gray-600'}`}>
                {counts.history}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('templates')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'templates'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Icons.Sparkles className="w-3.5 h-3.5" />
              <span>Presets</span>
              <span className={`px-1.5 py-0.2 text-[10px] rounded-full ${activeTab === 'templates' ? 'bg-purple-700 text-white' : 'bg-gray-200 text-gray-600'}`}>
                {counts.templates}
              </span>
            </button>

            {counts.history > 0 && activeTab === 'history' && (
              <button
                onClick={() => {
                  if (window.confirm('Clear all prompt generation history?')) {
                    onClearHistory();
                  }
                }}
                className="ml-auto text-[11px] font-semibold text-red-500 hover:text-red-700 hover:underline px-2 py-1"
              >
                Clear History
              </button>
            )}
          </div>
        </div>

        {/* Prompt List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-gray-50/50">
          {filteredPrompts.length === 0 ? (
            <div className="text-center py-16 px-4 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 mx-auto flex items-center justify-center">
                <Icons.Search className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-gray-700">No prompts found</h3>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                {searchQuery
                  ? `No prompts matched "${searchQuery}". Try different keywords or reset search.`
                  : activeTab === 'favorites'
                  ? 'No favorite prompts yet. Star any prompt from history or presets to pin it here.'
                  : 'No prompts recorded yet. Create songs or add custom templates.'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 bg-blue-50 text-blue-600 text-xs font-bold rounded-xl hover:bg-blue-100 transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            filteredPrompts.map((item) => {
              const isTemplate = item.source === 'template';
              const isApplied = justAppliedId === item.id;
              const isCopied = copiedId === item.id;

              return (
                <div
                  key={item.id}
                  className={`group relative bg-white border rounded-3xl p-5 shadow-sm hover:shadow-md transition-all duration-200 ${
                    item.isFavorite ? 'border-amber-200/80 bg-gradient-to-b from-amber-50/20 to-white ring-1 ring-amber-100' : 'border-gray-200/70 hover:border-blue-200'
                  }`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-gray-900 tracking-tight truncate">
                          {item.title || (isTemplate ? 'Preset Directive' : 'Generated Directive')}
                        </h4>
                        {isTemplate && (
                          <span className="px-2 py-0.5 bg-purple-50 text-purple-600 text-[10px] font-bold rounded-md uppercase tracking-wider border border-purple-100">
                            Preset
                          </span>
                        )}
                        {item.source === 'custom' && (
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-md uppercase tracking-wider border border-indigo-100">
                            Custom
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-400 font-medium">
                        <span>{formatRelativeTime(item.createdAt)}</span>
                        {item.duration && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-gray-500">{item.duration}</span>
                          </>
                        )}
                        {item.lyricsOption && (
                          <>
                            <span>•</span>
                            <span className="font-semibold text-gray-500">{item.lyricsOption} Lyrics</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Action icons */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(item.id);
                        }}
                        className={`p-2 rounded-xl transition-all ${
                          item.isFavorite
                            ? 'text-amber-500 bg-amber-50 hover:bg-amber-100'
                            : 'text-gray-300 hover:text-amber-500 hover:bg-gray-100'
                        }`}
                        title={item.isFavorite ? 'Unfavorite' : 'Favorite'}
                        aria-label="Toggle favorite"
                      >
                        <Icons.Star className="w-4 h-4" filled={item.isFavorite} />
                      </button>

                      <button
                        onClick={(e) => handleCopy(item.text, item.id, e)}
                        className={`p-2 rounded-xl transition-all ${
                          isCopied
                            ? 'text-green-600 bg-green-50'
                            : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                        }`}
                        title="Copy text"
                        aria-label="Copy prompt"
                      >
                        {isCopied ? <Icons.Check className="w-4 h-4" /> : <Icons.Copy className="w-4 h-4" />}
                      </button>

                      {!isTemplate && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeletePrompt(item.id);
                          }}
                          className="p-2 rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                          title="Delete from history"
                          aria-label="Delete prompt"
                        >
                          <Icons.Trash className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Prompt Text Body */}
                  <div className="bg-gray-50/80 rounded-2xl p-3.5 mb-3 border border-gray-100 text-xs font-mono text-gray-700 leading-relaxed max-h-32 overflow-y-auto custom-scrollbar">
                    {item.text}
                  </div>

                  {/* Custom Lyrics snippet if available */}
                  {item.customLyrics && (
                    <div className="mb-3 p-2.5 bg-blue-50/40 rounded-xl border border-blue-100/50 text-[11px] text-blue-900 font-serif italic line-clamp-2">
                      <span className="font-sans font-bold not-italic text-[9px] uppercase tracking-wider text-blue-500 block mb-0.5">Lyrics:</span>
                      {item.customLyrics}
                    </div>
                  )}

                  {/* Tags */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3.5">
                      {item.tags.map((tag, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-[10px] font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Primary CTA Button */}
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {item.timesUsed ? `Used ${item.timesUsed}x` : 'Ready to load'}
                    </span>

                    <button
                      onClick={(e) => handleApply(item, e)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm active:scale-95 ${
                        isApplied
                          ? 'bg-green-600 text-white'
                          : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                      }`}
                    >
                      {isApplied ? (
                        <>
                          <Icons.Check className="w-3.5 h-3.5" />
                          <span>Loaded in Editor</span>
                        </>
                      ) : (
                        <>
                          <Icons.Sparkles className="w-3.5 h-3.5" />
                          <span>Use Prompt</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-white flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500"></span>
            <span>Saved in local storage</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl text-xs transition-colors"
          >
            Close Vault
          </button>
        </div>
      </div>
    </div>
  );
};
