import { useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  FiCheck,
  FiCrosshair,
  FiDownload,
  FiEdit2,
  FiFileText,
  FiFolderMinus,
  FiFolderPlus,
  FiHeadphones,
  FiChevronsUp,
  FiMoon,
  FiMusic,
  FiPlay,
  FiRotateCcw,
  FiSearch,
  FiSquare,
  FiStar,
  FiSun,
  FiVolume2,
  FiVolumeX,
  FiX,
} from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { FileTree } from '../FileTree';
import FolderGlyph from './FolderGlyph';
import SaberToggle from './SaberToggle';
import type { ArchiveSounds } from '../../hooks/useArchiveSounds';
import { allFiles, allFolders, filterNodes } from '../../utils/fileTree';
import {
  defaultAssignments,
  SoundAssignments,
  SoundFeature,
  SoundNode,
  soundById,
  soundFeatures,
  soundLibrary,
  soundTracks,
} from '../../utils/archiveSounds';

const Soundboard = styled.section`
  --board-text: #acb7a4;
  --board-muted: #78876f;
  --board-border: #303a2c;
  --board-surface: #101510;
  --board-inset: #0b100b;
  margin-top: 0;
  border: 1px solid var(--board-border);
  border-radius: 10px;
  background: var(--board-surface);
  overflow: hidden;
  color: var(--board-text);

  .sb-header,
  .sb-controls,
  .sb-heading,
  .sb-controls label,
  .sb-controls button {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .sb-header {
    justify-content: space-between;
    padding: 23px 24px 15px;
    flex-wrap: wrap;
  }
  .sb-heading > svg {
    color: var(--accent);
    font-size: 20px;
  }
  h2 {
    font-size: 15px;
    font-weight: 500;
    color: var(--accent);
    margin: 0;
  }
  .sb-kicker {
    color: var(--board-muted);
    font: 8px monospace;
    letter-spacing: 1.5px;
  }
  .sb-controls {
    flex-wrap: wrap;
    gap: 18px;
    font-size: 11px;
  }
  .sb-controls input {
    width: 85px;
    accent-color: var(--accent);
  }
  .sb-controls button {
    color: var(--accent);
  }
  .sb-intro {
    font-size: 12px;
    line-height: 1.7;
    padding: 0 24px 20px;
    margin: 0;
    color: var(--board-muted);
  }
  .sb-profile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin: 0 24px 20px;
    padding: 12px 14px;
    border: 1px solid var(--board-border);
    border-radius: 6px;
    background: var(--board-inset);
  }
  .sb-profile p {
    color: var(--board-muted);
    font: 10px/1.7 monospace;
    margin: 0;
  }
  .sb-profile strong {
    color: var(--accent);
    font-weight: 400;
  }
  .sb-profile button {
    color: var(--accent);
    font-size: 11px;
    text-decoration: underline;
  }
  .sb-profile-error {
    margin: 0 24px 18px;
    color: #ffb4a8;
    font-size: 12px;
    line-height: 1.7;
  }
  .sb-pads {
    display: grid;
    grid-template-columns: repeat(8, minmax(0, 1fr));
    gap: 13px;
    padding: 0 24px 27px;
  }
  button.sb-pad {
    position: relative;
    aspect-ratio: 1;
    min-width: 0;
    padding: 0;
    border: 0;
    border-radius: 7px;
    background: transparent;
    text-align: left;
    cursor: pointer;
    touch-action: manipulation;
  }
  .sb-pad-face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 10px;
    padding: 15px 12px;
    border: 1px solid #424742;
    border-radius: inherit;
    background: linear-gradient(145deg, #252a25, #171b17);
    color: #8d948c;
    box-shadow: 0 5px 0 #060806, 0 7px 12px #0005;
    pointer-events: none;
    transition: transform 90ms ease, box-shadow 90ms ease,
      border-color 150ms ease;
  }
  button.sb-pad.assigned .sb-pad-face {
    border-color: color-mix(in srgb, var(--accent) 45%, transparent);
    background: linear-gradient(
      145deg,
      color-mix(in srgb, var(--accent) 16%, var(--board-surface)),
      var(--board-inset)
    );
    color: var(--accent);
  }
  button.sb-pad:disabled {
    opacity: 1;
    cursor: default;
  }
  button.sb-pad:not(:disabled):hover .sb-pad-face {
    border-color: var(--accent);
  }
  button.sb-pad:not(:disabled):active .sb-pad-face {
    transform: translateY(4px);
    box-shadow: 0 1px 0 #060806, inset 0 2px 10px #0006;
  }
  button.sb-pad.focused {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  button.sb-pad.is-playing .sb-pad-face {
    border-color: var(--accent);
    box-shadow: 0 5px 0 #060806, 0 0 20px var(--glow);
  }
  .sb-pad-number {
    position: absolute;
    right: 10px;
    top: 9px;
    font: 8px monospace;
    opacity: 0.5;
  }
  .sb-pad-face > svg {
    font-size: 22px;
  }
  .sb-pad-name {
    font-size: 11px;
    font-weight: 500;
    line-height: 1.4;
  }
  .sb-pad-sound {
    width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font: 8px monospace;
    opacity: 0.7;
  }
  .sb-mode {
    display: flex;
    justify-content: space-between;
    gap: 15px;
    padding: 0 24px 20px;
    font: 9px monospace;
    color: var(--board-muted);
  }
  .sb-mode strong {
    color: var(--accent);
    font-weight: 400;
    letter-spacing: 1px;
  }
  .sb-controls button.sb-primary,
  button.sb-primary {
    padding: 9px 12px;
    color: var(--board-inset);
    background: var(--accent);
    border: 1px solid var(--accent);
    font-size: 11px;
  }
  button.sb-secondary {
    padding: 9px 12px;
    border: 1px solid var(--board-border);
    color: var(--board-text);
    font-size: 11px;
  }
  button.sb-secondary:hover {
    border-color: var(--accent);
  }
  .sb-controls button.sb-primary:hover,
  button.sb-primary:hover {
    filter: brightness(1.1);
  }
  .sb-editor-heading {
    padding: 20px 24px;
    border-top: 1px solid var(--board-border);
  }
  .sb-editor-heading h3 {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 500;
    color: var(--accent);
  }
  .sb-editor-heading p {
    margin: 0;
    color: var(--board-muted);
    font-size: 12px;
    line-height: 1.7;
  }
  .sb-current-assignment {
    margin: 0 20px 18px;
    padding: 16px;
    border: 1px solid var(--board-border);
    border-radius: 6px;
  }
  .sb-current-assignment h3 {
    margin: 0 0 9px;
    color: var(--accent);
    font-size: 18px;
    font-weight: 500;
  }
  .sb-current-assignment p {
    font-size: 12px;
    line-height: 1.7;
    color: var(--board-muted);
  }
  .sb-current-assignment small {
    color: var(--board-muted);
    font: 9px monospace;
    letter-spacing: 1px;
  }
  .sb-current-assignment strong {
    display: block;
    color: var(--board-text);
    font-size: 12px;
    font-weight: 400;
    margin-top: 9px;
  }
  .sb-assignment-actions {
    display: flex;
    gap: 10px;
    margin: 0 20px 18px;
    flex-wrap: wrap;
  }
  button.sb-no-sound {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border: 1px solid #464b46;
    font-size: 11px;
    color: #a0a79f;
  }
  button.sb-no-sound[aria-pressed='true'] {
    border-color: var(--accent);
    color: var(--accent);
  }
  .sb-hint {
    font-size: 11px;
    line-height: 1.8;
    color: var(--board-muted);
    padding: 0 22px 22px;
  }
  .sb-folder-tools {
    display: flex;
    justify-content: flex-end;
    gap: 14px;
    padding: 0 20px 12px;
  }
  .sb-folder-tools button {
    font-size: 9px;
    color: var(--board-muted);
  }
  .sb-assignment-icons {
    display: flex;
    gap: 13px;
    align-items: center;
  }
  .sb-assignment-icons a,
  .sb-assignment-icons button {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: var(--accent);
  }
  .sb-blank {
    padding: 65px 25px;
    text-align: center;
  }
  .sb-blank > svg {
    color: var(--accent);
    font-size: 26px;
  }
  .sb-blank h3 {
    color: var(--board-text);
    font-size: 17px;
    font-weight: 400;
  }
  .sb-blank p {
    max-width: 260px;
    margin: auto;
    color: var(--board-muted);
    font-size: 12px;
    line-height: 1.8;
  }
  @media (max-width: 1050px) {
    .sb-pads {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    button.sb-pad {
      padding: 18px;
    }
    .sb-pad-name {
      font-size: 13px;
    }
  }
  .sb-columns {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-top: 1px solid var(--board-border);
  }
  .sb-library {
    min-width: 0;
    border-right: 1px solid var(--board-border);
  }
  .sb-section-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 18px 22px;
    font: 9px monospace;
    letter-spacing: 1px;
    color: var(--board-muted);
  }
  .sb-section-label span {
    color: var(--accent);
  }
  .sb-search {
    display: flex;
    align-items: center;
    gap: 9px;
    margin: 0 18px 14px;
    padding: 10px 12px;
    border: 1px solid var(--board-border);
    border-radius: 5px;
    background: var(--board-inset);
  }
  .sb-search input {
    width: 100%;
    min-width: 0;
    background: none;
    border: 0;
    outline: none;
    font: inherit;
    font-size: 12px;
    color: var(--board-text);
  }
  .sb-search input::placeholder {
    color: var(--board-muted);
  }
  .sb-tree-scroll {
    height: 504px;
    overflow-y: auto;
    padding: 2px 10px 20px;
  }
  .sb-sound-row {
    position: relative;
  }
  button.sb-node {
    padding-right: 48px !important;
    color: var(--board-text);
  }
  .sb-node > svg {
    color: var(--accent);
  }
  .sb-node small {
    margin-left: auto;
    font: 8px monospace;
    color: var(--board-muted);
  }
  button.sb-preview {
    position: absolute;
    right: 8px;
    top: 4px;
    height: 27px;
    width: 29px;
    display: flex;
    justify-content: center;
    align-items: center;
    color: var(--accent);
    border: 1px solid transparent;
  }
  button.sb-preview:hover,
  button.sb-preview[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--glow);
  }
  button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .sb-assignments {
    min-width: 0;
    background: var(--board-inset);
  }
  .sb-selected {
    margin: 0 20px 18px;
    padding: 16px;
    border: 1px solid var(--board-border);
    border-radius: 6px;
    background: var(--board-surface);
  }
  .sb-selected-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
  .sb-selected h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 500;
    color: var(--accent);
  }
  button.sb-listen {
    display: flex;
    gap: 6px;
    align-items: center;
    font-size: 10px;
    color: var(--accent);
    padding: 6px;
  }
  .sb-selected p {
    font-size: 11px;
    line-height: 1.7;
    color: var(--board-text);
    margin: 10px 0;
  }
  .sb-selected a {
    font: 9px monospace;
    color: var(--board-muted);
    font-weight: 400;
    text-decoration: underline;
  }
  .sb-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 15px 22px;
    border-top: 1px solid var(--board-border);
  }
  .sb-status {
    margin: 0;
    font: 10px/1.6 monospace;
    color: var(--accent);
  }
  .sb-credit {
    margin: 0;
    font: 9px/1.7 monospace;
    color: var(--board-muted);
  }
  .sb-credit a {
    color: var(--accent);
    font-weight: 400;
  }
  .sb-empty {
    padding: 60px 18px;
    text-align: center;
    color: var(--board-muted);
    font-size: 12px;
  }
  .dark & {
    --board-text: #d2a4a4;
    --board-muted: #ad7e7e;
    --board-border: #4c2d2d;
    --board-surface: #191010;
    --board-inset: #130b0b;
  }
  @media (max-width: 850px) {
    .sb-header {
      gap: 18px;
    }
  }
  @media (max-width: 620px) {
    .sb-pads {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      padding-inline: 18px;
    }
    .sb-mode {
      padding-inline: 18px;
      flex-wrap: wrap;
    }
    .sb-controls {
      gap: 14px;
    }
    .sb-columns {
      grid-template-columns: 1fr;
    }
    .sb-library {
      border-right: 0;
      border-bottom: 1px solid var(--board-border);
    }
    .sb-tree-scroll {
      height: 350px;
    }
    .sb-kicker {
      display: none;
    }
    .sb-header {
      padding: 18px;
    }
    .sb-intro {
      padding-inline: 18px;
    }
  }
`;

