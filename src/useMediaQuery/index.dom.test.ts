import {act, renderHook} from '@ver0/react-hooks-testing';
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test';
import {useMediaQuery} from '../index.js';
import {mediaQueries} from '../util/testing/fakes/media-queries.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useMediaQuery', () => {
	beforeEach(() => {
		vi.mocked(matchMedia).mockClear();
	});

	it('should be defined', async () => {
		expect(useMediaQuery).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useMediaQuery('max-width : 768px'));
		expect(result.error).toBeUndefined();
	});

	it('should return undefined on first render, if initializeWithValue is false', async () => {
		const {result} = await renderHook(() => useMediaQuery('max-width : 768px', {initializeWithValue: false}));
		expect(result.all.length).toBe(2);
		expect(expectResultValue(result.all[0])).toBe(undefined);
		expect(result.value).toBe(false);
	});

	it('should return value on first render, if initializeWithValue is true', async () => {
		const {result} = await renderHook(() => useMediaQuery('max-width : 768px', {initializeWithValue: true}));
		expect(result.all.length).toBe(1);
		expect(result.value).toBe(false);
	});

	it('should return match state', async () => {
		const {result} = await renderHook(() => useMediaQuery('max-width : 768px'));
		expect(result.value).toBe(false);
	});

	it('should update state if query state changed', async () => {
		const {result} = await renderHook(() => useMediaQuery('max-width : 768px'));
		expect(result.value).toBe(false);

		await act(async () => {
			mediaQueries.set('max-width : 768px', true);
		});
		expect(result.value).toBe(true);

		await act(async () => {
			mediaQueries.set('max-width : 768px', false);
		});
		expect(result.value).toBe(false);
	});

	it('several hooks tracking same rule must listen same mql', async () => {
		const {result: result1} = await renderHook(() => useMediaQuery('max-width : 768px'));
		const {result: result2} = await renderHook(() => useMediaQuery('max-width : 768px'));
		const {result: result3} = await renderHook(() => useMediaQuery('max-width : 768px'));
		expect(result1.value).toBe(false);
		expect(result2.value).toBe(false);
		expect(result3.value).toBe(false);
		expect(matchMedia).toHaveBeenCalledTimes(1);
		expect(mediaQueries.listenerCount('max-width : 768px')).toBe(1);

		await act(async () => {
			mediaQueries.set('max-width : 768px', true);
		});
		expect(result1.value).toBe(true);
		expect(result2.value).toBe(true);
		expect(result3.value).toBe(true);
	});

	it('should share the mql when the value is read after mount', async () => {
		await renderHook(() => useMediaQuery('max-width : 768px', {initializeWithValue: false}));
		await renderHook(() => useMediaQuery('max-width : 768px', {initializeWithValue: false}));

		expect(matchMedia).toHaveBeenCalledTimes(1);
	});

	it('should unsubscribe from previous mql when query changed', async () => {
		const {result: result1} = await renderHook(() => useMediaQuery('max-width : 768px'));
		const {result: result2} = await renderHook(() => useMediaQuery('max-width : 768px'));
		const {result: result3, rerender: rerender3} = await renderHook(({query}) => useMediaQuery(query), {
			initialProps: {query: 'max-width : 768px'},
		});
		expect(result1.value).toBe(false);
		expect(result2.value).toBe(false);
		expect(result3.value).toBe(false);

		await rerender3({query: 'max-width : 760px'});

		expect(matchMedia).toHaveBeenCalledTimes(2);

		await act(async () => {
			mediaQueries.set('max-width : 768px', true);
		});
		expect(result1.value).toBe(true);
		expect(result2.value).toBe(true);
		expect(result3.value).toBe(false);
	});

	it('should unsubscribe from mql only when no hooks are awaiting such value', async () => {
		const {unmount: unmount1} = await renderHook(() => useMediaQuery('max-width : 768px'));
		const {unmount: unmount2} = await renderHook(() => useMediaQuery('max-width : 768px'));
		const {unmount: unmount3} = await renderHook(() => useMediaQuery('max-width : 768px'));

		await unmount3();
		expect(mediaQueries.listenerCount('max-width : 768px')).toBe(1);
		await unmount2();
		expect(mediaQueries.listenerCount('max-width : 768px')).toBe(1);
		await unmount1();
		expect(mediaQueries.listenerCount('max-width : 768px')).toBe(0);
	});
});
