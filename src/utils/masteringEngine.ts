import { MasteringPreset, MasteringPresetId, MasteringProfileBlend } from '../../types';

export const MASTERING_PRESETS: Record<MasteringPresetId, MasteringPreset> = {
  club_punch: {
    id: 'club_punch',
    name: 'Club Punch',
    description: 'Wuchtiger Sub-Bass, druckvolle Kick-Transienten und brillante Höhen für maximale Club-Lautstärke.',
    badge: 'EDM / Trap / Club',
    lowGain: 5.5,
    midLowGain: 1.0,
    midHighGain: 2.5,
    highGain: 3.5,
    compressorRatio: 4.0,
    compressorThreshold: -16,
    drive: 0.15
  },
  radio_clarity: {
    id: 'radio_clarity',
    name: 'Radio Clarity',
    description: 'Kristallklare Vocals, transparente Mitten und seidige Präsenz nach modernem Streaming-Standard.',
    badge: 'Pop / Radio / Hit',
    lowGain: 1.5,
    midLowGain: -0.5,
    midHighGain: 4.5,
    highGain: 3.8,
    compressorRatio: 3.2,
    compressorThreshold: -18,
    drive: 0.05
  },
  vintage_vinyl: {
    id: 'vintage_vinyl',
    name: 'Vintage Vinyl',
    description: 'Warme analoge Bandsättigung, sanfter Roll-off der Höhen und reiche Low-End-Harmonische.',
    badge: 'Lo-Fi / R&B / Retro',
    lowGain: 3.2,
    midLowGain: 2.8,
    midHighGain: -0.8,
    highGain: -2.8,
    compressorRatio: 2.2,
    compressorThreshold: -13,
    drive: 0.35
  },
  warm_acoustic: {
    id: 'warm_acoustic',
    name: 'Warm Acoustic',
    description: 'Natürlicher Holzklang-Charakter, weicher Mittenbereich und offene Dynamik für akustische Instrumente.',
    badge: 'Acoustic / Jazz / Folk',
    lowGain: 2.0,
    midLowGain: 2.2,
    midHighGain: 1.8,
    highGain: 1.2,
    compressorRatio: 2.0,
    compressorThreshold: -12,
    drive: 0.05
  },
  sub_bass_boost: {
    id: 'sub_bass_boost',
    name: 'Sub Bass Boost',
    description: 'Tiefreichende 808-Subfrequenzen und angezogene Obertöne für Drill, Phonk & bassintensive Beats.',
    badge: '808 / Drill / Bass',
    lowGain: 7.2,
    midLowGain: 0.5,
    midHighGain: 1.5,
    highGain: 2.0,
    compressorRatio: 4.5,
    compressorThreshold: -20,
    drive: 0.22
  }
};

export const MASTERING_PRESETS_LIST: MasteringPreset[] = Object.values(MASTERING_PRESETS);

/**
 * Calculates a mathematically smooth blend between two mastering profiles.
 * ratio: 0 = 100% Profile A, 100 = 100% Profile B.
 */
export function calculateBlendedEQ(blend: MasteringProfileBlend): {
  lowGain: number;
  midLowGain: number;
  midHighGain: number;
  highGain: number;
  compressorRatio: number;
  compressorThreshold: number;
  drive: number;
  label: string;
} {
  const pA = MASTERING_PRESETS[blend.profileA] || MASTERING_PRESETS.club_punch;
  const pB = MASTERING_PRESETS[blend.profileB] || MASTERING_PRESETS.vintage_vinyl;
  
  const wB = Math.max(0, Math.min(100, blend.ratio)) / 100;
  const wA = 1 - wB;

  const lowGain = Number((pA.lowGain * wA + pB.lowGain * wB).toFixed(1));
  const midLowGain = Number((pA.midLowGain * wA + pB.midLowGain * wB).toFixed(1));
  const midHighGain = Number((pA.midHighGain * wA + pB.midHighGain * wB).toFixed(1));
  const highGain = Number((pA.highGain * wA + pB.highGain * wB).toFixed(1));
  const compressorRatio = Number((pA.compressorRatio * wA + pB.compressorRatio * wB).toFixed(1));
  const compressorThreshold = Number((pA.compressorThreshold * wA + pB.compressorThreshold * wB).toFixed(1));
  const drive = Number((pA.drive * wA + pB.drive * wB).toFixed(2));

  const pctA = Math.round(wA * 100);
  const pctB = Math.round(wB * 100);
  const label = `${pctA}% ${pA.name} + ${pctB}% ${pB.name}`;

  return {
    lowGain,
    midLowGain,
    midHighGain,
    highGain,
    compressorRatio,
    compressorThreshold,
    drive,
    label
  };
}

