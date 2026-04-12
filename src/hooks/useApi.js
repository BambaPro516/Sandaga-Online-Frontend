import { useState, useEffect } from 'react'

/**
 * Generic hook for fetching data from the service layer.
 * @param {() => Promise<T>} fetchFn - Service function to call
 * @param {any[]} deps - Dependency array to re-trigger the fetch
 * @returns {{ data: T | null, loading: boolean, error: Error | null }}
 */
export function useApi(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetchFn()
      .then(result => {
        if (!cancelled) {
          setData(result)
          // setData(result.data)
          setLoading(false)
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err)
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, deps)

  return { data, loading, error }
}