const padIcons: Record<SoundFeature, IconType> = {
  folderOpen: FiFolderPlus,
  folderClose: FiFolderMinus,
  lightSide: FiSun,
  darkSide: FiMoon,
  fileSelect: FiFileText,
  starFile: FiStar,
  download: FiDownload,
  collapseAll: FiChevronsUp,
};
const collapsedFolders = () =>
  new Set(allFolders(soundLibrary).map((item) => item.id));
export default function ArchiveSoundLab({
  sounds,
  onSignIn,
}: {
  sounds: ArchiveSounds;
  onSignIn?: () => void;
}) {
  const [draft, setDraft] = useState<SoundAssignments | null>(null);
  const [focused, setFocused] = useState<SoundFeature | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState(collapsedFolders);
  const [starred, setStarred] = useState(new Set<string>());
  const [message, setMessage] = useState(
    'Choose a pad above to edit its sound.',
  );
  const editing = draft !== null;
  const displayed = draft ?? sounds.assignments;
  const selected = selectedId ? soundById.get(selectedId) : undefined;
  const target = soundFeatures.find((feature) => feature.id === focused);
  const visible = useMemo(() => filterNodes(soundLibrary, query), [query]);
  const changes = draft
    ? soundFeatures.filter(
        (feature) => draft[feature.id] !== sounds.assignments[feature.id],
      ).length
    : 0;
  const toggle = (item: SoundNode) => {
    sounds.playFeature(closed.has(item.id) ? 'folderOpen' : 'folderClose');
    setClosed((previous) => {
      const next = new Set(previous);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };
  const audition = (id: string) => {
    if (sounds.playing === id) sounds.stop();
    else void sounds.play(id);
  };
  const focusPad = (id: SoundFeature) => {
    if (focused === id) return;
    sounds.stop();
    setFocused(id);
    setSelectedId(displayed[id]);
    setMessage(
      `Editing ${
        soundFeatures.find((feature) => feature.id === id)!.name
      }. Choose a sound or No sound.`,
    );
  };
  const clearFocus = () => {
    sounds.stop();
    setFocused(null);
    setSelectedId(null);
    setMessage(
      'Selection cleared. Your draft changes are kept. Choose another pad.',
    );
  };
  const startEditing = () => {
    sounds.stop();
    setDraft({ ...sounds.assignments });
    setFocused(null);
    setSelectedId(null);
    setQuery('');
    setClosed(collapsedFolders());
    setMessage('Choose a pad above to edit its sound.');
  };
  const cancelEditing = () => {
    sounds.stop();
    setDraft(null);
    setFocused(null);
    setSelectedId(null);
  };
  const save = async () => {
    if (!draft) return;
    const saved = await sounds.saveAssignments(draft);
    if (!saved) return;
    setDraft(null);
    setFocused(null);
    setSelectedId(null);
  };
  const assign = (id: string | null) => {
    if (!draft || !focused) return;
    setDraft({ ...draft, [focused]: id });
    if (id === null) setSelectedId(null);
    setMessage(
      `${target!.name}: ${
        id ? soundById.get(id)!.name : 'No sound'
      }. Draft updated; save all sounds to apply.`,
    );
  };
  return (
    <Soundboard aria-label='Galactic soundboard'>
      <div className='sb-header'>
        <div className='sb-heading'>
          <FiHeadphones />
          <h2>Soundboard</h2>
          <span className='sb-kicker'>YOUR GALAXY. YOUR SOUND.</span>
        </div>
        <div className='sb-controls'>
          <label>
            Volume{' '}
            <input
              disabled={sounds.isSaving}
              aria-label='Sound effects volume'
              type='range'
              min='0'
              max='1'
              step='.01'
              value={sounds.volume}
              onChange={(event) => sounds.setVolume(Number(event.target.value))}
            />
            <span>{Math.round(sounds.volume * 100)}%</span>
          </label>
          <button
            aria-label={
              sounds.muted ? 'Unmute sound effects' : 'Mute sound effects'
            }
            aria-pressed={sounds.muted}
            disabled={sounds.isSaving}
            onClick={sounds.toggleMuted}
          >
            {sounds.muted ? <FiVolumeX /> : <FiVolume2 />}
            {sounds.muted ? 'Muted' : 'Sound on'}
          </button>
          {editing ? (
            <>
              <button
                disabled={sounds.isSaving}
                onClick={() => {
                  sounds.stop();
                  setDraft({ ...defaultAssignments });
                  setFocused(null);
                  setSelectedId(null);
                  setMessage(
                    'Default sounds loaded into the draft. Save to apply.',
                  );
                }}
              >
                <FiRotateCcw /> Reset draft
              </button>
              <button
                className='sb-secondary'
                disabled={sounds.isSaving}
                onClick={cancelEditing}
              >
                Cancel editing
              </button>
              <button
                className='sb-primary'
                disabled={sounds.isSaving || !sounds.canEdit}
                onClick={() => void save()}
              >
                <FiCheck />{' '}
                {sounds.isSaving ? 'Saving profile...' : 'Save all sounds'}
              </button>
            </>
          ) : (
            <button
              className='sb-primary'
              disabled={!sounds.canEdit}
              onClick={startEditing}
            >
              <FiEdit2 /> Edit sounds
            </button>
          )}
        </div>
      </div>
      <p className='sb-intro'>
        {editing
          ? 'Click a pad to focus it, then choose its sound below. Your app keeps using the saved sounds until you save all edits.'
          : 'Press a pad to play its sound. Edit sounds to customize the same sounds used by the app’s features.'}
      </p>
      <div className='sb-profile'>
        <p>
          {sounds.profileLoading ? (
            'Loading your sound profile...'
          ) : sounds.signedIn ? (
            <>
              <strong>ACCOUNT PROFILE</strong> ·{' '}
              {sounds.syncStatus === 'saved'
                ? 'Synced across devices'
                : sounds.syncStatus === 'error'
                ? 'Profile unavailable'
                : 'Save your setup to sync across devices'}
            </>
          ) : (
            <>
              <strong>GUEST PILOT</strong> · Saves stay in this browser
            </>
          )}
        </p>
        {!sounds.signedIn && onSignIn && (
          <button onClick={onSignIn}>Sign in to sync</button>
        )}
        {sounds.syncStatus === 'error' && (
          <button onClick={sounds.retryProfile}>Retry profile</button>
        )}
      </div>
      {sounds.syncError && (
        <p className='sb-profile-error' role='alert'>
          {sounds.syncError}
        </p>
      )}
      <div className='sb-mode'>
        <strong>{editing ? 'EDITING / DRAFT' : 'SAVED / PLAY MODE'}</strong>
        <span>
          {editing
            ? `${changes} unsaved ${changes === 1 ? 'change' : 'changes'}`
            : `${
                soundFeatures.filter(
                  (feature) => sounds.assignments[feature.id],
                ).length
              } assigned · ${
                soundFeatures.filter(
                  (feature) => !sounds.assignments[feature.id],
                ).length
              } silent`}
        </span>
      </div>
      <div className='sb-pads' role='group' aria-label='Feature sound pads'>
        {soundFeatures.map((feature, index) => {
          const id = displayed[feature.id];
          const Icon = padIcons[feature.id];
          const playing = !editing && sounds.activeFeature === feature.id;
          return (
            <button
              key={feature.id}
              className={`sb-pad ${id ? 'assigned' : ''} ${
                editing && focused === feature.id ? 'focused' : ''
              } ${playing ? 'is-playing' : ''}`}
              aria-label={
                editing
                  ? `Edit sound for ${feature.name}`
                  : `Play ${feature.name}`
              }
              aria-pressed={editing ? focused === feature.id : undefined}
              disabled={sounds.isSaving || (!editing && (!id || sounds.muted))}
              onClick={() =>
                editing ? focusPad(feature.id) : sounds.playFeature(feature.id)
              }
              title={
                editing
                  ? `Edit ${feature.name}`
                  : id
                  ? `Play ${soundById.get(id)!.name}`
                  : 'No sound assigned. Choose Edit sounds to assign one.'
              }
            >
              <span className='sb-pad-face'>
                <span className='sb-pad-number'>0{index + 1}</span>
                <Icon />
                <span className='sb-pad-name'>{feature.name}</span>
                <span className='sb-pad-sound'>
                  {id ? soundById.get(id)!.name : 'No sound'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {editing && (
        <section
          aria-label='Assign sound space'
          aria-busy={sounds.isSaving}
          {...(sounds.isSaving ? { inert: '' } : {})}
        >
          <div className='sb-editor-heading'>
            <h3>Assign sound space</h3>
            <p>
              {target
                ? `Focused button: ${target.name}. Assign one sound, or choose No sound to keep it silent.`
                : 'Choose a focused button above. You can browse and preview the library while editing.'}
            </p>
          </div>
          <div className='sb-columns'>
            <section className='sb-library' aria-label='Sound library'>
              <div className='sb-section-label'>
                SOUND LIBRARY <span>{soundTracks.length} SOUNDS · CC0</span>
              </div>
              <label className='sb-search'>
                <FiSearch />
                <input
                  aria-label='Search sounds'
                  placeholder='Find a saber, Force power, or droid...'
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setClosed(new Set());
                  }}
                />
                {query && (
                  <button
                    aria-label='Clear sound search'
                    onClick={() => setQuery('')}
                  >
                    <FiX />
                  </button>
                )}
              </label>
              <div className='sb-folder-tools'>
                <button onClick={() => setClosed(new Set())}>
                  Expand sound folders
                </button>
                <button
                  onClick={() => {
                    sounds.playFeature('collapseAll');
                    setClosed(
                      new Set(allFolders(soundLibrary).map((item) => item.id)),
                    );
                  }}
                >
                  Collapse sound folders
                </button>
              </div>
              <div className='sb-tree-scroll'>
                {visible.length ? (
                  <FileTree
                    items={visible}
                    isExpanded={(item) => !closed.has(item.id)}
                    listClassName='ga-tree'
                    branchClassName='ga-branch'
                    exitDurationMs={500}
                    renderRow={({
                      item,
                      depth,
                      isFolder,
                      expanded,
                      closing,
                      label,
                    }) => (
                      <div className='sb-sound-row'>
                        <button
                          className={`ga-node sb-node ${
                            isFolder ? 'folder' : 'file'
                          } ${
                            !isFolder && item.id === selectedId
                              ? 'selected'
                              : ''
                          }`}
                          style={{ paddingLeft: 18 + depth * 23 }}
                          aria-label={
                            !isFolder ? `Select sound: ${item.name}` : undefined
                          }
                          aria-expanded={isFolder ? expanded : undefined}
                          aria-pressed={
                            !isFolder ? item.id === selectedId : undefined
                          }
                          onClick={() => {
                            if (isFolder) toggle(item);
                            else {
                              setSelectedId(item.id);
                              void sounds.play(item.id);
                            }
                          }}
                        >
                          <span className='ga-chevron'>
                            {isFolder && (
                              <SaberToggle expanded={expanded || closing} />
                            )}
                          </span>
                          {isFolder ? (
                            <FolderGlyph id={item.id} />
                          ) : (
                            <FiMusic />
                          )}
                          <span className='ga-label'>{label}</span>
                          {!isFolder && starred.has(item.id) && (
                            <FiStar
                              aria-label='Starred sound'
                              fill='currentColor'
                            />
                          )}
                          <small>
                            {isFolder
                              ? allFiles(item.files!).length
                              : item.duration}
                          </small>
                        </button>
                        {!isFolder && (
                          <button
                            className='sb-preview'
                            aria-label={`${
                              sounds.playing === item.id ? 'Stop' : 'Play'
                            } ${item.name}`}
                            aria-pressed={sounds.playing === item.id}
                            disabled={sounds.muted}
                            onClick={() => {
                              setSelectedId(item.id);
                              audition(item.id);
                            }}
                          >
                            {sounds.playing === item.id ? (
                              <FiSquare />
                            ) : (
                              <FiPlay />
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  />
                ) : (
                  <div className='sb-empty'>
                    No sounds found. Try “saber”, “Force”, or “droid”.
                  </div>
                )}
              </div>
            </section>

            <section
              className='sb-assignments'
              aria-label='Focused button sound assignment'
            >
              <div className='sb-section-label'>
                FOCUSED BUTTON <span>DRAFT ONLY</span>
              </div>
              {target && draft ? (
                <>
                  <div className='sb-current-assignment'>
                    <h3>{target.name}</h3>
                    <p>{target.description}</p>
                    <small>CURRENT DRAFT ASSIGNMENT</small>
                    <strong>
                      {draft[target.id]
                        ? soundById.get(draft[target.id]!)!.name
                        : 'No sound'}
                    </strong>
                  </div>
                  {selected ? (
                    <div className='sb-selected'>
                      <div className='sb-selected-title'>
                        <h3>{selected.name}</h3>
                        <div className='sb-assignment-icons'>
                          <button
                            aria-label={
                              starred.has(selected.id)
                                ? 'Unstar selected sound'
                                : 'Star selected sound'
                            }
                            aria-pressed={starred.has(selected.id)}
                            onClick={() => {
                              if (!starred.has(selected.id))
                                sounds.playFeature('starFile');
                              setStarred((previous) => {
                                const next = new Set(previous);
                                if (next.has(selected.id))
                                  next.delete(selected.id);
                                else next.add(selected.id);
                                return next;
                              });
                            }}
                          >
                            <FiStar
                              fill={
                                starred.has(selected.id)
                                  ? 'currentColor'
                                  : 'none'
                              }
                            />
                          </button>
                          <a
                            aria-label='Download selected sound'
                            href={`/audio/galactic/${selected.file}`}
                            download={selected.file}
                            onClick={() => sounds.playFeature('download')}
                          >
                            <FiDownload />
                          </a>
                          <button
                            disabled={sounds.muted}
                            aria-label={`Preview selected sound: ${selected.name}`}
                            onClick={() => audition(selected.id)}
                          >
                            {sounds.playing === selected.id ? (
                              <FiSquare />
                            ) : (
                              <FiPlay />
                            )}
                          </button>
                        </div>
                      </div>
                      <p>{selected.description}</p>
                      <a
                        href={selected.source}
                        target='_blank'
                        rel='noreferrer'
                      >
                        {selected.creator} · CC0 · {selected.duration} ↗
                      </a>
                    </div>
                  ) : (
                    <p className='sb-hint'>
                      Select a sound from the explorer, or leave this button
                      silent.
                    </p>
                  )}
                  <div className='sb-assignment-actions'>
                    <button
                      className='sb-primary'
                      disabled={!selected}
                      onClick={() => selected && assign(selected.id)}
                      aria-label={`Assign selected sound to ${target.name}`}
                    >
                      Assign selected sound
                    </button>
                    <button className='sb-secondary' onClick={clearFocus}>
                      Cancel
                    </button>
                  </div>
                  <div className='sb-assignment-actions'>
                    <button
                      className='sb-no-sound'
                      aria-pressed={draft[target.id] === null}
                      onClick={() => assign(null)}
                    >
                      <FiVolumeX /> No sound
                    </button>
                  </div>
                  <p className='sb-hint'>
                    Assignments stay in your draft until you choose Save all
                    sounds. Cancel here clears the focused button; Cancel
                    editing discards the whole draft.
                  </p>
                </>
              ) : (
                <div className='sb-blank'>
                  <FiCrosshair />
                  <h3>Choose a pad to edit</h3>
                  <p>
                    Click any of the eight pads above to focus it. Its
                    assignment controls will appear here.
                  </p>
                </div>
              )}
            </section>
          </div>
        </section>
      )}
      <div className='sb-footer'>
        <p className='sb-status' role='status'>
          {sounds.error || (editing ? message : sounds.notice)}
          {sounds.playing
            ? ` Playing: ${soundById.get(sounds.playing)?.name}.`
            : ''}
        </p>
        <p className='sb-credit'>
          {soundTracks.length} creator-made sci-fi sounds ·{' '}
          <a href='/audio/galactic/CREDITS.md' target='_blank' rel='noreferrer'>
            Sources & CC0 licenses
          </a>
        </p>
      </div>
    </Soundboard>
  );
}
