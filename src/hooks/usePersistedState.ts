"use client";

import { useCallback, useSyncExternalStore } from "react";

const memoryFallback = new Map<string, string>();
const parsedCache = new Map<string, { raw: string; value: unknown }>();
const listeners = new Map<string, Set<() => void>>();

function subscribeKey(key: string, callback: () => void): () => void {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(callback);

  const onStorage = (e: StorageEvent) => {
    if (e.key === key) callback();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    set?.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function notifyKey(key: string) {
  const set = listeners.get(key);
  if (!set) return;
  set.forEach((cb) => cb());
}

export function usePersistedState<T>(
  key: string,
  defaultValue: T
): [T, (updater: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (cb: () => void) => subscribeKey(key, cb),
    [key]
  );

  const getSnapshot = useCallback((): T => {
    if (typeof window === "undefined") return defaultValue;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      raw = memoryFallback.get(key) ?? null;
    }

    if (raw === null) return defaultValue;
    const cached = parsedCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.value as T;
    }
    try {
      const parsed = JSON.parse(raw) as T;
      parsedCache.set(key, { raw, value: parsed });
      return parsed;
    } catch {
      return defaultValue;
    }
  }, [key, defaultValue]);

  const getServerSnapshot = useCallback((): T => defaultValue, [defaultValue]);

  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const next =
        typeof updater === "function"
          ? (updater as (prev: T) => T)(current)
          : updater;
      const serialized = JSON.stringify(next);
      parsedCache.set(key, { raw: serialized, value: next });
      try {
        window.localStorage.setItem(key, serialized);
      } catch {
        memoryFallback.set(key, serialized);
      }
      notifyKey(key);
    },
    [getSnapshot, key]
  );

  return [value, setValue];
}

const emptySubscribe = () => () => {};

export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
