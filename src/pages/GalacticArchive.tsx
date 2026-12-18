import { useRef, useState } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { Link } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import ArchiveSoundLab from '../components/galactic-archive/ArchiveSoundLab';
import useArchiveSounds from '../hooks/useArchiveSounds';
import SpaceshipAccount, {
  SpaceshipAccountHandle,
} from '../components/galactic-archive/SpaceshipAccount';

const ignition = keyframes`
  from { transform: scaleY(0); opacity: 1; }
  to { transform: scaleY(1); opacity: 1; }
`;
const retraction = keyframes`
  from { transform: scaleY(1); opacity: 1; }
  to { transform: scaleY(0); opacity: 0; }
`;
const reveal = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const conceal = keyframes`0%, 65% { opacity: 1; } 100% { opacity: 0; }`;
const Page = styled.div`
  --accent: #acdf86;
  --glow: #98e37045;
  --text: #d8ddd8;
  --muted: #8e9b85;
  --border: #2b3528;
  min-height: 100vh;
  background: radial-gradient(ellipse at 75% 0%, #25352355, transparent 45%),
    #090c0b;
  color: var(--text);
  font-family: Inter, Arial, sans-serif;
  font-size: 14px;
  &.dark {
    --accent: #ff7878;
    --glow: #ff4b4b45;
    --text: #ead6d6;
    --muted: #bc9090;
    --border: #482c2c;
    background: radial-gradient(ellipse at 75% 0%, #501c1c55, transparent 45%),
      #100909;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  button {
    font: inherit;
    cursor: pointer;
    border: 0;
    border-radius: 5px;
    padding: 0;
    background: transparent;
    color: var(--muted);
  }
  button:hover {
    color: var(--text);
    background: #ffffff07;
  }
  button:focus-visible,
  a:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
  button:disabled {
    cursor: default;
  }
  svg {
    flex-shrink: 0;
  }
  .galactic-header {
    height: 86px;
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 5%;
    gap: 20px;
  }
  .galactic-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--text);
    font-size: 12px;
    font-weight: 400;
    letter-spacing: 2px;
  }
  .galactic-brand > span:first-child {
    font-size: 42px;
    color: var(--accent);
  }
  .galactic-brand b {
    display: block;
    letter-spacing: 4px;
    font-size: 17px;
    margin-top: 4px;
  }
  .galactic-connection {
    color: var(--muted);
    font: 9px monospace;
    letter-spacing: 1.5px;
  }
  .galactic-connection::before {
    content: '';
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-right: 9px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 8px var(--glow);
  }
  .galactic-theme {
    display: flex;
    gap: 4px;
    padding: 3px;
    border: 1px solid var(--border);
    border-radius: 6px;
  }
  .galactic-theme button {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 12px;
    font-size: 11px;
  }
  .galactic-theme button[data-side='light'] {
    --indicator: #a4df86;
  }
  .galactic-theme button[data-side='dark'] {
    --indicator: #ff7878;
  }
  .galactic-theme button::before {
    content: '';
    width: 5px;
    height: 5px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--indicator);
    opacity: 0.65;
    transition: opacity 0.2s, box-shadow 0.2s;
  }
  .galactic-theme button[aria-pressed='true']::before {
    opacity: 1;
    box-shadow: 0 0 8px var(--indicator);
  }
  .galactic-theme button[aria-pressed='true'] {
    background: var(--glow);
    color: var(--accent);
  }
  .galactic-main {
    display: block;
    max-width: 1240px;
    margin: auto;
    padding: 38px 44px 0;
  }
  .galactic-intro {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 24px;
  }
  .galactic-intro small {
    font: 9px monospace;
    color: var(--accent);
    letter-spacing: 2px;
  }
  .galactic-intro h1 {
    font-size: clamp(25px, 3vw, 36px);
    font-weight: 500;
    letter-spacing: -1px;
    margin: 12px 0 0;
  }
  .galactic-intro p {
    font-size: 12px;
    line-height: 1.7;
    color: var(--muted);
    margin: 0;
  }
  .galactic-footer {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 25px 0 130px;
    font: 8px/1.7 monospace;
    letter-spacing: 1px;
    color: var(--muted);
  }

  .ga-tree {
    display: block;
    list-style: none;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 0;
    background: none;
    overflow: visible;
  }
  .ga-tree li {
    position: relative;
    padding: 0;
    background: none;
    color: inherit;
  }
  .ga-node {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 35px;
    width: 100%;
    position: relative;
    text-align: left;
    font-size: 12px;
  }
  .ga-node > .ga-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ga-chevron {
    display: flex;
    align-items: center;
    width: 16px;
    flex-shrink: 0;
    overflow: visible;
  }
  .ga-node > svg {
    font-size: 15px;
  }
  .ga-node.selected {
    background: var(--glow);
    color: var(--text);
  }
  .ga-node.selected::after {
    content: '';
    position: absolute;
    left: 1px;
    top: 5px;
    bottom: 5px;
    width: 2px;
    background: var(--accent);
    box-shadow: 0 0 8px var(--glow);
  }
  .ga-branch {
    position: relative;
    animation: ${reveal} 0.35s ease-out;
  }
  .ga-tree li.file-tree-expanded::before {
    content: '';
    position: absolute;
    left: calc(25.5px + var(--tree-depth, 0) * 23px);
    top: 24px;
    bottom: 0;
    width: 3px;
    z-index: 1;
    border-radius: 0 0 3px 3px;
    background: #f3fff0;
    box-shadow: 0 0 3px var(--accent), 0 0 7px var(--accent),
      0 0 12px var(--glow);
    animation: ${ignition} 0.35s 0.14s ease-out both;
    transform-origin: top;
    pointer-events: none;
  }
  .ga-tree li.file-tree-closing::before {
    animation: ${retraction} 380ms ease-in forwards;
  }
  .ga-tree li.file-tree-closing > .ga-branch {
    animation: ${conceal} 500ms ease forwards;
    pointer-events: none;
  }
  @media (max-width: 850px) {
    .galactic-main {
      padding: 28px 22px 0;
    }
    .galactic-connection {
      display: none;
    }
  }
  @media (max-width: 620px) {
    .galactic-header {
      height: 74px;
      padding: 0 15px;
      gap: 10px;
    }
    .galactic-brand {
      font-size: 9px;
      gap: 8px;
    }
    .galactic-brand b {
      font-size: 12px;
    }
    .galactic-theme button {
      display: flex;
      align-items: center;
      gap: 7px;
      padding: 8px;
      font-size: 10px;
    }
    .galactic-main {
      padding: 25px 15px 0;
    }
    .galactic-intro {
      display: block;
    }
    .galactic-intro p {
      margin-top: 13px;
    }
    .galactic-footer {
      flex-direction: column;
      gap: 7px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;

export default function GalacticArchive() {
  const { user, authStatus } = useAuthenticator((context) => [
    context.user,
    context.authStatus,
  ]);
  const userId = authStatus === 'authenticated' ? user?.userId ?? null : null;
  const ship = useRef<SpaceshipAccountHandle>(null);
  const sounds = useArchiveSounds({
    userId,
    authReady: authStatus !== 'configuring',
  });
  const [side, setSide] = useState<'light' | 'dark'>('light');
  const changeSide = (next: 'light' | 'dark') => {
    if (next === side) return;
    setSide(next);
    sounds.playFeature(next === 'light' ? 'lightSide' : 'darkSide');
  };
  return (
    <Page className={side}>
      <header className="galactic-header">
        <Link to="/" className="galactic-brand">
          <span>✳</span>
          <span>
            THE JEDI<b>SOUNDBOARD</b>
          </span>
        </Link>
        <span className="galactic-connection">HOLO-NET AUDIO ONLINE</span>
        <div className="galactic-theme">
          <button
            data-side="light"
            aria-pressed={side === 'light'}
            onClick={() => changeSide('light')}
          >
            Light side
          </button>
          <button
            data-side="dark"
            aria-pressed={side === 'dark'}
            onClick={() => changeSide('dark')}
          >
            Dark side
          </button>
        </div>
      </header>
      <main className="galactic-main">
        <div className="galactic-intro">
          <div>
            <small>GALACTIC AUDIO CONSOLE / SECTOR 07</small>
            <h1>Your galaxy. Your sound.</h1>
          </div>
          <p>
            Eight controls. A galaxy of sounds.
            <br />A little disturbance in the Force.
          </p>
        </div>
        <ArchiveSoundLab
          key={userId ?? 'guest'}
          sounds={sounds}
          onSignIn={() => ship.current?.launch()}
        />
        <footer className="galactic-footer">
          <span>✳ &nbsp; TUNE INTO THE FORCE.</span>
          <span>A fan-made soundboard · May the Force be with you.</span>
        </footer>
      </main>
      <SpaceshipAccount ref={ship} />
    </Page>
  );
}
