import styled, { keyframes } from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 48px 0;
`

const Spinner = styled.div`
  width: 48px;
  height: 48px;
  border: 5px solid ${({ theme }) => theme.spinnerTrack};
  border-top-color: ${({ theme }) => theme.spinnerAccent};
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
  transition: ${themeTransition};
`

export function Loader() {
  return (
    <Wrapper role="status">
      <Spinner aria-hidden="true" />
      <span>Loading…</span>
    </Wrapper>
  )
}
