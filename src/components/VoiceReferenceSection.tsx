import React, { useState, useRef } from 'react';
import { VoiceReferenceSeed, VocalEffectsConfig } from '../../types';
import { Icons } from '../../constants';

interface VoiceReferenceSectionProps {
  voiceSeed: VoiceReferenceSeed | null;
  onSetVoiceSeed: (seed: VoiceReferenceSeed | null) => void;
  vocalEffects: VocalEffectsConfig;
  onChangeVocalEffects: (effects: VocalEffectsConfig) => void;
  isInstrumentalOnly: boolean;
}

export const VoiceReferenceSection: React.FC<VoiceReferenceSectionProps> = ({
  voiceSeed,
  onSetVoiceSeed,
  vocalEffects,
  onChangeVocalEffects,
  isInstrumentalOnly
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<any>(null);

  if (isInstrumentalOnly) {
    return null;
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMicError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = (event.target?.result as string).split(',')[1] || '';
      const previewUrl = URL.createObjectURL(file);
      
      onSetVoiceSeed({
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'audio/wav',
        base64Data: base64String,
        previewUrl,
        recordedDate: Date.now()
      });
    };
    reader.readAsDataURL(file);
  };

  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError("Mikrofon-Aufnahme wird in dieser Browser-Umgebung nicht unterstützt. Sie können stattdessen einfach eine Gesangs- oder Sprachdatei (WAV/MP3/M4A) per Klick hochladen.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const previewUrl = URL.createObjectURL(audioBlob);
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1] || '';
          onSetVoiceSeed({
            fileName: `Meine_Stimme_${new Date().toLocaleTimeString('de-DE').replace(/:/g, '-')}.webm`,
            fileSize: audioBlob.size,
            mimeType: 'audio/webm',
            base64Data: base64String,
            previewUrl,
            recordedDate: Date.now()
          });
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 15) {
            stopRecording();
            return 15;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err: any) {
      console.warn("Microphone access failed or was denied:", err);
      setIsRecording(false);
      if (err?.name === 'NotAllowedError' || err?.message?.includes('Permission denied')) {
        setMicError("Mikrofon-Zugriff wurde im Browser verweigert oder ist im iFrame gesperrt. Sie können das Mikrofon in der Browser-Adressleiste freigeben oder ganz unkompliziert eine Sprachdatei per Datei-Upload hochladen.");
      } else {
        setMicError(`Mikrofon konnte nicht geöffnet werden: ${err?.message || 'Zugriff fehlgeschlagen'}. Bitte nutzen Sie den Datei-Upload.`);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    clearInterval(recordingTimerRef.current);
    setIsRecording(false);
  };

  const togglePreview = () => {
    if (!voiceSeed?.previewUrl) return;
    if (!audioPreviewRef.current) {
      audioPreviewRef.current = new Audio(voiceSeed.previewUrl);
      audioPreviewRef.current.onended = () => setIsPlayingPreview(false);
    }
    if (isPlayingPreview) {
      audioPreviewRef.current.pause();
      setIsPlayingPreview(false);
    } else {
      audioPreviewRef.current.play();
      setIsPlayingPreview(true);
    }
  };

  const toggleVocalEffect = (effect: keyof VocalEffectsConfig) => {
    onChangeVocalEffects({
      ...vocalEffects,
      [effect]: !vocalEffects[effect]
    });
  };

  return (
    <div className="space-y-4 pt-4 border-t border-gray-100 animate-in fade-in duration-200">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold uppercase tracking-widest text-gray-400">
            Voice Reference Seed (Eigene Stimme fürs Singen)
          </label>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700">
            Vocal Style Transfer
          </span>
        </div>
        <span className="text-[11px] text-gray-400">
          Audio-Prompt für Gesangscharakter & Stimmfarbe
        </span>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="audio/*"
        className="hidden"
      />

      {/* Inline Microphone Permission / Device Warning */}
      {micError && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start justify-between gap-3 text-xs text-amber-900 animate-in fade-in">
          <div className="flex items-start gap-2.5 min-w-0">
            <Icons.AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div className="font-bold text-amber-950">Mikrofon-Hinweis</div>
              <p className="text-amber-800 leading-relaxed text-[11px]">{micError}</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-2xs active:scale-95"
              >
                <Icons.Upload className="w-3.5 h-3.5" />
                <span>Audiodatei auswählen</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMicError(null)}
            className="p-1 text-amber-500 hover:text-amber-800 rounded-lg shrink-0 transition-colors"
            title="Schließen"
          >
            <Icons.X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Voice Reference Seed Card */}
      {!voiceSeed ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* File Upload Box */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-purple-200 hover:border-purple-400 bg-purple-50/40 hover:bg-purple-50/80 p-4 rounded-3xl cursor-pointer transition-all flex flex-col items-center justify-center text-center group"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-100 group-hover:bg-purple-200 text-purple-600 flex items-center justify-center mb-2 transition-colors">
              <Icons.Mic className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-gray-800">
              Sprachaufnahme / Gesang hochladen
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">
              WAV, MP3, M4A oder OGG als Audio-Prompt Seed
            </div>
          </div>

          {/* Record Directly Box */}
          <div className="border border-purple-200/70 bg-white p-4 rounded-3xl flex flex-col items-center justify-center text-center shadow-xs">
            {!isRecording ? (
              <>
                <button
                  type="button"
                  onClick={startRecording}
                  className="w-10 h-10 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center mb-2 transition-all active:scale-95 border border-rose-200"
                >
                  <div className="w-4 h-4 rounded-full bg-rose-600 animate-pulse" />
                </button>
                <div className="text-xs font-bold text-gray-800">
                  Direkt im Browser einsingen
                </div>
                <div className="text-[10px] text-gray-500 mt-0.5">
                  5-15 Sekunden Gesangs- oder Sprachprobe aufnehmen
                </div>
              </>
            ) : (
              <div className="space-y-2 w-full py-1">
                <div className="flex items-center justify-center gap-2 text-rose-600 font-bold text-xs">
                  <div className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
                  <span>Aufnahme läuft: {recordingSeconds}s / 15s</span>
                </div>
                <button
                  type="button"
                  onClick={stopRecording}
                  className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  Aufnahme stoppen & übernehmen
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Visual Wave Indicator & Loaded Audio Seed */
        <div className="p-4 bg-linear-to-r from-purple-50/70 to-pink-50/70 rounded-3xl border border-purple-200 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={togglePreview}
                className="w-10 h-10 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center shadow-sm shrink-0 transition-transform active:scale-95"
                title={isPlayingPreview ? "Pause" : "Vorschau abspielen"}
              >
                {isPlayingPreview ? <Icons.Pause className="w-5 h-5" /> : <Icons.Play className="w-5 h-5 ml-0.5" />}
              </button>
              <div className="min-w-0">
                <div className="text-xs font-bold text-gray-900 truncate">
                  {voiceSeed.fileName}
                </div>
                <div className="text-[10px] text-gray-500 font-mono">
                  {Math.round(voiceSeed.fileSize / 1024)} KB • Audio Prompt aktiv
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-bold text-purple-700 hover:text-purple-900 px-3 py-1.5 bg-white/80 rounded-xl border border-purple-200"
              >
                Ersetzen
              </button>
              <button
                type="button"
                onClick={() => onSetVoiceSeed(null)}
                className="text-xs font-bold text-rose-600 hover:text-rose-800 p-1.5 hover:bg-rose-50 rounded-xl"
                title="Entfernen"
              >
                <Icons.Trash className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Visual Waveform Indicator */}
          <div className="bg-white/80 backdrop-blur rounded-2xl p-3 border border-purple-100 flex items-center justify-between gap-1 h-12 overflow-hidden px-4">
            {[40, 65, 80, 45, 95, 70, 85, 30, 60, 90, 100, 75, 50, 85, 95, 60, 40, 70, 90, 80, 55, 65, 90, 40, 30, 85, 95, 70, 50, 60].map((h, i) => (
              <div
                key={i}
                className={`w-1 rounded-full transition-all duration-300 ${
                  isPlayingPreview ? 'bg-purple-600 animate-pulse' : 'bg-purple-300'
                }`}
                style={{ height: `${isPlayingPreview ? Math.min(100, h * 1.1) : h * 0.7}%` }}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-[10px] text-purple-800 font-bold px-1">
            <span>✨ Audio Seed geladen als Content-Guided Vocal Referenz</span>
            <span>Gemini Multimodal Voice Engine</span>
          </div>
        </div>
      )}

      {/* Vocal Processor Section with Toggleable Effects */}
      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Vocal Processor (Effekt-Kette für Singstimme)
          </label>
          <span className="text-[10px] text-gray-400">
            Studio DSP Kette
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Reverb Tail */}
          <button
            type="button"
            onClick={() => toggleVocalEffect('reverbTail')}
            className={`p-2.5 rounded-2xl border text-left transition-all text-xs flex items-center justify-between ${
              vocalEffects.reverbTail
                ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold shadow-2xs'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            <div>
              <div className="font-bold">Reverb Tail</div>
              <div className="text-[9px] text-gray-400">Räumlicher Hall</div>
            </div>
            <span className={`w-3 h-3 rounded-full ${vocalEffects.reverbTail ? 'bg-purple-600' : 'bg-gray-300'}`} />
          </button>

          {/* Studio Compression */}
          <button
            type="button"
            onClick={() => toggleVocalEffect('studioCompression')}
            className={`p-2.5 rounded-2xl border text-left transition-all text-xs flex items-center justify-between ${
              vocalEffects.studioCompression
                ? 'bg-blue-50 border-blue-300 text-blue-900 font-bold shadow-2xs'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            <div>
              <div className="font-bold">Compression</div>
              <div className="text-[9px] text-gray-400">Punchige Vocals</div>
            </div>
            <span className={`w-3 h-3 rounded-full ${vocalEffects.studioCompression ? 'bg-blue-600' : 'bg-gray-300'}`} />
          </button>

          {/* Vocal Doubler */}
          <button
            type="button"
            onClick={() => toggleVocalEffect('vocalDoubler')}
            className={`p-2.5 rounded-2xl border text-left transition-all text-xs flex items-center justify-between ${
              vocalEffects.vocalDoubler
                ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold shadow-2xs'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            <div>
              <div className="font-bold">Vocal Doubler</div>
              <div className="text-[9px] text-gray-400">Stereo-Verbreiterung</div>
            </div>
            <span className={`w-3 h-3 rounded-full ${vocalEffects.vocalDoubler ? 'bg-indigo-600' : 'bg-gray-300'}`} />
          </button>

          {/* Pitch Correction */}
          <button
            type="button"
            onClick={() => toggleVocalEffect('pitchCorrection')}
            className={`p-2.5 rounded-2xl border text-left transition-all text-xs flex items-center justify-between ${
              vocalEffects.pitchCorrection
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold shadow-2xs'
                : 'bg-gray-50 border-gray-200 text-gray-600'
            }`}
          >
            <div>
              <div className="font-bold">Auto-Tune</div>
              <div className="text-[9px] text-gray-400">Pitch Correction</div>
            </div>
            <span className={`w-3 h-3 rounded-full ${vocalEffects.pitchCorrection ? 'bg-emerald-600' : 'bg-gray-300'}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
