import React, { useState } from 'react';
import { Icons } from '../../../constants';
import { MusicVideoScene } from '../../types/toolchainTypes';

export const MusicVideoAiSection: React.FC = () => {
  const [songBpm, setSongBpm] = useState(140);
  const [videoStyle, setVideoStyle] = useState('Cyberpunk Anime / Unreal Engine 5');
  const [isGeneratingScenes, setIsGeneratingScenes] = useState(false);

  const [scenes, setScenes] = useState<MusicVideoScene[]>([
    {
      id: 'scene-1',
      startSec: 0,
      endSec: 15,
      barRange: 'Bars 1-8 (Intro)',
      sceneType: 'Intro establishing shot',
      visualPrompt: 'Regenüberströmte Neon-Metropole bei Nacht, schwebende Fahrzeuge, holographische Globus OS Werbetafeln',
      cameraMovement: 'Slow push in',
      lightingVfx: 'Neon Teal & Purple Rim',
      lipSyncTarget: 'None (B-Roll)'
    },
    {
      id: 'scene-2',
      startSec: 15,
      endSec: 42,
      barRange: 'Bars 9-24 (Verse 1)',
      sceneType: 'Close-up vocal performance',
      visualPrompt: 'Cyber-Künstler im Hoodie mit leuchtendem Audio-Interface, Rap-Performance im Regen',
      cameraMovement: 'Dynamic orbit 360',
      lightingVfx: 'Dark cinematic noir',
      lipSyncTarget: 'Lead Vocalist AI'
    },
    {
      id: 'scene-3',
      startSec: 42,
      endSec: 56,
      barRange: 'Bars 25-32 (Main Hook)',
      sceneType: 'Beat-drop visual flash',
      visualPrompt: 'Massive Explosion von Neonpartikeln, Bass-Schockwellen zerreißen den Raum im Takt des 808',
      cameraMovement: 'FPV fast zoom',
      lightingVfx: 'Strobe on Kick drum',
      lipSyncTarget: 'Avatar'
    },
    {
      id: 'scene-4',
      startSec: 56,
      endSec: 85,
      barRange: 'Bars 33-48 (Drop & Climax)',
      sceneType: 'Action climax',
      visualPrompt: 'Hochgeschwindigkeits-Verfolgungsjagd durch unterirdische Glasfaser-Tunnel der A-TownChain',
      cameraMovement: 'Glitch whip-pan',
      lightingVfx: 'Holographic volumetric fog',
      lipSyncTarget: 'None (B-Roll)'
    }
  ]);

  const handleRegenerateStoryboard = () => {
    setIsGeneratingScenes(true);
    setTimeout(() => {
      setIsGeneratingScenes(false);
    }, 1000);
  };

  return (
    <div className="bg-slate-900 text-white rounded-[32px] p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-linear-to-tr from-pink-600 via-rose-600 to-amber-500 flex items-center justify-center shadow-lg shadow-pink-500/20 text-white">
            <Icons.Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-black tracking-tight">Aurora Music Video AI</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-pink-500/20 text-pink-300 border border-pink-500/30">
                Beat-Sync & Storyboard
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Automatische Schnittpunkt-Generierung nach Takt, Audio-Reaktivität und KI Lip-Sync
            </p>
          </div>
        </div>

        <button
          onClick={handleRegenerateStoryboard}
          disabled={isGeneratingScenes}
          className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow-md transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
        >
          {isGeneratingScenes ? (
            <>
              <Icons.Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>Storyboard kalkuliert...</span>
            </>
          ) : (
            <>
              <Icons.Sliders className="w-3.5 h-3.5" />
              <span>Storyboard neu berechnen →</span>
            </>
          )}
        </button>
      </div>

      {/* Video Parameter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Visueller Render-Stil</span>
          <select
            value={videoStyle}
            onChange={e => setVideoStyle(e.target.value)}
            className="w-full bg-transparent text-xs font-bold text-pink-300 mt-1 focus:outline-none"
          >
            <option value="Cyberpunk Anime / Unreal Engine 5">Cyberpunk Anime (UE5)</option>
            <option value="Cinematic 35mm Film Noir">Cinematic 35mm Film Noir</option>
            <option value="Hyper-Realistic Music Video">Hyper-Realistic Studio Video</option>
            <option value="Retro 90s VHS Glitch">Retro 90s VHS Glitch</option>
          </select>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Beat-Sync Schnittfrequenz</span>
          <span className="text-xs font-bold text-amber-400 block mt-1">
            Auf jeden 4. Takt (Drop: 1/8 Takt Strobe)
          </span>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 block uppercase">Lip-Sync Genauigkeit</span>
          <span className="text-xs font-bold text-emerald-400 block mt-1">
            Wav2Lip Pro + Face Landmark Sync (99.2%)
          </span>
        </div>
      </div>

      {/* Storyboard Timeline Scenes */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-slate-300 block">
          Generiertes Storyboard (Takt- & Lyrics-synchronisiert):
        </span>

        <div className="space-y-3">
          {scenes.map((sc, i) => (
            <div
              key={sc.id}
              className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-pink-600/30 text-pink-300 font-mono text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-xs font-black text-white">{sc.sceneType}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-400">
                    {sc.barRange} • {sc.startSec}s - {sc.endSec}s
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300">
                    Kamera: {sc.cameraMovement}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300">
                    VFX: {sc.lightingVfx}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 pl-8">{sc.visualPrompt}</p>

              <div className="pl-8 pt-1 flex items-center gap-4 text-[10px] font-mono text-slate-500">
                <span>Lip-Sync Target: <strong className="text-slate-300">{sc.lipSyncTarget}</strong></span>
                <span>Transiente: <strong className="text-slate-300">Kick & 808 Hit</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
