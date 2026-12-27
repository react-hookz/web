import type {ConditionsPredicate, Predicate} from '../types.js';

export const noop = (): void => {
	/* noop */
};

/**
 * Takes the place of `localStorage` or `sessionStorage` on the server, and in a browser that blocks
 * them.
 */
export const emptyStorage: Storage = {
	length: 0,
	clear: noop,
	getItem: () => null,
	key: () => null,
	removeItem: noop,
	setItem: noop,
};

export const isBrowser: boolean =
	typeof globalThis !== 'undefined' && typeof navigator !== 'undefined' && typeof document !== 'undefined';

/**
 * You should only be reaching for this function when you're attempting to prevent multiple
 * redefinitions of the same function. In-place strict equality checks are more performant.
 */
export const isStrictEqual: Predicate = (previous: any, next: any): boolean => previous === next;

export const truthyAndArrayPredicate: ConditionsPredicate = (conditions): boolean => conditions.every(Boolean);

export const truthyOrArrayPredicate: ConditionsPredicate = (conditions): boolean => conditions.some(Boolean);
