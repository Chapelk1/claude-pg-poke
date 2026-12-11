import { useEffect, useId, useRef } from 'react'
import type { MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import styled from 'styled-components'
import type { PokemonSummary } from '../api/pokeapi.ts'
import { themeTransition } from '../styles/theme.ts'

interface PokemonModalProps {
  pokemon: PokemonSummary
  onClose: () => void
}

const MAX_STAT = 255

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: ${({ theme }) => theme.overlayBg};
`

const Dialog = styled.div`
  position: relative;
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 32px 24px 24px;
  background: ${({ theme }) => theme.cardBg};
  border-radius: 12px;
  box-shadow: ${({ theme }) => theme.cardShadow};
  transition: ${themeTransition};
`

const CloseButton = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.buttonBorder};
  border-radius: 8px;
  background: ${({ theme }) => theme.buttonBg};
  color: ${({ theme }) => theme.buttonText};
  cursor: pointer;
  transition: ${themeTransition};

  &:hover {
    background: ${({ theme }) => theme.buttonHoverBg};
    color: ${({ theme }) => theme.buttonHoverText};
  }
`

const Image = styled.img`
  display: block;
  width: 100%;
  max-width: 240px;
  aspect-ratio: 1;
  margin: 0 auto;
  object-fit: contain;
`

const Placeholder = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 240px;
  aspect-ratio: 1;
  margin: 0 auto;
  border-radius: 8px;
  background: ${({ theme }) => theme.placeholderBg};
  color: ${({ theme }) => theme.placeholderText};
  transition: ${themeTransition};
`

const Name = styled.h2`
  margin: 12px 0 0;
  font-size: 1.5rem;
  text-transform: capitalize;
  text-align: center;
`

const Details = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 12px 16px;
  margin: 24px 0 0;
`

const Term = styled.dt`
  font-weight: 600;
`

const Value = styled.dd`
  margin: 0;
`

const Badges = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  text-transform: capitalize;
`

const Badge = styled.li`
  padding: 2px 10px;
  border: 1px solid ${({ theme }) => theme.buttonBorder};
  border-radius: 999px;
  font-size: 0.875rem;
`

const Abilities = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  text-transform: capitalize;
`

const StatsTitle = styled.h3`
  margin: 24px 0 12px;
  font-size: 1rem;
`

const Stats = styled.ul`
  display: grid;
  grid-template-columns: max-content 3ch 1fr;
  align-items: center;
  gap: 8px 12px;
  margin: 0;
  padding: 0;
  list-style: none;
`

const StatRow = styled.li`
  display: contents;
`

const StatValue = styled.span`
  text-align: right;
`

const StatTrack = styled.span`
  height: 8px;
  border-radius: 4px;
  background: ${({ theme }) => theme.statTrack};
  overflow: hidden;
  transition: ${themeTransition};
`

const StatFill = styled.span<{ $percent: number }>`
  display: block;
  width: ${({ $percent }) => $percent}%;
  height: 100%;
  background: ${({ theme }) => theme.statFill};
  transition: ${themeTransition};
`

function formatName(name: string): string {
  return name.replace(/-/g, ' ')
}

export function PokemonModal({ pokemon, onClose }: PokemonModalProps) {
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCloseRef.current()
      } else if (event.key === 'Tab') {
        // The close button is the only focusable element in the dialog.
        event.preventDefault()
        closeButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [])

  function handleOverlayClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return createPortal(
    <Overlay data-testid="modal-overlay" onClick={handleOverlayClick}>
      <Dialog role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <CloseButton ref={closeButtonRef} type="button" aria-label="Close" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path
              d="M3 3l10 10M13 3L3 13"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </CloseButton>
        {pokemon.image ? (
          <Image src={pokemon.image} alt={pokemon.name} />
        ) : (
          <Placeholder>No image</Placeholder>
        )}
        <Name id={titleId}>{pokemon.name}</Name>
        <Details>
          <Term>Types</Term>
          <Value>
            <Badges>
              {pokemon.types.map((type) => (
                <Badge key={type}>{type}</Badge>
              ))}
            </Badges>
          </Value>
          <Term>Height</Term>
          <Value>{pokemon.height / 10} m</Value>
          <Term>Weight</Term>
          <Value>{pokemon.weight / 10} kg</Value>
          <Term>Abilities</Term>
          <Value>
            <Abilities>
              {pokemon.abilities.map((ability) => (
                <li key={ability.name}>
                  {formatName(ability.name)}
                  {ability.hidden && ' (hidden)'}
                </li>
              ))}
            </Abilities>
          </Value>
        </Details>
        <StatsTitle>Base stats</StatsTitle>
        <Stats>
          {pokemon.stats.map((stat) => (
            <StatRow key={stat.name}>
              <span>{STAT_LABELS[stat.name] ?? formatName(stat.name)}</span>
              <StatValue>{stat.value}</StatValue>
              <StatTrack aria-hidden="true">
                <StatFill $percent={Math.min(100, (stat.value / MAX_STAT) * 100)} />
              </StatTrack>
            </StatRow>
          ))}
        </Stats>
      </Dialog>
    </Overlay>,
    document.body,
  )
}
