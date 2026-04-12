export const config = {
  apiUrl: import.meta.env.BACKEND_URL || 'http://localhost:5000/api',
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
}
