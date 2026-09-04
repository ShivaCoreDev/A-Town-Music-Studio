import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { MasterRegistryComponent, SoftwareLifecycleStage } from '../../types/wikiTypes';
import { toSoftwareObjectModel, LIFECYCLE_STAGES_LIST } from '../../data/globusWikiExtendedData';

interface ComponentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  component: MasterRegistryComponent | null;
  onSelectDependency?: (depId: string) => void;
}

export const ComponentDetailModal: React.FC<ComponentDetailModalProps> = ({
  isOpen,
  onClose,
  component,
  onSelectDependency
}) => {
  const [activeTab, setActiveTab] = useState<'som' | 'raw' | 'ascii'>('som');

  if (!isOpen || !component) return null;

  const som = toSoftwareObjectModel(component);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(som, null, 2));
  };

  // Compute 11-step lifecycle index
  const currentStageIndex = LIFECYCLE_STAGES_LIST.findIndex((s) => s.stage === som.lifecycle.stage);

  // Generate ASCII representation matching user's spec
  const asciiSom = `
${som.identity.id}
│
├── Type: ${som.identity.type}
├── Project: ${som.ownership.project}
├── Runtime: ${som.runtime.os} (${som.runtime.cpu})
├── Languages:
│   └── ${component.language}
│
├── Components:
${som.architecture.components.map((c) => `│   ├── ${c}`).join('\n')}
│
├── APIs:
${som.api.endpoints.map((a) => `│   ├── ${a}`).join('\n')}
│
└── Security:
    ├── Trust Level: ${som.security.trustLevel}
    ├── Permissions: ${som.security.permissions.slice(0, 2).join(', ')}
    ├── Audit: ${som.security.auditStatus}
    └── Signing: ${som.security.signing}
  `.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in select-none">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-cyan-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center text-sm font-black font-mono shadow-md">
              {component.shortId.split('-')[1] || 'SOM'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">{component.name}</h3>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {component.id}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800">
                  {som.identity.docId || `COMP-${component.shortId}-001`}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Software Object Model (SOM v1.0) • {som.ownership.project} • {component.version}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tab switchers */}
            <div className="hidden sm:flex items-center bg-slate-900 rounded-xl p-0.5 border border-slate-800 text-xs font-mono">
              <button
                onClick={() => setActiveTab('som')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'som' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                SOM 9-Ebenen
              </button>
              <button
                onClick={() => setActiveTab('ascii')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'ascii' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                ASCII Baum
              </button>
              <button
                onClick={() => setActiveTab('raw')}
                className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'raw' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                JSON Schema
              </button>
            </div>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar text-xs">
          {activeTab === 'ascii' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 font-bold uppercase">
                  ASCII Software Object Tree (Section 31)
                </span>
                <button
                  onClick={() => navigator.clipboard.writeText(asciiSom)}
                  className="px-3 py-1 bg-slate-800 text-cyan-400 border border-slate-700 rounded-lg text-xs font-mono cursor-pointer"
                >
                  Kopieren
                </button>
              </div>
              <pre className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed custom-scrollbar">
                {asciiSom}
              </pre>
            </div>
          ) : activeTab === 'raw' ? (
            <pre className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto custom-scrollbar">
              {JSON.stringify(som, null, 2)}
            </pre>
          ) : (
            /* SOM 9-Layer Detailed Inspector */
            <div className="space-y-6">
              {/* Description */}
              <div className="p-3.5 bg-slate-950 rounded-2xl border border-slate-800 text-slate-300 leading-relaxed">
                {component.description}
              </div>

              {/* 33. Software Lifecycle Stepper */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">
                    33. Software Lifecycle State Engine:
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-800">
                    Stufe {currentStageIndex + 1}/11: {som.lifecycle.stage}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-linear-to-r from-cyan-500 via-indigo-500 to-emerald-400 h-2 transition-all duration-500"
                    style={{ width: `${((currentStageIndex + 1) / 11) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between text-[9px] font-mono text-slate-500 overflow-x-auto pt-1 gap-1 custom-scrollbar">
                  {LIFECYCLE_STAGES_LIST.map((st, i) => (
                    <span
                      key={st.stage}
                      className={`whitespace-nowrap px-1 rounded ${
                        i <= currentStageIndex ? 'text-cyan-400 font-bold' : 'text-slate-600'
                      }`}
                    >
                      {st.stage}
                    </span>
                  ))}
                </div>
              </div>

              {/* 9 SOM Layers Grid */}
              <div className="space-y-3 font-mono text-xs">
                {/* 1. Identity & 2. Ownership */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs">
                      <span>🆔</span>
                      <span className="uppercase">1. Identity</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div>ID: <strong className="text-white">{som.identity.id}</strong></div>
                      <div>Doc-ID: <strong className="text-indigo-400">{som.identity.docId}</strong></div>
                      <div>Typ: <strong className="text-cyan-300">{som.identity.type}</strong></div>
                      <div>Version: <strong className="text-emerald-400">{som.identity.version}</strong></div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-purple-400 font-bold text-xs">
                      <span>🏛️</span>
                      <span className="uppercase">2. Ownership</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div>Projekt: <strong className="text-white">{som.ownership.project}</strong></div>
                      <div>Maintainer: <strong className="text-slate-200">{som.ownership.maintainer}</strong></div>
                      <div>Repository: <strong className="text-cyan-400 text-[10px] break-all">{som.ownership.repository}</strong></div>
                      <div>Lizenz: <strong className="text-amber-300">{som.ownership.license}</strong></div>
                    </div>
                  </div>
                </div>

                {/* 3. Architecture */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-1.5 text-blue-400 font-bold text-xs">
                    <span>🏗️</span>
                    <span className="uppercase">3. Architecture & Dependencies</span>
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 uppercase text-[10px] block">Elternknoten:</span>
                      <span className="text-white font-bold">{som.architecture.parent || 'Root Operating System'}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 uppercase text-[10px] block">Teilkomponenten:</span>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {som.architecture.components.map((c) => (
                          <span key={c} className="px-2 py-0.5 rounded bg-slate-900 text-indigo-300 border border-slate-800 text-[10px]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-500 uppercase text-[10px] block">Abhängigkeiten (Dependencies):</span>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {som.architecture.dependencies.map((dep) => (
                          <button
                            key={dep}
                            onClick={() => onSelectDependency && onSelectDependency(dep)}
                            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 text-[10px] cursor-pointer transition-colors"
                          >
                            🔗 {dep}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Runtime & 5. API */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs">
                      <span>⚡</span>
                      <span className="uppercase">4. Runtime Requirements</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div>OS: <span className="text-white">{som.runtime.os}</span></div>
                      <div>CPU: <span className="text-cyan-300">{som.runtime.cpu}</span></div>
                      {som.runtime.gpu && <div>GPU: <span className="text-purple-300">{som.runtime.gpu}</span></div>}
                      <div>RAM: <span className="text-emerald-400">{som.runtime.ram}</span></div>
                      <div>Storage: <span className="text-slate-400">{som.runtime.storage}</span></div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs">
                      <span>🔌</span>
                      <span className="uppercase">5. API & Interfaces</span>
                    </div>
                    <div className="space-y-1.5 text-[11px]">
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase block">Endpoints:</span>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {som.api.endpoints.map((ep) => (
                            <span key={ep} className="px-1.5 py-0.5 rounded bg-slate-900 text-indigo-300 text-[10px] border border-slate-800">
                              {ep}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase block">Events:</span>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {som.api.events.map((ev) => (
                            <span key={ev} className="px-1.5 py-0.5 rounded bg-slate-900 text-emerald-300 text-[10px] border border-slate-800">
                              {ev}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 6. Security & 7. Testing */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs">
                      <span>🛡️</span>
                      <span className="uppercase">6. Security & Enclave</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div>Trust Level: <strong className="text-rose-300">{som.security.trustLevel}</strong></div>
                      <div>Audit: <strong className="text-emerald-400">{som.security.auditStatus}</strong></div>
                      <div>Signatur: <span className="text-purple-300 text-[10px]">{som.security.signing}</span></div>
                      <div className="pt-1">
                        <span className="text-slate-500 text-[10px] uppercase block">Permissions:</span>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {som.security.permissions.map((p) => (
                            <span key={p} className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 text-[10px] border border-slate-800">
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex items-center gap-1.5 text-teal-400 font-bold text-xs">
                      <span>🧪</span>
                      <span className="uppercase">7. Testing & Quality</span>
                    </div>
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div>Testabdeckung: <strong className="text-emerald-400">{som.testing.coveragePercent}%</strong></div>
                      <div>Unit-Tests: <span className="text-slate-300">{som.testing.unit}</span></div>
                      <div>Integration: <span className="text-cyan-300">{som.testing.integration}</span></div>
                      <div>Security Audit: <span className="text-purple-300">{som.testing.security}</span></div>
                    </div>
                  </div>
                </div>

                {/* 8. Operations & 9. Lifecycle */}
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                  <div className="flex items-center gap-1.5 text-lime-400 font-bold text-xs">
                    <span>⚙️</span>
                    <span className="uppercase">8. Operations & Deployment</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300">
                    <div>Installation: <code className="text-cyan-300 bg-slate-900 px-1 py-0.5 rounded">{som.operations.installation}</code></div>
                    <div>Konfiguration: <code className="text-indigo-300 bg-slate-900 px-1 py-0.5 rounded">{som.operations.configuration}</code></div>
                    <div>Monitoring: <code className="text-emerald-300 bg-slate-900 px-1 py-0.5 rounded">{som.operations.monitoring}</code></div>
                    <div>Recovery: <span className="text-slate-400">{som.operations.recovery}</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={handleCopyJson}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors font-mono"
          >
            <Icons.Copy className="w-3.5 h-3.5" />
            <span>SOM Manifest kopieren</span>
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-linear-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs cursor-pointer transition-all shadow-md font-mono"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
};
