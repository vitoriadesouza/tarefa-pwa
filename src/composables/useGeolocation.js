import { ref } from 'vue'
import geocodingApi from '../api/geocodingApi.js'

export function useGeolocation() {
  const location = ref(null)
  const loadingLocation = ref(false)
  const locationError = ref('')

  function requestCurrentLocation() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        locationError.value = 'Geolocalização não é suportada neste navegador.'
        resolve(null)
        return
      }

      loadingLocation.value = true
      locationError.value = ''

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude
          const lng = position.coords.longitude
          let label = null

          try {
            // Busca a descrição do endereço via Nominatim
            const geoResult = await geocodingApi.reverse(lat, lng)
            label = geoResult?.label || null
          } catch (err) {
            console.warn('Não foi possível obter o endereço em texto:', err)
            locationError.value = 'Localização obtida, mas não foi possível identificar a rua.'
          }

          const capturedLocation = {
            latitude: lat,
            longitude: lng,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
            label: label,
          }

          location.value = capturedLocation
          loadingLocation.value = false
          resolve(capturedLocation)
        },
        (error) => {
          loadingLocation.value = false
          switch (error.code) {
            case error.PERMISSION_DENIED:
              locationError.value = 'Permissão de localização negada.'
              break
            case error.POSITION_UNAVAILABLE:
              locationError.value = 'Informação de localização indisponível.'
              break
            case error.TIMEOUT:
              locationError.value = 'Tempo esgotado ao buscar localização.'
              break
            default:
              locationError.value = 'Erro ao obter localização.'
          }
          resolve(null)
        },
        { enableHighAccuracy: true, timeout: 10000 }
      )
    })
  }

  function clearLocation() {
    location.value = null
    locationError.value = ''
    loadingLocation.value = false
  }

  function setLocation(newLocation) {
    location.value = newLocation
  }

  return {
    location,
    loadingLocation,
    locationError,
    requestCurrentLocation,
    clearLocation,
    setLocation,
  }
}