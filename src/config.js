export const config = {
  apiUrl: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api/v1',
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
}
