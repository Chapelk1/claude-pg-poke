import styled from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

interface NotFoundMessageProps {
  query: string
}

const Text = styled.p`
  margin: 0;
  padding: 48px 0;
  color: ${({ theme }) => theme.mutedText};
  text-align: center;
  transition: ${themeTransition};
`

export function NotFoundMessage({ query }: NotFoundMessageProps) {
  return <Text>No Pokémon found for "{query}".</Text>
}
