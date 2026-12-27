import {act, renderHook} from '@ver0/react-hooks-testing';
import {afterEach, describe, expect, it, vi} from 'vite-plus/test';
import {useSessionStorageValue} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useSessionStorageValue', () => {
	it('should be defined', async () => {
		expect(useSessionStorageValue).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => {
			useSessionStorageValue('foo');
		});
		expect(result.error).toBeUndefined();
	});

	describe('if the browser blocks the storage', () => {
		const importHook = async () => {
			vi.spyOn(globalThis, 'sessionStorage', 'get').mockImplementation(() => {
				throw new DOMException('Access is denied', 'SecurityError');
			});
			vi.resetModules();
			return import('./index.js');
		};

		afterEach(() => {
			vi.restoreAllMocks();
		});

		it('should yield the default value', async () => {
			const module = await importHook();
			const {result} = await renderHook(() => module.useSessionStorageValue('foo', {defaultValue: 'bar'}));

			expect(expectResultValue(result.all[0]).value).toBe('bar');
		});

		it('should yield the default value after mount in case `initializeWithValue` option is set to false', async () => {
			const module = await importHook();
			const {result} = await renderHook(() =>
				module.useSessionStorageValue('foo', {defaultValue: 'bar', initializeWithValue: false}),
			);

			expect(expectResultValue(result.all[0]).value).toBe(undefined);
			expect(expectResultValue(result).value).toBe('bar');
		});

		it('should not change the value on .set() call', async () => {
			const module = await importHook();
			const {result} = await renderHook(() => module.useSessionStorageValue('foo', {defaultValue: 'bar'}));

			await act(async () => {
				expectResultValue(result).set('baz');
			});

			expect(expectResultValue(result).value).toBe('bar');
		});
	});
});
