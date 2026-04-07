import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * useAsyncOptions — debounced async option loading for dropdown fields.
 * Not tied to any GraphQL client; uses a generic fetcher callback.
 *
 * @param {Object} options
 * @param {Function} options.fetcher - async ({ masterName, searchTerm, variables, headers }) => Row[]
 * @param {string} options.masterName - The master name for the dropdown query
 * @param {Object} [options.variables] - Additional variables to pass to the fetcher
 * @param {Object} [options.headers] - Custom headers for the fetch context
 * @param {number} [options.debounceMs=300] - Debounce delay in ms
 * @returns {Object} { options, isLoading, search, refresh }
 */
export function useAsyncOptions({
  fetcher,
  masterName,
  variables,
  headers,
  debounceMs = 300,
}) {
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef(null);
  const abortRef = useRef(null);
  const lastTermRef = useRef('');

  const doFetch = useCallback(async (searchTerm) => {
    if (!fetcher || !masterName) return;

    // Cancel previous request
    if (abortRef.current) abortRef.current.abort?.();

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    abortRef.current = controller;

    setIsLoading(true);
    try {
      const result = await fetcher({
        masterName,
        searchTerm: searchTerm || '',
        variables: variables || {},
        headers: headers || {},
        signal: controller?.signal,
      });
      // Only update if this is still the latest request
      if (abortRef.current === controller) {
        setOptions(Array.isArray(result) ? result : []);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setOptions([]);
      }
    } finally {
      if (abortRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, [fetcher, masterName, variables, headers]);

  const search = useCallback((term) => {
    lastTermRef.current = term;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => doFetch(term), debounceMs);
  }, [doFetch, debounceMs]);

  const refresh = useCallback(() => {
    doFetch(lastTermRef.current);
  }, [doFetch]);

  // Initial load
  useEffect(() => {
    if (fetcher && masterName) {
      doFetch('');
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [fetcher, masterName]); // eslint-disable-line react-hooks/exhaustive-deps

  return { options, isLoading, search, refresh };
}
