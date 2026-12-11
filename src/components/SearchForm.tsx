import { useState, type FormEvent } from 'react'
import styled from 'styled-components'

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
  border: 1px solid #cbd2d9;
  border-radius: 8px;
  background: #fff;
  font: inherit;
`

const Button = styled.button`
  padding: 8px 16px;
  border: 1px solid #cbd2d9;
  border-radius: 8px;
  background: #fff;
  font: inherit;
  cursor: pointer;

  &:hover {
    background: #e4e7eb;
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
