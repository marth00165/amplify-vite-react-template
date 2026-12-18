import library from '../assets/galacticSounds.json';
import { allFiles, FileTreeItem } from './fileTree';

export interface SoundNode extends FileTreeItem<SoundNode> {
  file?: string;
  creator?: string;
  description?: string;
  source?: string;
  duration?: string;
}
export const soundLibrary: SoundNode[] = library;
export const soundTracks = allFiles(soundLibrary);
export const soundById = new Map(soundTracks.map((track) => [track.id, track]));
export const soundFeatures = [
  {
    id: 'folderOpen',
    name: 'Open folder',
    description: 'Ignite a folder’s lightsaber.',
  },
  {
    id: 'folderClose',
    name: 'Close folder',
    description: 'Retract a folder’s lightsaber.',
  },
  {
    id: 'lightSide',
    name: 'Switch to Light Side',
    description: 'Enter the Light Side theme.',
  },
  {
    id: 'darkSide',
    name: 'Switch to Dark Side',
    description: 'Enter the Dark Side theme.',
  },
  {
    id: 'fileSelect',
    name: 'Select file',
    description: 'Select an audio file in the sound explorer.',
  },
  {
    id: 'starFile',
    name: 'Star file',
    description: 'Star a sound in the assignment panel.',
  },
  {
    id: 'download',
    name: 'Download file',
    description: 'Download a selected audio file.',
  },
  {
    id: 'collapseAll',
    name: 'Collapse all',
    description: 'Retract all sound-folder blades.',
  },
] as const;
export type SoundFeature = (typeof soundFeatures)[number]['id'];
export type SoundAssignments = Record<SoundFeature, string | null>;
export const defaultAssignments: SoundAssignments = {
  folderOpen: 'ignition',
  folderClose: 'retract',
  lightSide: 'ignition',
  darkSide: 'sith-ignition',
  fileSelect: null,
  starFile: null,
  download: null,
  collapseAll: 'retract',
};
export const soundSettingsKey = 'galactic-archive-sounds-v1';
export type SoundSettings = {
  assignments: SoundAssignments;
  volume: number;
  muted: boolean;
};
export function readSoundSettings(raw: string | null): SoundSettings {
  const defaults = {
    assignments: { ...defaultAssignments },
    volume: 0.3,
    muted: false,
  };
  try {
    const parsed = JSON.parse(raw || 'null');
    if (!parsed || typeof parsed !== 'object') return defaults;
    for (const feature of soundFeatures) {
      const value = parsed.assignments?.[feature.id];
      if (value === null || (typeof value === 'string' && soundById.has(value)))
        defaults.assignments[feature.id] = value;
    }
    if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume))
      defaults.volume = Math.max(0, Math.min(1, parsed.volume));
    if (typeof parsed.muted === 'boolean') defaults.muted = parsed.muted;
  } catch {
    /* Fall back to defaults when saved data is unavailable or obsolete. */
  }
  return defaults;
}