/**
 * Automatically inspects track metadata, style tags, and prompt to recommend
 * the ideal Smart Mix EQ & compressor curve.
 */
export function detectSmartMixForTrack(tags: string[] = [], prompt: string = ''): {
  recommendedPreset: MasteringPresetId;
  recommendedBlend: MasteringProfileBlend;
  eqSummary: string;
  reason: string;
  lowGain: number;
  midHighGain: number;
  compressorRatio: number;
} {
  const combined = (tags.join(' ') + ' ' + prompt).toLowerCase();

  let preset: MasteringPresetId = 'club_punch';
  let blendSecondary: MasteringPresetId = 'radio_clarity';
  let ratio = 35;
  let reason = 'Ausgewogene Club-Präsenz mit transparenter Stimmführung';

  if (combined.includes('drill') || combined.includes('phonk') || combined.includes('heavy 808') || combined.includes('sub')) {
    preset = 'sub_bass_boost';
    blendSecondary = 'club_punch';
    ratio = 40;
    reason = 'Fokus auf Tiefbass-Resonanz (45Hz) & harte Kick-Kompression';
  } else if (combined.includes('lo-fi') || combined.includes('lofi') || combined.includes('jazz') || combined.includes('vinyl') || combined.includes('rhodes')) {
    preset = 'vintage_vinyl';
    blendSecondary = 'warm_acoustic';
    ratio = 45;
    reason = 'Vintage Wärme mit gedämpften Höhen und warmen Mitten';
  } else if (combined.includes('acoustic') || combined.includes('folk') || combined.includes('piano') || combined.includes('orchestr')) {
    preset = 'warm_acoustic';
    blendSecondary = 'radio_clarity';
    ratio = 30;
    reason = 'Natürliche Instrumenten-Dynamik und weite Räumlichkeit';
  } else if (combined.includes('pop') || combined.includes('anthem') || combined.includes('melodic') || combined.includes('vocal')) {
    preset = 'radio_clarity';
    blendSecondary = 'club_punch';
    ratio = 25;
    reason = 'Präsente Vocal-Hervorhebung (3.5 kHz) nach Broadcast-Standard';
  } else if (combined.includes('techno') || combined.includes('synthwave') || combined.includes('edm') || combined.includes('electronic')) {
    preset = 'club_punch';
    blendSecondary = 'radio_clarity';
    ratio = 30;
    reason = 'Massiver Sub-Schub mit seidigen Synthesizer-Obertönen';
  }

  const blend: MasteringProfileBlend = {
    profileA: preset,
    profileB: blendSecondary,
    ratio
  };

  const eq = calculateBlendedEQ(blend);

  return {
    recommendedPreset: preset,
    recommendedBlend: blend,
    eqSummary: `Bass: +${eq.lowGain}dB | Vocals: +${eq.midHighGain}dB | Ratio: ${eq.compressorRatio}:1`,
    reason,
    lowGain: eq.lowGain,
    midHighGain: eq.midHighGain,
    compressorRatio: eq.compressorRatio
  };
}

