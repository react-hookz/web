import {renderHookServer as renderHook} from '@ver0/react-hooks-testing';
import {describe, expect, it} from 'vite-plus/test';
import {useMeasure} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useMeasure', () => {
	it('should be defined', () => {
		expect(useMeasure).toBeDefined();
	});

	it('should render', async () => {
		const {result} = await renderHook(() => useMeasure());
		expect(result.error).toBeUndefined();
	});

	it('should return undefined sate on initial render', async () => {
		const {result} = await renderHook(() => useMeasure());
		expect(result.error).toBeUndefined();

		const value = expectResultValue(result);
		expect(value[0]).toBeUndefined();
	});

	it('should return reference as a second array element', async () => {
		const {result} = await renderHook(() => useMeasure());
		expect(result.error).toBeUndefined();

		const value = expectResultValue(result);
		expect(value[1]).toStrictEqual({current: null});
	});
});
