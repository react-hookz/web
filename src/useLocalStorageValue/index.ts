import type {
	UseStorageValueOptions,
	UseStorageValueOptionsWithDefault,
	UseStorageValueResult,
} from '../useStorageValue/index.js';
import {useStorageValue} from '../useStorageValue/index.js';
import {emptyStorage, isBrowser, noop} from '../util/const.js';

let IS_LOCAL_STORAGE_AVAILABLE: boolean;

try {
	IS_LOCAL_STORAGE_AVAILABLE = isBrowser && Boolean(globalThis.localStorage);
} catch {
	IS_LOCAL_STORAGE_AVAILABLE = false;
}

type UseLocalStorageValue = {
	<Type>(key: string, options: UseStorageValueOptionsWithDefault<Type>): UseStorageValueResult<Type, Type, true>;
	<Type, Default extends Type = Type, Initialize extends boolean | undefined = boolean | undefined>(
		key: string,
		options?: UseStorageValueOptions<Type, Initialize>,
	): UseStorageValueResult<Type, Default, Initialize>;
};

/**
 * Manages a single localStorage key.
 */
export const useLocalStorageValue: UseLocalStorageValue = IS_LOCAL_STORAGE_AVAILABLE
	? <Type, Default extends Type = Type, Initialize extends boolean | undefined = boolean | undefined>(
			key: string,
			options?: UseStorageValueOptions<Type, Initialize>,
		): UseStorageValueResult<Type, Default, Initialize> =>
			useStorageValue<Type, Default, Initialize>(localStorage, key, options)
	: <Type, Default extends Type = Type, Initialize extends boolean | undefined = boolean | undefined>(
			key: string,
			options?: UseStorageValueOptions<Type, Initialize>,
		): UseStorageValueResult<Type, Default, Initialize> => {
			if (isBrowser && process.env.NODE_ENV === 'development') {
				console.warn('LocalStorage is not available in this environment');
			}

			const {value} = useStorageValue<Type, Default, Initialize>(emptyStorage, key, options);

			return {value, set: noop, remove: noop, fetch: noop};
		};