// Web Audio API single shared AudioContext manager for real-time mastering preview
class AudioMasteringManager {
  private ctx: AudioContext | null = null;
  private nodesMap = new Map<string, {
    source: MediaElementAudioSourceNode;
    lowFilter: BiquadFilterNode;
    midLowFilter: BiquadFilterNode;
    midHighFilter: BiquadFilterNode;
    highFilter: BiquadFilterNode;
    compressor: DynamicsCompressorNode;
    bypassGain: GainNode;
    wetGain: GainNode;
  }>();

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public attachToAudioElement(audioEl: HTMLAudioElement, trackId: string) {
    if (this.nodesMap.has(trackId)) return;
    try {
      const ctx = this.getContext();
      const source = ctx.createMediaElementSource(audioEl);

      // Low Shelf (Bass)
      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowshelf';
      lowFilter.frequency.value = 80;
      lowFilter.gain.value = 0;

      // Mid-Low Peaking (Body/Warmth)
      const midLowFilter = ctx.createBiquadFilter();
      midLowFilter.type = 'peaking';
      midLowFilter.frequency.value = 350;
      midLowFilter.Q.value = 1.0;
      midLowFilter.gain.value = 0;

      // Mid-High Peaking (Vocal Clarity/Presence)
      const midHighFilter = ctx.createBiquadFilter();
      midHighFilter.type = 'peaking';
      midHighFilter.frequency.value = 3200;
      midHighFilter.Q.value = 1.2;
      midHighFilter.gain.value = 0;

      // High Shelf (Air/Brilliance)
      const highFilter = ctx.createBiquadFilter();
      highFilter.type = 'highshelf';
      highFilter.frequency.value = 9500;
      highFilter.gain.value = 0;

      // Compressor
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 20;
      compressor.ratio.value = 3.0;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.25;

      // Dry/Wet nodes
      const wetGain = ctx.createGain();
      const bypassGain = ctx.createGain();
      wetGain.gain.value = 0; // Default off until enabled
      bypassGain.gain.value = 1; // Default direct dry bypass

      // Connect Wet Chain
      source.connect(lowFilter);
      lowFilter.connect(midLowFilter);
      midLowFilter.connect(midHighFilter);
      midHighFilter.connect(highFilter);
      highFilter.connect(compressor);
      compressor.connect(wetGain);
      wetGain.connect(ctx.destination);

      // Connect Dry Bypass
      source.connect(bypassGain);
      bypassGain.connect(ctx.destination);

      this.nodesMap.set(trackId, {
        source,
        lowFilter,
        midLowFilter,
        midHighFilter,
        highFilter,
        compressor,
        bypassGain,
        wetGain
      });
    } catch (e) {
      console.warn("Web Audio setup skipped:", e);
    }
  }

  public setMasteringActive(trackId: string, active: boolean, blend?: MasteringProfileBlend) {
    const nodes = this.nodesMap.get(trackId);
    if (!nodes) return;
    const ctx = this.getContext();

    if (active) {
      const eq = blend ? calculateBlendedEQ(blend) : calculateBlendedEQ({
        profileA: 'club_punch',
        profileB: 'radio_clarity',
        ratio: 30
      });

      nodes.lowFilter.gain.setTargetAtTime(eq.lowGain, ctx.currentTime, 0.05);
      nodes.midLowFilter.gain.setTargetAtTime(eq.midLowGain, ctx.currentTime, 0.05);
      nodes.midHighFilter.gain.setTargetAtTime(eq.midHighGain, ctx.currentTime, 0.05);
      nodes.highFilter.gain.setTargetAtTime(eq.highGain, ctx.currentTime, 0.05);
      nodes.compressor.ratio.setTargetAtTime(eq.compressorRatio, ctx.currentTime, 0.05);
      nodes.compressor.threshold.setTargetAtTime(eq.compressorThreshold, ctx.currentTime, 0.05);

      nodes.wetGain.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
      nodes.bypassGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    } else {
      // Bypass
      nodes.wetGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      nodes.bypassGain.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
    }
  }
}

export const audioMasteringEngine = new AudioMasteringManager();
