export function extractAddressLabel(result) {
  if (!result) return 'Endereço não identificado'

  const address = result.address ?? {}

  // Tenta capturar o nome da via/rua
  const street = address.road || address.pedestrian || address.path || address.suburb

  // Tenta capturar o bairro ou cidade para complementar caso não ache a rua
  const locality = address.neighbourhood || address.city_district || address.city || address.town

  if (street) {
    return locality ? `${street}, ${locality}` : street
  }

  // Fallback para o nome de exibição genérico do OpenStreetMap
  if (typeof result.display_name === 'string' && result.display_name.trim() !== '') {
    return result.display_name
  }

  return 'Endereço não identificado'
}

export function locationCacheKey(latitude, longitude) {
  if (latitude == null || longitude == null) return null
  
  const lat = Number(latitude)
  const lng = Number(longitude)

  if (Number.isNaN(lat) || Number.isNaN(lng)) return null

  return `${lat.toFixed(4)},${lng.toFixed(4)}`
}

export function buildLocationPayload(location) {
  if (!location) {
    return {
      latitude: null,
      longitude: null,
      geolocation_accuracy: null,
      geolocation_timestamp: null,
      location_label: null,
    }
  }

  // Corrige a conversão de fuso horário local para evitar o adiantamento de 3h do UTC
  let formattedTimestamp = null
  if (location.timestamp) {
    const date = new Date(location.timestamp)
    if (!isNaN(date.getTime())) {
      const tzOffset = date.getTimezoneOffset() * 60000
      formattedTimestamp = new Date(date.getTime() - tzOffset).toISOString().slice(0, -1)
    }
  }

  return {
    latitude: location.latitude ?? null,
    longitude: location.longitude ?? null,
    geolocation_accuracy: location.accuracy ?? null,
    geolocation_timestamp: formattedTimestamp,
    location_label: typeof location.label === 'string' && location.label.trim() ? location.label.trim() : null,
  }
}

// Atividade 1 – Selo de qualidade da localização
export function classifyAccuracy(accuracy) {
  if (accuracy == null || Number.isNaN(Number(accuracy))) return null
  
  const acc = Number(accuracy)
  if (acc < 20) return 'boa'
  if (acc <= 100) return 'moderada'
  return 'baixa'
}

// Atividade 3 – Privacidade por arredondamento
export function roundCoordinate(value, decimals = 2) {
  if (value == null) return null
  
  const num = Number(value)
  if (Number.isNaN(num)) return null

  const factor = 10 ** decimals
  return Math.round(num * factor) / factor
}