import {renderHookServer as renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it} from 'vite-plus/test';
import {useLocalStorageValue} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useLocalStorageValue', () => {
	it('should be defined', () => {
		expect(useLocalStorageValue).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => {
			useLocalStorageValue('foo');
		});
		expectResultValue(result);
	});

	it('should yield the default value', async () => {
		const {result} = await renderHook(() => useLocalStorageValue('foo', {defaultValue: 'bar'}));

		expect(expectResultValue(result).value).toBe('bar');
	});

	it('should yield null in case there is no default value', async () => {
		const {result} = await renderHook(() => useLocalStorageValue('foo'));

		expect(expectResultValue(result).value).toBe(null);
	});

	it('should yield undefined in case `initializeWithValue` option is set to false', async () => {
		const {result} = await renderHook(() =>
			useLocalStorageValue('foo', {defaultValue: 'bar', initializeWithValue: false}),
		);

		expect(expectResultValue(result).value).toBe(undefined);
	});
});
