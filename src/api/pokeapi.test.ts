import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPokemonByName, fetchPokemonPage } from './pokeapi.ts'

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

// List request succeeds; detail requests for `failingName` return 404,
// the rest stay pending until their signal is aborted.
function mockFetch(failingName: string | null) {
  const detailSignals = new Map<string, AbortSignal>()
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    if (url.pathname === '/api/v2/pokemon') {
      const results = ['pokemon-1', 'pokemon-2', 'pokemon-3'].map((name) => ({
        name,
        url: `https://pokeapi.co/api/v2/pokemon/${name}/`,
      }))
      return Promise.resolve(jsonResponse({ count: 3, results }))
    }
    const name = url.pathname.split('/').pop() ?? ''
    const signal = init?.signal ?? undefined
    if (signal) detailSignals.set(name, signal)
    if (name === failingName) {
      return Promise.resolve(jsonResponse({}, 404))
    }
    return new Promise<Response>((_, reject) => {
      signal?.addEventListener('abort', () => reject(signal.reason))
    })
  })
  vi.stubGlobal('fetch', fetchMock)
  return detailSignals
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchPokemonPage', () => {
  it('aborts the other detail requests when one of them fails', async () => {
    const detailSignals = mockFetch('pokemon-2')

    await expect(
      fetchPokemonPage(1, 3, new AbortController().signal),
    ).rejects.toThrow('Request failed with status 404')

    expect(detailSignals.size).toBe(3)
    expect(detailSignals.get('pokemon-1')?.aborted).toBe(true)
    expect(detailSignals.get('pokemon-3')?.aborted).toBe(true)
  })

  it('aborts the detail requests when the caller aborts', async () => {
    const detailSignals = mockFetch(null)
    const controller = new AbortController()

    const promise = fetchPokemonPage(1, 3, controller.signal)
    await vi.waitFor(() => expect(detailSignals.size).toBe(3))
    controller.abort()

    await expect(promise).rejects.toThrow()
    for (const signal of detailSignals.values()) {
      expect(signal.aborted).toBe(true)
    }
  })
})

describe('fetchPokemonByName', () => {
  it('returns the summary of the found Pokémon', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      jsonResponse({
        id: 25,
        name: 'pikachu',
        height: 4,
        weight: 60,
        sprites: {
          front_default: 'https://img.test/front/25.png',
          other: { 'official-artwork': { front_default: 'https://img.test/art/25.png' } },
        },
        types: [
          { slot: 2, type: { name: 'fairy' } },
          { slot: 1, type: { name: 'electric' } },
        ],
        stats: [
          { base_stat: 35, stat: { name: 'hp' } },
          { base_stat: 90, stat: { name: 'speed' } },
        ],
        abilities: [
          { is_hidden: false, ability: { name: 'static' } },
          { is_hidden: true, ability: { name: 'lightning-rod' } },
        ],
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchPokemonByName('pikachu')).resolves.toEqual({
      id: 25,
      name: 'pikachu',
      image: 'https://img.test/art/25.png',
      types: ['electric', 'fairy'],
      height: 4,
      weight: 60,
      stats: [
        { name: 'hp', value: 35 },
        { name: 'speed', value: 90 },
      ],
      abilities: [
        { name: 'static', hidden: false },
        { name: 'lightning-rod', hidden: true },
      ],
    })
    expect(String(fetchMock.mock.calls[0][0])).toBe('https://pokeapi.co/api/v2/pokemon/pikachu')
  })

  it('returns null when the Pokémon is not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, 404)),
    )

    await expect(fetchPokemonByName('missing')).resolves.toBeNull()
  })

  it('throws on other HTTP errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, 500)),
    )

    await expect(fetchPokemonByName('pikachu')).rejects.toThrow(
      'Request failed with status 500',
    )
  })

  it.each(['.', '..', 'a/b c', 'Pikachu', 'mr.mime'])(
    'returns null without a request for an invalid name %j',
    async (name) => {
      // "." and ".." resolve to other endpoints that answer 200 with a different shape.
      const fetchMock = vi.fn<typeof fetch>(async () => jsonResponse({ count: 0, results: [] }))
      vi.stubGlobal('fetch', fetchMock)

      await expect(fetchPokemonByName(name)).resolves.toBeNull()
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it('accepts names with digits and hyphens', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => jsonResponse({}, 404))
    vi.stubGlobal('fetch', fetchMock)

    await fetchPokemonByName('porygon-z2')

    expect(String(fetchMock.mock.calls[0][0])).toBe(
      'https://pokeapi.co/api/v2/pokemon/porygon-z2',
    )
  })
})
