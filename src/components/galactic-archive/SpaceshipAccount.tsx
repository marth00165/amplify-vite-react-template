import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import { signOut } from 'aws-amplify/auth';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { CSSProperties } from 'react';
import { FiLogOut, FiX } from 'react-icons/fi';
import styled, { keyframes } from 'styled-components';

const drift = keyframes`0%, 100% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(-6px) rotate(3deg); }`;
const streak = keyframes`
  0% { opacity: 0; transform: rotate(var(--angle)) translateX(10px) scaleX(.02); }
  25% { opacity: 1; }
  100% { opacity: 0; transform: rotate(var(--angle)) translateX(52vw) scaleX(1); }
`;
const tunnel = keyframes`0% { opacity: 0; } 12%, 85% { opacity: 1; } 100% { opacity: 0; }`;
const Dock = styled.div`
  position: fixed;
  bottom: 22px;
  right: 22px;
  z-index: 30;
  button.ship-launch {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 7px;
    padding: 12px 14px;
    border: 1px solid var(--border);
    border-radius: 16px;
    color: var(--accent);
    background: #0c120ee8;
    box-shadow: 0 8px 28px #0008;
    cursor: pointer;
  }
  .ship-launch svg {
    width: 68px;
    height: 49px;
    animation: ${drift} 3s ease-in-out infinite;
  }
  .ship-launch:hover {
    border-color: var(--accent);
    box-shadow: 0 0 22px var(--glow);
  }
  .ship-launch:hover svg {
    animation-play-state: paused;
  }
  .ship-launch:disabled {
    opacity: 0.55;
    cursor: wait;
  }
  .ship-launch > span {
    font: 9px monospace;
    letter-spacing: 0.5px;
  }
  @media (max-width: 620px) {
    bottom: 12px;
    right: 12px;
    .ship-launch svg {
      width: 52px;
      height: 38px;
    }
    button.ship-launch {
      padding: 10px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .ship-launch svg {
      animation: none;
    }
  }
`;
const Hyperspace = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  overflow: hidden;
  pointer-events: auto;
  background: radial-gradient(
    ellipse at center,
    #01040b 0 5%,
    #082d44 20%,
    #02060e 60%
  );
  animation: ${tunnel} 950ms ease both;
  .hyperspace-ray {
    position: absolute;
    left: 50%;
    top: 50%;
    height: 2px;
    width: 45vw;
    background: linear-gradient(90deg, transparent, #b6efff 70%, #fff);
    transform-origin: left center;
    opacity: 0;
    animation: ${streak} 700ms var(--delay) ease-in both;
    box-shadow: 0 0 10px #8cdfff;
  }
  .hyperspace-core {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 6vw;
    aspect-ratio: 1;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    background: #01040b;
    box-shadow: 0 0 60px #52beff44;
  }
  p {
    position: absolute;
    bottom: 15%;
    width: 100%;
    text-align: center;
    font: 11px monospace;
    letter-spacing: 4px;
    color: #c9f4ff;
  }
`;
const AccountDialog = styled.dialog`
  box-sizing: border-box;
  width: min(480px, calc(100vw - 32px));
  max-width: none;
  max-height: calc(100dvh - 32px);
  margin: auto;
  overflow-y: auto;
  overflow-x: hidden;
  padding: clamp(20px, 5vw, 30px);
  color-scheme: dark;
  &, & * { box-sizing: border-box; }
  border: 1px solid var(--accent);
  border-radius: 15px;
  background: #0e1510;
  color: #deebd7;
  box-shadow: 0 0 70px var(--glow);
  &::backdrop {
    background: #020705cf;
    backdrop-filter: blur(8px);
  }
  .account-close {
    float: right;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    margin: -8px -8px 0 8px;
    padding: 0;
    background: transparent;
    border: 1px solid var(--border);
    color: #b6c2ae;
  }
  .account-kicker {
    font: 9px monospace;
    letter-spacing: 2px;
    color: var(--accent);
  }
  h2 {
    font-size: clamp(22px, 5vw, 27px);
    line-height: 1.25;
    clear: both;
    font-weight: 500;
    margin: 14px 0 10px;
  }
  .account-copy {
    font-size: 12px;
    line-height: 1.8;
    color: #a6b49b;
    margin-bottom: 23px;
  }
  .account-email {
    overflow-wrap: anywhere;
    color: var(--accent);
    font-size: 14px;
  }
  .account-logout {
    display: flex;
    align-items: center;
    gap: 9px;
    border: 1px solid var(--accent);
    color: var(--accent);
    padding: 11px 14px;
    margin-top: 23px;
  }
  .account-error {
    color: #ffb4a8;
    font-size: 12px;
    line-height: 1.7;
  }
  --amplify-colors-background-primary: #0e1510;
  --amplify-colors-background-secondary: #161f17;
  --amplify-colors-background-tertiary: #202d21;
  --amplify-colors-font-primary: #deebd7;
  --amplify-colors-font-secondary: #a6b49b;
  --amplify-colors-font-interactive: var(--accent);
  --amplify-colors-border-primary: #465641;
  --amplify-colors-brand-primary-80: var(--accent);
  --amplify-colors-brand-primary-90: var(--accent);
  --amplify-colors-brand-primary-100: var(--accent);
  --amplify-components-button-primary-color: #0c150a;
  --amplify-components-button-primary-hover-color: #0c150a;
  --amplify-components-button-primary-focus-color: #0c150a;
  [data-amplify-authenticator],
  [data-amplify-authenticator] [data-amplify-container] {
    width: 100%;
    min-width: 0;
    max-width: 100%;
  }
  [data-amplify-authenticator] [data-amplify-router] {
    background: transparent;
    border: 0;
    box-shadow: none;
    width: 100%;
  }
  [data-amplify-authenticator] [data-amplify-form] {
    padding: 22px 0 0;
  }
  [role='tablist'] {
    display: flex;
    gap: 4px;
    padding: 4px;
    background: #172018;
    border: 1px solid var(--border);
    border-radius: 10px;
  }
  [role='tab'] {
    flex: 1;
    min-width: 0;
    padding: 11px 6px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #a6b49b;
    font-size: 13px;
    line-height: 1.3;
  }
  [role='tab'][aria-selected='true'] {
    background: var(--accent);
    color: #0c150a;
    box-shadow: 0 2px 8px #0003;
  }
  .amplify-field-group, .amplify-field-group__field-wrapper {
    min-width: 0;
    width: 100%;
  }
  .amplify-label, .amplify-heading {
    color: #deebd7;
  }
  .amplify-label { font-size: 13px; }
  .amplify-input {
    min-width: 0;
    width: 100%;
    background: #111b13;
    color: #deebd7;
    border: 1px solid #465641;
    font-size: 16px;
    padding: 12px;
    line-height: 1.4;
  }
  .amplify-input::placeholder { color: #81917c; }
  .amplify-field__description { color: #a6b49b; font-size: 12px; }
  .amplify-button {
    font-size: 13px;
    color: var(--accent);
    background: transparent;
    white-space: normal;
  }
  .amplify-field__show-password {
    color: #a6b49b;
    background: #172018;
    border-color: #465641;
    padding: 10px;
  }
  .amplify-button--primary {
    background: var(--accent);
    color: #0c150a;
    border: 1px solid var(--accent);
    border-radius: 8px;
    min-height: 44px;
    padding: 12px 14px;
    font-weight: 600;
  }
  .amplify-button--primary:disabled { opacity: .45; cursor: not-allowed; }
  .amplify-button:hover:not(:disabled) { filter: brightness(1.12); }
  button:focus-visible, input:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
    box-shadow: none;
  }
  .amplify-alert { background: #34201e; color: #ffb4a8; font-size: 13px; }
  @media (max-width: 480px) {
    width: calc(100vw - 24px);
    max-height: calc(100dvh - 24px);
    border-radius: 12px;
    .account-copy { line-height: 1.6; margin-bottom: 18px; }
    [data-amplify-authenticator] [data-amplify-form] { padding-top: 18px; }
  }
`;

export type SpaceshipAccountHandle = { launch: () => void };
const SpaceshipAccount = forwardRef<SpaceshipAccountHandle>(
  function SpaceshipAccount(_, ref) {
    const { authStatus, user } = useAuthenticator((context) => [
      context.authStatus,
      context.user,
    ]);
    const [stage, setStage] = useState<'idle' | 'warp' | 'auth' | 'account'>(
      'idle'
    );
    const [leaving, setLeaving] = useState(false);
    const [error, setError] = useState('');
    const dialog = useRef<HTMLDialogElement>(null);
    const authenticated = authStatus === 'authenticated';
    const email = user?.signInDetails?.loginId || user?.username;
    const launch = () => {
      setError('');
      if (authenticated) {
        setStage('account');
        return;
      }
      const reduceMotion = window.matchMedia?.(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      setStage(reduceMotion ? 'auth' : 'warp');
    };
    useImperativeHandle(ref, () => ({ launch }));
    useEffect(() => {
      if (stage !== 'warp') return;
      const timer = setTimeout(() => setStage('auth'), 950);
      return () => clearTimeout(timer);
    }, [stage]);
    useEffect(() => {
      const element = dialog.current;
      if (!element) return;
      if (stage === 'auth' || stage === 'account') {
        if (!element.open) element.showModal();
      } else if (element.open) element.close();
    }, [stage]);
    useEffect(() => {
      if (authenticated && stage === 'auth') setStage('idle');
      if (!authenticated && stage === 'account') setStage('idle');
    }, [authenticated, stage]);
    const logout = async () => {
      setLeaving(true);
      setError('');
      try {
        await signOut();
        setStage('idle');
      } catch {
        setError('Could not sign out. Please try again.');
      } finally {
        setLeaving(false);
      }
    };
    return (
      <>
        <Dock>
          <button
            className="ship-launch"
            aria-label={
              authenticated ? 'Open pilot account' : 'Sign in or sign up'
            }
            disabled={stage === 'warp' || authStatus === 'configuring'}
            onClick={launch}
            title={
              authenticated
                ? 'Your sound profile and sign out'
                : 'Sign in to sync your sound profile'
            }
          >
            <svg viewBox="0 0 100 70" fill="none" aria-hidden="true">
              <path d="M33 50h34l-4 8H37z" fill="#75daff" opacity=".8" />
              <path d="M35 55h30l-4 8H39z" fill="#75daff" opacity=".25" />
              <path
                d="M50 7 65 23 86 37 91 50 67 47 60 53H40l-7-6-24 3 5-13 21-14z"
                fill="#24372b"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="m50 7 5 32h-10z" fill="currentColor" fillOpacity=".55" />
              <path
                d="M22 40h16m24 0h16M35 23l5 30m25-30-5 30"
                stroke="currentColor"
                strokeWidth="1.3"
              />
              <path d="M41 44h18v5H41z" fill="#82deff" />
              <circle cx="27" cy="35" r="2" fill="currentColor" />
              <circle cx="73" cy="35" r="2" fill="currentColor" />
            </svg>
            <span>{authenticated ? 'PILOT ACCOUNT' : 'SIGN IN / SIGN UP'}</span>
          </button>
        </Dock>
        {stage === 'warp' && (
          <Hyperspace role="status" aria-label="Traveling through hyperspace">
            <div aria-hidden="true">
              {Array.from({ length: 64 }, (_, i) => (
                <span
                  className="hyperspace-ray"
                  key={i}
                  style={
                    {
                      '--angle': `${(i * 137.508) % 360}deg`,
                      '--delay': `${(i % 9) * 0.018}s`,
                    } as CSSProperties
                  }
                />
              ))}
              <div className="hyperspace-core" />
            </div>
            <p>MAKING THE JUMP</p>
          </Hyperspace>
        )}
        <AccountDialog
          ref={dialog}
          onCancel={() => setStage('idle')}
          aria-label={
            authenticated ? 'Pilot account' : 'Sign in or create an account'
          }
        >
          <button
            className="account-close"
            aria-label="Close account panel"
            onClick={() => setStage('idle')}
          >
            <FiX />
          </button>
          <p className="account-kicker">JEDI PILOT REGISTRY</p>
          <h2>
            {authenticated ? 'Welcome aboard.' : 'Your sounds. Everywhere.'}
          </h2>
          {authenticated ? (
            <>
              <p className="account-email">{email}</p>
              <p className="account-copy">
                Your saved sound profile follows this account. Choose Save all
                sounds on the board to sync your latest setup.
              </p>
              <button
                className="account-logout"
                onClick={() => void logout()}
                disabled={leaving}
              >
                <FiLogOut />
                {leaving ? 'Signing out...' : 'Sign out'}
              </button>
            </>
          ) : (
            <>
              <p className="account-copy">
                Sign in or create an account to bring your saved pads and sound
                assignments to another device.
              </p>
              {stage === 'auth' && <Authenticator initialState="signIn" />}
            </>
          )}
          {error && (
            <p className="account-error" role="alert">
              {error}
            </p>
          )}
        </AccountDialog>
      </>
    );
  }
);
export default SpaceshipAccount;
