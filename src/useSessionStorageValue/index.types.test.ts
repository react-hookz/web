import {expectTypeOf} from 'vite-plus/test';
import type {NextState} from '../util/resolve-hook-state.js';
import {useSessionStorageValue} from './index.js';

declare const flag: boolean;

/**
 * Nothing here runs: `vp check` verifies the assertions.
 */
export function useSessionStorageValueTypes(): void {
	expectTypeOf(useSessionStorageValue('key', {defaultValue: 'default'}).value).toEqualTypeOf<string>();
	expectTypeOf(useSessionStorageValue<string>('key', {defaultValue: 'default'}).value).toEqualTypeOf<string>();
	expectTypeOf(
		useSessionStorageValue<string>('key', {defaultValue: 'default', initializeWithValue: true}).value,
	).toEqualTypeOf<string>();
	expectTypeOf(
		useSessionStorageValue<string>('key', {defaultValue: 'default', initializeWithValue: undefined}).value,
	).toEqualTypeOf<string>();
	expectTypeOf(useSessionStorageValue<string | null>('key', {defaultValue: null}).value).toEqualTypeOf<string | null>();
	expectTypeOf(useSessionStorageValue('key', {defaultValue: 'default'}).set)
		.parameter(0)
		.toEqualTypeOf<NextState<string>>();

	// The first render yields `undefined`, or may yield it.
	expectTypeOf(
		useSessionStorageValue('key', {defaultValue: 'default', initializeWithValue: false}).value,
	).toEqualTypeOf<string | undefined>();
	expectTypeOf(
		useSessionStorageValue<string>('key', {defaultValue: 'default', initializeWithValue: false}).value,
	).toEqualTypeOf<string | undefined>();
	expectTypeOf(useSessionStorageValue('key', {defaultValue: 'default', initializeWithValue: flag}).value).toEqualTypeOf<
		string | undefined
	>();

	// A missing key yields `null`, so the caller still has to check the value.
	expectTypeOf(useSessionStorageValue<string>('key').value).toEqualTypeOf<string | undefined>();
	expectTypeOf(useSessionStorageValue<string>('key', {initializeWithValue: true}).value).toEqualTypeOf<
		string | undefined
	>();

	// So does a custom `parse`, whatever the default is.
	expectTypeOf(
		useSessionStorageValue<string>('key', {defaultValue: 'default', parse: (str) => str}).value,
	).toEqualTypeOf<string | undefined>();

	expectTypeOf(useSessionStorageValue<string, string, true>('key').value).toEqualTypeOf<string>();
	expectTypeOf(useSessionStorageValue<string, string, false>('key').value).toEqualTypeOf<string | undefined>();
}
