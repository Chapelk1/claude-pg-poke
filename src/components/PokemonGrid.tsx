import styled from 'styled-components'
import type { PokemonSummary } from '../api/pokeapi.ts'
import { PokemonCard } from './PokemonCard.tsx'

interface PokemonGridProps {
  items: PokemonSummary[]
  onSelect: (pokemon: PokemonSummary) => void
}

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin: 0;
  padding: 0;

  @media (max-width: 1000px) {
    grid-template-columns: repeat(4, 1fr);
  }

  @media (max-width: 780px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 520px) {
    grid-template-columns: repeat(2, 1fr);
  }
`

export function PokemonGrid({ items, onSelect }: PokemonGridProps) {
  return (
    <Grid>
      {items.map((item) => (
        <PokemonCard
          key={item.id}
          name={item.name}
          image={item.image}
          onSelect={() => onSelect(item)}
        />
      ))}
    </Grid>
  )
}
