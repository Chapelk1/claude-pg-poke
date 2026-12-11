import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonByName, type PokemonSummary } from '../api/pokeapi.ts'

export type PokemonSearchState = (
  | { status: 'idle'; data: null; error: null }
  | { status: 'loading'; data: null; error: null }
  | { status: 'error'; data: null; error: Error }
  | { status: 'success'; data: PokemonSummary | null; error: null }
) & { retry: () => void }

type Result =
  | { key: string; data: PokemonSummary | null; error: null }
  | { key: string; data: null; error: Error }

export function usePokemonSearch(query: string): PokemonSearchState {
  const [attempt, setAttempt] = useState(0)
  const key = `${query}:${attempt}`
  const [result, setResult] = useState<Result | null>(null)
  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    if (query === '') return
    const controller = new AbortController()

    fetchPokemonByName(query, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setResult({ key, data, error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setResult({
          key,
          data: null,
          error: error instanceof Error ? error : new Error(String(error)),
        })
      })

    return () => controller.abort()
  }, [key, query])

  if (query === '') {
    return { status: 'idle', data: null, error: null, retry }
  }
  if (result === null || result.key !== key) {
    return { status: 'loading', data: null, error: null, retry }
  }
  if (result.error) {
    return { status: 'error', data: null, error: result.error, retry }
  }
  return { status: 'success', data: result.data, error: null, retry }
}
