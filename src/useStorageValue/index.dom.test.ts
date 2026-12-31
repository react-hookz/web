import {act, renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it, vi} from 'vite-plus/test';
import {expectCallArgs, expectResultValue} from '../util/testing/test-helpers.js';
import {newStorage} from './misc.test.js';
import {useStorageValue} from './index.js';

describe('useStorageValue', () => {
	it('should be defined', async () => {
		expect(useStorageValue).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useStorageValue(newStorage(), 'foo'));

		expect(result.error).toBeUndefined();
	});

	it('should action methods should be stable between renders', async () => {
		const {result, rerender} = await renderHook(() => useStorageValue(newStorage(), 'foo'));

		await rerender();
		await act(async () => {
			const value = expectResultValue(result);
			value.set('bar');
		});
		await rerender();

		const firstResult = expectResultValue(result.all[0]);
		const currentValue = expectResultValue(result);

		expect(firstResult.set).toBe(currentValue.set);
		expect(firstResult.fetch).toBe(currentValue.fetch);
		expect(firstResult.remove).toBe(currentValue.remove);
	});

	it('should fetch value from storage only on init', async () => {
		const storage = newStorage((key) => `"${key}"`);
		const {result, rerender} = await renderHook(() => useStorageValue(storage, 'foo'));

		const value = expectResultValue(result);
		expect(value.value).toBe('foo');
		expect(storage.getItem).toHaveBeenCalledWith('foo');

		await rerender();
		await rerender();
		await rerender();

		expect(storage.getItem).toHaveBeenCalledTimes(1);
	});

	it('should pass value through JSON.parse during fetch', async () => {
		const JSONParseSpy = vi.spyOn(JSON, 'parse');
		const storage = newStorage((key) => `"${key}"`);
		const {result} = await renderHook(() => useStorageValue(storage, 'foo'));

		const value = expectResultValue(result);
		expect(value.value).toBe('foo');
		expect(JSONParseSpy).toHaveBeenCalledWith('"foo"');
	});

	it('should yield default value in case storage returned null during fetch', async () => {
		const {result} = await renderHook(() => useStorageValue(newStorage(), 'foo', {defaultValue: 'defaultValue'}));

		const value = expectResultValue(result);
		expect(value.value).toBe('defaultValue');
	});

	it('should yield default value and console.warn in case storage returned corrupted JSON', async () => {
		const warnSpy = vi.spyOn(console, 'warn').mockImplementationOnce(() => {});
		const {result} = await renderHook(() =>
			useStorageValue(
				newStorage(() => 'corrupted JSON'),
				'foo',
				{defaultValue: 'defaultValue'},
			),
		);

		const value = expectResultValue(result);
		expect(value.value).toBe('defaultValue');
		expect(expectCallArgs(warnSpy, 0)[0]).toBeInstanceOf(SyntaxError);
	});

	it('should not fetch value on first render in case `initializeWithValue` options is set to false', async () => {
		const {result} = await renderHook(() =>
			useStorageValue<string>(
				newStorage(() => '"bar"'),
				'foo',
				{initializeWithValue: false},
			),
		);

		expect(expectResultValue(result.all[0]).value).toBe(undefined);
		expect(expectResultValue(result.all[1]).value).toBe('bar');
	});

	it('should fetch value on first render in case `initializeWithValue` options is set to true', async () => {
		const {result} = await renderHook(() =>
			useStorageValue<string>(
				newStorage(() => '"bar"'),
				'foo',
				{initializeWithValue: true},
			),
		);
		expect(expectResultValue(result.all[0]).value).toBe('bar');
	});

	it('should fetch value on first render in case `initializeWithValue` option is set to undefined', async () => {
		const {result} = await renderHook(() =>
			useStorageValue<string>(
				newStorage(() => '"bar"'),
				'foo',
				{initializeWithValue: undefined},
			),
		);

		expect(expectResultValue(result.all[0]).value).toBe('bar');
	});

	it('should yield null in case `defaultValue` option is set to undefined', async () => {
		const {result} = await renderHook(() =>
			// `exactOptionalPropertyTypes` rejects the explicit `undefined` here, but
			// consumers without it -- and every JS consumer -- can still pass one.
			// @ts-expect-error -- deliberately passing what the option type forbids
			useStorageValue<string>(newStorage(), 'foo', {defaultValue: undefined}),
		);

		expect(expectResultValue(result).value).toBe(null);
	});

	it('should set storage value on .set() call', async () => {
		const {result} = await renderHook(() => useStorageValue<string>(newStorage(), 'foo'));

		let value = expectResultValue(result);
		expect(value.value).toBe(null);
		await act(async () => {
			value.set('bar');
		});
		value = expectResultValue(result);
		expect(value.value).toBe('bar');

		const spySetter = vi.fn(() => 'baz');
		await act(async () => {
			value.set(spySetter);
		});
		value = expectResultValue(result);
		expect(value.value).toBe('baz');
		expect(spySetter).toHaveBeenCalledWith('bar');
	});

	it('should call JSON.stringify on setState call', async () => {
		const JSONStringifySpy = vi.spyOn(JSON, 'stringify');
		const {result} = await renderHook(() => useStorageValue<string>(newStorage(), 'foo'));

		let value = expectResultValue(result);
		expect(value.value).toBe(null);
		await act(async () => {
			value.set('bar');
		});
		value = expectResultValue(result);
		expect(value.value).toBe('bar');
		expect(JSONStringifySpy).toHaveBeenCalledWith('bar');
	});

	it('should not store null or data that cannot be processed by JSON serializer', async () => {
		const {result} = await renderHook(() =>
			useStorageValue<string>(
				newStorage(() => '"bar"'),
				'foo',
				{defaultValue: 'default value'},
			),
		);

		const invalidData: {a?: unknown} = {};
		invalidData.a = {b: invalidData};

		let value = expectResultValue(result);
		expect(value.value).toBe('bar');
		await act(async () => {
			// @ts-expect-error testing inappropriate use
			value.set(null);
		});
		value = expectResultValue(result);
		expect(value.value).toBe('bar');
	});

	it('should call storage`s removeItem on .remove() call', async () => {
		const storage = newStorage();
		const {result} = await renderHook(() => useStorageValue<string>(storage, 'foo'));

		await act(async () => {
			const value = expectResultValue(result);
			value.remove();
		});
		expect(storage.removeItem).toHaveBeenCalledWith('foo');
	});

	it('should set state to default value on item remove', async () => {
		const {result} = await renderHook(() =>
			useStorageValue<string>(
				newStorage(() => '"bar"'),
				'foo',
				{defaultValue: 'default value'},
			),
		);

		let value = expectResultValue(result);
		expect(value.value).toBe('bar');
		await act(async () => {
			value.remove();
		});
		value = expectResultValue(result);
		expect(value.value).toBe('default value');
	});

	it('should refetch value from store on .fetch() call', async () => {
		const storage = newStorage(() => '"bar"');
		const {result} = await renderHook(() => useStorageValue<string>(storage, 'foo', {defaultValue: 'default value'}));

		expect(storage.getItem).toHaveBeenCalledTimes(1);
		let value = expectResultValue(result);
		expect(value.value).toBe('bar');
		storage.getItem.mockImplementationOnce(() => '"baz"');

		await act(async () => {
			value.fetch();
		});

		expect(storage.getItem).toHaveBeenCalledTimes(2);
		value = expectResultValue(result);
		expect(value.value).toBe('baz');
	});

	it('should refetch value on key change', async () => {
		const storage = newStorage((k) => `"${k}"`);
		const {result, rerender} = await renderHook(
			({key}) => useStorageValue<string>(storage, key, {defaultValue: 'default value'}),
			{initialProps: {key: 'foo'}},
		);

		let value = expectResultValue(result);
		expect(value.value).toBe('foo');
		await rerender({key: 'bar'});
		value = expectResultValue(result);
		expect(value.value).toBe('bar');
	});

	it('should use custom stringify option', async () => {
		const storage = newStorage();
		const {result} = await renderHook(() =>
			useStorageValue<number[]>(storage, 'foo', {
				stringify(data) {
					return data.map((number_) => number_.toString(16)).join(':');
				},
				parse(str, fallback) {
					if (str === null) {
						return fallback;
					}

					if (str === '') {
						return [];
					}

					return str.split(':').map((number_) => Number.parseInt(number_, 16));
				},
			}),
		);

		const value = expectResultValue(result);
		expect(value.value).toBe(null);
		await act(async () => {
			value.set([1, 2, 3]);
		});
		expect(storage.setItem).toHaveBeenCalledWith('foo', '1:2:3');
	});

	it('should use custom parse option', async () => {
		const storage = newStorage();
		storage.getItem.mockImplementationOnce(() => '1:2:3');
		const {result} = await renderHook(() =>
			useStorageValue<number[]>(storage, 'foo', {
				stringify(data) {
					return data.map((number_) => number_.toString(16)).join(':');
				},
				parse(str, fallback) {
					if (str === null) {
						return fallback;
					}

					if (str === '') {
						return [];
					}

					return str.split(':').map((number_) => Number.parseInt(number_, 16));
				},
			}),
		);
		const value = expectResultValue(result);
		expect(value.value).toEqual([1, 2, 3]);
	});

	describe('should handle window`s `storage` event', () => {
		it('should update state if tracked key is updated', async () => {
			const {result} = await renderHook(() => useStorageValue<string>(globalThis.localStorage, 'foo'));
			let value = expectResultValue(result);
			expect(value.value).toBe(null);

			globalThis.localStorage.setItem('foo', 'bar');
			await act(async () => {
				globalThis.dispatchEvent(
					new StorageEvent('storage', {key: 'foo', storageArea: globalThis.localStorage, newValue: '"foo"'}),
				);
			});

			value = expectResultValue(result);
			expect(value.value).toBe('foo');
			globalThis.localStorage.removeItem('foo');
		});

		it.each([
			{newValue: '"updated"', expected: 'updated'},
			{newValue: null, expected: 'default value'},
		])('should handle storage events for an empty-string key ($newValue)', async ({newValue, expected}) => {
			const {localStorage, sessionStorage} = globalThis;
			localStorage.setItem('', '"initial"');
			try {
				const {result} = await renderHook(() => ({
					empty: useStorageValue(localStorage, '', {defaultValue: 'default value'}).value,
					named: useStorageValue(localStorage, 'unrelated', {defaultValue: 'named value'}).value,
					otherStorage: useStorageValue(sessionStorage, '', {defaultValue: 'other storage'}).value,
				}));
				expect(expectResultValue(result)).toEqual({
					empty: 'initial',
					named: 'named value',
					otherStorage: 'other storage',
				});

				await act(async () => {
					if (newValue === null) {
						localStorage.removeItem('');
					} else {
						localStorage.setItem('', newValue);
					}
					globalThis.dispatchEvent(new StorageEvent('storage', {key: '', storageArea: localStorage, newValue}));
				});

				expect(expectResultValue(result)).toEqual({
					empty: expected,
					named: 'named value',
					otherStorage: 'other storage',
				});
			} finally {
				localStorage.removeItem('');
			}
		});

		it('should reset state if tracked key is removed', async () => {
			globalThis.localStorage.setItem('foo', '"bar"');
			const {result} = await renderHook(() =>
				useStorageValue<string>(globalThis.localStorage, 'foo', {defaultValue: 'default value'}),
			);
			let value = expectResultValue(result);
			expect(value.value).toBe('bar');

			await act(async () => {
				globalThis.dispatchEvent(
					new StorageEvent('storage', {key: 'foo', storageArea: globalThis.localStorage, newValue: null}),
				);
			});

			value = expectResultValue(result);
			globalThis.localStorage.removeItem('foo');
			expect(value.value).toBe('default value');
		});

		it('should not update data on event storage or key mismatch', async () => {
			const {result} = await renderHook(() => useStorageValue<string>(globalThis.localStorage, 'foo'));
			let value = expectResultValue(result);
			expect(value.value).toBe(null);

			await act(async () => {
				globalThis.dispatchEvent(
					new StorageEvent('storage', {
						key: 'foo',
						storageArea: globalThis.sessionStorage,
						newValue: '"foo"',
					}),
				);
			});
			value = expectResultValue(result);
			expect(value.value).toBe(null);

			await act(async () => {
				globalThis.dispatchEvent(
					new StorageEvent('storage', {
						key: 'bar',
						storageArea: globalThis.localStorage,
						newValue: 'foo',
					}),
				);
			});
			value = expectResultValue(result);
			expect(value.value).toBe(null);

			globalThis.localStorage.removeItem('foo');
		});

		it('should reset all watched keys in the cleared storage', async () => {
			const {localStorage, sessionStorage} = globalThis;
			localStorage.setItem('theme', '"dark"');
			localStorage.setItem('density', '"compact"');
			sessionStorage.setItem('theme', '"preview"');

			try {
				const {result} = await renderHook(() => ({
					theme: useStorageValue(localStorage, 'theme', {defaultValue: 'light'}).value,
					density: useStorageValue(localStorage, 'density', {defaultValue: 'comfortable'}).value,
					preview: useStorageValue(sessionStorage, 'theme', {defaultValue: 'light'}).value,
				}));
				expect(expectResultValue(result)).toEqual({theme: 'dark', density: 'compact', preview: 'preview'});

				await act(async () => {
					localStorage.clear();
					globalThis.dispatchEvent(new StorageEvent('storage', {storageArea: localStorage}));
				});

				expect(expectResultValue(result)).toEqual({theme: 'light', density: 'comfortable', preview: 'preview'});
			} finally {
				localStorage.removeItem('theme');
				localStorage.removeItem('density');
				sessionStorage.removeItem('theme');
			}
		});

		it('should ignore clear events for storage without listeners', async () => {
			const {result} = await renderHook(() =>
				useStorageValue(globalThis.localStorage, 'theme', {defaultValue: 'light'}),
			);

			await act(async () => {
				globalThis.dispatchEvent(new StorageEvent('storage', {storageArea: globalThis.sessionStorage}));
			});

			expect(expectResultValue(result).value).toBe('light');
		});
	});

	describe('synchronisation', () => {
		it('should update state of all hooks with the same key in same storage', async () => {
			const hook1 = await renderHook(() => useStorageValue<string>(globalThis.localStorage, 'foo'));
			const hook2 = await renderHook(() => useStorageValue<string>(globalThis.localStorage, 'foo'));

			let value1 = expectResultValue(hook1.result);
			let value2 = expectResultValue(hook2.result);
			expect(value1.value).toBe(null);
			expect(value2.value).toBe(null);

			await act(async () => {
				value1.set('bar');
			});
			value1 = expectResultValue(hook1.result);
			value2 = expectResultValue(hook2.result);
			expect(value1.value).toBe('bar');
			expect(value2.value).toBe('bar');

			await act(async () => {
				value1.remove();
			});
			value1 = expectResultValue(hook1.result);
			value2 = expectResultValue(hook2.result);
			expect(value1.value).toBe(null);
			expect(value2.value).toBe(null);

			globalThis.localStorage.setItem('foo', '"123"');
			await act(async () => {
				value1.fetch();
			});
			value1 = expectResultValue(hook1.result);
			value2 = expectResultValue(hook2.result);
			expect(value1.value).toBe('123');
			expect(value2.value).toBe('123');
			globalThis.localStorage.removeItem('foo');
		});
	});
});
