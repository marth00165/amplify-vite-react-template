import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useArchiveSounds from '../useArchiveSounds';
import { loadSoundProfile, saveSoundProfile } from '../../api/soundProfile';
import {
  defaultAssignments,
  SoundSettings,
  soundSettingsKey,
} from '../../utils/archiveSounds';
vi.mock('../../api/soundProfile', () => ({
  loadSoundProfile: vi.fn(),
  saveSoundProfile: vi.fn(),
}));
const profile = (id: string): SoundSettings => ({
  assignments: { ...defaultAssignments, folderOpen: id },
  volume: 0.4,
  muted: false,
});
beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  vi.mocked(loadSoundProfile).mockResolvedValue(null);
  vi.mocked(saveSoundProfile).mockResolvedValue(undefined);
});
afterEach(cleanup);
describe('account sound profiles', () => {
  it('loads the account profile on a fresh device and saves settings to the signed-in owner', async () => {
    vi.mocked(loadSoundProfile).mockResolvedValue(profile('force'));
    const { result } = renderHook(() =>
      useArchiveSounds({ userId: 'pilot-a' })
    );
    await waitFor(() => expect(result.current.profileLoading).toBe(false));
    expect(result.current.assignments.folderOpen).toBe('force');
    let success = false;
    await act(async () => {
      success = await result.current.saveAssignments({
        ...result.current.assignments,
        folderClose: null,
      });
    });
    expect(success).toBe(true);
    expect(saveSoundProfile).toHaveBeenCalledWith(
      'pilot-a',
      expect.objectContaining({
        assignments: expect.objectContaining({
          folderOpen: 'force',
          folderClose: null,
        }),
      })
    );
    expect(
      JSON.parse(localStorage.getItem(`${soundSettingsKey}:pilot-a`)!)
        .assignments.folderClose
    ).toBeNull();
    expect(localStorage.getItem(soundSettingsKey)).toBeNull();
  });
  it('ignores a late profile response after switching to another account', async () => {
    let resolveA!: (value: SoundSettings) => void;
    vi.mocked(loadSoundProfile).mockImplementation((id) =>
      id === 'pilot-a'
        ? new Promise((resolve) => {
            resolveA = resolve;
          })
        : Promise.resolve(profile('blaster'))
    );
    const { result, rerender } = renderHook(
      ({ userId }) => useArchiveSounds({ userId }),
      { initialProps: { userId: 'pilot-a' } }
    );
    rerender({ userId: 'pilot-b' });
    await waitFor(() =>
      expect(result.current.assignments.folderOpen).toBe('blaster')
    );
    await act(async () => {
      resolveA(profile('force'));
    });
    expect(result.current.assignments.folderOpen).toBe('blaster');
    expect(localStorage.getItem(`${soundSettingsKey}:pilot-a`)).toBeNull();
  });
  it('restores guest settings on logout and ignores a previous account’s in-flight save', async () => {
    const guest = profile('ignition');
    localStorage.setItem(soundSettingsKey, JSON.stringify(guest));
    vi.mocked(loadSoundProfile).mockResolvedValue(profile('force'));
    let finishSave!: () => void;
    vi.mocked(saveSoundProfile).mockImplementation(
      () =>
        new Promise((resolve) => {
          finishSave = resolve;
        })
    );
    const { result, rerender } = renderHook(
      ({ userId }: { userId: string | null }) => useArchiveSounds({ userId }),
      { initialProps: { userId: 'pilot-a' as string | null } }
    );
    await waitFor(() => expect(result.current.canEdit).toBe(true));
    let pending!: Promise<boolean>;
    act(() => {
      pending = result.current.saveAssignments(profile('blaster').assignments);
    });
    rerender({ userId: null });
    await waitFor(() => expect(result.current.syncStatus).toBe('local'));
    await act(async () => {
      finishSave();
      await pending;
    });
    expect(result.current.assignments).toEqual(guest.assignments);
    expect(JSON.parse(localStorage.getItem(soundSettingsKey)!)).toEqual(guest);
  });
  it('blocks saving when loading fails so an unseen cloud profile is not overwritten', async () => {
    vi.mocked(loadSoundProfile).mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() =>
      useArchiveSounds({ userId: 'pilot-a' })
    );
    await waitFor(() => expect(result.current.syncStatus).toBe('error'));
    expect(result.current.canEdit).toBe(false);
    await act(async () => {
      expect(await result.current.saveAssignments(defaultAssignments)).toBe(
        false
      );
    });
    expect(saveSoundProfile).not.toHaveBeenCalled();
    act(() => {
      result.current.retryProfile();
    });
    await waitFor(() => expect(result.current.canEdit).toBe(true));
  });
});
