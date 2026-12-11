import styled from 'styled-components'

interface ErrorMessageProps {
  message: string
  onRetry: () => void
}

const Box = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 1px solid #f5a3a3;
  border-radius: 8px;
  background: #fdecec;
  color: #a61b1b;
  text-align: center;

  p {
    margin: 0;
  }
`

const RetryButton = styled.button`
  padding: 8px 16px;
  border: 1px solid #a61b1b;
  border-radius: 8px;
  background: #fff;
  color: #a61b1b;
  font: inherit;
  cursor: pointer;

  &:hover {
    background: #f9d4d4;
  }
`

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <Box>
      <p role="alert">Failed to load Pokémon: {message}</p>
      <RetryButton type="button" onClick={onRetry}>
        Retry
      </RetryButton>
    </Box>
  )
}
