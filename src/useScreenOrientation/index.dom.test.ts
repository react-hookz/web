import {act, renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it} from 'vite-plus/test';
import {useScreenOrientation} from '../index.js';
import {mediaQueries} from '../util/testing/fakes/media-queries.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useScreenOrientation', () => {
	it('should be defined', async () => {
		expect(useScreenOrientation).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useScreenOrientation());
		expect(result.error).toBeUndefined();
	});

	it('should initialize without value if initializeWithValue option is set to false', async () => {
		const {result} = await renderHook(() => useScreenOrientation({initializeWithValue: false}));
		expect(expectResultValue(result.all[0])).toBeUndefined();
		expect(expectResultValue(result.all[1])).toBe('landscape');
	});

	it('should return `portrait` in case media query matches and `landscape` otherwise', async () => {
		const {result} = await renderHook(() => useScreenOrientation());
		expect(result.value).toBe('landscape');

		await act(async () => {
			mediaQueries.set('(orientation: portrait)', true);
		});

		expect(result.value).toBe('portrait');
	});
});
