import styled from 'styled-components'

interface NotFoundMessageProps {
  query: string
}

const Text = styled.p`
  margin: 0;
  padding: 48px 0;
  color: #52606d;
  text-align: center;
`

export function NotFoundMessage({ query }: NotFoundMessageProps) {
  return <Text>No Pokémon found for "{query}".</Text>
}
