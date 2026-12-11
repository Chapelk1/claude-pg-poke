import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPokemonPage } from './pokeapi.ts'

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
