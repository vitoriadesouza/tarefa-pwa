import { extractAddressLabel, locationCacheKey } from '../utils/location.js'

const REVERSE_URL =
  import.meta.env.VITE_GEOCODING_BASE_URL ?? 'https://nominatim.openstreetmap.org/reverse'

const CACHE_PREFIX = 'reverse-geocode:'

function readCache(key) {
  try {
    const cached = localStorage.getItem(`${CACHE_PREFIX}${key}`)
    return cached ? JSON.parse(cached) : null
  } catch {
    return null
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(value))
  } catch {
    // O cache é opcional
  }
}

const geocodingApi = {
  async reverse(latitude, longitude) {
    const key = locationCacheKey(latitude, longitude)
    if (!key) return null

    const cached = readCache(key)
    if (cached) return cached

    const params = new URLSearchParams({
      format: 'jsonv2',
      lat: String(latitude),
      lon: String(longitude),
      zoom: '18',
      addressdetails: '1',
    })

    try {
      const response = await fetch(`${REVERSE_URL}?${params}`)

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`)
      }

      const result = await response.json()
      const labelExtraida = extractAddressLabel(result)

      const location = {
        label: labelExtraida || result.display_name || 'Endereço não identificado',
        displayName: result.display_name ?? null,
      }

      writeCache(key, location)
      return location
    } catch (error) {
      console.warn('Falha na API de Geocoding. Gerando fallback:', error)
      // Fallback: Retorna as coordenadas formatadas caso o servidor do mapa falhe
      return {
        label: `Coordenadas: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        displayName: null,
      }
    }
  },
}

export default geocodingApi