import {useRef} from 'react';
import {useRerender} from '../useRerender/index.js';
import type {InitialState} from '../util/resolve-hook-state.js';
import {resolveHookState} from '../util/resolve-hook-state.js';

const proto = Map.prototype;

/**
 * Tracks the state of a `Map`.
 *
 * @param entries Initial entries for the underlying `Map` constructor, or a function that returns them.
 */

export function useMap<K = any, V = any>(entries?: InitialState<ReadonlyArray<readonly [K, V]> | null>): Map<K, V> {
	const mapRef = useRef<Map<K, V>>(undefined);
	const rerender = useRerender();

	if (!mapRef.current) {
		const map = new Map<K, V>(resolveHookState(entries));

		mapRef.current = map;

		map.set = (...args) => {
			proto.set.apply(map, args);
			rerender();
			return map;
		};

		map.clear = (...args) => {
			proto.clear.apply(map, args);
			rerender();
		};

		map.delete = (...args) => {
			const existed = proto.delete.apply(map, args);
			rerender();

			return existed;
		};
	}

	return mapRef.current;
}
