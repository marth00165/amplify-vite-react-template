import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GalacticArchive from '../GalacticArchive';
import {
  defaultAssignments,
  soundSettingsKey,
} from '../../utils/archiveSounds';

const play = vi.fn().mockResolvedValue(undefined);
const pause = vi.fn();
const AudioMock = vi.fn(function () {
  return { play, pause, volume: 0 };
});
beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.stubGlobal('Audio', AudioMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
});
const setup = () =>
  render(
    React.createElement(
      MemoryRouter,
      null,
      React.createElement(GalacticArchive)
    )
  );
const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const enter = () => click('Edit sounds');
const focus = (name: string) => click(`Edit sound for ${name}`);
const choose = (name: string) => click(`Select sound: ${name}`);
const assign = (feature: string, sound: string) => {
  choose(sound);
  click(`Assign selected sound to ${feature}`);
};
const saved = () => JSON.parse(localStorage.getItem(soundSettingsKey)!);
const pad = (name: string) =>
  screen.getByRole('button', { name: `Play ${name}` }) as HTMLButtonElement;

describe('Galactic soundboard', () => {
  it('starts with eight playback pads and enters a separate editing mode', () => {
    setup();
    expect(
      within(
        screen.getByRole('group', { name: 'Feature sound pads' })
      ).getAllByRole('button')
    ).toHaveLength(8);
    expect(pad('Select file').disabled).toBe(true);
    expect(screen.queryByRole('textbox', { name: 'Search sounds' })).toBeNull();
    expect(screen.queryByText('Archive explorer')).toBeNull();
    click('Play Open folder');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/saber-ignition-pip.mp3'
    );
    enter();
    expect(screen.getByRole('textbox', { name: 'Search sounds' })).toBeTruthy();
    expect(screen.getByText('Choose a pad to edit')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Assign selected sound to/ })
    ).toBeNull();
    focus('Select file');
    expect(
      screen
        .getByRole('button', { name: 'Assign selected sound to Select file' })
        .hasAttribute('disabled')
    ).toBe(true);
  });
  it('commits multiple edits together and keeps app actions on saved sounds until then', () => {
    const view = setup();
    enter();
    focus('Open folder');
    assign('Open folder', 'Force push');
    focus('Switch to Dark Side');
    assign('Switch to Dark Side', 'Plasma blaster');
    expect(saved().assignments).toEqual(defaultAssignments);
    click('Dark side');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/saber-sith-sabian.mp3'
    );
    click('Save all sounds');
    expect(saved().assignments.folderOpen).toBe('force');
    expect(saved().assignments.darkSide).toBe('blaster');
    click('Play Open folder');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/force-push-ihitokage.wav'
    );
    click('Light side');
    click('Dark side');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/blaster-dimapain.mp3'
    );
    view.unmount();
    setup();
    expect(within(pad('Open folder')).getByText('Force push')).toBeTruthy();
    expect(
      within(pad('Switch to Dark Side')).getByText('Plasma blaster')
    ).toBeTruthy();
    expect(screen.queryByRole('textbox', { name: 'Search sounds' })).toBeNull();
  });
  it('can save no sound for either folder feature independently and respects mute', () => {
    setup();
    enter();
    focus('Open folder');
    click('No sound');
    expect(
      screen
        .getByRole('button', { name: 'Assign selected sound to Open folder' })
        .hasAttribute('disabled')
    ).toBe(true);
    click('Save all sounds');
    expect(pad('Open folder').disabled).toBe(true);
    expect(pad('Close folder').disabled).toBe(false);
    click('Play Close folder');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/saber-retract-sabian.mp3'
    );
    click('Mute sound effects');
    expect(pad('Close folder').disabled).toBe(true);
    expect(pause).toHaveBeenCalled();
    click('Unmute sound effects');
    enter();
    focus('Close folder');
    click('No sound');
    click('Save all sounds');
    expect(pad('Open folder').disabled).toBe(true);
    expect(pad('Close folder').disabled).toBe(true);
    expect(saved().assignments.folderOpen).toBeNull();
    expect(saved().assignments.folderClose).toBeNull();
  });
  it('clears only the focus with panel Cancel and discards the complete draft with Cancel editing', () => {
    setup();
    enter();
    focus('Open folder');
    assign('Open folder', 'Force push');
    click('Cancel');
    expect(screen.getByText('Choose a pad to edit')).toBeTruthy();
    expect(screen.getByText('1 unsaved change')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Assign selected sound to/ })
    ).toBeNull();
    focus('Close folder');
    assign('Close folder', 'Plasma extinguish');
    click('Cancel editing');
    expect(saved().assignments).toEqual(defaultAssignments);
    expect(within(pad('Open folder')).getByText('Saber ignition')).toBeTruthy();
    expect(within(pad('Close folder')).getByText('Saber retract')).toBeTruthy();
    enter();
    focus('Open folder');
    expect(screen.getByText('0 unsaved changes')).toBeTruthy();
  });
  it('uses the latest draft sound for a focused pad and saves a draft reset only when requested', () => {
    setup();
    enter();
    focus('Open folder');
    assign('Open folder', 'Force push');
    choose('Plasma blaster');
    focus('Open folder');
    click('Assign selected sound to Open folder');
    expect(screen.getByText('1 unsaved change')).toBeTruthy();
    click('Save all sounds');
    click('Play Open folder');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/blaster-dimapain.mp3'
    );
    enter();
    click('Reset draft');
    click('Cancel editing');
    expect(within(pad('Open folder')).getByText('Plasma blaster')).toBeTruthy();
    enter();
    click('Reset draft');
    click('Save all sounds');
    expect(saved().assignments).toEqual(defaultAssignments);
  });
  it('previews the clicked sound name rather than the assigned Select file effect', () => {
    localStorage.setItem(
      soundSettingsKey,
      JSON.stringify({
        assignments: {
          ...defaultAssignments,
          fileSelect: 'force',
          starFile: 'droid',
          download: 'blaster',
        },
        volume: 0.3,
        muted: false,
      })
    );
    setup();
    enter();
    focus('Open folder');
    choose('Saber swing');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/saber-swing-danlucaz.mp3'
    );
    choose('Plasma blaster');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/blaster-dimapain.mp3'
    );
    choose('Saber swing');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/saber-swing-danlucaz.mp3'
    );
    click('Star selected sound');
    expect(
      screen
        .getByRole('button', { name: 'Unstar selected sound' })
        .getAttribute('aria-pressed')
    ).toBe('true');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/droid-boot-plasterbrain.mp3'
    );
    const download = screen.getByRole('link', {
      name: 'Download selected sound',
    });
    download.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(download);
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/blaster-dimapain.mp3'
    );
    click('Play Saber swing');
    expect(AudioMock).toHaveBeenLastCalledWith(
      '/audio/galactic/saber-swing-danlucaz.mp3'
    );
    fireEvent.change(screen.getByRole('textbox', { name: 'Search sounds' }), {
      target: { value: 'unfindable' },
    });
    expect(screen.getByText(/No sounds found/)).toBeTruthy();
  });
});
