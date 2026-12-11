import styled, { keyframes } from 'styled-components'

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
  border: 5px solid #cbd2d9;
  border-top-color: #e3350d;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`

export function Loader() {
  return (
    <Wrapper role="status">
      <Spinner aria-hidden="true" />
      <span>Loading…</span>
    </Wrapper>
  )
}
