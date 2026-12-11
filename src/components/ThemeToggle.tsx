import styled from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

interface ThemeToggleProps {
  isDark: boolean
  onToggle: () => void
}

const Switch = styled.button`
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 64px;
  height: 32px;
  padding: 0 7px;
  border: 1px solid ${({ theme }) => theme.toggleBorder};
  border-radius: 16px;
  background: ${({ theme }) => theme.toggleTrack};
  color: ${({ theme }) => theme.toggleIcon};
  cursor: pointer;
  transition: ${themeTransition};

  @media (max-width: 768px) {
    position: relative;
    top: auto;
    right: auto;
    margin: 0 0 16px auto;
  }

  svg {
    position: relative;
    z-index: 1;
    width: 16px;
    height: 16px;
  }
`

const Thumb = styled.span<{ $on: boolean }>`
  position: absolute;
  top: 3px;
  left: 3px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: ${({ theme }) => theme.toggleThumb};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transform: translateX(${({ $on }) => ($on ? '32px' : '0')});
  transition: ${themeTransition}, transform 250ms linear;
`

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <Switch
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark theme"
      onClick={onToggle}
    >
      <SunIcon />
      <MoonIcon />
      <Thumb $on={isDark} aria-hidden="true" />
    </Switch>
  )
}
