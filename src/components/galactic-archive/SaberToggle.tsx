import styled from 'styled-components';

const Saber = styled.span<{ $expanded: boolean }>`
  position: relative;
  display: inline-block;
  width: 16px;
  height: 29px;
  flex-shrink: 0;
  overflow: visible;
  transform: rotate(${({ $expanded }) => ($expanded ? '180deg' : '90deg')});
  transition: transform 180ms ease
    ${({ $expanded }) => ($expanded ? '0ms' : '140ms')};

  .hilt {
    position: absolute;
    bottom: 2px;
    left: 4px;
    width: 7px;
    height: 16px;
    border-radius: 1px;
    background: repeating-linear-gradient(
      to bottom,
      #bfc8cb 0 2px,
      #4f5b61 2px 3px
    );
    border: 1px solid #9aa6aa;
    box-shadow: 0 1px 2px #0008;
  }
  .hilt::before {
    content: '';
    position: absolute;
    left: -2px;
    top: -3px;
    width: 9px;
    height: 3px;
    background: #d4dbdc;
    border-radius: 1px;
  }
  .hilt::after {
    content: '';
    position: absolute;
    right: -2px;
    top: 2px;
    width: 2px;
    height: 2px;
    background: var(--accent);
    box-shadow: 0 0 3px var(--glow);
  }
  @media (prefers-reduced-motion: reduce) {
    & {
      transition: none;
    }
  }
`;

/** The containing folder button supplies the accessible name and expanded state. */
export default function SaberToggle({ expanded }: { expanded: boolean }) {
  return (
    <Saber $expanded={expanded} aria-hidden="true">
      <span className="hilt" />
    </Saber>
  );
}
