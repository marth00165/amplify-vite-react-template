import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  readSoundSettings,
  SoundFeature,
  SoundAssignments,
  SoundSettings,
  soundById,
  soundSettingsKey,
} from '../utils/archiveSounds';
import { loadSoundProfile, saveSoundProfile } from '../api/soundProfile';

function localSettings(userId: string | null): SoundSettings {
  try {
    const own = localStorage.getItem(
      userId ? `${soundSettingsKey}:${userId}` : soundSettingsKey
    );
    return readSoundSettings(own ?? localStorage.getItem(soundSettingsKey));
  } catch {
    return readSoundSettings(null);
  }
}

type Options = { userId: string | null; authReady: boolean };
export default function useArchiveSounds({
  userId = null,
  authReady = true,
}: Partial<Options> = {}) {
  const cached = useMemo(() => localSettings(userId), [userId]);
  const [ownedSettings, setOwnedSettings] = useState({
    owner: userId,
    settings: cached,
  });
  const settings =
    ownedSettings.owner === userId ? ownedSettings.settings : cached;
  const [loadedFor, setLoadedFor] = useState<string | null | undefined>(
    undefined
  );
  const [syncStatus, setSyncStatus] = useState<
    'local' | 'loading' | 'ready' | 'saved' | 'error'
  >('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reload, setReload] = useState(0);
  const identity = useRef(userId);
  identity.current = userId;
  const saveInFlight = useRef(false);
  const profileLoading = !authReady || loadedFor !== userId;
  const canEdit = !profileLoading && syncStatus !== 'error' && !isSaving;
  const updateSettings = (
    update: (previous: SoundSettings) => SoundSettings
  ) => {
    setOwnedSettings((previous) => ({
      owner: userId,
      settings: update(previous.owner === userId ? previous.settings : cached),
    }));
  };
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
    if (!authReady) return;
    let active = true;
    stop();
    setSyncError(null);
    setIsSaving(false);
    saveInFlight.current = false;
    setOwnedSettings({ owner: userId, settings: localSettings(userId) });
    if (!userId) {
      setLoadedFor(null);
      setSyncStatus('local');
      setNotice(
        'Saved locally in this browser. Sign in to carry your sounds across devices.'
      );
      return;
    }
    setLoadedFor(undefined);
    setSyncStatus('loading');
    void loadSoundProfile(userId)
      .then((profile) => {
        if (!active || identity.current !== userId) return;
        if (profile) setOwnedSettings({ owner: userId, settings: profile });
        setLoadedFor(userId);
        setSyncStatus(profile ? 'saved' : 'ready');
        setNotice(
          profile
            ? 'Sound profile loaded from your account.'
            : 'Your first account profile is ready. Save all sounds to sync it.'
        );
      })
      .catch(() => {
        if (!active || identity.current !== userId) return;
        setLoadedFor(userId);
        setSyncStatus('error');
        setSyncError(
          'Could not load your sound profile. Retry before making changes.'
        );
      });
    return () => {
      active = false;
    };
  }, [userId, authReady, reload, stop]);
  useEffect(() => {
    if (ownedSettings.owner !== userId || profileLoading) return;
    try {
      localStorage.setItem(
        userId ? `${soundSettingsKey}:${userId}` : soundSettingsKey,
        JSON.stringify(ownedSettings.settings)
      );
    } catch {
      /* Browser storage is optional; signed-in profiles still save to the account. */
    }
  }, [ownedSettings, userId, profileLoading]);
  useEffect(() => {
    if (audio.current) audio.current.volume = settings.volume;
    if (settings.muted) stop();
  }, [settings.volume, settings.muted, stop]);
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
  const saveAssignments = async (
    assignments: SoundAssignments
  ): Promise<boolean> => {
    if (
      !canEdit ||
      saveInFlight.current ||
      Object.values(assignments).some((id) => id !== null && !soundById.has(id))
    )
      return false;
    const owner = userId;
    const next = { ...settings, assignments: { ...assignments } };
    stop();
    setSyncError(null);
    if (owner) {
      saveInFlight.current = true;
      setIsSaving(true);
      try {
        await saveSoundProfile(owner, next);
        if (identity.current !== owner) return false;
        setSyncStatus('saved');
      } catch {
        if (identity.current === owner)
          setSyncError(
            'Your profile could not be saved. Your draft is still here; try saving again.'
          );
        return false;
      } finally {
        if (identity.current === owner) {
          saveInFlight.current = false;
          setIsSaving(false);
        }
      }
    }
    if (identity.current !== owner) return false;
    setOwnedSettings({ owner, settings: next });
    setNotice(
      owner
        ? 'All sounds saved to your account. Ready on your other devices.'
        : 'All sounds saved in this browser. Sign in to sync your profile across devices.'
    );
    return true;
  };
  return {
    ...settings,
    profileLoading,
    canEdit,
    isSaving,
    syncError,
    syncStatus,
    signedIn: !!userId,
    retryProfile: () => setReload((previous) => previous + 1),
    playing,
    activeFeature,
    notice,
    error,
    play,
    playFeature,
    stop,
    saveAssignments,
    setVolume: (volume: number) =>
      updateSettings((previous) => ({ ...previous, volume })),
    toggleMuted: () =>
      updateSettings((previous) => ({ ...previous, muted: !previous.muted })),
  };
}
export type ArchiveSounds = ReturnType<typeof useArchiveSounds>;
