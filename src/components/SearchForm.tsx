import { useState, type FormEvent } from 'react'
import styled from 'styled-components'
import { themeTransition } from '../styles/theme.ts'

interface SearchFormProps {
  onSearch: (query: string) => void
}

const Form = styled.form`
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 0 0 24px;
`

const Input = styled.input`
  flex: 0 1 320px;
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.inputBorder};
  border-radius: 8px;
  background: ${({ theme }) => theme.inputBg};
  color: ${({ theme }) => theme.inputText};
  font: inherit;
  transition: ${themeTransition};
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

  &:hover {
    background: ${({ theme }) => theme.buttonHoverBg};
    color: ${({ theme }) => theme.buttonHoverText};
  }
`

export function SearchForm({ onSearch }: SearchFormProps) {
  const [value, setValue] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(value)
  }

  return (
    <Form role="search" onSubmit={handleSubmit}>
      <Input
        type="search"
        aria-label="Pokémon name"
        placeholder="Search by name"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Button type="submit">Search</Button>
    </Form>
  )
}
