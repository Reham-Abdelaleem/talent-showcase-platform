import { useEffect, useState } from 'react';

/**
 * Runs an async fetcher whenever `deps` change, with request cancellation.
 *
 * The fetcher receives an AbortSignal. The effect aborts the previous request on
 * every re-run and on unmount, so stale responses never overwrite fresh data.
 * Callers must pass primitive deps (for example a query string) so the effect
 * does not re-run on every render, which would cause an infinite fetch loop.
 */
export function useAsync(fetcher, deps) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, status: 'loading', error: null }));

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'success', data, error: null });
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === 'AbortError') return;
        setState({ status: 'error', data: null, error });
      });

    return () => controller.abort();
    // The caller controls dependencies explicitly, so fetcher is intentionally omitted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
