import {expectTypeOf} from 'vite-plus/test';
import type {NextState} from '../util/resolve-hook-state.js';
import {useLocalStorageValue} from './index.js';

declare const flag: boolean;

/**
 * Nothing here runs: `vp check` verifies the assertions.
 */
export function useLocalStorageValueTypes(): void {
	expectTypeOf(useLocalStorageValue('key', {defaultValue: 'default'}).value).toEqualTypeOf<string>();
	expectTypeOf(useLocalStorageValue<string>('key', {defaultValue: 'default'}).value).toEqualTypeOf<string>();
	expectTypeOf(
		useLocalStorageValue<string>('key', {defaultValue: 'default', initializeWithValue: true}).value,
	).toEqualTypeOf<string>();
	expectTypeOf(
		useLocalStorageValue<string>('key', {defaultValue: 'default', initializeWithValue: undefined}).value,
	).toEqualTypeOf<string>();
	expectTypeOf(useLocalStorageValue<string | null>('key', {defaultValue: null}).value).toEqualTypeOf<string | null>();
	expectTypeOf(useLocalStorageValue('key', {defaultValue: 'default'}).set)
		.parameter(0)
		.toEqualTypeOf<NextState<string>>();

	// The first render yields `undefined`, or may yield it.
	expectTypeOf(useLocalStorageValue('key', {defaultValue: 'default', initializeWithValue: false}).value).toEqualTypeOf<
		string | undefined
	>();
	expectTypeOf(
		useLocalStorageValue<string>('key', {defaultValue: 'default', initializeWithValue: false}).value,
	).toEqualTypeOf<string | undefined>();
	expectTypeOf(useLocalStorageValue('key', {defaultValue: 'default', initializeWithValue: flag}).value).toEqualTypeOf<
		string | undefined
	>();

	// A missing key yields `null`, so the caller still has to check the value.
	expectTypeOf(useLocalStorageValue<string>('key').value).toEqualTypeOf<string | undefined>();
	expectTypeOf(useLocalStorageValue<string>('key', {initializeWithValue: true}).value).toEqualTypeOf<
		string | undefined
	>();

	// So does a custom `parse`, whatever the default is.
	expectTypeOf(useLocalStorageValue<string>('key', {defaultValue: 'default', parse: (str) => str}).value).toEqualTypeOf<
		string | undefined
	>();

	expectTypeOf(useLocalStorageValue<string, string, true>('key').value).toEqualTypeOf<string>();
	expectTypeOf(useLocalStorageValue<string, string, false>('key').value).toEqualTypeOf<string | undefined>();
}
