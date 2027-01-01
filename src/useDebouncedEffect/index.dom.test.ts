import {renderHook} from '@ver0/react-hooks-testing';
import {afterAll, afterEach, beforeAll, describe, expect, it, vi} from 'vite-plus/test';
import {useDebouncedEffect} from '../index.js';

describe('useDebouncedEffect', () => {
	beforeAll(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.clearAllTimers();
	});

	afterAll(() => {
		vi.useRealTimers();
	});

	it('should be defined', async () => {
		expect(useDebouncedEffect).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => {
			useDebouncedEffect(() => {}, [], 200);
		});
		expect(result.error).toBeUndefined();
	});

	it.each([null, undefined])('should debounce every render with %s dependencies', async (deps) => {
		const first = vi.fn();
		const latest = vi.fn();
		const {result, rerender} = await renderHook(
			(effect) => {
				useDebouncedEffect(effect, deps, 200);
			},
			{initialProps: first},
		);
		expect(result.error).toBeUndefined();

		vi.advanceTimersByTime(100);
		await rerender(latest);
		vi.advanceTimersByTime(199);
		expect(first).not.toHaveBeenCalled();
		expect(latest).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(latest).toHaveBeenCalledTimes(1);
	});

	it('should only schedule the initial effect with empty dependencies', async () => {
		const first = vi.fn();
		const latest = vi.fn();
		const {rerender} = await renderHook(
			(effect) => {
				useDebouncedEffect(effect, [], 200);
			},
			{initialProps: first},
		);

		await rerender(latest);
		vi.advanceTimersByTime(200);
		expect(first).toHaveBeenCalledTimes(1);
		expect(latest).not.toHaveBeenCalled();
	});

	it('should call effect only after delay', async () => {
		const spy = vi.fn();

		await renderHook(() => {
			useDebouncedEffect(spy, [], 200);
		});
		expect(spy).not.toHaveBeenCalled();

		vi.advanceTimersByTime(199);
		expect(spy).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(spy).toHaveBeenCalledTimes(1);
	});
});
