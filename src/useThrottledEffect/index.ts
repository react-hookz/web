import type {DependencyList} from 'react';
import {useEffect} from 'react';
import {useThrottledCallback} from '../useThrottledCallback/index.js';

/**
 * Like `useEffect`, but passed function is throttled.
 *
 * @param callback Callback like for `useEffect`, but without ability to return
 * a cleanup function.
 * @param deps Dependency list like the one passed to `useEffect`. Pass `null` or `undefined` to schedule after every render.
 * @param delay Throttle delay.
 * @param noTrailing If `noTrailing` is true, callback will only execute every
 * `delay` milliseconds, otherwise, callback will be executed one final time
 * after the last throttled-function call.
 */
export function useThrottledEffect(
	callback: (...args: any[]) => void,
	deps: DependencyList | null | undefined,
	delay: number,
	noTrailing = false,
): void {
	const throttled = useThrottledCallback(
		(effect: () => void) => {
			effect();
		},
		[],
		delay,
		noTrailing,
	);

	useEffect(() => {
		throttled(callback);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, deps ?? undefined);
}
