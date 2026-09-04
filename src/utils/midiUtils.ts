import { MidiNote, MidiTrackData } from '../types/toolchainTypes';

// Convert note name to MIDI number (e.g. C4 -> 60, D4 -> 62)
const NOTE_OFFSETS: Record<string, number> = {
  C: 0, 'C#': 1, Db: 1,
  D: 2, 'D#': 3, Eb: 3,
  E: 4,
  F: 5, 'F#': 6, Gb: 6,
  G: 7, 'G#': 8, Ab: 8,
  A: 9, 'A#': 10, Bb: 10,
  B: 11
};

export function noteNameToMidi(name: string): number {
  const match = name.match(/^([A-G][#b]?)(-?\d+)$/);
  if (!match) return 60; // default Middle C
  const note = match[1];
  const octave = parseInt(match[2], 10);
  const offset = NOTE_OFFSETS[note] ?? 0;
  return 12 + (octave * 12) + offset;
}

export function midiToNoteName(midi: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = Math.floor(midi / 12) - 1;
  const noteIndex = midi % 12;
  return `${names[noteIndex]}${octave}`;
}

export function generateEpicIntroMidi(key: string = 'D Minor', bpm: number = 138): MidiTrackData {
  const isDMinor = key.toLowerCase().includes('d');
  const baseKey = isDMinor ? 'D Minor' : 'F# Minor';

  // Chords for D Minor: Dm (D-F-A), Bb (Bb-D-F), F (F-A-C), C (C-E-G)
  const notes: MidiNote[] = isDMinor
    ? [
        // Bar 1: Dm
        { note: 'D3', midiNumber: 50, startBeat: 0, durationBeats: 4, velocity: 90 },
        { note: 'D4', midiNumber: 62, startBeat: 0, durationBeats: 1.5, velocity: 100 },
        { note: 'F4', midiNumber: 65, startBeat: 0.5, durationBeats: 1.5, velocity: 95 },
        { note: 'A4', midiNumber: 69, startBeat: 1.0, durationBeats: 2.5, velocity: 105 },
        { note: 'D5', midiNumber: 74, startBeat: 2.5, durationBeats: 1.5, velocity: 110 },
        // Bar 2: Bb
        { note: 'Bb2', midiNumber: 46, startBeat: 4, durationBeats: 4, velocity: 90 },
        { note: 'Bb3', midiNumber: 58, startBeat: 4, durationBeats: 2.0, velocity: 100 },
        { note: 'D4', midiNumber: 62, startBeat: 4.5, durationBeats: 2.0, velocity: 95 },
        { note: 'F4', midiNumber: 65, startBeat: 5.0, durationBeats: 2.5, velocity: 100 },
        { note: 'Bb4', midiNumber: 70, startBeat: 6.5, durationBeats: 1.5, velocity: 115 },
        // Bar 3: F Major
        { note: 'F2', midiNumber: 41, startBeat: 8, durationBeats: 4, velocity: 90 },
        { note: 'C4', midiNumber: 60, startBeat: 8, durationBeats: 2.0, velocity: 100 },
        { note: 'F4', midiNumber: 65, startBeat: 8.5, durationBeats: 2.0, velocity: 95 },
        { note: 'A4', midiNumber: 69, startBeat: 9.0, durationBeats: 3.0, velocity: 105 },
        // Bar 4: C / A7 Turnaround
        { note: 'C3', midiNumber: 48, startBeat: 12, durationBeats: 2, velocity: 90 },
        { note: 'E4', midiNumber: 64, startBeat: 12, durationBeats: 2, velocity: 95 },
        { note: 'G4', midiNumber: 67, startBeat: 12.5, durationBeats: 1.5, velocity: 100 },
        { note: 'A2', midiNumber: 45, startBeat: 14, durationBeats: 2, velocity: 105 },
        { note: 'C#4', midiNumber: 61, startBeat: 14, durationBeats: 2, velocity: 105 },
        { note: 'E4', midiNumber: 64, startBeat: 14.5, durationBeats: 1.5, velocity: 110 }
      ]
    : [
        // F# Minor: F#m, D, A, E
        { note: 'F#3', midiNumber: 54, startBeat: 0, durationBeats: 4, velocity: 95 },
        { note: 'A4', midiNumber: 69, startBeat: 0, durationBeats: 2, velocity: 100 },
        { note: 'C#5', midiNumber: 73, startBeat: 0.5, durationBeats: 2.5, velocity: 105 },
        { note: 'D3', midiNumber: 50, startBeat: 4, durationBeats: 4, velocity: 95 },
        { note: 'F#4', midiNumber: 66, startBeat: 4, durationBeats: 2, velocity: 100 },
        { note: 'A4', midiNumber: 69, startBeat: 4.5, durationBeats: 2.5, velocity: 105 },
        { note: 'A2', midiNumber: 45, startBeat: 8, durationBeats: 4, velocity: 90 },
        { note: 'E3', midiNumber: 52, startBeat: 12, durationBeats: 4, velocity: 90 }
      ];

  return {
    title: `Aurora MIDI - ${baseKey} Epic Arrangement`,
    key: baseKey,
    bpm,
    timeSignature: '4/4',
    notes,
    chords: isDMinor ? ['Dm', 'Bb', 'F', 'C/A7'] : ['F#m', 'D', 'A', 'E']
  };
}

/**
 * Creates a valid Standard MIDI File (SMF Type 0) binary representation
 */
export function buildMidiFileBytes(midiData: MidiTrackData): Uint8Array {
  const ticksPerBeat = 480;
  const events: { tick: number; type: 'on' | 'off'; note: number; velocity: number }[] = [];

  for (const n of midiData.notes) {
    const startTick = Math.round(n.startBeat * ticksPerBeat);
    const endTick = Math.round((n.startBeat + n.durationBeats) * ticksPerBeat);
    events.push({ tick: startTick, type: 'on', note: n.midiNumber, velocity: n.velocity });
    events.push({ tick: endTick, type: 'off', note: n.midiNumber, velocity: 0 });
  }

  // Sort events chronologically
  events.sort((a, b) => a.tick - b.tick);

  const trackBytes: number[] = [];

  // Meta Event: Track Name
  const nameBytes = Array.from(new TextEncoder().encode(midiData.title));
  trackBytes.push(0x00, 0xFF, 0x03, nameBytes.length, ...nameBytes);

  // Meta Event: Tempo (microseconds per quarter note)
  const mpqn = Math.round(60000000 / midiData.bpm);
  trackBytes.push(0x00, 0xFF, 0x51, 0x03, (mpqn >> 16) & 0xFF, (mpqn >> 8) & 0xFF, mpqn & 0xFF);

  // Variable length delta-time encoder
  function writeVarInt(value: number) {
    const buffer = [];
    buffer.push(value & 0x7F);
    while ((value >>= 7)) {
      buffer.push((value & 0x7F) | 0x80);
    }
    for (let i = buffer.length - 1; i >= 0; i--) {
      trackBytes.push(buffer[i]);
    }
  }

  let lastTick = 0;
  for (const ev of events) {
    const delta = Math.max(0, ev.tick - lastTick);
    writeVarInt(delta);
    lastTick = ev.tick;

    if (ev.type === 'on') {
      trackBytes.push(0x90, ev.note & 0x7F, ev.velocity & 0x7F);
    } else {
      trackBytes.push(0x80, ev.note & 0x7F, 0x00);
    }
  }

  // End of track meta event
  trackBytes.push(0x00, 0xFF, 0x2F, 0x00);

  // Build complete SMF File Header
  const header = [
    0x4D, 0x54, 0x68, 0x64, // "MThd"
    0x00, 0x00, 0x00, 0x06, // Chunk length: 6
    0x00, 0x00,             // Format: 0 (single track)
    0x00, 0x01,             // 1 track
    (ticksPerBeat >> 8) & 0xFF, ticksPerBeat & 0xFF // Division
  ];

  // Track Chunk Header
  const trackLen = trackBytes.length;
  const trackHeader = [
    0x4D, 0x54, 0x72, 0x6B, // "MTrk"
    (trackLen >> 24) & 0xFF,
    (trackLen >> 16) & 0xFF,
    (trackLen >> 8) & 0xFF,
    trackLen & 0xFF
  ];

  return new Uint8Array([...header, ...trackHeader, ...trackBytes]);
}

export function downloadMidiFile(midiData: MidiTrackData, filename?: string) {
  const bytes = buildMidiFileBytes(midiData);
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || `${midiData.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.mid`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
