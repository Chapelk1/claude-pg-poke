import styled from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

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
  border: 1px solid ${({ theme }) => theme.errorBorder};
  border-radius: 8px;
  background: ${({ theme }) => theme.errorBg};
  color: ${({ theme }) => theme.errorText};
  text-align: center;
  transition: ${themeTransition};

  p {
    margin: 0;
  }
`

const RetryButton = styled.button`
  padding: 8px 16px;
  border: 1px solid ${({ theme }) => theme.retryBorder};
  border-radius: 8px;
  background: ${({ theme }) => theme.retryBg};
  color: ${({ theme }) => theme.retryText};
  font: inherit;
  cursor: pointer;
  transition: ${themeTransition};

  &:hover {
    background: ${({ theme }) => theme.retryHoverBg};
    color: ${({ theme }) => theme.retryHoverText};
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
