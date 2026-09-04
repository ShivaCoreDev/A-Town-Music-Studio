import React, { useState, useMemo } from 'react';
import { Icons } from '../../../constants';
import { DependencyGraphNode, MasterRegistryComponent } from '../../types/wikiTypes';
import { DEPENDENCY_GRAPH_DATA } from '../../data/globusWikiExtendedData';

interface DependencyGraphViewProps {
  onSelectComponent?: (comp: MasterRegistryComponent) => void;
  registryComponents: MasterRegistryComponent[];
}

export const DependencyGraphView: React.FC<DependencyGraphViewProps> = ({
  onSelectComponent,
  registryComponents
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('GOS-ROOT');
  const [activeGroupFilter, setActiveGroupFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAsciiView, setShowAsciiView] = useState(false);

  const selectedNode = useMemo(() => {
    return DEPENDENCY_GRAPH_DATA.nodes.find((n) => n.id === selectedNodeId) || DEPENDENCY_GRAPH_DATA.nodes[0];
  }, [selectedNodeId]);

  // Find linked Master Registry component if present
  const linkedComponent = useMemo(() => {
    if (!selectedNode.componentId) return null;
    return registryComponents.find((c) => c.id === selectedNode.componentId) || null;
  }, [selectedNode, registryComponents]);

  // Compute upstream parents (nodes that list current node in their dependencies)
  const upstreamParents = useMemo(() => {
    return DEPENDENCY_GRAPH_DATA.nodes.filter((n) => n.dependencies.includes(selectedNode.id));
  }, [selectedNode]);

  // Compute downstream children (nodes this node depends on)
  const downstreamChildren = useMemo(() => {
    return DEPENDENCY_GRAPH_DATA.nodes.filter((n) => selectedNode.dependencies.includes(n.id));
  }, [selectedNode]);

  // Grouped layers for structured rendering
  const layers = useMemo(() => {
    const layerMap: Record<number, DependencyGraphNode[]> = {};
    DEPENDENCY_GRAPH_DATA.nodes.forEach((node) => {
      if (!layerMap[node.layer]) layerMap[node.layer] = [];
      layerMap[node.layer].push(node);
    });
    return layerMap;
  }, []);

  const layerTitles: Record<number, { title: string; desc: string; badge: string }> = {
    0: { title: 'Layer 0: Host Operating System', desc: 'Hardware Abstraction, Memory Enclave & Root Kernel', badge: 'GOS-ROOT' },
    1: { title: 'Layer 1: Core Subsystems', desc: 'Creative Studio Engine & Autonomous AI Orchestration', badge: 'ENGINES' },
    2: { title: 'Layer 2: Interfaces & Models', desc: 'UI Shell, Creative Apps, Multi-Agent & Neural Models', badge: 'COMPONENTS' },
    3: { title: 'Layer 3: Universal Runtime', desc: 'Posix / WASM Sandbox, Virtual Machine & Interconnect', badge: 'RUNTIME' },
    4: { title: 'Layer 4: Interconnect Services', desc: 'System APIs, Hardware Drivers & Native Plugin Host', badge: 'SERVICES' },
    5: { title: 'Layer 5: Decentralized Consensus', desc: 'A-TownChain Layer-1 Cryptographic Verification', badge: 'LEDGER' },
    6: { title: 'Layer 6: Distributed Clients', desc: 'Consensus Nodes, Custody Wallets & Network Mining', badge: 'NODES' }
  };

  const asciiTree = `
Globus OS (Layer 0)
                       │
              ┌────────┴────────┐
              ↓                 ↓
          Aurora             ShivaCore (Layer 1)
              │                 │
       ┌──────┼──────┐      ┌───┼────┐
       ↓      ↓      ↓      ↓   ↓    ↓
     UI     Apps    Shell  AI  Agent Model (Layer 2)
       │             │
       └──────┬──────┘
              ↓
           Runtime (Layer 3)
              │
      ┌───────┼────────┐
      ↓       ↓        ↓
    APIs    Services  Plugins (Layer 4)
      │
      ↓
 Blockchain (Layer 5)
      │
 ┌────┼─────┐
 ↓    ↓     ↓
Node Wallet Miner (Layer 6)
  `.trim();

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-black text-white">Abhängigkeitsgraph & Systemtopologie</span>
            <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold border border-cyan-500/30">
              Abschnitt 32 • Dependency Map
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Visualisierung der hierarchischen Schichtenabhängigkeiten von Globus OS, Aurora, ShivaCore und A-TownChain.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAsciiView(!showAsciiView)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer border ${
              showAsciiView
                ? 'bg-cyan-600 text-white border-cyan-500'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            {showAsciiView ? 'Graph-Ansicht' : 'ASCII-Diagramm'}
          </button>

          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Knoten suchen (z. B. ShivaCore, Node)..."
              className="px-3 pl-8 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono w-56"
            />
            <Icons.Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
          </div>
        </div>
      </div>

      {showAsciiView ? (
        /* ASCII Tree View */
        <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              System-Abhängigkeitsgraph (ASCII-Export)
            </h3>
            <button
              onClick={() => navigator.clipboard.writeText(asciiTree)}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800 rounded-lg text-xs font-mono cursor-pointer"
            >
              ASCII Kopieren
            </button>
          </div>
          <pre className="p-5 bg-slate-900/90 rounded-2xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto custom-scrollbar leading-relaxed">
            {asciiTree}
          </pre>
        </div>
      ) : (
        /* Interactive Layered Visual Graph */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Visual Hierarchy (Left 2 Columns) */}
          <div className="lg:col-span-2 space-y-4">
            {Object.keys(layers)
              .map(Number)
              .sort((a, b) => a - b)
              .map((layerNum) => {
                const info = layerTitles[layerNum];
                const layerNodes = layers[layerNum].filter((n) => {
                  if (!searchQuery) return true;
                  return (
                    n.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    n.id.toLowerCase().includes(searchQuery.toLowerCase())
                  );
                });

                if (layerNodes.length === 0) return null;

                return (
                  <div
                    key={layerNum}
                    className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-3 relative group hover:border-slate-700/80 transition-all"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-cyan-400">{info.title}</span>
                        <span className="text-[10px] text-slate-500 font-sans hidden sm:inline">— {info.desc}</span>
                      </div>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800 font-bold">
                        {info.badge}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {layerNodes.map((node) => {
                        const isSelected = selectedNode.id === node.id;
                        const isParent = upstreamParents.some((p) => p.id === node.id);
                        const isChild = downstreamChildren.some((c) => c.id === node.id);

                        let borderStyle = 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300';
                        if (isSelected) {
                          borderStyle = 'border-cyan-500 bg-cyan-950/40 text-white ring-2 ring-cyan-500/40 shadow-lg';
                        } else if (isParent) {
                          borderStyle = 'border-indigo-500/70 bg-indigo-950/30 text-indigo-200';
                        } else if (isChild) {
                          borderStyle = 'border-emerald-500/70 bg-emerald-950/30 text-emerald-200';
                        }

                        return (
                          <div
                            key={node.id}
                            onClick={() => setSelectedNodeId(node.id)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 select-none ${borderStyle}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800 font-bold">
                                {node.id}
                              </span>
                              <span className="w-2 h-2 rounded-full bg-emerald-400" title="Online & Validated" />
                            </div>

                            <span className="text-xs font-bold truncate">{node.label}</span>

                            <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 pt-1 border-t border-slate-800/40">
                              <span>Dep: {node.dependencies.length}</span>
                              {isSelected && <span className="text-cyan-400 font-bold">Aktiv</span>}
                              {isParent && <span className="text-indigo-400 font-bold">Elter</span>}
                              {isChild && <span className="text-emerald-400 font-bold">Kind</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Node Inspector Panel (Right Column) */}
          <div className="p-5 bg-slate-950 rounded-3xl border border-slate-800 shadow-xl space-y-4 h-fit sticky top-4">
            <div className="border-b border-slate-800 pb-3">
              <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold tracking-wider">
                Knoten-Inspektor
              </span>
              <h3 className="text-base font-black text-white mt-1 flex items-center gap-2">
                <span>{selectedNode.label}</span>
                <span className="text-xs font-mono text-slate-500">[{selectedNode.id}]</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Gruppe: <strong className="text-slate-200 uppercase font-mono">{selectedNode.group}</strong> | Schicht: {selectedNode.layer}
              </p>
            </div>

            {/* Upstream Parents */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold block">
                ↑ Benötigt von (Elternknoten) [{upstreamParents.length}]:
              </span>
              {upstreamParents.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Root-Knoten (keine übergeordneten Abhängigkeiten)</p>
              ) : (
                <div className="space-y-1">
                  {upstreamParents.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedNodeId(p.id)}
                      className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-indigo-300 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <span>{p.label}</span>
                      <span className="text-[10px] text-slate-500">{p.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Downstream Children */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">
                ↓ Hängt ab von (Kindknoten) [{downstreamChildren.length}]:
              </span>
              {downstreamChildren.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Keine nachgelagerten Abhängigkeiten (Terminal Node)</p>
              ) : (
                <div className="space-y-1">
                  {downstreamChildren.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedNodeId(c.id)}
                      className="w-full text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-mono text-emerald-300 flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <span>{c.label}</span>
                      <span className="text-[10px] text-slate-500">{c.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Linked Master Registry Component Details */}
            {linkedComponent ? (
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-cyan-400 font-bold">
                      {linkedComponent.id}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-bold font-mono">
                      {linkedComponent.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-xs">{linkedComponent.name}</h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{linkedComponent.description}</p>
                </div>

                <button
                  onClick={() => onSelectComponent && onSelectComponent(linkedComponent)}
                  className="w-full py-2.5 bg-linear-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs font-mono shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5"
                >
                  <Icons.Cpu className="w-3.5 h-3.5" />
                  <span>Software Object Model (SOM) öffnen</span>
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-slate-800">
                <p className="text-[11px] text-slate-500 italic">
                  Dieser Architektur-Knoten bündelt Subsysteme ({selectedNode.dependencies.length} Kind-Elemente).
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
