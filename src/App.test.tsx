import { render, screen, waitFor, within } from '@testing-library/react'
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
    if (name === 'missing') return jsonResponse({}, 404)
    const id = Number(name.replace('pokemon-', ''))
    return jsonResponse({
      id,
      name,
      height: 4,
      weight: 60,
      sprites: {
        front_default: `https://img.test/front/${id}.png`,
        other: { 'official-artwork': { front_default: `https://img.test/art/${id}.png` } },
      },
      types: [
        { slot: 2, type: { name: 'flying' } },
        { slot: 1, type: { name: 'electric' } },
      ],
      stats: [
        { base_stat: 35, stat: { name: 'hp' } },
        { base_stat: 55, stat: { name: 'attack' } },
        { base_stat: 40, stat: { name: 'defense' } },
        { base_stat: 50, stat: { name: 'special-attack' } },
        { base_stat: 50, stat: { name: 'special-defense' } },
        { base_stat: 90, stat: { name: 'speed' } },
      ],
      abilities: [
        { is_hidden: false, ability: { name: 'static' } },
        { is_hidden: true, ability: { name: 'lightning-rod' } },
      ],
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

  describe('search', () => {
    async function renderAndSearch(text: string) {
      const user = userEvent.setup()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')
      const input = screen.getByRole('searchbox', { name: 'Pokémon name' })
      await user.clear(input)
      if (text) await user.type(input, text)
      await user.click(screen.getByRole('button', { name: 'Search' }))
      return user
    }

    it('shows the search field and button above the catalog', async () => {
      mockPokeApi()
      render(<App />)

      const form = screen.getByRole('search')
      expect(screen.getByRole('searchbox', { name: 'Pokémon name' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument()
      const cards = await screen.findAllByTestId('pokemon-card')
      expect(cards).toHaveLength(25)
      expect(
        form.compareDocumentPosition(cards[0]) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy()
    })

    it('shows only the found Pokémon and hides pagination', async () => {
      const fetchMock = mockPokeApi()
      await renderAndSearch('pokemon-7')

      await waitFor(() => expect(screen.getAllByTestId('pokemon-card')).toHaveLength(1))
      expect(screen.getByRole('heading', { name: 'pokemon-7' })).toBeInTheDocument()
      expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()
      expect(fetchMock.mock.calls.map(([input]) => String(input))).toContain(
        'https://pokeapi.co/api/v2/pokemon/pokemon-7',
      )
    })

    it('trims and lowercases the query', async () => {
      const fetchMock = mockPokeApi()
      await renderAndSearch('  Pokemon-7 ')

      await waitFor(() =>
        expect(screen.getByRole('heading', { name: 'pokemon-7' })).toBeInTheDocument(),
      )
      expect(fetchMock.mock.calls.map(([input]) => String(input))).toContain(
        'https://pokeapi.co/api/v2/pokemon/pokemon-7',
      )
    })

    it('shows a message when nothing is found', async () => {
      mockPokeApi()
      await renderAndSearch('missing')

      expect(await screen.findByText('No Pokémon found for "missing".')).toBeInTheDocument()
      expect(screen.queryByTestId('pokemon-card')).not.toBeInTheDocument()
      expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument()
    })

    it('shows the not-found message for a dot-only query', async () => {
      mockPokeApi()
      await renderAndSearch('..')

      expect(await screen.findByText('No Pokémon found for "..".')).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.queryByTestId('pokemon-card')).not.toBeInTheDocument()
    })

    it('shows an error with Retry when the search request fails', async () => {
      mockPokeApi()
      const user = userEvent.setup()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')

      vi.stubGlobal(
        'fetch',
        vi.fn(async () => jsonResponse({}, 500)),
      )
      await user.type(screen.getByRole('searchbox', { name: 'Pokémon name' }), 'pikachu')
      await user.click(screen.getByRole('button', { name: 'Search' }))

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Failed to load Pokémon: Request failed with status 500',
      )

      mockPokeApi()
      await user.click(screen.getByRole('button', { name: 'Retry' }))
      expect(await screen.findAllByTestId('pokemon-card')).toHaveLength(1)
    })

    it('returns to the first catalog page after an empty search', async () => {
      mockPokeApi()
      const user = userEvent.setup()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await screen.findByText('Page 2 of 53')

      const input = screen.getByRole('searchbox', { name: 'Pokémon name' })
      await user.type(input, 'pokemon-7')
      await user.click(screen.getByRole('button', { name: 'Search' }))
      await waitFor(() => expect(screen.getAllByTestId('pokemon-card')).toHaveLength(1))

      await user.clear(input)
      await user.click(screen.getByRole('button', { name: 'Search' }))

      await waitFor(() => expect(screen.getAllByTestId('pokemon-card')).toHaveLength(25))
      expect(screen.getByText('Page 1 of 53')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'pokemon-1' })).toBeInTheDocument()
    })
  })
  describe('details modal', () => {
    async function renderAndOpen(name = 'pokemon-3') {
      const user = userEvent.setup()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')
      const link = screen.getByRole('link', { name: name })
      await user.click(link)
      return { user, link, dialog: screen.getByRole('dialog', { name }) }
    }

    it('opens a dialog with the image, name and details on card click', async () => {
      mockPokeApi()
      const { dialog } = await renderAndOpen()

      const view = within(dialog)
      expect(view.getByRole('img', { name: 'pokemon-3' })).toHaveAttribute(
        'src',
        'https://img.test/art/3.png',
      )
      expect(view.getByRole('heading', { name: 'pokemon-3' })).toBeInTheDocument()
      expect(view.getAllByRole('listitem').map((item) => item.textContent)).toEqual(
        expect.arrayContaining(['electric', 'flying', 'static', 'lightning rod (hidden)']),
      )
      expect(view.getByText('0.4 m')).toBeInTheDocument()
      expect(view.getByText('6 kg')).toBeInTheDocument()
      for (const label of ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed']) {
        expect(view.getByText(label)).toBeInTheDocument()
      }
      expect(view.getByText('90')).toBeInTheDocument()
      expect(window.location.hash).toBe('')
    })

    it('closes on the Close button', async () => {
      mockPokeApi()
      const { user } = await renderAndOpen()

      await user.click(screen.getByRole('button', { name: 'Close' }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('closes on Escape', async () => {
      mockPokeApi()
      const { user } = await renderAndOpen()

      await user.keyboard('{Escape}')

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('closes on a click outside the dialog but not inside it', async () => {
      mockPokeApi()
      const { user, dialog } = await renderAndOpen()

      await user.click(within(dialog).getByRole('heading', { name: 'pokemon-3' }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()

      await user.click(screen.getByTestId('modal-overlay'))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('locks page scroll while open and restores it on close', async () => {
      mockPokeApi()
      document.body.style.overflow = 'scroll'
      const { user } = await renderAndOpen()

      expect(document.body.style.overflow).toBe('hidden')

      await user.keyboard('{Escape}')
      expect(document.body.style.overflow).toBe('scroll')
      document.body.style.overflow = ''
    })

    it('returns focus to the card link after closing', async () => {
      mockPokeApi()
      const { user, link } = await renderAndOpen()

      expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus()
      await user.click(screen.getByRole('button', { name: 'Close' }))

      expect(link).toHaveFocus()
    })

    it('opens the dialog for a card found by search', async () => {
      mockPokeApi()
      const user = userEvent.setup()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')
      await user.type(screen.getByRole('searchbox', { name: 'Pokémon name' }), 'pokemon-7')
      await user.click(screen.getByRole('button', { name: 'Search' }))
      await waitFor(() => expect(screen.getAllByTestId('pokemon-card')).toHaveLength(1))

      await user.click(screen.getByRole('link', { name: 'pokemon-7' }))

      expect(screen.getByRole('dialog', { name: 'pokemon-7' })).toBeInTheDocument()
    })
  })

  describe('theme', () => {
    it('starts with the light theme when nothing is stored', async () => {
      mockPokeApi()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')

      expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute(
        'aria-checked',
        'false',
      )
    })

    it('switches to the dark theme on click and stores the choice', async () => {
      mockPokeApi()
      const user = userEvent.setup()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')

      const toggle = screen.getByRole('switch', { name: 'Dark theme' })
      await user.click(toggle)

      expect(toggle).toHaveAttribute('aria-checked', 'true')
      expect(localStorage.getItem('theme')).toBe('dark')

      await user.click(toggle)

      expect(toggle).toHaveAttribute('aria-checked', 'false')
      expect(localStorage.getItem('theme')).toBe('light')
    })

    it('restores the stored dark theme on load', async () => {
      localStorage.setItem('theme', 'dark')
      mockPokeApi()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')

      expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute(
        'aria-checked',
        'true',
      )
    })

    it('falls back to the light theme for an unknown stored value', async () => {
      localStorage.setItem('theme', 'purple')
      mockPokeApi()
      render(<App />)
      await screen.findAllByTestId('pokemon-card')

      expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute(
        'aria-checked',
        'false',
      )
      expect(localStorage.getItem('theme')).toBe('light')
    })
  })
})
