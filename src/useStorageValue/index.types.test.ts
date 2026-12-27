import {expectTypeOf} from 'vite-plus/test';
import type {NextState} from '../util/resolve-hook-state.js';
import {useStorageValue} from './index.js';

declare const storage: Storage;
declare const flag: boolean;

/**
 * Nothing here runs: `vp check` verifies the assertions.
 */
export function useStorageValueTypes(): void {
	expectTypeOf(useStorageValue(storage, 'key', {defaultValue: 'default'}).value).toEqualTypeOf<string>();
	expectTypeOf(useStorageValue<string>(storage, 'key', {defaultValue: 'default'}).value).toEqualTypeOf<string>();
	expectTypeOf(
		useStorageValue<string>(storage, 'key', {defaultValue: 'default', initializeWithValue: true}).value,
	).toEqualTypeOf<string>();
	expectTypeOf(
		useStorageValue<string>(storage, 'key', {defaultValue: 'default', initializeWithValue: undefined}).value,
	).toEqualTypeOf<string>();
	expectTypeOf(useStorageValue<string | null>(storage, 'key', {defaultValue: null}).value).toEqualTypeOf<
		string | null
	>();
	expectTypeOf(useStorageValue(storage, 'key', {defaultValue: 'default'}).set)
		.parameter(0)
		.toEqualTypeOf<NextState<string>>();

	// The first render yields `undefined`, or may yield it.
	expectTypeOf(
		useStorageValue(storage, 'key', {defaultValue: 'default', initializeWithValue: false}).value,
	).toEqualTypeOf<string | undefined>();
	expectTypeOf(
		useStorageValue<string>(storage, 'key', {defaultValue: 'default', initializeWithValue: false}).value,
	).toEqualTypeOf<string | undefined>();
	expectTypeOf(
		useStorageValue(storage, 'key', {defaultValue: 'default', initializeWithValue: flag}).value,
	).toEqualTypeOf<string | undefined>();

	// A missing key yields `null`, so the caller still has to check the value.
	expectTypeOf(useStorageValue<string>(storage, 'key').value).toEqualTypeOf<string | undefined>();
	expectTypeOf(useStorageValue<string>(storage, 'key', {initializeWithValue: true}).value).toEqualTypeOf<
		string | undefined
	>();

	// So does a custom `parse`, whatever the default is.
	expectTypeOf(
		useStorageValue<string>(storage, 'key', {defaultValue: 'default', parse: (str) => str}).value,
	).toEqualTypeOf<string | undefined>();

	expectTypeOf(useStorageValue<string, string, true>(storage, 'key').value).toEqualTypeOf<string>();
	expectTypeOf(useStorageValue<string, string, false>(storage, 'key').value).toEqualTypeOf<string | undefined>();
}
