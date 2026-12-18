import { useCallback, useEffect, useRef, useState } from 'react';
import {
  readSoundSettings,
  SoundFeature,
  SoundAssignments,
  soundById,
  soundSettingsKey,
} from '../utils/archiveSounds';

export default function useArchiveSounds() {
  const [settings, setSettings] = useState(() => {
    try {
      return readSoundSettings(localStorage.getItem(soundSettingsKey));
    } catch {
      return readSoundSettings(null);
    }
  });
  const [playing, setPlaying] = useState<string | null>(null);
  const [activeFeature, setActiveFeature] = useState<SoundFeature | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState(
    'Ready to play. Edit sounds to customize your pads.'
  );
  const audio = useRef<HTMLAudioElement | null>(null);
  const generation = useRef(0);
  const stop = useCallback(() => {
    generation.current++;
    if (audio.current) {
      audio.current.pause();
      audio.current = null;
    }
    setPlaying(null);
    setActiveFeature(null);
  }, []);
  useEffect(
    () => () => {
      generation.current++;
      audio.current?.pause();
    },
    []
  );
  useEffect(() => {
    try {
      localStorage.setItem(soundSettingsKey, JSON.stringify(settings));
    } catch {
      /* The board still works when browser storage is unavailable. */
    }
    if (audio.current) audio.current.volume = settings.volume;
    if (settings.muted) stop();
  }, [settings, stop]);
  const play = useCallback(
    async (id: string | null, feature: SoundFeature | null = null) => {
      stop();
      setError(null);
      if (!id || settings.muted) return;
      const track = soundById.get(id);
      if (!track?.file) return;
      const request = generation.current;
      try {
        const next = new Audio(`/audio/galactic/${track.file}`);
        audio.current = next;
        next.volume = settings.volume;
        next.onended = () => {
          if (request === generation.current) {
            audio.current = null;
            setPlaying(null);
            setActiveFeature(null);
          }
        };
        next.onerror = () => {
          if (request === generation.current) {
            stop();
            setError(`Could not load ${track.name}. Try another sound.`);
          }
        };
        setPlaying(id);
        setActiveFeature(feature);
        await next.play();
      } catch {
        if (request === generation.current) {
          stop();
          setError('Playback was unavailable. Try the preview again.');
        }
      }
    },
    [settings.muted, settings.volume, stop]
  );
  const playFeature = (feature: SoundFeature) => {
    void play(settings.assignments[feature], feature);
  };
  const saveAssignments = (assignments: SoundAssignments) => {
    if (
      Object.values(assignments).some((id) => id !== null && !soundById.has(id))
    )
      return;
    stop();
    setSettings((previous) => ({
      ...previous,
      assignments: { ...assignments },
    }));
    setNotice('All sound assignments saved. Your pads are ready to play.');
  };
  return {
    ...settings,
    playing,
    activeFeature,
    notice,
    error,
    play,
    playFeature,
    stop,
    saveAssignments,
    setVolume: (volume: number) =>
      setSettings((previous) => ({ ...previous, volume })),
    toggleMuted: () =>
      setSettings((previous) => ({ ...previous, muted: !previous.muted })),
  };
}
export type ArchiveSounds = ReturnType<typeof useArchiveSounds>;
