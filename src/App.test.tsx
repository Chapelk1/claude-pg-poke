import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'

const TOTAL = 1302

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function mockPokeApi() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(String(input))
    if (url.pathname === '/api/v2/pokemon') {
      const limit = Number(url.searchParams.get('limit'))
      const offset = Number(url.searchParams.get('offset'))
      const results = Array.from({ length: limit }, (_, i) => {
        const id = offset + i + 1
        return { name: `pokemon-${id}`, url: `https://pokeapi.co/api/v2/pokemon/${id}/` }
      })
      return jsonResponse({ count: TOTAL, results })
    }
    const name = url.pathname.split('/').pop() ?? ''
    const id = Number(name.replace('pokemon-', ''))
    return jsonResponse({
      id,
      name,
      sprites: {
        front_default: `https://img.test/front/${id}.png`,
        other: { 'official-artwork': { front_default: `https://img.test/art/${id}.png` } },
      },
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('shows a loader, then 25 cards with names and images', async () => {
    const fetchMock = mockPokeApi()
    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Loading…')

    const cards = await screen.findAllByTestId('pokemon-card')
    expect(cards).toHaveLength(25)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'pokemon-1' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'pokemon-25' })).toHaveAttribute(
      'src',
      'https://img.test/art/25.png',
    )
    expect(screen.getByText('Page 1 of 53')).toBeInTheDocument()
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      'https://pokeapi.co/api/v2/pokemon?limit=25&offset=0',
    )
  })

  it('shows an error message when loading fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, 500)),
    )
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to load Pokémon: Request failed with status 500',
    )
    expect(screen.queryByTestId('pokemon-card')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()
  })

  it('reloads the first page when Retry is clicked', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    render(<App />)
    await screen.findByRole('alert')

    mockPokeApi()
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findAllByTestId('pokemon-card')).toHaveLength(25)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
    expect(screen.getByText('Page 1 of 53')).toBeInTheDocument()
  })

  it('reloads the same page when Retry is clicked after a page change', async () => {
    const user = userEvent.setup()
    mockPokeApi()
    render(<App />)
    await screen.findAllByTestId('pokemon-card')

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await screen.findByRole('alert')

    const fetchMock = mockPokeApi()
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'pokemon-26' })).toBeInTheDocument(),
    )
    expect(screen.getByText('Page 2 of 53')).toBeInTheDocument()
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      'https://pokeapi.co/api/v2/pokemon?limit=25&offset=25',
    )
  })

  it('hides pagination when loading another page fails', async () => {
    const user = userEvent.setup()
    mockPokeApi()
    render(<App />)
    await screen.findAllByTestId('pokemon-card')
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument()

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to load Pokémon: Failed to fetch',
    )
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()
  })

  it('shows an error message on a network error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to load Pokémon: Failed to fetch',
    )
  })

  it('loads the next page when Next is clicked', async () => {
    const user = userEvent.setup()
    const fetchMock = mockPokeApi()
    render(<App />)
    await screen.findAllByTestId('pokemon-card')

    await user.click(screen.getByRole('button', { name: 'Next' }))

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'pokemon-26' })).toBeInTheDocument(),
    )
    expect(screen.getAllByTestId('pokemon-card')).toHaveLength(25)
    expect(screen.getByText('Page 2 of 53')).toBeInTheDocument()
    const listCalls = fetchMock.mock.calls
      .map(([input]) => String(input))
      .filter((url) => url.includes('/pokemon?'))
    expect(listCalls).toContain('https://pokeapi.co/api/v2/pokemon?limit=25&offset=25')
  })
})
