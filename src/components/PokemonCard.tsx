import type { MouseEvent } from 'react'
import styled from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

interface PokemonCardProps {
  name: string
  image: string | null
  onSelect: () => void
}

const Card = styled.li`
  background: ${({ theme }) => theme.cardBg};
  border-radius: 12px;
  box-shadow: ${({ theme }) => theme.cardShadow};
  list-style: none;
  transition: ${themeTransition};
`

const Link = styled.a`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  padding: 16px 12px;
  color: inherit;
  text-decoration: none;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
    border-radius: 12px;
  }
`

const Image = styled.img`
  width: 100%;
  max-width: 140px;
  aspect-ratio: 1;
  object-fit: contain;
`

const Placeholder = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 140px;
  aspect-ratio: 1;
  border-radius: 8px;
  background: ${({ theme }) => theme.placeholderBg};
  color: ${({ theme }) => theme.placeholderText};
  font-size: 0.875rem;
  transition: ${themeTransition};
`

const Name = styled.h2`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  text-transform: capitalize;
  text-align: center;
`

export function PokemonCard({ name, image, onSelect }: PokemonCardProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // The link only opens the details modal; keep the page URL unchanged.
    event.preventDefault()
    onSelect()
  }

  return (
    <Card data-testid="pokemon-card">
      <Link href={`#${name}`} aria-label={name} onClick={handleClick}>
        {image ? (
          <Image src={image} alt={name} loading="lazy" />
        ) : (
          <Placeholder>No image</Placeholder>
        )}
        <Name>{name}</Name>
      </Link>
    </Card>
  )
}
