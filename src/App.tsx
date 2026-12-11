import { useState } from 'react'
import styled from 'styled-components'
import { ErrorMessage } from './components/ErrorMessage.tsx'
import { Loader } from './components/Loader.tsx'
import { NotFoundMessage } from './components/NotFoundMessage.tsx'
import { Pagination } from './components/Pagination.tsx'
import { PokemonGrid } from './components/PokemonGrid.tsx'
import { SearchForm } from './components/SearchForm.tsx'
import { usePokemonPage } from './hooks/usePokemonPage.ts'
import { usePokemonSearch } from './hooks/usePokemonSearch.ts'

export const PAGE_SIZE = 25

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 16px 40px;
`

const Title = styled.h1`
  margin: 0 0 24px;
  text-align: center;
`

function App() {
  const [page, setPage] = useState(1)
  const { status, data, error, retry } = usePokemonPage(page, PAGE_SIZE)
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1
  const [query, setQuery] = useState('')
  const search = usePokemonSearch(query)

  function handleSearch(value: string) {
    const normalized = value.trim().toLowerCase()
    setQuery(normalized)
    if (normalized === '') setPage(1)
  }

  return (
    <Main>
      <Title>Pokémon Catalog</Title>
      <SearchForm onSearch={handleSearch} />
      {query !== '' ? (
        <>
          {search.status === 'loading' && <Loader />}
          {search.status === 'error' && (
            <ErrorMessage message={search.error.message} onRetry={search.retry} />
          )}
          {search.status === 'success' &&
            (search.data ? (
              <PokemonGrid items={[search.data]} />
            ) : (
              <NotFoundMessage query={query} />
            ))}
        </>
      ) : (
        <>
          {status === 'loading' && <Loader />}
          {status === 'error' && <ErrorMessage message={error.message} onRetry={retry} />}
          {status === 'success' && <PokemonGrid items={data.items} />}
          {status !== 'error' && (
            <Pagination
              page={page}
              totalPages={totalPages}
              disabled={status === 'loading' || data === null}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </Main>
  )
}

export default App
