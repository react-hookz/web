import {act, renderHook} from '@ver0/react-hooks-testing';
import {useEffect} from 'react';
import {afterAll, afterEach, beforeAll, describe, expect, it, vi} from 'vite-plus/test';
import {borderBoxMeasurer, useMeasure} from '../index.js';
import {createResizeEntry, resizeObservers} from '../util/testing/fakes/resize-observer.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useMeasure', () => {
	const raf = globalThis.requestAnimationFrame;
	const caf = globalThis.cancelAnimationFrame;

	beforeAll(() => {
		vi.useFakeTimers();

		globalThis.requestAnimationFrame = (cb) => setTimeout(cb, 1);
		globalThis.cancelAnimationFrame = (cb) => {
			clearTimeout(cb);
		};
	});

	afterEach(() => {
		vi.clearAllTimers();
	});

	afterAll(() => {
		vi.useRealTimers();

		globalThis.requestAnimationFrame = raf;
		globalThis.cancelAnimationFrame = caf;
	});

	it('should be defined', async () => {
		expect(useMeasure).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useMeasure());

		expect(result.error).toBeUndefined();
	});

	it('should return undefined sate on initial render', async () => {
		const {result} = await renderHook(() => useMeasure());

		const value = expectResultValue(result);
		expect(value[0]).toBeUndefined();
	});

	it('should return reference as a second array element', async () => {
		const {result} = await renderHook(() => useMeasure());

		const value = expectResultValue(result);
		expect(value[1]).toStrictEqual({current: null});
	});

	it('should only set state within animation frame', async () => {
		const div = document.createElement('div');
		const {result} = await renderHook(() => {
			const measure = useMeasure<HTMLDivElement>();

			useEffect(() => {
				measure[1].current = div;
			});

			return measure;
		});

		resizeObservers.notify(createResizeEntry(div, {width: 100, height: 50}));
		let value = expectResultValue(result);
		expect(value[0]).toBeUndefined();

		await act(async () => {
			vi.advanceTimersByTime(1);
		});

		value = expectResultValue(result);
		expect(value[1]).toStrictEqual({current: div});
		expect(value[0]).toStrictEqual({width: 100, height: 50});
	});

	it('should set state by the given measurer', async () => {
		const div = document.createElement('div');
		const {result} = await renderHook(() => {
			const measure = useMeasure<HTMLDivElement>(true, borderBoxMeasurer);

			useEffect(() => {
				measure[1].current = div;
			});

			return measure;
		});

		resizeObservers.notify(createResizeEntry(div, {width: 5, height: 3}, {width: 9, height: 7}));

		await act(async () => {
			vi.advanceTimersByTime(1);
		});

		const value = expectResultValue(result);
		expect(value[0]).toStrictEqual({width: 9, height: 7});
	});

	it('should observe the requested box model', async () => {
		const div = document.createElement('div');
		const {result} = await renderHook(() => {
			const measure = useMeasure<HTMLDivElement>(true, borderBoxMeasurer, 'border-box');

			useEffect(() => {
				measure[1].current = div;
			});

			return measure;
		});

		resizeObservers.notify(createResizeEntry(div, {width: 5, height: 3}));
		resizeObservers.notify(createResizeEntry(div, {width: 5, height: 3}, {width: 9, height: 7}));

		await act(async () => {
			vi.advanceTimersByTime(1);
		});

		expect(expectResultValue(result)[0]).toStrictEqual({width: 9, height: 7});
	});
});
