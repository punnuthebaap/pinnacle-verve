import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during server render and hydration, true once React is interactive on the client. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
