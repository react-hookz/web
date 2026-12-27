---
paths:
  - "src/**/*.ts"
---

# React Hook Conventions

This package is a library of hooks: no components, no JSX. It supports React 16.8 and later. General React advice is
written for applications on the current React and is wrong here in several places; where it disagrees with this file,
follow this file.

## React APIs

- Import only hooks that React 16.8 exports, such as `useState`, `useRef`, `useEffect`, `useMemo`, `useCallback`, and
  `useReducer`. Never `useSyncExternalStore`, `useId`, `useTransition`, `useEffectEvent`, `use`, or any other later
  addition. It fails for consumers on an older React, and nothing here catches it, because the tests and the type check
  run against React 19.
- Reach `useLayoutEffect` only through `useIsomorphicLayoutEffect`; the direct call warns during SSR on older React.

## Latest Values and Stable Identities

- Read the latest callback or option inside an effect, a timer, or a returned function through `useSyncedRef`. It
  updates during render, so the reader never sees a stale value. Do not add the callback to the deps instead: callers
  pass inline functions, and the effect would re-run on every render.
- A returned function keeps its identity across renders. Wrap it in `useCallback` or `useMemo` with `[]` and read
  what changes through a ref. When the hook takes `deps` from the caller, identity follows those deps, as in
  `useDebouncedCallback`.
- Memoize a returned object on the state it carries, as `useStorageValue` does.

## Dependency Lists

- Suppress `react-hooks/exhaustive-deps` on the line only in these cases: the omitted value is a ref or a stable
  function, the effect runs once by contract (`useMountEffect`), or the caller supplies the list (`useUpdateEffect`).
- In every other case a missing dependency is a bug: add it, or read the value through `useSyncedRef`.

## Effects and Subscriptions

- One effect per external system, and every subscription returns its cleanup.
- Hooks that observe the same browser source share one native listener or observer through a module-level registry
  (`useMediaQuery`, `useStorageValue`, `useResizeObserver`). The last subscriber to leave releases it.

## First Render

- A hook that reads a browser value on mount takes `initializeWithValue`, `true` by default. With `false` it returns
  `undefined` on the first render and reads the value in an effect, so that hydration matches the server output.

## API Shape

- Lifecycle names such as `useMountEffect` and `useUnmountEffect` are part of the public API. The advice against
  lifecycle-named hooks does not apply here.
- Return a single value directly, and a value with its controls as a tuple, as `useList` and `useCookieValue` do. The
  explicit return type fixes the tuple, so `as const` is not needed.

## Tests

- Render through `renderHook` from `@ver0/react-hooks-testing`, or `renderHookServer` in an SSR test. Await it, and
  await `act`. Testing Library is not a dependency.
