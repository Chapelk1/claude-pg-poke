import { useCallback, useEffect, useState } from 'react'
import { fetchPokemonPage, type PokemonPage } from '../api/pokeapi.ts'

export type PokemonPageState = (
  | { status: 'loading'; data: PokemonPage | null; error: null }
  | { status: 'error'; data: PokemonPage | null; error: Error }
  | { status: 'success'; data: PokemonPage; error: null }
) & { retry: () => void }

type Result =
  | { key: string; data: PokemonPage; error: null }
  | { key: string; data: null; error: Error }

export function usePokemonPage(page: number, pageSize: number): PokemonPageState {
  const [attempt, setAttempt] = useState(0)
  const key = `${page}:${pageSize}:${attempt}`
  const [result, setResult] = useState<Result | null>(null)
  const [lastData, setLastData] = useState<PokemonPage | null>(null)
  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  useEffect(() => {
    const controller = new AbortController()

    fetchPokemonPage(page, pageSize, controller.signal)
      .then((data) => {
        setResult({ key, data, error: null })
        setLastData(data)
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
  }, [key, page, pageSize])

  if (result === null || result.key !== key) {
    return { status: 'loading', data: lastData, error: null, retry }
  }
  if (result.error) {
    return { status: 'error', data: lastData, error: result.error, retry }
  }
  return { status: 'success', data: result.data, error: null, retry }
}
