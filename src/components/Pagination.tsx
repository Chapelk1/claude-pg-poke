import styled from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

interface PaginationProps {
  page: number
  totalPages: number
  disabled?: boolean
  onPageChange: (page: number) => void
}

const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
`

const Button = styled.button`
  padding: 8px 16px;
  border: 1px solid ${({ theme }) => theme.buttonBorder};
  border-radius: 8px;
  background: ${({ theme }) => theme.buttonBg};
  color: ${({ theme }) => theme.buttonText};
  font: inherit;
  cursor: pointer;
  transition: ${themeTransition};

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.buttonHoverBg};
    color: ${({ theme }) => theme.buttonHoverText};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`

export function Pagination({
  page,
  totalPages,
  disabled = false,
  onPageChange,
}: PaginationProps) {
  return (
    <Nav aria-label="Pagination">
      <Button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </Button>
      <span>
        Page {page} of {totalPages}
      </span>
      <Button
        type="button"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </Nav>
  )
}
