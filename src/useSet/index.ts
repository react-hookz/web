import {useRef} from 'react';
import {useRerender} from '../useRerender/index.js';
import type {InitialState} from '../util/resolve-hook-state.js';
import {resolveHookState} from '../util/resolve-hook-state.js';

const proto = Set.prototype;

/**
 * Tracks the state of a `Set`.
 *
 * @param values Initial values for the underlying `Set` constructor, or a function that returns them.
 */

export function useSet<T = any>(values?: InitialState<readonly T[] | null>): Set<T> {
	const setRef = useRef<Set<T>>(undefined);
	const rerender = useRerender();

	if (!setRef.current) {
		const set = new Set<T>(resolveHookState(values));

		setRef.current = set;

		set.add = (...args) => {
			proto.add.apply(set, args);
			rerender();
			return set;
		};

		set.clear = (...args) => {
			proto.clear.apply(set, args);
			rerender();
		};

		set.delete = (...args) => {
			const result = proto.delete.apply(set, args);
			rerender();

			return result;
		};
	}

	return setRef.current;
}
