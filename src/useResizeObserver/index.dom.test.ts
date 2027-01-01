import type {RefObject} from 'react';
import {renderHook} from '@ver0/react-hooks-testing';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vite-plus/test';
import {useResizeObserver} from '../index.js';
import {createResizeEntry, resizeObservers} from '../util/testing/fakes/resize-observer.js';

describe('useResizeObserver', () => {
	beforeAll(() => {
		vi.useFakeTimers();
	});

	afterAll(() => {
		vi.useRealTimers();
	});

	it('should be defined', async () => {
		expect(useResizeObserver).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => {
			useResizeObserver(null, () => {});
		});

		expect(result.error).toBeUndefined();
	});

	it('should observe different elements with one ResizeObserver', async () => {
		const div = document.createElement('div');
		const div2 = document.createElement('div');

		await renderHook(() => {
			useResizeObserver(div, () => {});
		});
		await renderHook(() => {
			useResizeObserver(div2, () => {});
		});

		expect(resizeObservers.observing(div)).toHaveLength(1);
		expect(resizeObservers.observing(div)[0]).toBe(resizeObservers.observing(div2)[0]);
	});

	it('should subscribe in case ref first was empty but then gained element', async () => {
		const div = document.createElement('div');
		const ref: RefObject<Element | null> = {current: null};
		const spy = vi.fn();

		const {rerender} = await renderHook(
			(props) => {
				useResizeObserver(props.ref, spy);
			},
			{
				initialProps: {ref},
			},
		);

		expect(resizeObservers.observing(div)).toHaveLength(0);

		ref.current = div;
		await rerender({ref});

		expect(resizeObservers.observing(div)).toHaveLength(1);

		const entry = createResizeEntry(div, {width: 100, height: 50});
		resizeObservers.notify(entry);

		expect(spy).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);

		expect(spy).toHaveBeenCalledExactlyOnceWith(entry);
	});

	it('should invoke each callback listening same element asynchronously using setTimeout0', async () => {
		const div = document.createElement('div');
		const spy1 = vi.fn();
		const spy2 = vi.fn();

		await renderHook(() => {
			useResizeObserver(div, spy1);
		});
		await renderHook(() => {
			useResizeObserver(div, spy2);
		});

		expect(resizeObservers.observing(div)).toHaveLength(1);

		const entry = createResizeEntry(div, {width: 100, height: 50});
		resizeObservers.notify(entry);

		expect(spy1).not.toHaveBeenCalled();
		expect(spy2).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);

		expect(spy1).toHaveBeenCalledExactlyOnceWith(entry);
		expect(spy2).toHaveBeenCalledExactlyOnceWith(entry);
	});

	it('should invoke each callback listening different element', async () => {
		const div = document.createElement('div');
		const div2 = document.createElement('div');
		const spy1 = vi.fn();
		const spy2 = vi.fn();

		await renderHook(() => {
			useResizeObserver(div, spy1);
		});
		await renderHook(() => {
			useResizeObserver({current: div2}, spy2);
		});

		const entry1 = createResizeEntry(div, {width: 100, height: 50});
		const entry2 = createResizeEntry(div2, {width: 200, height: 50});
		resizeObservers.notify(entry1, entry2);

		expect(spy1).not.toHaveBeenCalled();
		expect(spy2).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);

		expect(spy1).toHaveBeenCalledExactlyOnceWith(entry1);
		expect(spy2).toHaveBeenCalledExactlyOnceWith(entry2);
	});

	it.each(['content-box', 'border-box', 'device-pixel-content-box'] as const)(
		'should give a late subscriber the latest %s entry asynchronously',
		async (box) => {
			const div = document.createElement('div');
			const first = vi.fn();
			const late = vi.fn();
			await renderHook(() => {
				useResizeObserver(div, first, true, box);
			});
			resizeObservers.notify(createResizeEntry(div, {width: 100, height: 50}));
			vi.advanceTimersByTime(1);
			const latest = createResizeEntry(div, {width: 200, height: 50});
			resizeObservers.notify(latest);
			vi.advanceTimersByTime(1);

			await renderHook(() => {
				useResizeObserver(div, late, true, box);
			});
			expect(late).not.toHaveBeenCalled();
			vi.advanceTimersByTime(1);
			expect(late).toHaveBeenCalledExactlyOnceWith(latest);
			expect(first).toHaveBeenCalledTimes(2);

			const next = createResizeEntry(div, {width: 300, height: 50});
			resizeObservers.notify(next);
			vi.advanceTimersByTime(1);
			expect(late).toHaveBeenLastCalledWith(next);
			expect(first).toHaveBeenLastCalledWith(next);
		},
	);

	it('should not call a late subscriber after unmount', async () => {
		const div = document.createElement('div');
		await renderHook(() => {
			useResizeObserver(div, () => {});
		});
		resizeObservers.notify(createResizeEntry(div, {width: 100, height: 50}));
		vi.advanceTimersByTime(1);
		const late = vi.fn();
		const {unmount} = await renderHook(() => {
			useResizeObserver(div, late);
		});
		await unmount();
		vi.advanceTimersByTime(1);
		expect(late).not.toHaveBeenCalled();
	});

	it('should drop the cached size after the last subscriber leaves', async () => {
		const div = document.createElement('div');
		const {unmount} = await renderHook(() => {
			useResizeObserver(div, () => {});
		});
		resizeObservers.notify(createResizeEntry(div, {width: 100, height: 50}));
		vi.advanceTimersByTime(1);
		await unmount();

		const fresh = vi.fn();
		await renderHook(() => {
			useResizeObserver(div, fresh);
		});
		vi.advanceTimersByTime(1);
		expect(fresh).not.toHaveBeenCalled();
		const entry = createResizeEntry(div, {width: 200, height: 50});
		resizeObservers.notify(entry);
		vi.advanceTimersByTime(1);
		expect(fresh).toHaveBeenCalledExactlyOnceWith(entry);
	});

	it('should unsubscribe on component unmount', async () => {
		const div = document.createElement('div');
		const {unmount} = await renderHook(() => {
			useResizeObserver(div, () => {});
		});

		expect(resizeObservers.observing(div)).toHaveLength(1);

		await unmount();

		expect(resizeObservers.observing(div)).toHaveLength(0);
	});

	it('should react only to changes of the requested box model', async () => {
		const div = document.createElement('div');
		const contentSpy = vi.fn();
		const borderSpy = vi.fn();
		const devicePixelSpy = vi.fn();

		await renderHook(() => {
			useResizeObserver(div, contentSpy);
		});
		await renderHook(() => {
			useResizeObserver(div, borderSpy, true, 'border-box');
		});
		await renderHook(() => {
			useResizeObserver(div, devicePixelSpy, true, 'device-pixel-content-box');
		});

		resizeObservers.notify(createResizeEntry(div, {width: 100, height: 50}));
		vi.advanceTimersByTime(1);

		expect(contentSpy).toHaveBeenCalledTimes(1);
		expect(borderSpy).toHaveBeenCalledTimes(1);
		expect(devicePixelSpy).toHaveBeenCalledTimes(1);

		resizeObservers.notify(createResizeEntry(div, {width: 100, height: 50}, {width: 120, height: 70}));
		vi.advanceTimersByTime(1);

		expect(contentSpy).toHaveBeenCalledTimes(1);
		expect(borderSpy).toHaveBeenCalledTimes(2);
		expect(devicePixelSpy).toHaveBeenCalledTimes(1);

		resizeObservers.notify(
			createResizeEntry(div, {width: 100, height: 50}, {width: 120, height: 70}, {width: 200, height: 100}),
		);
		vi.advanceTimersByTime(1);

		expect(contentSpy).toHaveBeenCalledTimes(1);
		expect(borderSpy).toHaveBeenCalledTimes(2);
		expect(devicePixelSpy).toHaveBeenCalledTimes(2);
	});

	describe('disabled observer', () => {
		it('should not subscribe in case observer is disabled', async () => {
			const div = document.createElement('div');

			await renderHook(() => {
				useResizeObserver({current: div}, () => {}, false);
			});

			expect(resizeObservers.observing(div)).toHaveLength(0);
		});

		it('should unsubscribe and resubscribe in case of observer toggling', async () => {
			const div = document.createElement('div');

			const {rerender} = await renderHook(
				({enabled}) => {
					useResizeObserver(div, () => {}, enabled);
				},
				{
					initialProps: {enabled: false},
				},
			);

			expect(resizeObservers.observing(div)).toHaveLength(0);

			await rerender({enabled: true});

			expect(resizeObservers.observing(div)).toHaveLength(1);

			await rerender({enabled: false});

			expect(resizeObservers.observing(div)).toHaveLength(0);
		});
	});
});
