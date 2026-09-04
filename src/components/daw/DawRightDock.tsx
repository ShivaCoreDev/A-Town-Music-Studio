import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { DawTrack } from '../../types/toolchainTypes';
import { AiAssistantDialogue } from '../../types/dawTypes';

interface DawRightDockProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTrack: DawTrack;
  onUpdateTrackVolume: (vol: number) => void;
  onUpdateTrackPan: (pan: number) => void;
  onApplyShivaFix: (actionType: string, params: any) => void;
}

type RightDockTab = 'inspector' | 'properties' | 'effects' | 'ai_assistant' | 'asset_info';

export const DawRightDock: React.FC<DawRightDockProps> = ({
  isOpen,
  onClose,
  selectedTrack,
  onUpdateTrackVolume,
  onUpdateTrackPan,
  onApplyShivaFix
}) => {
  const [activeTab, setActiveTab] = useState<RightDockTab>('ai_assistant');
  const [isPinned, setIsPinned] = useState(true);

  // ShivaCore Music Assistant dialogues
  const [dialogues, setDialogues] = useState<AiAssistantDialogue[]>([
    {
      id: 'd1',
      timestamp: '14:22:05',
      userQuery: 'Der Bass klingt zu matschig.',
      shivaAnalysis: 'Ich habe einen akustischen Frequenzkonflikt bei 55–80 Hz zwischen Kick-Drum und Sub-Bass erkannt (Phasen-Auslöschung & Matsch-Zone).',
      recommendedAction: {
        label: 'Auto-Sidechain & Dynamic Notch Cut (-3.5 dB @ 65 Hz)',
        actionType: 'EQ_CUT',
        parameters: { freqHz: 65, gainDb: -3.5, q: 2.1 }
      },
      status: 'PENDING'
    }
  ]);

  const [assistantInput, setAssistantInput] = useState('');
  const [explanationMessage, setExplanationMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFix = (dialogueId: string) => {
    const d = dialogues.find((x) => x.id === dialogueId);
    if (!d) return;

    onApplyShivaFix(d.recommendedAction.actionType, d.recommendedAction.parameters);
    setDialogues((prev) =>
      prev.map((item) => (item.id === dialogueId ? { ...item, status: 'APPLIED' } : item))
    );
  };

  const handleExplain = (dialogueId: string) => {
    setExplanationMessage(
      'Akustische Analyse: Sowohl die Kick-Drum (Peak bei 60 Hz) als auch die 808-Bassline beanspruchen denselben Low-End-Bereich. Durch ein dynamisches Sidechain-Ducking und einen präzisen 65-Hz-Notch-Filter schaffen wir Transparenz und Punch.'
    );
  };

  const handleCancel = (dialogueId: string) => {
    setDialogues((prev) =>
      prev.map((item) => (item.id === dialogueId ? { ...item, status: 'DISMISSED' } : item))
    );
  };

  const handleSubmitUserQuery = () => {
    if (!assistantInput.trim()) return;

    const newDialogue: AiAssistantDialogue = {
      id: `d_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      userQuery: assistantInput,
      shivaAnalysis: `Akustischer Scan für „${assistantInput}“: Ausgewogene Anpassung der Gain-Staging-Parameter und Raumtiefe berechnet.`,
      recommendedAction: {
        label: 'Wende optimierten Algorithmus auf den Mix an',
        actionType: 'ENERGY_BOOST',
        parameters: { boost: 2.0, target: selectedTrack.name }
      },
      status: 'PENDING'
    };

    setDialogues((prev) => [newDialogue, ...prev]);
    setAssistantInput('');
  };

  return (
    <aside className="w-80 lg:w-96 bg-slate-950 border-l border-slate-800 text-slate-200 flex flex-col shrink-0 h-full z-20 select-none">
      {/* Header */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icons.Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-black uppercase tracking-wider text-white">Right Dock</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsPinned(!isPinned)}
            className={`p-1.5 rounded hover:bg-slate-800 text-xs ${
              isPinned ? 'text-indigo-400' : 'text-slate-500'
            }`}
            title={isPinned ? 'Unpin Dock' : 'Pin Dock'}
          >
            📌
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white text-xs cursor-pointer"
            title="Collapse Dock"
          >
            ✕
          </button>
        </div>
      </div>

      {/* 5 Tabs: Inspector, Properties, Effects, AI Assistant, Asset Info */}
      <div className="grid grid-cols-5 border-b border-slate-800 bg-slate-950 text-[10px] font-bold text-center">
        {(
          [
            { id: 'inspector', label: 'Inspect', icon: Icons.Sliders },
            { id: 'properties', label: 'Props', icon: Icons.Folder },
            { id: 'effects', label: 'FX', icon: Icons.Sliders },
            { id: 'ai_assistant', label: 'Shiva', icon: Icons.Bot, badge: 'AI' },
            { id: 'asset_info', label: 'Asset', icon: Icons.Share2 },
          ] as { id: RightDockTab; label: string; icon: any; badge?: string }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 flex flex-col items-center gap-0.5 border-b-2 transition-colors cursor-pointer ${
                isActive
                  ? 'border-indigo-500 text-white bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <div className="relative">
                <Icon className="w-3.5 h-3.5" />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 w-1.5 h-1.5 rounded-full bg-purple-400" />
                )}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-4 text-xs">
        {/* TAB 1: INSPECTOR */}
        {activeTab === 'inspector' && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
              <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                Selected Track: {selectedTrack.name}
              </div>

              {/* Volume & Pan */}
              <div className="space-y-2">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Fader Volume</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {Math.round(selectedTrack.volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={selectedTrack.volume}
                  onChange={(e) => onUpdateTrackVolume(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />

                <div className="flex justify-between text-[11px] pt-1">
                  <span className="text-slate-400">Panorama (Pan)</span>
                  <span className="font-mono text-cyan-400 font-bold">
                    {selectedTrack.pan === 0
                      ? 'Center'
                      : selectedTrack.pan > 0
                      ? `R ${Math.round(selectedTrack.pan * 100)}`
                      : `L ${Math.round(Math.abs(selectedTrack.pan) * 100)}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-1"
                  max="1"
                  step="0.05"
                  value={selectedTrack.pan}
                  onChange={(e) => onUpdateTrackPan(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Routing */}
              <div className="pt-2 border-t border-slate-800 space-y-1">
                <div className="text-[10px] text-slate-500 font-mono">Output Routing</div>
                <select className="w-full px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white">
                  <option>Master Bus (Stereo Out 1/2)</option>
                  <option>Drum Bus (Submix A)</option>
                  <option>Vocal Bus (Sidechain Ready)</option>
                </select>
              </div>
            </div>

            {/* Insert FX Rack */}
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Insert FX Chain</span>
                <span className="text-[10px] text-indigo-400 font-mono">3 Slots</span>
              </div>
              {['1. Aurora Neural EQ', '2. Analog Bus Comp', '3. Stereo Spatial Expander'].map((fx, i) => (
                <div
                  key={i}
                  className="p-2 bg-slate-950 rounded-lg border border-slate-800/80 flex items-center justify-between"
                >
                  <span className="text-white font-semibold">{fx}</span>
                  <span className="text-[9px] px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-xs">
                    ACTIVE
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: TRACK PROPERTIES */}
        {activeTab === 'properties' && (
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">Track Engine Properties</div>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex justify-between border-b border-slate-800/60 pb-1">
                <span className="text-slate-400">Track ID:</span>
                <span className="text-white">{selectedTrack.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-1">
                <span className="text-slate-400">Audio Channels:</span>
                <span className="text-white">Stereo 32-Bit Float</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-1">
                <span className="text-slate-400">PDC Delay Comp:</span>
                <span className="text-emerald-400">0 Samples (0.0 ms)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phase Invert:</span>
                <span className="text-slate-400">Normal (0°)</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: EFFECTS */}
        {activeTab === 'effects' && (
          <div className="space-y-3">
            <div className="text-[10px] font-mono uppercase text-slate-500 font-bold">Quick Macro Controls</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400">DRIVE / HEAT</div>
                <div className="text-lg font-black text-rose-400 font-mono my-1">+4.2 dB</div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="w-1/2 h-full bg-rose-500" />
                </div>
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400">AIR / SHINE</div>
                <div className="text-lg font-black text-cyan-400 font-mono my-1">+2.0 dB</div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="w-2/3 h-full bg-cyan-500" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SHIVACORE AI ASSISTANT (Section 15 Specification) */}
        {activeTab === 'ai_assistant' && (
          <div className="space-y-3">
            {/* ShivaCore Header Panel */}
            <div className="p-3 bg-indigo-950/40 rounded-2xl border border-indigo-800/70 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                  <Icons.Bot className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-white text-xs">SHIVACORE MUSIC AI</div>
                  <div className="text-[10px] text-indigo-300">Konflikt-Erkennung & Auto-Tuning</div>
                </div>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            {/* Dialogues list */}
            <div className="space-y-3">
              {dialogues.map((dlg) => (
                <div
                  key={dlg.id}
                  className="bg-slate-900 rounded-2xl p-4 border border-slate-800 space-y-3 shadow-md"
                >
                  {/* User Query */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-slate-400">User:</span>
                    <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-white font-medium text-xs">
                      „{dlg.userQuery}“
                    </div>
                  </div>

                  {/* ShivaCore Analysis */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-indigo-400 font-bold">ShivaCore:</span>
                    <div className="p-2.5 bg-indigo-950/30 rounded-xl border border-indigo-900/60 text-slate-200 text-xs">
                      {dlg.shivaAnalysis}
                    </div>
                  </div>

                  {/* Recommended Action Card */}
                  <div className="p-2.5 bg-slate-950 rounded-xl border border-indigo-500/30 text-[11px] font-mono text-emerald-400">
                    ⚡ {dlg.recommendedAction.label}
                  </div>

                  {/* Action Buttons: [Fix] [Explain] [Cancel] */}
                  {dlg.status === 'PENDING' ? (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => handleFix(dlg.id)}
                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-colors shadow-sm cursor-pointer"
                      >
                        [ Fix ]
                      </button>
                      <button
                        onClick={() => handleExplain(dlg.id)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        [ Explain ]
                      </button>
                      <button
                        onClick={() => handleCancel(dlg.id)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                      >
                        [ Cancel ]
                      </button>
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono font-bold text-center py-1 text-emerald-400">
                      ✓ Aktion erfolgreich angewendet & im Mix aktiv.
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Explanation Modal box if clicked */}
            {explanationMessage && (
              <div className="p-3 bg-purple-950/40 rounded-xl border border-purple-800 text-purple-200 text-[11px] relative space-y-1">
                <button
                  onClick={() => setExplanationMessage(null)}
                  className="absolute top-2 right-2 text-purple-400 hover:text-white text-xs"
                >
                  ✕
                </button>
                <div className="font-bold">Akustische Erklärung:</div>
                <p>{explanationMessage}</p>
              </div>
            )}

            {/* User Input Bar */}
            <div className="pt-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={assistantInput}
                  onChange={(e) => setAssistantInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmitUserQuery()}
                  placeholder="Frag ShivaCore... (z. B. 'Hook mehr Punch')"
                  className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={handleSubmitUserQuery}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ASSET INFO */}
        {activeTab === 'asset_info' && (
          <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 space-y-3 font-mono text-[11px]">
            <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">ATC Asset Provenance</div>
            <div className="space-y-2">
              <div>
                <span className="text-slate-500">Asset ID:</span>
                <div className="text-white font-bold truncate">ATC-AUR-2026-X994B</div>
              </div>
              <div>
                <span className="text-slate-500">Master Hash:</span>
                <div className="text-emerald-400 truncate">e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855</div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Blockchain:</span>
                <span className="text-amber-400">A-TownChain Testnet</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
