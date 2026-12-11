import { useState } from 'react'
import styled, { ThemeProvider } from 'styled-components'
import type { PokemonSummary } from './api/pokeapi.ts'
import { ErrorMessage } from './components/ErrorMessage.tsx'
import { Loader } from './components/Loader.tsx'
import { NotFoundMessage } from './components/NotFoundMessage.tsx'
import { Pagination } from './components/Pagination.tsx'
import { PokemonGrid } from './components/PokemonGrid.tsx'
import { PokemonModal } from './components/PokemonModal.tsx'
import { SearchForm } from './components/SearchForm.tsx'
import { ThemeToggle } from './components/ThemeToggle.tsx'
import { usePokemonPage } from './hooks/usePokemonPage.ts'
import { usePokemonSearch } from './hooks/usePokemonSearch.ts'
import { useTheme } from './hooks/useTheme.ts'
import { GlobalStyle } from './styles/GlobalStyle.ts'
import { themes } from './styles/theme.ts'
import { themeTransition } from './styles/theme.ts'

export const PAGE_SIZE = 25

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 16px 40px;
`

const Title = styled.h1`
  margin: 0 0 24px;
  color: ${({ theme }) => theme.titleText};
  text-align: center;
  transition: ${themeTransition};
`

function App() {
  const { theme, toggleTheme } = useTheme()
  const [page, setPage] = useState(1)
  const { status, data, error, retry } = usePokemonPage(page, PAGE_SIZE)
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1
  const [query, setQuery] = useState('')
  const search = usePokemonSearch(query)
  const [selected, setSelected] = useState<PokemonSummary | null>(null)

  function handleSearch(value: string) {
    const normalized = value.trim().toLowerCase()
    setQuery(normalized)
    if (normalized === '') setPage(1)
  }

  return (
    <ThemeProvider theme={themes[theme]}>
      <GlobalStyle />
      <Main>
        <ThemeToggle isDark={theme === 'dark'} onToggle={toggleTheme} />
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
                <PokemonGrid items={[search.data]} onSelect={setSelected} />
              ) : (
                <NotFoundMessage query={query} />
              ))}
          </>
        ) : (
          <>
            {status === 'loading' && <Loader />}
            {status === 'error' && <ErrorMessage message={error.message} onRetry={retry} />}
            {status === 'success' && <PokemonGrid items={data.items} onSelect={setSelected} />}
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
      {selected && <PokemonModal pokemon={selected} onClose={() => setSelected(null)} />}
    </ThemeProvider>
  )
}

export default App
