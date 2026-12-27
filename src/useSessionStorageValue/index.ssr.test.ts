import {renderHookServer as renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it} from 'vite-plus/test';
import {useSessionStorageValue} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useSessionStorageValue', () => {
	it('should be defined', () => {
		expect(useSessionStorageValue).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => {
			useSessionStorageValue('foo');
		});
		expectResultValue(result);
	});

	it('should yield the default value', async () => {
		const {result} = await renderHook(() => useSessionStorageValue('foo', {defaultValue: 'bar'}));

		expect(expectResultValue(result).value).toBe('bar');
	});

	it('should yield null in case there is no default value', async () => {
		const {result} = await renderHook(() => useSessionStorageValue('foo'));

		expect(expectResultValue(result).value).toBe(null);
	});

	it('should yield undefined in case `initializeWithValue` option is set to false', async () => {
		const {result} = await renderHook(() =>
			useSessionStorageValue('foo', {defaultValue: 'bar', initializeWithValue: false}),
		);

		expect(expectResultValue(result).value).toBe(undefined);
	});
});
