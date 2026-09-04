import React, { useState, useMemo } from 'react';
import { Icons } from '../../../constants';
import {
  WikiChapter,
  WikiSubsection,
  MasterRegistryComponent,
  WikiDocType,
  SoftwareLifecycleStage
} from '../../types/wikiTypes';
import {
  GLOBUS_WIKI_CHAPTERS,
  MASTER_REGISTRY_COMPONENTS,
  WIKI_GLOSSARY
} from '../../data/globusWikiData';
import {
  DOCUMENT_TYPES_CATALOG,
  LIFECYCLE_STAGES_LIST,
  HARDWARE_REGISTRY_COMPONENTS,
  PEOPLE_REGISTRY_ROLES
} from '../../data/globusWikiExtendedData';
import { ComponentDetailModal } from './ComponentDetailModal';
import { DependencyGraphView } from './DependencyGraphView';
import { RepositoryScannerView } from './RepositoryScannerView';

interface GlobusSoftwareWikiViewProps {
  onOpenDaw?: () => void;
  onOpenLyrics?: () => void;
  onOpenToolchain?: () => void;
}

type MainViewTab = 'handbook' | 'registry' | 'graph' | 'scanner' | 'doctypes';

export const GlobusSoftwareWikiView: React.FC<GlobusSoftwareWikiViewProps> = ({
  onOpenDaw,
  onOpenLyrics,
  onOpenToolchain
}) => {
  // Top-level Navigation Mode
  const [activeTab, setActiveTab] = useState<MainViewTab>('handbook');

  // Dynamic Master Registry Component State (supports automated scanner additions)
  const [registryComponents, setRegistryComponents] = useState<MasterRegistryComponent[]>(
    MASTER_REGISTRY_COMPONENTS
  );

  // Registry sub-pillar state: Software vs Hardware vs People
  const [registryPillar, setRegistryPillar] = useState<'software' | 'hardware' | 'people'>('software');

  // Handbook Navigation State
  const [selectedChapterId, setSelectedChapterId] = useState<string>('00');
  const [selectedSubsectionId, setSelectedSubsectionId] = useState<string>('00.1');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDocTypeFilter, setSelectedDocTypeFilter] = useState<string>('All');
  const [selectedLifecycleFilter, setSelectedLifecycleFilter] = useState<string>('All');

  // Inspector Modal State
  const [selectedComponent, setSelectedComponent] = useState<MasterRegistryComponent | null>(null);
  const [isCopiedNotice, setIsCopiedNotice] = useState<string | null>(null);

  // Categories
  const categories = ['All', 'Core', 'Architecture', 'System', 'AI', 'Engineering', 'Operations', 'Registry'];

  // Handle addition of scanned components from Section 35 Scanner
  const handleRegisterComponent = (newComp: MasterRegistryComponent) => {
    setRegistryComponents((prev) => {
      // Avoid duplicate IDs
      if (prev.some((c) => c.id === newComp.id)) return prev;
      return [newComp, ...prev];
    });
  };

  // Filtered Chapters for Handbook
  const filteredChapters = useMemo(() => {
    return GLOBUS_WIKI_CHAPTERS.filter((ch) => {
      const matchCategory = selectedCategory === 'All' || ch.category === selectedCategory;
      if (!matchCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const matchTitle =
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q) ||
        ch.number.includes(q);
      const matchSub = ch.subsections.some(
        (sub) =>
          sub.title.toLowerCase().includes(q) ||
          sub.summary.toLowerCase().includes(q) ||
          sub.tags.some((t) => t.toLowerCase().includes(q))
      );
      return matchTitle || matchSub;
    });
  }, [searchQuery, selectedCategory]);

  // Current active chapter and subsection
  const currentChapter = useMemo(() => {
    return (
      GLOBUS_WIKI_CHAPTERS.find((c) => c.id === selectedChapterId) ||
      GLOBUS_WIKI_CHAPTERS[0]
    );
  }, [selectedChapterId]);

  const currentSubsection = useMemo(() => {
    return (
      currentChapter.subsections.find((s) => s.id === selectedSubsectionId) ||
      currentChapter.subsections[0]
    );
  }, [currentChapter, selectedSubsectionId]);

  // Jump to specific chapter and subsection
  const handleJumpToSection = (chapterId: string, subsectionId: string) => {
    setSelectedChapterId(chapterId);
    setSelectedSubsectionId(subsectionId);
    setActiveTab('handbook');
    setSearchQuery('');
  };

  // Filtered components in Master Registry tab
  const filteredRegistryComponents = useMemo(() => {
    return registryComponents.filter((comp) => {
      // Category filter
      if (selectedCategory !== 'All' && comp.category !== selectedCategory) {
        return false;
      }
      // DocType filter
      if (selectedDocTypeFilter !== 'All') {
        const compDocType = comp.docType || 'COMP';
        if (compDocType !== selectedDocTypeFilter) return false;
      }
      // Lifecycle filter
      if (selectedLifecycleFilter !== 'All') {
        const stage = comp.lifecycleStage || (comp.status === 'Active' ? 'STABLE' : 'BETA');
        if (stage !== selectedLifecycleFilter) return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchId = comp.id.toLowerCase().includes(q);
        const matchName = comp.name.toLowerCase().includes(q);
        const matchDesc = comp.description.toLowerCase().includes(q);
        const matchMaintainer = comp.maintainer.toLowerCase().includes(q);
        const matchDep = comp.dependencies.some((d) => d.toLowerCase().includes(q));
        if (!matchId && !matchName && !matchDesc && !matchMaintainer && !matchDep) {
          return false;
        }
      }
      return true;
    });
  }, [registryComponents, selectedCategory, selectedDocTypeFilter, selectedLifecycleFilter, searchQuery]);

  // Next / Prev Navigation inside Handbook
  const allSubsectionsFlat = useMemo(() => {
    const list: { chapter: WikiChapter; sub: WikiSubsection }[] = [];
    GLOBUS_WIKI_CHAPTERS.forEach((ch) => {
      ch.subsections.forEach((sub) => {
        list.push({ chapter: ch, sub });
      });
    });
    return list;
  }, []);

  const currentIndex = allSubsectionsFlat.findIndex(
    (item) => item.sub.id === currentSubsection.id
  );

  const prevItem = currentIndex > 0 ? allSubsectionsFlat[currentIndex - 1] : null;
  const nextItem =
    currentIndex < allSubsectionsFlat.length - 1
      ? allSubsectionsFlat[currentIndex + 1]
      : null;

  // Copy code helper
  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setIsCopiedNotice(label);
    setTimeout(() => setIsCopiedNotice(null), 2500);
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 overflow-hidden font-sans select-none">
      {/* Top Header Bar */}
      <header className="h-16 px-6 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between shrink-0 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-linear-to-tr from-cyan-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg font-black font-mono">
            GW
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black tracking-wide text-white uppercase font-mono">
                Globus Software Wiki & CMDB
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                v1.0.4-PROD
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              31 Kapitel • Single Source of Truth • SOM v1.0 • A-TownChain Enclave
            </p>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="hidden md:flex items-center bg-slate-950 p-1 rounded-2xl border border-slate-800 gap-1 text-xs font-mono">
          <button
            onClick={() => setActiveTab('handbook')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'handbook'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>📖</span>
            <span>31 Kapitel Handbuch</span>
          </button>

          <button
            onClick={() => setActiveTab('registry')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'registry'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>🗂️</span>
            <span>Master Registry ({registryComponents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('graph')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'graph'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>🕸️</span>
            <span>Abhängigkeitsgraph</span>
          </button>

          <button
            onClick={() => setActiveTab('scanner')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'scanner'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>⚡</span>
            <span>Repo Scanner</span>
          </button>

          <button
            onClick={() => setActiveTab('doctypes')}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'doctypes'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <span>🏷️</span>
            <span>Dokumenttypen (20)</span>
          </button>
        </div>

        {/* Studio Quick Switchers */}
        <div className="flex items-center gap-2">
          {onOpenDaw && (
            <button
              onClick={onOpenDaw}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Zurück zum Aurora DAW Studio"
            >
              <Icons.Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Aurora DAW</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area based on Active Tab */}
      {activeTab === 'graph' ? (
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl mx-auto">
            <DependencyGraphView
              registryComponents={registryComponents}
              onSelectComponent={(comp) => setSelectedComponent(comp)}
            />
          </div>
        </div>
      ) : activeTab === 'scanner' ? (
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-5xl mx-auto">
            <RepositoryScannerView
              onRegisterComponent={handleRegisterComponent}
              registeredCount={registryComponents.length}
            />
          </div>
        </div>
      ) : activeTab === 'doctypes' ? (
        /* Section 34: 20 Standardized Document Types Catalog */
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base font-black text-white">Standardisierte Dokumenttypen (20 DocTypes)</span>
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                    Abschnitt 34 • Documentation Standard
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Verbindliche Klassifizierung aller technischen Artikel, Spezifikationen, APIs, Pipelines und Architektur-Entscheidungen.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DOCUMENT_TYPES_CATALOG.map((doc) => (
                <div
                  key={doc.type}
                  className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded-lg text-xs font-mono font-black border ${doc.badgeBg} ${doc.textColor} ${doc.color}`}>
                      {doc.type}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{doc.exampleId}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white mt-1">{doc.label}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{doc.name}</p>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-snug">{doc.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Lifecycle Stages Matrix */}
            <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                33. Software Lifecycle State Engine (11 Phasen)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 font-mono text-xs">
                {LIFECYCLE_STAGES_LIST.map((st) => (
                  <div key={st.stage} className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[9px] text-slate-500 block">Stufe {st.step}</span>
                    <span className="font-bold text-cyan-400 block text-xs truncate">{st.stage}</span>
                    <p className="text-[10px] text-slate-400 font-sans line-clamp-2">{st.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'registry' ? (
        /* Section 36: Master Registry Single Source of Truth (Software, Hardware, People) */
        <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Header with Pillars */}
            <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-base font-black text-white">Master Registry — Single Source of Truth</span>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold border border-indigo-500/30">
                    Abschnitt 36 • CMDB
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Zentrales Register für alle Software-Objekte (SOM), Hardware-Referenzen und Core-Architekten.
                </p>
              </div>

              {/* 3 Pillars Selector */}
              <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-mono">
                <button
                  onClick={() => setRegistryPillar('software')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    registryPillar === 'software' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Software ({registryComponents.length})
                </button>
                <button
                  onClick={() => setRegistryPillar('hardware')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    registryPillar === 'hardware' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Hardware ({HARDWARE_REGISTRY_COMPONENTS.length})
                </button>
                <button
                  onClick={() => setRegistryPillar('people')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    registryPillar === 'people' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  People & Teams ({PEOPLE_REGISTRY_ROLES.length})
                </button>
              </div>
            </div>

            {registryPillar === 'hardware' ? (
              /* Hardware Pillar */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {HARDWARE_REGISTRY_COMPONENTS.map((hw) => (
                  <div key={hw.id} className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 font-bold border border-cyan-800">
                        {hw.id}
                      </span>
                      <span className="text-emerald-400 font-bold">✓ {hw.status}</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{hw.name}</h4>
                      <span className="text-[11px] text-indigo-400 block mt-0.5">Typ: {hw.type}</span>
                    </div>
                    <div className="p-3 bg-slate-900 rounded-xl text-[11px] text-slate-300">
                      <div>Spezifikation: <strong className="text-white">{hw.spec}</strong></div>
                      <div>Treiber: <strong className="text-cyan-300">{hw.driverId}</strong></div>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Architekturen: {hw.supportedArchitectures.join(' • ')}
                    </div>
                  </div>
                ))}
              </div>
            ) : registryPillar === 'people' ? (
              /* People & Teams Pillar */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PEOPLE_REGISTRY_ROLES.map((person) => (
                  <div key={person.id} className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-bold border border-purple-800">
                        {person.id}
                      </span>
                      <span className="text-cyan-400 font-bold">{person.securityClearance}</span>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{person.name}</h4>
                      <p className="text-[11px] text-slate-400 font-sans">{person.role} — {person.team}</p>
                    </div>
                    <div className="p-2.5 bg-slate-900 rounded-xl text-[10px] text-slate-400 break-all">
                      GPG Fingerprint: <span className="text-indigo-300">{person.gpgKeyFingerprint}</span>
                    </div>
                    <div className="text-[11px] text-slate-300">
                      Autorisiert für: <strong className="text-cyan-400">{person.authorizedComponents.join(', ')}</strong>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Software Pillar (Master Components) with Multi-Filters */
              <div className="space-y-4">
                {/* Search & Filter Toolbar */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Category Filter */}
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          Kategorie: {c}
                        </option>
                      ))}
                    </select>

                    {/* DocType Filter */}
                    <select
                      value={selectedDocTypeFilter}
                      onChange={(e) => setSelectedDocTypeFilter(e.target.value)}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      <option value="All">Alle DocTypes</option>
                      {DOCUMENT_TYPES_CATALOG.map((d) => (
                        <option key={d.type} value={d.type}>
                          DocType: {d.type} ({d.label})
                        </option>
                      ))}
                    </select>

                    {/* Lifecycle Filter */}
                    <select
                      value={selectedLifecycleFilter}
                      onChange={(e) => setSelectedLifecycleFilter(e.target.value)}
                      className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      <option value="All">Alle Lifecycle Phasen</option>
                      {LIFECYCLE_STAGES_LIST.map((l) => (
                        <option key={l.stage} value={l.stage}>
                          Phase: {l.stage}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Search Box */}
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Komponente, ID, API, Maintainer suchen..."
                      className="px-3 pl-8 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono w-64"
                    />
                    <Icons.Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                  </div>
                </div>

                {/* Components Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredRegistryComponents.map((comp) => (
                    <div
                      key={comp.id}
                      onClick={() => setSelectedComponent(comp)}
                      className="p-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/60 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-xs group"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
                              {comp.id}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                              {comp.docType || 'COMP'}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">
                            {comp.lifecycleStage || comp.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-white text-xs group-hover:text-cyan-300 transition-colors">
                          {comp.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                          {comp.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>{comp.language} • {comp.category}</span>
                        <span className="text-cyan-400 group-hover:underline">SOM öffnen →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Handbook 31 Chapters Split View */
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar: Chapters & Subsections Tree */}
          <aside className="w-80 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0">
            {/* Search and Category Filter */}
            <div className="p-3 border-b border-slate-800 space-y-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="31 Kapitel & SOM durchsuchen..."
                  className="w-full px-3 pl-8 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
                <Icons.Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-3" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Category pills */}
              <div className="flex gap-1 overflow-x-auto pb-1 custom-scrollbar text-[10px] font-mono">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-0.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-cyan-600 text-white font-bold'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Chapters & Subsections List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {filteredChapters.map((chapter) => {
                const isChapterActive = currentChapter.id === chapter.id;

                return (
                  <div key={chapter.id} className="space-y-0.5">
                    {/* Chapter Header */}
                    <button
                      onClick={() => {
                        setSelectedChapterId(chapter.id);
                        setSelectedSubsectionId(chapter.subsections[0].id);
                      }}
                      className={`w-full text-left p-2 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                        isChapterActive
                          ? 'bg-slate-800/90 text-white font-bold border border-slate-700/60'
                          : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span className="w-6 h-6 rounded-lg bg-slate-900 text-cyan-400 border border-slate-800 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                          {chapter.number}
                        </span>
                        <span className="text-xs truncate font-mono">{chapter.title}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {chapter.subsections.length}
                      </span>
                    </button>

                    {/* Subsections if chapter is active */}
                    {isChapterActive && (
                      <div className="pl-7 pr-1 py-1 space-y-0.5">
                        {chapter.subsections.map((sub) => {
                          const isSubActive = currentSubsection.id === sub.id;
                          return (
                            <button
                              key={sub.id}
                              onClick={() => setSelectedSubsectionId(sub.id)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer ${
                                isSubActive
                                  ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                              }`}
                            >
                              <span className="truncate">{sub.title}</span>
                              <span className="text-[9px] font-mono text-slate-500 shrink-0 ml-1">
                                {sub.id}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Main Panel: Article Content Viewer */}
          <main className="flex-1 overflow-y-auto bg-slate-900/40 flex flex-col custom-scrollbar">
            {/* Subsection Breadcrumb Header */}
            <div className="p-6 border-b border-slate-800 bg-slate-950 shrink-0">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-2">
                <span>Kapitel {currentChapter.number}</span>
                <span>/</span>
                <span className="text-cyan-400 font-bold">{currentSubsection.id}</span>
                <span>/</span>
                <span className="text-slate-300">{currentChapter.title}</span>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-white tracking-wide">
                    {currentSubsection.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">{currentSubsection.summary}</p>
                </div>

                {/* Action Tags */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {currentSubsection.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 border border-slate-800 text-[10px] font-mono"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Subsection Blocks */}
            <div className="p-6 space-y-6 flex-1">
              {currentSubsection.content.map((block, idx) => {
                // Render ASCII diagrams
                if (block.type === 'ascii-diagram') {
                  return (
                    <div
                      key={idx}
                      className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-2 relative group"
                    >
                      <div className="flex items-center justify-between">
                        {block.title && (
                          <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                            {block.title}
                          </h4>
                        )}
                        <button
                          onClick={() => handleCopyText(block.content || '', `diag-${idx}`)}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800 rounded-lg text-[10px] font-mono cursor-pointer transition-colors"
                        >
                          {isCopiedNotice === `diag-${idx}` ? 'Kopiert!' : 'Kopieren'}
                        </button>
                      </div>
                      <pre className="p-4 bg-slate-900/90 rounded-xl border border-slate-800/80 text-xs font-mono text-cyan-300 overflow-x-auto custom-scrollbar leading-relaxed">
                        {block.content}
                      </pre>
                    </div>
                  );
                }

                // Render Code Blocks
                if (block.type === 'code') {
                  return (
                    <div
                      key={idx}
                      className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">
                          {block.codeLang || 'Code'}
                        </span>
                        <button
                          onClick={() => handleCopyText(block.content || '', `code-${idx}`)}
                          className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-800 rounded-lg text-[10px] font-mono cursor-pointer transition-colors"
                        >
                          {isCopiedNotice === `code-${idx}` ? 'Kopiert!' : 'Code kopieren'}
                        </button>
                      </div>
                      <pre className="p-4 bg-slate-900/90 rounded-xl border border-slate-800/80 text-xs font-mono text-emerald-400 overflow-x-auto custom-scrollbar leading-relaxed">
                        {block.content}
                      </pre>
                    </div>
                  );
                }

                // Render Tables
                if (block.type === 'table' && block.headers && block.rows) {
                  return (
                    <div
                      key={idx}
                      className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-sm"
                    >
                      {block.title && (
                        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/80">
                          <h4 className="text-xs font-mono font-bold text-slate-300 uppercase">
                            {block.title}
                          </h4>
                        </div>
                      )}
                      <div className="overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800 text-[11px]">
                            <tr>
                              {block.headers.map((h, hIdx) => (
                                <th key={hIdx} className="px-4 py-2.5 font-bold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {block.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-slate-900/40 transition-colors">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="px-4 py-2 text-slate-300 text-[11px]">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                }

                // Render Callout
                if (block.type === 'callout') {
                  const calloutStyles = {
                    info: 'border-cyan-500/50 bg-cyan-950/30 text-cyan-200',
                    warning: 'border-amber-500/50 bg-amber-950/30 text-amber-200',
                    security: 'border-purple-500/50 bg-purple-950/30 text-purple-200',
                    tip: 'border-emerald-500/50 bg-emerald-950/30 text-emerald-200'
                  };
                  const currentStyle = calloutStyles[block.calloutType || 'info'];

                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border ${currentStyle} space-y-1.5`}
                    >
                      {block.title && (
                        <h4 className="text-xs font-mono font-black uppercase flex items-center gap-2">
                          <span>🛡️</span>
                          <span>{block.title}</span>
                        </h4>
                      )}
                      <p className="text-xs leading-relaxed font-sans">{block.content}</p>
                    </div>
                  );
                }

                // Render Troubleshooting Playbook
                if (block.type === 'troubleshoot-box' && block.troubleshoot) {
                  return (
                    <div
                      key={idx}
                      className="p-5 bg-slate-950 rounded-2xl border border-red-900/60 space-y-3 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="font-bold text-red-400 uppercase tracking-wider text-[11px]">
                          ⚠️ Troubleshooting Playbook
                        </span>
                        <span className="text-[10px] text-slate-500">
                          Problem → Ursache → Diagnose → Lösung → Prävention
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Problem:</span>
                          <span className="text-red-300 font-sans">{block.troubleshoot.problem}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Ursache:</span>
                          <span className="text-slate-300 font-sans">{block.troubleshoot.cause}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Diagnose:</span>
                          <span className="text-amber-300 font-mono text-[11px] bg-slate-900 px-2 py-0.5 rounded block mt-0.5">
                            {block.troubleshoot.diagnosis}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Lösung:</span>
                          <span className="text-emerald-300 font-sans">{block.troubleshoot.solution}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold block text-[10px] uppercase">Prävention:</span>
                          <span className="text-indigo-300 font-sans">{block.troubleshoot.prevention}</span>
                        </div>
                      </div>
                    </div>
                  );
                }

                // Default text block
                return (
                  <div key={idx} className="space-y-2">
                    {block.title && <h3 className="text-sm font-bold text-white">{block.title}</h3>}
                    {block.content && (
                      <p className="text-xs text-slate-300 leading-relaxed font-sans">{block.content}</p>
                    )}
                  </div>
                );
              })}

              {/* Special Interactive Section for Chapter 30: Master Registry Explorer */}
              {currentChapter.id === '30' && (
                <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        <span>Interactive Master Registry & CMDB</span>
                        <span className="text-xs font-mono text-cyan-400">
                          ({registryComponents.length} registrierte Komponenten)
                        </span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        Klicken Sie auf ein Modul, um das 9-Ebenen Software Object Model (SOM) einzusehen.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {registryComponents.map((comp) => (
                      <div
                        key={comp.id}
                        onClick={() => setSelectedComponent(comp)}
                        className="p-3.5 bg-slate-950 hover:bg-slate-900/90 border border-slate-800 hover:border-cyan-500/60 rounded-2xl transition-all cursor-pointer flex flex-col justify-between gap-2 shadow-xs group"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
                              {comp.id}
                            </span>
                            <span className="text-[10px] font-mono text-emerald-400 font-bold">
                              {comp.status}
                            </span>
                          </div>
                          <h4 className="font-bold text-white text-xs group-hover:text-cyan-300 transition-colors">
                            {comp.name}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                            {comp.description}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                          <span>Sprache: <strong className="text-slate-300">{comp.language}</strong></span>
                          <span className="text-indigo-400 group-hover:underline">SOM Details →</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Navigation (Prev / Next Article) */}
            <div className="p-6 border-t border-slate-800 bg-slate-950 flex items-center justify-between gap-4 mt-auto">
              {prevItem ? (
                <button
                  onClick={() => handleJumpToSection(prevItem.chapter.id, prevItem.sub.id)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-mono flex items-center gap-2 border border-slate-800 cursor-pointer transition-colors"
                >
                  <span>←</span>
                  <span>{prevItem.sub.title}</span>
                </button>
              ) : (
                <div />
              )}

              {nextItem ? (
                <button
                  onClick={() => handleJumpToSection(nextItem.chapter.id, nextItem.sub.id)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
                >
                  <span>{nextItem.sub.title}</span>
                  <span>→</span>
                </button>
              ) : (
                <div />
              )}
            </div>
          </main>
        </div>
      )}

      {/* Component Detail CMDB Modal (SOM 9-Layer Inspector) */}
      {selectedComponent && (
        <ComponentDetailModal
          isOpen={Boolean(selectedComponent)}
          onClose={() => setSelectedComponent(null)}
          component={selectedComponent}
          onSelectDependency={(depId) => {
            const found = registryComponents.find((c) => c.id === depId || c.shortId === depId);
            if (found) {
              setSelectedComponent(found);
            }
          }}
        />
      )}
    </div>
  );
};
