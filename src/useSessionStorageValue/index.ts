import type {UseStorageValueOptions, UseStorageValueResult} from '../useStorageValue/index.js';
import {useStorageValue} from '../useStorageValue/index.js';
import {emptyStorage, isBrowser, noop} from '../util/const.js';

let IS_SESSION_STORAGE_AVAILABLE: boolean;

try {
	IS_SESSION_STORAGE_AVAILABLE = isBrowser && Boolean(globalThis.sessionStorage);
} catch {
	IS_SESSION_STORAGE_AVAILABLE = false;
}

type UseSessionStorageValue = <
	Type,
	Default extends Type = Type,
	Initialize extends boolean | undefined = boolean | undefined,
>(
	key: string,
	options?: UseStorageValueOptions<Type, Initialize>,
) => UseStorageValueResult<Type, Default, Initialize>;

/**
 * Manages a single sessionStorage key.
 */
export const useSessionStorageValue: UseSessionStorageValue = IS_SESSION_STORAGE_AVAILABLE
	? (key, options) => useStorageValue(sessionStorage, key, options)
	: <Type, Default extends Type = Type, Initialize extends boolean | undefined = boolean | undefined>(
			key: string,
			options?: UseStorageValueOptions<Type, Initialize>,
		): UseStorageValueResult<Type, Default, Initialize> => {
			if (isBrowser && process.env.NODE_ENV === 'development') {
				console.warn('SessionStorage is not available in this environment');
			}

			const {value} = useStorageValue<Type, Default, Initialize>(emptyStorage, key, options);

			return {value, set: noop, remove: noop, fetch: noop};
		};
