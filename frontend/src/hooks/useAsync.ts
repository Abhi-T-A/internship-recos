"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AsyncState<T> =
  | { status: "loading"; data: T | undefined; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: T | undefined; error: Error };

/**
 * Runs an async loader, re-running when `deps` change. Keeps previous data while
 * reloading so lists can dim instead of flashing to a skeleton.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: readonly unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ status: "loading", data: undefined, error: null });
  const loaderRef = useRef(loader);
  const requestId = useRef(0);

  useEffect(() => {
    loaderRef.current = loader;
  });

  const run = useCallback(async () => {
    const id = ++requestId.current;
    setState((prev) => ({ status: "loading", data: prev.data, error: null }));
    try {
      const data = await loaderRef.current();
      if (id === requestId.current) setState({ status: "success", data, error: null });
    } catch (err) {
      if (id === requestId.current) {
        setState((prev) => ({
          status: "error",
          data: prev.data,
          error: err instanceof Error ? err : new Error("Something went wrong."),
        }));
      }
    }
  }, []);

  useEffect(() => {
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const setData = useCallback((updater: (prev: T) => T) => {
    setState((prev) => (prev.data === undefined ? prev : { ...prev, data: updater(prev.data) } as AsyncState<T>));
  }, []);

  return { ...state, reload: run, setData };
}
