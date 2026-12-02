import { useStorage } from '@/composables/use-storage'

// Komari serves its public API on the same host as the dashboard. The reverse
// proxy in front of Komari answers CORS, so the browser can call it directly.
export const komariApiBase = useStorage(
  'config/komari-api-base',
  import.meta.env.VITE_KOMARI_API_BASE || 'https://121.41.102.247',
)
