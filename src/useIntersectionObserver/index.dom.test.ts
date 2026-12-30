import {act, renderHook} from '@ver0/react-hooks-testing';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vite-plus/test';
import {useIntersectionObserver} from '../index.js';
import {createIntersectionEntry, intersectionObservers} from '../util/testing/fakes/intersection-observer.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useIntersectionObserver', () => {
	beforeAll(() => {
		vi.useFakeTimers();
	});

	afterAll(() => {
		vi.useRealTimers();
	});

	it('should be defined', async () => {
		expect(useIntersectionObserver).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useIntersectionObserver(null));
		expectResultValue(result);
	});

	it('should return undefined on first render', async () => {
		const div1 = document.createElement('div');
		const {result} = await renderHook(() => useIntersectionObserver(div1));
		expect(result.value).toBeUndefined();
	});

	it('should create IntersectionObserver instance only for unique set of options', async () => {
		const div1 = document.createElement('div');
		const div2 = document.createElement('div');
		const div3 = document.createElement('div');

		await renderHook(() => useIntersectionObserver(div1));
		await renderHook(() => useIntersectionObserver(div2));
		await renderHook(() => useIntersectionObserver(div3, {threshold: [0, 1]}));

		const [observer] = intersectionObservers.observing(div1);
		expect(observer).toBeDefined();
		expect(intersectionObservers.observing(div2)[0]).toBe(observer);
		expect(intersectionObservers.observing(div3)).toHaveLength(1);
		expect(intersectionObservers.observing(div3)[0]).not.toBe(observer);
	});

	it('should pass the options to IntersectionObserver', async () => {
		const root = document.createElement('div');
		const div = document.createElement('div');

		await renderHook(() => useIntersectionObserver(div, {root, rootMargin: '10px', threshold: [0.5]}));

		expect(intersectionObservers.observing(div)).toEqual([
			expect.objectContaining({root, rootMargin: '10px', thresholds: [0.5]}),
		]);
	});

	it('should return intersection entry', async () => {
		const div1 = document.createElement('div');
		const div1Ref = {current: div1};
		const div2 = document.createElement('div');

		const hook1 = await renderHook(() => useIntersectionObserver(div1Ref));
		const hook2 = await renderHook(() => useIntersectionObserver(div2, {threshold: [0, 1]}));

		expect(expectResultValue(hook1.result)).toBeUndefined();
		expect(expectResultValue(hook2.result)).toBeUndefined();

		const entry1 = createIntersectionEntry(div1, 0.5);
		const entry2 = createIntersectionEntry(div2, 1);

		await act(async () => {
			intersectionObservers.notify(entry1, entry2);
			vi.runAllTimers();
		});

		expect(expectResultValue(hook1.result)).toBe(entry1);
		expect(expectResultValue(hook2.result)).toBe(entry2);

		await hook2.unmount();

		const entry3 = createIntersectionEntry(div1, 0);
		await act(async () => {
			intersectionObservers.notify(entry3);
			vi.runAllTimers();
		});

		expect(expectResultValue(hook1.result)).toBe(entry3);
	});

	it('two hooks observing same target should use single observer', async () => {
		const div1 = document.createElement('div');
		const div2 = document.createElement('div');

		const hook1 = await renderHook(() => useIntersectionObserver(div1, {root: {current: div2}}));
		const hook2 = await renderHook(() => useIntersectionObserver(div1, {root: {current: div2}}));

		expect(intersectionObservers.observing(div1)).toHaveLength(1);

		const entry1 = createIntersectionEntry(div1, 1);
		await act(async () => {
			intersectionObservers.notify(entry1);
			vi.runAllTimers();
		});

		expect(expectResultValue(hook1.result)).toBe(entry1);
		expect(expectResultValue(hook2.result)).toBe(entry1);
	});

	it('should pass the last entry to a hook that joins an already observed target', async () => {
		const div = document.createElement('div');
		const hook1 = await renderHook(() => useIntersectionObserver(div));

		const entry = createIntersectionEntry(div, 1);
		await act(async () => {
			intersectionObservers.notify(entry);
			vi.runAllTimers();
		});

		const hook2 = await renderHook(() => useIntersectionObserver(div));
		await act(async () => {
			vi.runAllTimers();
		});

		expect(expectResultValue(hook2.result)).toBe(entry);
		await hook1.unmount();
		await hook2.unmount();
	});

	it('should disconnect observer if last hook unmounted', async () => {
		const div1 = document.createElement('div');
		const div2 = document.createElement('div');

		const hook1 = await renderHook(() => useIntersectionObserver(div1));
		const hook2 = await renderHook(() => useIntersectionObserver(div2));

		const disconnect = vi.spyOn(intersectionObservers.observing(div1)[0]!, 'disconnect');

		await hook1.unmount();
		expect(intersectionObservers.observing(div1)).toHaveLength(0);
		expect(disconnect).not.toHaveBeenCalled();

		await hook2.unmount();
		expect(disconnect).toHaveBeenCalledTimes(1);
	});
});
