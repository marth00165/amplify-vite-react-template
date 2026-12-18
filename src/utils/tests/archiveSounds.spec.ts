import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allFolders } from '../fileTree';
import {
  defaultAssignments,
  readSoundSettings,
  soundById,
  soundLibrary,
  soundTracks,
} from '../archiveSounds';

describe('saved sound settings', () => {
  it('ships every catalog entry with a real audio file, source credit, and unique ID', () => {
    const nodes = [...allFolders(soundLibrary), ...soundTracks];
    expect(soundTracks.length).toBeGreaterThanOrEqual(40);
    expect(new Set(nodes.map((node) => node.id)).size).toBe(nodes.length);
    const credits = readFileSync('public/audio/galactic/CREDITS.md', 'utf8');
    for (const track of soundTracks) {
      const path = `public/audio/galactic/${track.file}`;
      expect(existsSync(path), track.name).toBe(true);
      expect(readFileSync(path).byteLength, track.name).toBeGreaterThan(1000);
      expect(credits, track.name).toContain(track.file);
      expect(credits, track.name).toContain(track.source);
    }
    for (const id of Object.values(defaultAssignments)) {
      if (id) expect(soundById.has(id)).toBe(true);
    }
  });
  it('recovers from malformed data and unknown sounds', () => {
    expect(readSoundSettings('broken').assignments).toEqual(defaultAssignments);
    const saved = readSoundSettings(
      JSON.stringify({
        assignments: {
          folderOpen: 'retired-sound',
          folderClose: null,
          darkSide: 'force',
        },
        volume: 20,
        muted: true,
      })
    );
    expect(saved.assignments.folderOpen).toBe(defaultAssignments.folderOpen);
    expect(saved.assignments.folderClose).toBeNull();
    expect(saved.assignments.darkSide).toBe('force');
    expect(saved.volume).toBe(1);
    expect(saved.muted).toBe(true);
    expect(soundById.has('shot1')).toBe(false);
  });
});
