export const BASE_URL = 'https://pokeapi.co/api/v2'

export interface PokemonListResponse {
  count: number
  results: { name: string; url: string }[]
}

export interface PokemonDetails {
  id: number
  name: string
  height: number
  weight: number
  types: { slot: number; type: { name: string } }[]
  stats: { base_stat: number; stat: { name: string } }[]
  abilities: { is_hidden: boolean; ability: { name: string } }[]
  sprites: {
    front_default: string | null
    other?: {
      'official-artwork'?: {
        front_default: string | null
      }
    }
  }
}

export interface PokemonSummary {
  id: number
  name: string
  image: string | null
  types: string[]
  /** Decimetres, as returned by the API. */
  height: number
  /** Hectograms, as returned by the API. */
  weight: number
  stats: { name: string; value: number }[]
  abilities: { name: string; hidden: boolean }[]
}

export interface PokemonPage {
  total: number
  items: PokemonSummary[]
}

export class HttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Request failed with status ${status}`)
    this.name = 'HttpError'
    this.status = status
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new HttpError(response.status)
  }
  return (await response.json()) as T
}

function toSummary(details: PokemonDetails): PokemonSummary {
  return {
    id: details.id,
    name: details.name,
    image:
      details.sprites.other?.['official-artwork']?.front_default ??
      details.sprites.front_default,
    types: [...details.types]
      .sort((a, b) => a.slot - b.slot)
      .map((item) => item.type.name),
    height: details.height,
    weight: details.weight,
    stats: details.stats.map((item) => ({ name: item.stat.name, value: item.base_stat })),
    abilities: details.abilities.map((item) => ({
      name: item.ability.name,
      hidden: item.is_hidden,
    })),
  }
}

export async function fetchPokemonPage(
  page: number,
  pageSize: number,
  signal?: AbortSignal,
): Promise<PokemonPage> {
  const offset = (page - 1) * pageSize
  const list = await getJson<PokemonListResponse>(
    `${BASE_URL}/pokemon?limit=${pageSize}&offset=${offset}`,
    signal,
  )

  // Cancel the remaining detail requests when one fails or the caller aborts.
  const detailsController = new AbortController()
  const abortDetails = () => detailsController.abort(signal?.reason)
  signal?.addEventListener('abort', abortDetails)
  try {
    const details = await Promise.all(
      list.results.map((item) =>
        getJson<PokemonDetails>(
          `${BASE_URL}/pokemon/${item.name}`,
          detailsController.signal,
        ),
      ),
    )
    return { total: list.count, items: details.map(toSummary) }
  } catch (error) {
    detailsController.abort()
    throw error
  } finally {
    signal?.removeEventListener('abort', abortDetails)
  }
}

const POKEMON_NAME_PATTERN = /^[a-z0-9-]+$/

export async function fetchPokemonByName(
  name: string,
  signal?: AbortSignal,
): Promise<PokemonSummary | null> {
  // PokeAPI names use only lowercase letters, digits and hyphens. Other input
  // (for example "." or "..") would resolve to a different endpoint.
  if (!POKEMON_NAME_PATTERN.test(name)) return null
  try {
    const details = await getJson<PokemonDetails>(
      `${BASE_URL}/pokemon/${encodeURIComponent(name)}`,
      signal,
    )
    return toSummary(details)
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return null
    throw error
  }
}
