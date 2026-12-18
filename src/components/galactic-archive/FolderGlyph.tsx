import styled, { keyframes } from 'styled-components';

const orbit = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;
const OrbitIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 21px;
  height: 21px;
  flex-shrink: 0;
  color: var(--accent);
  overflow: visible;

  svg {
    width: 21px;
    height: 21px;
  }
  &:hover svg,
  button:focus-visible & svg {
    animation: ${orbit} 0.85s ease-in-out;
  }
  @media (prefers-reduced-motion: reduce) {
    &:hover svg,
    button:focus-visible & svg {
      animation: none;
    }
  }
`;

/** Stable IDs keep each folder's miniature world consistent between searches. */
export default function FolderGlyph({ id }: { id: string }) {
  const variant =
    Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 3;
  return (
    <OrbitIcon aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {variant === 0 ? (
          <>
            <circle
              cx="12"
              cy="12"
              r="7"
              fill="currentColor"
              fillOpacity="0.12"
            />
            <ellipse
              cx="12"
              cy="12"
              rx="11"
              ry="3.3"
              transform="rotate(-30 12 12)"
            />
            <path d="M9 6.5c2 2 2 8 0 11M14.5 5.5c2 3 2 10 0 13" opacity=".4" />
          </>
        ) : variant === 1 ? (
          <>
            <g transform="rotate(-30 12 12)">
              <rect
                x="9"
                y="8"
                width="6"
                height="8"
                rx="1.5"
                fill="currentColor"
                fillOpacity=".2"
              />
              <path d="M9 12H7m8 0h2M12 8V5m-2-2 2 2 2-2" />
              <rect x="1" y="7" width="6" height="10" rx=".7" />
              <rect x="17" y="7" width="6" height="10" rx=".7" />
              <path
                d="M4 7v10m16-10v10M1 12h6m10 0h6M10 19q2 2 4 0"
                opacity=".6"
              />
            </g>
          </>
        ) : (
          <>
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="currentColor"
              fillOpacity=".12"
            />
            <circle cx="10" cy="8" r="2.7" />
            <circle cx="10" cy="8" r=".7" fill="currentColor" />
            <path
              d="M3.2 13h17.6M5 16h6m3 0h5M12 4v3m5 1h2M6 19h10"
              opacity=".6"
            />
          </>
        )}
      </svg>
    </OrbitIcon>
  );
}
