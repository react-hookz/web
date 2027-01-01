import {renderHook} from '@ver0/react-hooks-testing';
import {useEffect} from 'react';
import {describe, expect, it, vi} from 'vite-plus/test';
import {borderBoxMeasurer, contentBoxMeasurer, useMeasure, useResizeObserver} from '../index.js';
import {expectResultValue} from '../util/testing/test-helpers.js';

describe('useMeasure', () => {
	it('should measure an already observed element without another resize', async () => {
		const div = document.createElement('div');
		div.style.cssText = 'width: 100px; height: 50px';
		document.body.append(div);
		const first = vi.fn();
		await renderHook(() => {
			useResizeObserver(div, first);
		});
		await vi.waitFor(() => {
			expect(first).toHaveBeenCalledTimes(1);
		});

		const {result} = await renderHook(() => {
			const [measures, ref] = useMeasure<HTMLDivElement>();
			useEffect(() => {
				ref.current = div;
			}, [ref]);
			return measures;
		});
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toEqual({width: 100, height: 50});
		});
		expect(first).toHaveBeenCalledTimes(1);
	});

	it.each([
		{box: 'content-box', measurer: contentBoxMeasurer, before: [100, 50], after: [200, 50]},
		{box: 'border-box', measurer: borderBoxMeasurer, before: [120, 70], after: [220, 70]},
	] as const)('should measure the $box of the element', async ({box, measurer, before, after}) => {
		const div = document.createElement('div');
		div.style.cssText = 'width: 100px; height: 50px; padding: 10px';
		document.body.append(div);

		const {result} = await renderHook(() => {
			const [measures, ref] = useMeasure<HTMLDivElement>(true, measurer, box);

			useEffect(() => {
				ref.current = div;
			}, [ref]);

			return measures;
		});
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toEqual({width: before[0], height: before[1]});
		});

		div.style.width = '200px';
		await vi.waitFor(() => {
			expect(expectResultValue(result)).toEqual({width: after[0], height: after[1]});
		});
	});
});
